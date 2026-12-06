/** Pure rules for owner photo uploads. Kept free of browser and Supabase imports so they can be unit tested. */

export const MEDIA_BUCKET = 'business-media';
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const ACCEPT_ATTRIBUTE = ACCEPTED_IMAGE_TYPES.join(',');
/** The bucket rejects anything above this, so the browser shrinks photos first. */
export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;
/** Phone photos are large; refuse only the unreasonable before decoding. */
export const MAX_SOURCE_BYTES = 15 * 1024 * 1024;

export type ImageKind = 'logo' | 'cover' | 'photo';

export const MAX_EDGE_BY_KIND: Record<ImageKind, number> = { logo: 512, cover: 1600, photo: 1200 };

const extensionByType: Record<string, string> = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' };

export function isAcceptedImageType(type: string): boolean {
  return ACCEPTED_IMAGE_TYPES.some((accepted) => accepted === type);
}

export function checkImageFile(file: { type: string; size: number }): string | null {
  if (!isAcceptedImageType(file.type)) return 'Choose a JPEG, PNG or WebP photo.';
  if (file.size <= 0) return 'This file is empty. Choose another photo.';
  if (file.size > MAX_SOURCE_BYTES) return 'This photo is too large. Choose one under 15 MB.';
  return null;
}

/** Scales down to fit the longest edge. Never enlarges a small image. */
export function fitWithin(width: number, height: number, maxEdge: number): { width: number; height: number } {
  const longest = Math.max(width, height);
  if (!(longest > 0)) throw new Error('The photo has no size.');
  if (longest <= maxEdge) return { width, height };

  const scale = maxEdge / longest;
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

/**
 * Objects live in a single folder named after the business, which is exactly what the storage
 * policies check. Unguessable file names keep one owner's uploads from overwriting another's.
 */
export function mediaObjectPath(businessId: string, fileId: string, mimeType: string): string {
  const extension = extensionByType[mimeType];
  if (!extension) throw new Error('Unsupported image type.');
  return `${businessId}/${fileId}.${extension}`;
}
