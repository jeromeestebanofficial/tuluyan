export async function compressPhoto(
  file: File,
  maxEdge: number,
  panorama = false,
) {
  if (
    !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
    !file.size ||
    file.size > 20 * 1024 * 1024
  )
    throw new Error("invalid image");
  const image = await createImageBitmap(file);
  try {
    if (
      panorama &&
      (image.width / image.height < 1.95 || image.width / image.height > 2.05)
    )
      throw new Error("invalid panorama");
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, maxEdge / Math.max(image.width, image.height));
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext("2d", { alpha: false });
    if (!context) throw new Error("canvas unavailable");
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.83, 0.7, 0.55]) {
      const jpeg = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", quality),
      );
      if (jpeg && jpeg.size <= 2 * 1024 * 1024) return jpeg;
    }
    throw new Error("image too large");
  } finally {
    image.close();
  }
}

export function photoDataUrl(photo: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(photo);
  });
}

export async function photoHash(photo: File) {
  const hash = await crypto.subtle.digest("SHA-256", await photo.arrayBuffer());
  return Array.from(new Uint8Array(hash), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}
