/**
 * Image utilities: client-side compression / resizing for avatar uploads.
 * Result is a base64 data URL safe to persist in Firestore (kept under ~50 KB).
 */

export interface CompressOptions {
  /** Max width/height in pixels (image is shrunk to fit a square box) */
  maxSize?: number;
  /** JPEG quality 0..1 */
  quality?: number;
  /** Output mime — JPEG by default for best size on photos */
  mime?: 'image/jpeg' | 'image/webp' | 'image/png';
}

export const AVATAR_MAX_FILE_SIZE = 8 * 1024 * 1024; // 8 MB upload cap
export const AVATAR_OUTPUT_MAX_SIZE = 256;            // px (square)
export const AVATAR_OUTPUT_QUALITY = 0.82;

export function isImageFile(file: File): boolean {
  return file.type.startsWith('image/');
}

/**
 * Read a File into an HTMLImageElement (via object URL so EXIF is honored by the browser).
 */
function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Image load failed'));
    };
    img.src = url;
  });
}

/**
 * Compress an image to a base64 data URL.
 * - Resizes so the longest side fits `maxSize`
 * - Crops to a centered square (for avatars)
 * - Encodes as JPEG by default
 */
export async function compressImage(
  file: File,
  opts: CompressOptions = {}
): Promise<string> {
  const {
    maxSize = AVATAR_OUTPUT_MAX_SIZE,
    quality = AVATAR_OUTPUT_QUALITY,
    mime = 'image/jpeg'
  } = opts;

  if (!isImageFile(file)) {
    throw new Error('NOT_IMAGE');
  }
  if (file.size > AVATAR_MAX_FILE_SIZE) {
    throw new Error('TOO_LARGE');
  }

  const img = await loadImage(file);

  // Square crop from the center
  const srcSize = Math.min(img.naturalWidth, img.naturalHeight);
  const sx = (img.naturalWidth - srcSize) / 2;
  const sy = (img.naturalHeight - srcSize) / 2;

  const outSize = Math.min(maxSize, srcSize);

  const canvas = document.createElement('canvas');
  canvas.width = outSize;
  canvas.height = outSize;

  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('CANVAS_UNAVAILABLE');

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, sx, sy, srcSize, srcSize, 0, 0, outSize, outSize);

  return canvas.toDataURL(mime, quality);
}

/** Rough byte size of a base64 data URL (after the `data:...;base64,` prefix) */
export function dataUrlByteSize(dataUrl: string): number {
  const comma = dataUrl.indexOf(',');
  if (comma < 0) return 0;
  const b64 = dataUrl.slice(comma + 1);
  // base64: every 4 chars => 3 bytes, minus padding
  const padding = (b64.endsWith('==') ? 2 : b64.endsWith('=') ? 1 : 0);
  return Math.floor((b64.length * 3) / 4) - padding;
}
