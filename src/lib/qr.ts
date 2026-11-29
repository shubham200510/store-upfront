function withOrigin(path: string, origin?: string): string {
  const base = origin ?? (typeof window === 'undefined' ? '' : window.location.origin);
  return `${base.replace(/\/+$/, '')}${path}`;
}

export function getTrackableMenuUrl(slug: string, origin?: string): string {
  return withOrigin(`/r/${encodeURIComponent(slug)}/menu`, origin);
}

/** Tracked standee link. The redirect forwards to the configured Google review destination. */
export function getTrackableReviewUrl(slug: string, origin?: string): string {
  return withOrigin(`/r/${encodeURIComponent(slug)}/review`, origin);
}

export function getStorefrontUrl(slug: string, origin?: string): string {
  return withOrigin(`/${encodeURIComponent(slug)}`, origin);
}

export function getGoogleReviewDestination(value: string | null): string | null {
  if (!value) return null;

  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;

    const { hostname, pathname } = url;
    if (hostname === 'search.google.com' && pathname === '/local/writereview') return url.href;
    if (hostname === 'g.page' && /\/review\/?$/.test(pathname)) return url.href;
    if (hostname === 'maps.app.goo.gl' && pathname !== '/') return url.href;
    if (hostname === 'goo.gl' && pathname.startsWith('/maps/')) return url.href;

    const googleMapsHost = ['www.google.com', 'maps.google.com', 'www.google.co.in', 'maps.google.co.in'];
    if (googleMapsHost.includes(hostname) && /^\/maps(?:\/|$)/.test(pathname)) return url.href;
    if (googleMapsHost.includes(hostname) && pathname === '/search' && url.hash.startsWith('#lrd=')) return url.href;
  } catch {
    return null;
  }

  return null;
}
