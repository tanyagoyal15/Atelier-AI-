import "server-only";

const BASE = "https://generativelanguage.googleapis.com/v1beta/models";

export type InlineImage = { mimeType: string; data: string }; // base64, no "data:" prefix

export type AIErrorKind =
  | "overloaded"
  | "timeout"
  | "bad_request"
  | "blocked"
  | "invalid_json";

// A typed error, so callers know WHAT failed, not just that something did
export class AIError extends Error {
  constructor(
    public kind: AIErrorKind,
    message: string,
  ) {
    super(message);
    this.name = "AIError";
  }
}

type GenerateJSONArgs = {
  system: string;
  prompt: string;
  schema: Record<string, unknown>;
  images?: InlineImage[];
  maxOutputTokens?: number;
  temperature?: number;
  timeoutMs?: number;
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function generateJSON({
  system,
  prompt,
  schema,
  images = [],
  maxOutputTokens = 2048,
  temperature = 0.2,
  timeoutMs = 20_000,
}: GenerateJSONArgs): Promise<unknown> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY missing");

  const models = [
    process.env.GEMINI_MODEL,
    process.env.GEMINI_FALLBACK_MODEL,
  ].filter((m): m is string => Boolean(m));
  if (models.length === 0) throw new Error("GEMINI_MODEL missing");

  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: system }] },
    contents: [
      {
        role: "user",
        parts: [
          ...images.map((img) => ({ inlineData: img })),
          { text: prompt },
        ],
      },
    ],
    generationConfig: {
      temperature,
      maxOutputTokens,
      responseMimeType: "application/json",
      responseSchema: schema,
    },
  });

  let lastError: unknown = new AIError("overloaded", "All models failed");

  for (const model of models) {
    // Each model: try, wait a little, try once more, then move to the fallback
    for (let tryNo = 1; tryNo <= 2; tryNo++) {
      let res: Response;
      try {
        res = await fetch(`${BASE}/${model}:generateContent`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": key,
          },
          body,
          signal: AbortSignal.timeout(timeoutMs),
        });
      } catch (err) {
        if ((err as Error).name === "TimeoutError") {
          lastError = new AIError(
            "timeout",
            `Timed out after ${timeoutMs}ms on ${model}`,
          );
          break; // a slow model won't get faster: go to the fallback
        }
        throw err;
      }

      // Busy or rate-limited: back off (with jitter), then retry
      if (res.status === 429 || res.status >= 500) {
        lastError = new AIError(
          "overloaded",
          `Gemini ${res.status} on ${model}`,
        );
        await sleep(800 * tryNo + Math.random() * 400);
        continue;
      }
      // Our request is wrong (bad schema, bad key): retrying won't help
      if (!res.ok) {
        throw new AIError(
          "bad_request",
          `Gemini ${res.status} on ${model}: ${await res.text()}`,
        );
      }

      const data = await res.json();
      const candidate = data.candidates?.[0];
      const finish =
        candidate?.finishReason ??
        data.promptFeedback?.blockReason ??
        "unknown";
      const text: string = (candidate?.content?.parts ?? [])
        .map((p: { text?: string }) => p.text ?? "")
        .join("");

      if (!text)
        throw new AIError(
          "blocked",
          `No content from ${model} (reason: ${finish})`,
        );

      try {
        return JSON.parse(text);
      } catch {
        // Usually finishReason MAX_TOKENS: the JSON was cut off part-way
        throw new AIError(
          "invalid_json",
          `Unparseable JSON from ${model} (reason: ${finish})`,
        );
      }
    }
  }

  throw lastError;
}
