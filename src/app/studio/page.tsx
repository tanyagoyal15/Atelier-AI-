import type { Metadata } from "next";
import StudioClient from "@/components/studio/StudioClient";

export const metadata: Metadata = { title: "Catalog Studio · Atelier AI" };

export default function StudioPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <h1 className="text-2xl font-medium">Catalog Studio</h1>
      <p className="mt-2 mb-8 text-sm text-neutral-600">
        Upload a product photo. AI drafts the attributes, copy and alt text, and
        you check them before publishing.
      </p>
      <StudioClient />
    </main>
  );
}
