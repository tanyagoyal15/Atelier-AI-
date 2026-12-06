import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { products } from "../src/data/products";
import { productToText } from "../src/lib/search/text";
import { embedMany, embedModel, EMBED_DIMS } from "../src/lib/ai/embed";
import { json } from "zod";

const OUT = "src/data/embeddings.json";
type Item = { handle: string; hash: string; vector: number[] };
type Index = { model: string; dims: number; items: Item[] };

async function main() {
  const model = embedModel();
  const old: Index | null = existsSync(OUT)
    ? JSON.parse(readFileSync(OUT, "utf8"))
    : null;
  // A different model or size means old vectors aren't comparable: rebuild everything
  const reusable = new Map<string, Item>(
    old && old.model === model && old.dims === EMBED_DIMS
      ? old.items.map((i) => [i.handle, i])
      : [],
  );

  const docs = products.map((p) => {
    const text = productToText(p);
    return {
      handle: p.handle,
      text,
      hash: createHash("sha256").update(text).digest("hex").slice(0, 16),
    };
  });

  const todo = docs.filter((d) => reusable.get(d.handle)?.hash !== d.hash);
  console.log(
    `${docs.length} products · ${todo.length} to embed · ${docs.length - todo.length} unchanged`,
  );

  const vectors = todo.length
    ? await embedMany(
        todo.map((d) => d.text),
        "RETRIEVAL_DOCUMENT",
      )
    : [];
  const fresh = new Map(todo.map((d, i) => [d.handle, vectors[i]]));

  const index: Index = {
    model,
    dims: EMBED_DIMS,
    items: docs.map((d) => ({
      handle: d.handle,
      hash: d.hash,
      // 5 decimal places: makes the file much smaller with no quality loss
      vector: (fresh.get(d.handle) ?? reusable.get(d.handle)!.vector).map(
        (x) => Math.round(x * 1e5) / 1e5,
      ),
    })),
  };

  writeFileSync(OUT, JSON.stringify(index));
  console.log(`Wrote ${OUT}`);
}

main().catch((err) => {
  console.log(err);
  process.exit(1);
});
