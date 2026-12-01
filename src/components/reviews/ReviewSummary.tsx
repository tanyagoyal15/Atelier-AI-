import type {
  Fit,
  ReviewSummaryResult,
  SummaryPoint,
} from "@/lib/reviewSummary";

const FIT_LABEL: Record<Fit, string | null> = {
  runs_small: "Runs small · consider sizing up",
  true_to_size: "True to size",
  runs_large: "Runs large · consider sizing down",
  mixed: "Fit feedback is mixed",
  not_enough_data: null,
};

export default function ReviewSummary({
  summary,
}: {
  summary: ReviewSummaryResult;
}) {
  const fit = FIT_LABEL[summary.fit];

  return (
    <section
      aria-labelledby="customers-say"
      className="rounded-2xl border border-neutral-200 p-5"
    >
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="customers-say" className="text-lg font-medium">
          Customers say
        </h2>
        <p className="text-sm text-neutral-500">
          <span aria-label={`Average rating ${summary.stats.average} out of 5`}>
            {summary.stats.average} ★
          </span>
          {" · "}
          {summary.stats.count} reviews
        </p>
      </div>

      <p className="mt-2 text-neutral-800">{summary.headline}</p>

      {fit && (
        <p className="mt-3 inline-block rounded-full bg-amber-50 px-3 py-1 text-sm text-amber-900">
          {fit}
        </p>
      )}

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <PointList title="What people love" points={summary.pros} />
        {summary.cons.length > 0 && (
          <PointList title="Worth knowing" points={summary.cons} />
        )}
      </div>

      <p className="mt-4 text-xs text-neutral-400">
        AI-generated from customer reviews. All reviews are below.
      </p>
    </section>
  );
}

function PointList({
  title,
  points,
}: {
  title: string;
  points: SummaryPoint[];
}) {
  return (
    <div>
      <h3 className="text-sm font-medium text-neutral-500">{title}</h3>
      <ul className="mt-2 space-y-1.5">
        {points.map((p) => (
          <li key={p.text} className="text-sm text-neutral-800">
            {p.text}{" "}
            <span
              className="text-neutral-400"
              aria-label={`mentioned in ${p.mentions} reviews`}
            >
              ({p.mentions})
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
