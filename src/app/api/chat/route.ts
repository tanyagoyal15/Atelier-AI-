const SYSTEM = `You are the stylist for Collection 01, an Indian occasion-wear label.
Suggest specific looks (garment, fabric, colour, embellishment) for the occasion the user describes.
Keep replies under 120 words. Never invent prices or stock; say you don't know instead.`;

type ChatTurn = { role: "user" | "assistant"; content: string };

export async function POST(req: Request) {
  const key = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL;
  if (!key || !model)
    return new Response("Server is missing its AI key or model.", {
      status: 500,
    });

  const body = await req.json().catch(() => null);
  const messages: ChatTurn[] = Array.isArray(body?.messages)
    ? body.messages.slice(-10)
    : [];
  const last = messages.at(-1);
  if (!last || last.role !== "user")
    return new Response("Send a message first.", { status: 400 });
  if (
    messages.some(
      (m) => typeof m.content !== "string" || m.content.length > 1000,
    )
  ) {
    return new Response("Messages must be under 1,000 characters.", {
      status: 400,
    });
  }

  // Try the main model; if Google says it's busy (503) or limited (429), try the backup
  const models = [model, process.env.GEMINI_FALLBACK_MODEL].filter(
    Boolean,
  ) as string[];
  let upstream: Response | null = null;

  for (const m of models) {
    try {
      upstream = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${m}:streamGenerateContent?alt=sse`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": key,
          },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: SYSTEM }] },
            contents: messages.map((msg) => ({
              role: msg.role === "assistant" ? "model" : "user",
              parts: [{ text: msg.content }],
            })),
            generationConfig: { maxOutputTokens: 800 },
          }),
          // stop if the user clicks Stop, or if Google takes over 30 s to start
          signal: AbortSignal.any([req.signal, AbortSignal.timeout(30_000)]),
        },
      );
    } catch {
      upstream = null;
      continue; // network error or timeout: try the next model
    }
    if (upstream.status !== 503 && upstream.status !== 429) break; // good answer, or a real error
    console.error(
      `Model ${m} busy (${upstream.status}):`,
      await upstream.text(),
    );
  }

  if (!upstream)
    return new Response("Could not reach the AI service.", { status: 502 });

  if (upstream.status === 429) {
    return new Response(
      "The demo's free limit is used up for now. Try again later.",
      { status: 429 },
    );
  }
  if (!upstream.ok || !upstream.body) {
    return new Response(`AI service error (${upstream.status})`, {
      status: 502,
    });
  }

  const reader = upstream.body.getReader();
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let buffer = "";

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          // Server-sent events: lines like "data: {...}". A chunk can end mid-line.
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            if (!line.startsWith("data:")) continue;
            const event = JSON.parse(line.slice(5));
            const text =
              event.candidates?.[0]?.content?.parts
                ?.map((p: { text?: string }) => p.text ?? "")
                .join("") ?? "";
            if (text) controller.enqueue(encoder.encode(text));
          }
        }
        controller.close();
      } catch (err) {
        try {
          controller.error(err);
        } catch {}
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache",
    },
  });
}
