// Shrinks a phone photo (5–12 MB) to about 300 KB before upload.
// Smaller upload, fewer image tokens, faster reply, and under Vercel's 4.5 MB body limit.

export async function resizeImage(
  file: File,
  maxSide = 1280,
  quality = 0.85,
): Promise<Blob> {
  const bitmap = createImageBitmap(file);
  const scale = Math.min(
    1,
    Math.max((await bitmap).width, (await bitmap).height),
  );
  const w = Math.round((await bitmap).width * scale);
  const h = Math.round((await bitmap).height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser cannot process images.");

  ctx.fillStyle = "fff";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(await bitmap, 0, 0, w, h);
  (await bitmap).close();

  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) =>
        blob
          ? resolve(blob)
          : reject(new Error("Could not compress the image.")),
      "image/jpeg",
      quality,
    ),
  );
}
