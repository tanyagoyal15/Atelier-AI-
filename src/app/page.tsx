import Link from "next/link";

const features = [
  {
    href: "/chat",
    title: "Stylist chat",
    concept: "Streaming AI replies, stop & retry",
    status: "Live",
  },
  {
    href: "/products",
    title: '"Customers say" review summaries',
    concept: "Structured output, grounding, caching",
    status: "Live",
  },
  {
    href: "/studio",
    title: "Catalog Studio",
    concept: "Photo → product attributes (multimodal)",
    status: "Live",
  },
  {
    href: "/search",
    title: "Semantic search",
    concept: "Embeddings + vector search",
    status: "Live",
  },
];

export default function Home() {
  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="text-2xl font-medium">Atelier AI</h1>
      <p className="mt-2 text-neutral-600">
        AI features for luxury fashion commerce, built one layer at a time by
        Tanya Goyal.
      </p>
      <ul className="mt-6 divide-y divide-neutral-200">
        {features.map((f) => (
          <li
            key={f.title}
            className="flex items-baseline justify-between gap-4 py-4"
          >
            <div>
              {f.href === "#" ? (
                <span className="font-medium text-neutral-400">{f.title}</span>
              ) : (
                <Link
                  href={f.href}
                  className="font-medium underline underline-offset-4"
                >
                  {f.title}
                </Link>
              )}
              <p className="mt-1 text-sm text-neutral-500">{f.concept}</p>
            </div>
            <span className="text-xs text-neutral-400">{f.status}</span>
          </li>
        ))}
      </ul>
    </main>
  );
}
