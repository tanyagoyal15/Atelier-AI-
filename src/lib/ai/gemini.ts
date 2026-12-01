import "server-only";

const BASE = "https://generativelanguage.googleapis.com/v1beta/models";

type GenerateJSONArgs = {
  system: string;
  prompt: string;
  schema: Record<string, unknown>; // Gemini responseSchema (OpenAPI subset)
  maxOutputTokens?: number;
  temperature?: number;
};

export async function generateJSON({
  system,
  prompt,
  schema,
  maxOutputTokens = 2048,
  temperature = 0.2,
}: GenerateJSONArgs): Promise<unknown> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY missing");

  const models = [
    process.env.GEMINI_MODEL,
    process.env.GEMINI_FALLBACK_MODEL,
  ].filter((m): m is string => Boolean(m));
  if (models.length === 0) throw new Error("GEMINI_MODEL missing");

  let lastError: unknown;

  for (const model of models) {
    const res = await fetch(`${BASE}/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature,
          maxOutputTokens,
          responseMimeType: "application/json",
          responseSchema: schema,
        },
      }),
      signal: AbortSignal.timeout(20_000),
    });

    // Overloaded or rate-limited: try the next model
    if (res.status === 503 || res.status === 429) {
      lastError = new Error(`Gemini ${res.status} on ${model}`);
      continue;
    }

    if (!res.ok) throw new Error(`Gemini ${res.status}: ${await res.text()}`);

    const data = await res.json();
    const candidate = data.candidates?.[0];

    if (candidate?.finishReason === "MAX_TOKENS") {
      throw new Error("Reply cut off (MAX_TOKENS). Raise maxOutputTokens.");
    }

    const text: string =
      candidate?.content?.parts
        ?.filter((p: { thought?: boolean }) => !p.thought)
        .map((p: { text?: string }) => p.text ?? "")
        .join("") ?? "";

    return JSON.parse(text);
  }

  throw lastError ?? new Error("All Gemini models failed");
}
