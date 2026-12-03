// Email-only release: retire the legacy unverified phone alias endpoint.
Deno.serve(() => new Response(JSON.stringify({ message: 'Use email sign-in.' }), {
  status: 410,
  headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
}));
