import Link from "next/link.js";
import { searchProducts } from "@/lib/search/search";
import { pretty } from "@/lib/studio/taxonomy";
import { number } from "zod";

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export default async function SearchResults({
  q,
  occasion,
  max,
}: {
  q: string;
  occasion: string;
  max?: string;
}) {
  if (!q.trim()) return null;

  const maxPrice = Number(max) > 0 ? Number(max) : undefined;
  const { mode, hits } = await searchProducts(q, { occasion, maxPrice });

  return (
    <section aria-label="Search results" className="mt-8">
      {mode === "keyword" && (
        <p className="mb-4 rounded bg-amber-50 p-3 text-sm text-amber-900">
          Smart search is unavailable right now, so these are keyword matches.
        </p>
      )}
      {hits.length === 0 ? (
        <p className="text-sm text-neutral-600">
          No close matches. Try describing the occasion, colour or feel, or
          remove a filter.
        </p>
      ) : (
        <ul className="divide-y divide-neutral-200">
          {hits.map(({ product, score }) => (
            <li key={product.handle} className="py-5">
              <Link
                href={`/products/${product.handle}`}
                className="group block"
              >
                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="font-medium group-hover:underline">
                    {product.title}
                  </h2>
                  <span className="shrink-0 text-sm">
                    {inr.format(product.price)}
                  </span>
                </div>
                <p className="mt-1 text-sm text-neutral-600">
                  {product.description}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
                  {product.attributes?.occasions.map((o) => (
                    <span
                      key={o}
                      className="rounded-full bg-neutral-100 px-2 py-0.5"
                    >
                      {pretty(o)}
                    </span>
                  ))}
                  {/* Shown for learning: remove before a real launch */}
                  <span className="ml-auto text-neutral-400">
                    {mode === "semantic"
                      ? `${Math.round(score * 100)}% match`
                      : "keyword"}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
