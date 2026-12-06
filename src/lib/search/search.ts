import "server-only";
import { cacheLife } from "next/cache";
import index from "@/data/embeddings.json";
import type { Product } from "@/data/products";
import { getProducts } from "@/lib/catalog";
import { embedOne } from "@/lib/ai/embed";
import { OCCASIONS } from "@/lib/studio/taxonomy";
import { dot } from "./vector";
import { productToText } from "./text";

export type Filters = { occasion?: string; maxPrice?: number };
export type SearchHit = { product: Product; score: number };
export type SearchResult = { mode: "semantic" | "keyword"; hits: SearchHit[] };

const MIN_SCORE = 0.3; // starting point: look at real scores and tune it
const vectors = new Map<string, number[]>(
  index.items.map((i) => [i.handle, i.vector]),
);

// The same query typed twice = one API call. Failures throw, so they're never cached.
async function embedQueryCached(q: string): Promise<number[]> {
  "use cache";
  cacheLife("days");
  return embedOne(q, "RETRIEVAL_QUERY");
}

function keywordScore(p: Product, q: string): number {
  const words = q
    .toLowerCase()
    .split(/\W+/)
    .filter((w) => w.length > 2);
  if (words.length === 0) return 0;
  const text = productToText(p).toLowerCase();
  return words.filter((w) => text.includes(w)).length / words.length;
}

export async function searchProducts(
  rawQuery: string,
  filters: Filters = {},
  limit = 6,
): Promise<SearchResult> {
  const q = rawQuery.trim().toLowerCase().slice(0, 200);
  const occasion = OCCASIONS.includes(filters.occasion as never)
    ? filters.occasion
    : undefined;

  // 1. Hard filters on structured data (embeddings are bad at prices and exact categories)
  const candidates = (await getProducts()).filter(
    (p) =>
      (!occasion || p.attributes?.occasions.includes(occasion as never)) &&
      (!filters.maxPrice || p.price <= filters.maxPrice),
  );

  if (!q) return { mode: "semantic", hits: [] };

  // 2. Rank by meaning
  try {
    const qv = await embedQueryCached(q);
    const hits = candidates
      .flatMap((product) => {
        const v = vectors.get(product.handle);
        if (!v) {
          console.warn(
            `[search] ${product.handle} missing from index. Run: pnpm embed`,
          );
          return [];
        }
        return [{ product, score: dot(qv, v) }];
      })
      .filter((h) => h.score >= MIN_SCORE)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
    return { mode: "semantic", hits };
  } catch (err) {
    // 3. If the embedding API fails, fall back to keywords instead of showing an error
    console.warn(
      "[search] embeddings failed, using keyword fallback:",
      (err as Error).message,
    );
    const hits = candidates
      .map((product) => ({ product, score: keywordScore(product, q) }))
      .filter((h) => h.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
    return { mode: "keyword", hits };
  }
}
