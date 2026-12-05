"use client";

import { useEffect, useRef, useState } from "react";
import type { Enrichment } from "@/lib/studio/schema"; // type-only: erased at build, no Zod in the bundle
import { resizeImage } from "@/lib/client/resizeImage";
import {
  PRODUCT_TYPES,
  EMBELLISHMENTS,
  OCCASIONS,
  FIELD_LABELS,
  pretty,
} from "@/lib/studio/taxonomy";

type Status = "idle" | "loading" | "done" | "error";
const RETRYABLE = new Set([
  "overloaded",
  "timeout",
  "invalid_output",
  "invalid_json",
  "unknown",
]);
const COPY_LIMITS = {
  title: 70,
  description: 900,
  altText: 125,
  seoTitle: 60,
  metaDescription: 160,
} as const;

export default function StudioClient() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<{
    message: string;
    retryable: boolean;
  } | null>(null);
  const [draft, setDraft] = useState<Enrichment | null>(null);
  const [cached, setCached] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [copied, setCopied] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  // Elapsed timer while loading
  useEffect(() => {
    if (status !== "loading") return;
    setSeconds(0);
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [status]);

  function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null;
    setFile(f);
    setPreview(f ? URL.createObjectURL(f) : null);
    setDraft(null);
    setError(null);
    setStatus("idle");
  }

  function reset() {
    abortRef.current?.abort();
    setFile(null);
    setPreview(null);
    setNotes("");
    setDraft(null);
    setError(null);
    setStatus("idle");
    if (inputRef.current) inputRef.current.value = "";
  }

  async function generate() {
    if (!file) return;
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;

    setStatus("loading");
    setError(null);
    try {
      const blob = await resizeImage(file);
      const body = new FormData();
      body.append("image", blob, "product.jpg");
      body.append("notes", notes);

      const res = await fetch("/api/enrich", {
        method: "POST",
        body,
        signal: ac.signal,
      });
      const json = await res.json();
      if (!res.ok) {
        setError({
          message: json.error ?? "Something went wrong.",
          retryable: RETRYABLE.has(json.kind),
        });
        setStatus("error");
        return;
      }
      setDraft(json as Enrichment);
      setCached(res.headers.get("x-cache") === "HIT");
      setStatus("done");
    } catch (err) {
      if ((err as Error).name === "AbortError") return setStatus("idle");
      setError({ message: (err as Error).message, retryable: true });
      setStatus("error");
    }
  }

  function update<K extends keyof Enrichment>(key: K, value: Enrichment[K]) {
    setDraft((d) => (d ? { ...d, [key]: value } : d));
  }

  const overLimit = draft
    ? (Object.keys(COPY_LIMITS) as (keyof typeof COPY_LIMITS)[]).some(
        (k) => draft[k].length > COPY_LIMITS[k],
      )
    : false;

  async function copyJSON() {
    if (!draft || overLimit) return;
    await navigator.clipboard.writeText(JSON.stringify(draft, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const flagged = new Set<string>(draft?.uncertain ?? []);

  return (
    <div className="grid gap-10 md:grid-cols-[340px_1fr]">
      {/* ---------- Left: input (sticky) ---------- */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          generate();
        }}
        className="space-y-4 self-start md:sticky md:top-6"
      >
        <label className="block">
          <span className="text-sm font-medium">Product image</span>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={onPick}
            className="mt-2 block w-full text-sm file:mr-3 file:rounded file:border-0 file:bg-neutral-100 file:px-3 file:py-1.5"
          />
        </label>

        {preview && (
          // eslint-disable-next-line @next/next/no-img-element -- local object URL
          <img
            src={preview}
            alt="Selected product"
            className="max-h-[420px] w-full rounded bg-neutral-50 object-contain"
          />
        )}

        <label className="block">
          <span className="text-sm font-medium">
            Merchant notes{" "}
            <span className="font-normal text-neutral-500">
              (optional, overrides the image)
            </span>
          </span>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={1000}
            rows={3}
            placeholder="Pure raw silk. Hand zardozi on the border."
            className="mt-2 w-full rounded border border-neutral-300 p-2 text-sm"
          />
        </label>

        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            disabled={!file || status === "loading"}
            className="rounded bg-neutral-900 px-4 py-2 text-sm text-white disabled:opacity-40"
          >
            {status === "loading"
              ? `Reading the piece… ${seconds}s`
              : draft
                ? "Regenerate"
                : "Generate details"}
          </button>
          {status === "loading" && (
            <button
              type="button"
              onClick={() => abortRef.current?.abort()}
              className="rounded border px-4 py-2 text-sm"
            >
              Stop
            </button>
          )}
          {(file || draft) && status !== "loading" && (
            <button
              type="button"
              onClick={reset}
              className="px-2 py-2 text-sm text-neutral-600 underline"
            >
              New product
            </button>
          )}
        </div>

        <div role="status" aria-live="polite" className="text-sm">
          {error && (
            <p className="text-red-700">
              {error.message}{" "}
              {error.retryable && (
                <button type="button" onClick={generate} className="underline">
                  Try again
                </button>
              )}
            </p>
          )}
          {status === "loading" && seconds >= 15 && (
            <p className="text-neutral-500">
              The AI service is busy. Still working…
            </p>
          )}
        </div>
      </form>

      {/* ---------- Right: review and edit ---------- */}
      <section aria-label="Generated details" className="space-y-6">
        {!draft && status !== "loading" && (
          <div className="rounded border border-dashed border-neutral-300 p-10 text-center text-sm text-neutral-500">
            Upload a product image to draft its attributes, copy and alt text.
          </div>
        )}

        {status === "loading" && (
          <div className="space-y-3" aria-hidden>
            {[40, 100, 70, 100, 85].map((w, i) => (
              <div
                key={i}
                className="h-5 animate-pulse rounded bg-neutral-100"
                style={{ width: `${w}%` }}
              />
            ))}
          </div>
        )}

        {draft && status !== "loading" && (
          <>
            {cached && (
              <p className="text-xs text-neutral-500">
                Same image and notes as before, so this is the saved result.
              </p>
            )}
            {flagged.size > 0 && (
              <p className="rounded bg-amber-50 p-3 text-sm text-amber-900">
                Check before publishing:{" "}
                {[...flagged].map((f) => FIELD_LABELS[f] ?? f).join(", ")}
              </p>
            )}

            {/* Attributes */}
            <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
              <Labeled label="productType" flagged={flagged.has("productType")}>
                <select
                  value={draft.productType}
                  onChange={(e) =>
                    update(
                      "productType",
                      e.target.value as Enrichment["productType"],
                    )
                  }
                  className="w-full border-b border-neutral-300 bg-transparent py-1"
                >
                  {PRODUCT_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {pretty(t)}
                    </option>
                  ))}
                </select>
              </Labeled>

              <Labeled label="colors" flagged={flagged.has("colors")}>
                <input
                  value={draft.colors.join(", ")}
                  onChange={(e) =>
                    update(
                      "colors",
                      e.target.value.split(",").map((s) => s.trimStart()),
                    )
                  }
                  className="w-full border-b border-neutral-300 bg-transparent py-1"
                />
              </Labeled>

              {(["fabric", "silhouette", "neckline", "sleeves"] as const).map(
                (k) => (
                  <Labeled key={k} label={k} flagged={flagged.has(k)}>
                    <input
                      value={draft[k]}
                      onChange={(e) => update(k, e.target.value)}
                      className="w-full border-b border-neutral-300 bg-transparent py-1"
                    />
                  </Labeled>
                ),
              )}
            </div>

            <MultiPick
              label="embellishments"
              options={EMBELLISHMENTS}
              value={draft.embellishments}
              max={4}
              flagged={flagged.has("embellishments")}
              onChange={(v) =>
                update("embellishments", v as Enrichment["embellishments"])
              }
            />
            <MultiPick
              label="occasions"
              options={OCCASIONS}
              value={draft.occasions}
              max={3}
              flagged={flagged.has("occasions")}
              onChange={(v) =>
                update("occasions", v as Enrichment["occasions"])
              }
            />

            <hr className="border-neutral-200" />

            {/* Copy */}
            <CopyField
              label="Title"
              value={draft.title}
              max={COPY_LIMITS.title}
              onChange={(v) => update("title", v)}
            />
            <CopyField
              label="Description"
              value={draft.description}
              max={COPY_LIMITS.description}
              rows={7}
              onChange={(v) => update("description", v)}
            />
            <CopyField
              label="Alt text"
              value={draft.altText}
              max={COPY_LIMITS.altText}
              rows={2}
              onChange={(v) => update("altText", v)}
            />
            <CopyField
              label="SEO title"
              value={draft.seoTitle}
              max={COPY_LIMITS.seoTitle}
              onChange={(v) => update("seoTitle", v)}
            />
            <CopyField
              label="Meta description"
              value={draft.metaDescription}
              max={COPY_LIMITS.metaDescription}
              rows={2}
              onChange={(v) => update("metaDescription", v)}
            />

            <p className="text-sm">
              <span className="font-medium">Tags:</span> {draft.tags.join(", ")}
            </p>

            <div className="flex items-center gap-3">
              <button
                onClick={copyJSON}
                disabled={overLimit}
                className="rounded border px-4 py-2 text-sm disabled:opacity-40"
              >
                {copied ? "Copied ✓" : "Copy JSON"}
              </button>
              {overLimit && (
                <span className="text-sm text-red-700">
                  Shorten the fields in red first.
                </span>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
}

function CheckBadge() {
  return (
    <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium uppercase text-amber-900">
      Check
    </span>
  );
}

function Labeled({
  label,
  flagged,
  children,
}: {
  label: string;
  flagged: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-xs uppercase tracking-wide text-neutral-500">
        {FIELD_LABELS[label] ?? label}
        {flagged && <CheckBadge />}
      </span>
      <div className="mt-1">{children}</div>
    </label>
  );
}

function MultiPick({
  label,
  options,
  value,
  max,
  flagged,
  onChange,
}: {
  label: string;
  options: readonly string[];
  value: string[];
  max: number;
  flagged: boolean;
  onChange: (v: string[]) => void;
}) {
  return (
    <fieldset>
      <legend className="text-xs uppercase tracking-wide text-neutral-500">
        {FIELD_LABELS[label] ?? label}{" "}
        <span className="normal-case">(max {max})</span>
        {flagged && <CheckBadge />}
      </legend>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {options.map((o) => {
          const on = value.includes(o);
          return (
            <button
              key={o}
              type="button"
              aria-pressed={on}
              disabled={!on && value.length >= max}
              onClick={() =>
                onChange(on ? value.filter((v) => v !== o) : [...value, o])
              }
              className={`rounded-full border px-2.5 py-1 text-xs transition-colors disabled:opacity-30 ${
                on
                  ? "border-neutral-900 bg-neutral-900 text-white"
                  : "border-neutral-300 text-neutral-700 hover:border-neutral-500"
              }`}
            >
              {pretty(o)}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

function CopyField({
  label,
  value,
  max,
  rows = 1,
  onChange,
}: {
  label: string;
  value: string;
  max: number;
  rows?: number;
  onChange: (v: string) => void;
}) {
  const over = value.length > max;
  return (
    <label className="block">
      <span className="flex justify-between text-sm font-medium">
        {label}
        <span
          className={over ? "text-red-700" : "font-normal text-neutral-400"}
        >
          {value.length}/{max}
        </span>
      </span>
      <textarea
        value={value}
        rows={rows}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={over}
        className={`mt-1 w-full rounded border p-2 text-sm ${over ? "border-red-400" : "border-neutral-300"}`}
      />
    </label>
  );
}
