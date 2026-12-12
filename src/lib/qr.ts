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
export type TableCode={seat:number;token:string};
export function tableFromUrl(search:string):TableCode|null{
  const params=new URLSearchParams(search);
  const seat=Number(params.get('table')),token=params.get('seat');
  return token && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(token)&&Number.isInteger(seat)&&seat>0&&seat<=999?{seat,token}:null;
}
export function tableQuery(table?:TableCode|null){
  return table?'?table='+table.seat+'&seat='+encodeURIComponent(table.token):'';
}
