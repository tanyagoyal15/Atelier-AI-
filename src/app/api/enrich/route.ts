import { NextResponse } from "next/server";
import { enrichProduct } from "@/lib/studio/enrich";

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 3 * 1024 * 1024;

export async function POST(req: Request) {
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json(
      { error: "Send the photo as form data." },
      { status: 400 },
    );
  }

  const file = form.get("image");
  const notes = String(form.get("notes") ?? "");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Add a product photo" }, { status: 400 });
  }

  if (!ALLOWED.has(file.type)) {
    return NextResponse.json(
      { error: "Use a JPG, PNG or WebP image." },
      { status: 415 },
    );
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "Image is too large (max 3 MB)." },
      { status: 413 },
    );
  }

  const data = Buffer.from(await file.arrayBuffer()).toString("base64");
  const result = await enrichProduct({ mimeType: file.type, data }, notes);

  if (result.ok) {
    return NextResponse.json(result.data, {
      headers: { "x-cache": result.cached ? "HIT" : "MISS" },
    });
  }

  const STATUS: Record<string, number> = {
    not_apparel: 422,
    blocked: 422,
    overloaded: 503,
    timeout: 504,
    invalid_output: 502,
    invalid_json: 502,
    bad_request: 500,
    unknown: 500,
  };
  return NextResponse.json(
    { error: result.error, kind: result.kind },
    {
      status: STATUS[result.kind] ?? 500,
      headers:
        result.kind === "overloaded" ? { "Retry-After": "30" } : undefined,
    },
  );
}
