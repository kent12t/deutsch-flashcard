/** Centre-crop an image file to a small square JPEG data URL (keeps the saved state tiny). */
export async function resizeAvatar(file, size = 192) {
  if (!file.type.startsWith("image/")) throw new Error("Please choose an image file");
  const bmp = await createImageBitmap(file);
  const side = Math.min(bmp.width, bmp.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  canvas.getContext("2d").drawImage(bmp, (bmp.width - side) / 2, (bmp.height - side) / 2, side, side, 0, 0, size, size);
  bmp.close?.();
  return canvas.toDataURL("image/jpeg", 0.85);
}
