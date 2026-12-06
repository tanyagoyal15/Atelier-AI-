import { normalize } from "@/lib/search/vector";

const BASE = "https://generativelanguage.googleapis.com/v1beta/models";
export const EMBED_DIMS = 768;
export type EmbedTask = "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY";

export const embedModel = () =>
  process.env.GEMINI_EMBED_MODEL ?? "gemini-embedding-001";

// Up to 100 texts per call. Returns normalized vectors in the same order as the input.
export async function embedMany(
  text: string[],
  taskType: EmbedTask,
): Promise<number[][]> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY missing");

  const model = embedModel();

  const res = await fetch(`${BASE}/${model}:batchEmbedContents`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      requests: text.map((text) => ({
        model: `models/${model}`,
        content: { parts: [{ text }] },
        taskType,
        outputDimensionality: EMBED_DIMS, // smaller than the default: less storage, nearly the same quality
      })),
    }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`Embed ${res.status}: ${await res.text()}`);

  const data = await res.json();
  // Reduced-size vectors aren't normalized by the API, so normalize them here
  return data.embeddings.map((e: { values: number[] }) => normalize(e.values));
}

export async function embedOne(
  text: string,
  taskType: EmbedTask,
): Promise<number[]> {
  return (await embedMany([text], taskType))[0];
}
