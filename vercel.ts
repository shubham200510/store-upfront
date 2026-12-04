const api = process.env.VITE_SUPABASE_URL?.trim();
const origin = api ? new URL(api) : null;
if (origin && (origin.protocol !== 'https:' || origin.username || origin.password)) {
  throw new Error('Set VITE_SUPABASE_URL to the HTTPS project URL.');
}

const baseline = "script-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'";
const policy = [
  baseline, "default-src 'none'", "script-src-attr 'none'", "frame-src 'none'",
  "style-src 'self' https://fonts.googleapis.com", "style-src-attr 'unsafe-inline'",
  "font-src 'self' https://fonts.gstatic.com",
  // Merchants supply HTTPS image URLs. The local CSS grain texture uses a data URI.
  "img-src 'self' https: data:",
  ["connect-src 'self'", origin?.origin].filter(Boolean).join(' '),
].join('; ');

const reportOnly = process.env.STOREFRONT_CSP_MODE !== 'enforce';
export const config = {
  cleanUrls: true,
  headers: [{
    source: '/(.*)',
    headers: [
      { key: 'Content-Security-Policy', value: reportOnly ? baseline : policy },
      ...(reportOnly ? [{ key: 'Content-Security-Policy-Report-Only', value: policy }] : []),
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'no-referrer' },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
    ],
  }],
  rewrites: [{ source: '/(.*)', destination: '/' }],
};
