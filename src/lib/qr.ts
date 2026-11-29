function withOrigin(path: string, origin?: string): string {
  const base = origin ?? (typeof window === 'undefined' ? '' : window.location.origin);
  return `${base.replace(/\/+$/, '')}${path}`;
}

export function getTrackableMenuUrl(slug: string, origin?: string): string {
  return withOrigin(`/r/${encodeURIComponent(slug)}/menu`, origin);
}

/** Compatibility link for existing campaigns. New review QR codes use the configured Google URL. */
export function getTrackableReviewUrl(slug: string, origin?: string): string {
  return withOrigin(`/r/${encodeURIComponent(slug)}/review`, origin);
}

export function getStorefrontUrl(slug: string, origin?: string): string {
  return withOrigin(`/${encodeURIComponent(slug)}`, origin);
}
