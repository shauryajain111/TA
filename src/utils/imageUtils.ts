import type { UploadedAsset } from '@/types/design';
import { createId } from './id';

export const ALLOWED_IMAGE_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
export const MAX_IMAGE_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type)) {
    return `"${file.name}" is not a supported format. Please upload PNG, JPG, JPEG, or WebP.`;
  }
  if (file.size > MAX_IMAGE_FILE_SIZE_BYTES) {
    return `"${file.name}" exceeds the 25 MB limit.`;
  }
  return null;
}

export async function readImageDimensionsFromBlob(
  blob: Blob
): Promise<{ width: number; height: number; thumbnailDataUrl: string }> {
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Failed to decode image file.'));
      image.src = url;
    });

    const maxThumb = 256;
    const scale = Math.min(1, maxThumb / Math.max(img.naturalWidth, img.naturalHeight));
    const thumbW = Math.max(1, Math.round(img.naturalWidth * scale));
    const thumbH = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = thumbW;
    canvas.height = thumbH;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(img, 0, 0, thumbW, thumbH);
    }

    return {
      width: img.naturalWidth,
      height: img.naturalHeight,
      thumbnailDataUrl: canvas.toDataURL('image/png'),
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function createUploadedAssetFromFile(file: File): Promise<UploadedAsset> {
  const { width, height, thumbnailDataUrl } = await readImageDimensionsFromBlob(file);
  return {
    id: createId('asset'),
    name: file.name,
    mimeType: file.type,
    size: file.size,
    width,
    height,
    createdAt: new Date().toISOString(),
    blob: file,
    thumbnailDataUrl,
  };
}
