// Cache only the public HTML shell and this build's immutable scripts/styles.
// No API responses, payment links, per-shop pages, photos or account data.
const prefix='su-public-';
const current=prefix+version;
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(current).then(cache=>cache.addAll(['/',...assets])));
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==current)await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const req=event.request,url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==self.location.origin)return;
  if(!url.search&&assets.includes(url.pathname)){
    event.respondWith(caches.open(current).then(async cache=>(await cache.match(url.pathname,{ignoreVary:true}))||fetch(req)));
  }else if(req.mode==='navigate'&&/^\/[a-z0-9-]+\/?$/.test(url.pathname)&&
    !/^\/(manage|login|signup|reset-password|super-admin)\/?$/.test(url.pathname)){
    event.respondWith(fetch(req).catch(async()=> (await (await caches.open(current)).match('/',{ignoreVary:true}))||Response.error()));
  }
});
