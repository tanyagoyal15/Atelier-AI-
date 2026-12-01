import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getProduct, getProducts } from "@/lib/catalog";
import { getReviewSummary } from "@/lib/reviewSummary";
import ReviewSummary from "@/components/reviews/ReviewSummary";
import { connection } from "next/server";

export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ handle: p.handle }));
}

// Not async: renders the shell instantly, everything that needs params is inside Suspense
export default function ProductPage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  return (
    <main className="mx-auto max-w-2xl space-y-8 p-6">
      <Suspense fallback={<ProductSkeleton />}>
        <ProductContent params={params} />
      </Suspense>
    </main>
  );
}

async function ProductContent({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  const product = await getProduct(handle);
  if (!product) notFound();

  return (
    <>
      <header>
        <h1 className="text-2xl font-medium">{product.title}</h1>
        <p className="mt-1 text-neutral-600">
          ₹{product.price.toLocaleString("en-IN")}
        </p>
        <p className="mt-3 text-neutral-700">{product.description}</p>
      </header>

      <Suspense fallback={<SummarySkeleton />}>
        <SummarySection handle={product.handle} />
      </Suspense>

      <section aria-labelledby="all-reviews">
        <h2 id="all-reviews" className="text-lg font-medium">
          All reviews
        </h2>
        <ul className="mt-3 divide-y divide-neutral-200">
          {product.reviews.map((r) => (
            <li key={r.id} className="py-3">
              <p className="text-sm font-medium">
                <span aria-label={`${r.rating} out of 5 stars`}>
                  {"★".repeat(r.rating)}
                </span>{" "}
                {r.title}
                {r.size && (
                  <span className="ml-2 font-normal text-neutral-400">
                    Size {r.size}
                  </span>
                )}
              </p>
              <p className="mt-1 text-sm text-neutral-700">{r.body}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

async function SummarySection({ handle }: { handle: string }) {
  await connection(); // run at request time, never during the build
  const summary = await getReviewSummary(handle);
  return summary ? <ReviewSummary summary={summary} /> : null;
}

function ProductSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-8">
      <div className="space-y-3">
        <div className="h-7 w-2/3 animate-pulse rounded bg-neutral-100" />
        <div className="h-5 w-24 animate-pulse rounded bg-neutral-100" />
        <div className="h-5 w-full animate-pulse rounded bg-neutral-100" />
      </div>
      <SummarySkeleton />
    </div>
  );
}

function SummarySkeleton() {
  return (
    <div
      aria-hidden="true"
      className="h-64 animate-pulse rounded-2xl bg-neutral-100"
    />
  );
}
