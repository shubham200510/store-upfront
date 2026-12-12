import { MAX_EDGE_BY_KIND, MAX_UPLOAD_BYTES, MEDIA_BUCKET, checkImageFile, fitWithin, mediaObjectPath } from '../features/catalog/mediaRules';
import type { ImageKind } from '../features/catalog/mediaRules';
import { isSupabaseConfigured, supabase } from './supabase';

export const uploadsAvailable: boolean = isSupabaseConfigured;

async function shrinkToWebp(file: File, maxEdge: number): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
    .catch(() => { throw new Error('This file could not be read as a photo.'); });

  try {
    const { width, height } = fitWithin(bitmap.width, bitmap.height, maxEdge);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext('2d');
    if (!context) throw new Error('Your browser cannot prepare photos for upload.');
    context.drawImage(bitmap, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', 0.82));
    if (!blob) throw new Error('The photo could not be prepared for upload.');
    return blob;
  } finally {
    bitmap.close();
  }
}

/** Shrinks the photo in the browser, stores it under the business's folder, and returns its public URL. */
export async function uploadBusinessImage(businessId: string, file: File, kind: ImageKind): Promise<string> {
  if (!supabase) throw new Error('Photo upload needs the live store connection. Paste an image link instead.');

  const problem = checkImageFile(file);
  if (problem) throw new Error(problem);

  const blob = await shrinkToWebp(file, MAX_EDGE_BY_KIND[kind]);
  if (blob.size > MAX_UPLOAD_BYTES) throw new Error('This photo is still too large. Choose a smaller one.');

  const path = mediaObjectPath(businessId, crypto.randomUUID(), blob.type);
  const bucket = supabase.storage.from(MEDIA_BUCKET);
  const { error } = await bucket.upload(path, blob, { contentType: blob.type, cacheControl: '31536000', upsert: false });
  if (error) throw new Error('The photo could not be uploaded. Please try again.');

  return bucket.getPublicUrl(path).data.publicUrl;
}
