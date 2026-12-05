"use client";

import { useEffect, useRef, useState } from "react";
import type { Enrichment } from "@/lib/studio/schema";
import { resizeImage } from "@/lib/client/resizeImage";

type Status = "idle" | "loading" | "done" | "error";

export default function StudioClient() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState<Enrichment | null>(null);
  const [copied, setCopied] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  // Free the preview URL when it changes or the component unmounts
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null;
    setFile(f);
    setPreview(f ? URL.createObjectURL(f) : null);
    setDraft(null);
    setStatus("idle");
    setError(null);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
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
      if (!res.ok) throw new Error(json.error ?? "Something went wrong.");

      setDraft(json as Enrichment);
      setStatus("done");
    } catch (err) {
      if ((err as Error).name === "AbortError") return setStatus("idle");
      setError((err as Error).message);
      setStatus("error");
    }
  }

  function update<K extends keyof Enrichment>(key: K, value: Enrichment[K]) {
    setDraft((d) => (d ? { ...d, [key]: value } : d));
  }

  async function copyJSON() {
    if (!draft) return;
    await navigator.clipboard.writeText(JSON.stringify(draft, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const flagged = new Set(draft?.uncertain ?? []);

  return (
    <div className="grid gap-10 md:grid-cols-[320px_1fr]">
      {/* Left: input */}
      <form onSubmit={onSubmit} className="space-y-4">
        <label className="block">
          <span className="text-sm font-medium">Product photo</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={onPick}
            className="mt-2 block w-full text-sm"
          />
        </label>

        {preview && (
          // eslint-disable-next-line @next/next/no-img-element -- local object URL, next/image not needed
          <img
            src={preview}
            alt="Selected product photo"
            className="aspect-[3/4] w-full rounded object-cover"
          />
        )}

        <label className="block">
          <span className="text-sm font-medium">
            Merchant notes <span className="text-neutral-500">(optional)</span>
          </span>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={1000}
            rows={4}
            placeholder="Pure raw silk. Hand zardozi on the border."
            className="mt-2 w-full rounded border border-neutral-300 p-2 text-sm"
          />
        </label>

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={!file || status === "loading"}
            className="rounded bg-neutral-900 px-4 py-2 text-sm text-white disabled:opacity-40"
          >
            {status === "loading" ? "Reading the piece…" : "Generate details"}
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
        </div>

        <p role="status" aria-live="polite" className="text-sm text-red-700">
          {error}
        </p>
      </form>

      {/* Right: review and edit */}
      <section aria-label="Generated details" className="space-y-6">
        {!draft && status !== "loading" && (
          <p className="text-sm text-neutral-500">
            Upload a product photo to generate its attributes, copy and alt
            text.
          </p>
        )}
        {status === "loading" && (
          <div className="h-64 animate-pulse rounded bg-neutral-100" />
        )}

        {draft && (
          <>
            {flagged.size > 0 && (
              <p className="rounded bg-amber-50 p-3 text-sm text-amber-900">
                Check before publishing: {[...flagged].join(", ")}
              </p>
            )}

            <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
              {(
                [
                  "productType",
                  "fabric",
                  "silhouette",
                  "neckline",
                  "sleeves",
                ] as const
              ).map((k) => (
                <Attr key={k} label={k} flagged={flagged.has(k)}>
                  <input
                    value={draft[k]}
                    onChange={(e) => update(k, e.target.value as never)}
                    className="w-full border-b bg-transparent"
                  />
                </Attr>
              ))}
              {(["colors", "embellishments", "occasions"] as const).map((k) => (
                <Attr key={k} label={k} flagged={flagged.has(k)}>
                  <span>{draft[k].join(", ")}</span>
                </Attr>
              ))}
            </dl>

            <Field
              label="Title"
              value={draft.title}
              max={70}
              onChange={(v) => update("title", v)}
            />
            <Field
              label="Description"
              value={draft.description}
              max={900}
              rows={6}
              onChange={(v) => update("description", v)}
            />
            <Field
              label="Alt text"
              value={draft.altText}
              max={125}
              onChange={(v) => update("altText", v)}
            />
            <Field
              label="SEO title"
              value={draft.seoTitle}
              max={60}
              onChange={(v) => update("seoTitle", v)}
            />
            <Field
              label="Meta description"
              value={draft.metaDescription}
              max={160}
              rows={2}
              onChange={(v) => update("metaDescription", v)}
            />
            <p className="text-sm">
              <span className="font-medium">Tags:</span> {draft.tags.join(", ")}
            </p>

            <button
              onClick={copyJSON}
              className="rounded border px-4 py-2 text-sm"
            >
              {copied ? "Copied" : "Copy JSON"}
            </button>
          </>
        )}
      </section>
    </div>
  );
}

function Attr({
  label,
  flagged,
  children,
}: {
  label: string;
  flagged: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-neutral-500">
        {label}{" "}
        {flagged && (
          <span className="ml-1 rounded bg-amber-100 px-1 text-amber-900">
            check
          </span>
        )}
      </dt>
      <dd className="mt-1">{children}</dd>
    </div>
  );
}

function Field({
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
        <span className={over ? "text-red-700" : "text-neutral-400"}>
          {value.length}/{max}
        </span>
      </span>
      <textarea
        value={value}
        rows={rows}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded border border-neutral-300 p-2 text-sm"
      />
    </label>
  );
}
