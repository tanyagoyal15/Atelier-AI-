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

  return result.ok
    ? NextResponse.json(result.data)
    : NextResponse.json({ error: result.error }, { status: 502 });
}
