import { Suspense } from "react";
import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import SearchResults from "@/components/search/SearchResults";
import { OCCASIONS, pretty } from "@/lib/studio/taxonomy";

export const metaData: Metadata = { title: "Search · Atelier AI" };

type Params = Promise<{ q?: string; occasion?: string; max?: string }>;

const EXAMPLES = [
  "something light for an outdoor mehendi",
  "easy to dance in for a sangeet",
  "warm outfit for a december wedding",
  "modern fusion look for a cocktail night",
];

export default function SearchPage({ searchParams }: { searchParams: Params }) {
  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <h1 className="text-2xl font-medium">Search</h1>
      <p className="mt-2 text-sm text-neutral-600">
        Describe the occasion, the feel or the look. You don&apos;t need exact
        product names.
      </p>
      {/* searchParams are request-time data, so everything that reads them goes inside Suspense */}
      <Suspense
        fallback={
          <div className="mt-6 h-24 animate-pulse rounded bg-neutral-100" />
        }
      >
        <SearchArea searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function SearchArea({ searchParams }: { searchParams: Params }) {
  const { q = "", occasion = "", max = "" } = await searchParams;

  return (
    <>
      {/* next/form: a plain GET form that works before JS loads, upgraded to client navigation after */}
      <Form action="/search" className="mt-6 space-y-3">
        <div className="flex gap-2">
          <label htmlFor="q" className="sr-only">
            Search
          </label>
          <input
            type="text"
            id="q"
            name="q"
            defaultValue={q}
            placeholder="e.g. pastel and airy for a day function"
            maxLength={200}
            className="w-full rounded border border-neutral-300 px-3 py-2"
          />
          <button className="rounded bg-neutral-900 px-4 py-2 text-sm text-white">
            Search
          </button>
        </div>

        <div className="flex flex-wrap gap-3 text-sm">
          <label className="flex items-center gap-2">
            Occasion
            <select
              name="occasion"
              defaultValue={occasion}
              className="rounded border border-neutral-300 px-2 py-1"
            >
              <option value="">Any</option>
              {OCCASIONS.map((o) => (
                <option key={o} value={o}>
                  {pretty(o)}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2">
            Budget
            <select
              name="max"
              defaultValue={max}
              className="rounded border border-neutral-300 px-2 py-1"
            >
              <option value="">Any</option>
              <option value="20000">Under ₹20,000</option>
              <option value="35000">Under ₹35,000</option>
              <option value="50000">Under ₹50,000</option>
            </select>
          </label>
        </div>
      </Form>

      {!q && (
        <div className="mt-6 flex flex-wrap gap-2">
          {EXAMPLES.map((e) => (
            <Link
              key={e}
              href={`/search?q=${encodeURIComponent(e)}`}
              className="rounded-full border border-neutral-300 px-3 py-1 text-sm hover:border-neutral-500"
            >
              {e}
            </Link>
          ))}
        </div>
      )}

      {/* The key makes the skeleton show again on every new search */}
      <Suspense key={`${q}|${occasion}|${max}`} fallback={<ResultsSkeleton />}>
        <SearchResults q={q} occasion={occasion} max={max} />
      </Suspense>
    </>
  );
}

function ResultsSkeleton() {
  return (
    <div className="mt-8 space-y-6" aria-hidden>
      {[0, 1, 2].map((i) => (
        <div key={i} className="space-y-2">
          <div className="h-4 w-1/3 animate-pulse rounded bg-neutral-100" />
          <div className="h-3 w-full animate-pulse rounded bg-neutral-100" />
        </div>
      ))}
    </div>
  );
}
