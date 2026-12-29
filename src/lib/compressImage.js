/**
 * Browser-side image optimizer: converts any image (JPG/PNG/WebP/etc.) to crisp WebP under 100 KB
 * before uploading to /cms/v1/media so uploads are instant and lightweight.
 */
const MAX_BYTES = 100 * 1024; // 100 KB

export async function compressToWebp(file) {
  if (!file || !file.type.startsWith('image/')) return file;
  const img = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  const widths = [1600, 1280, 1024, 840];
  const qualities = [0.84, 0.76, 0.68, 0.6, 0.52];
  let bestBlob = null;

  for (const maxW of widths) {
    const scale = Math.min(1, maxW / img.width);
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    for (const q of qualities) {
      const blob = await new Promise((res) => canvas.toBlob(res, 'image/webp', q));
      if (!blob) continue;
      bestBlob = blob;
      if (blob.size <= MAX_BYTES) {
        const base = file.name.replace(/\.[^.]+$/, '') || 'image';
        return new File([blob], `${base}.webp`, { type: 'image/webp' });
      }
    }
  }

  if (bestBlob) {
    const base = file.name.replace(/\.[^.]+$/, '') || 'image';
    return new File([bestBlob], `${base}.webp`, { type: 'image/webp' });
  }
  return file;
}
