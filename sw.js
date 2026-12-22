// Cache only the text reader. Downloads and all streaming media use normal HTTP requests.
'use strict';
const scope = self.registration.scope;
const folder = new URL(scope).pathname;
const shelf = 'last-god-book:' + folder;
const edition = /^(ru|en|he|es|fr|ar|hi|zh)\/(?:index\.html)?$/;
const assets = /^(?:reader\.css|js\/(?:reader|offline)\.js|covers\/cover-(?:ru|en|he|es|fr|ar|hi|zh)\.jpg|art\/palm\.webp|fonts\/book\.css|icon(?:-192)?\.png|site\.webmanifest)$/;

self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(scope) || req.headers.has('range')) return;
  const path = new URL(req.url).pathname.slice(folder.length);
  const book = edition.exec(path);
  const home = path==='' || path==='index.html';
  const asset = assets.test(path);
  const internal = req.mode==='navigate' && /^(?:[a-z-]+\/)+(?:index\.html)?$/.test(path);
  if (!book && !home && !asset && !internal) return;
  const canonical = scope + (home?'':book?book[1]+'/':path);
  const cache = caches.open(shelf).catch(()=>null);
  const active = cache.then(c=>c?.match(canonical)).catch(()=>null);
  const live = fetch(req);
  // Refresh already saved texts and their shared scripts in the background.
  // Only the page's offline controls opt an edition into storage.
  event.waitUntil(Promise.all([cache,active,live.then(r=>r.ok&&!r.redirected?r.clone():null)]).then(([c,saved,fresh])=>{
    if (c && saved && fresh) return c.put(canonical,fresh);
  }).catch(()=>{}));
  event.respondWith((async()=>{
    const saved = await active;
    try {
      // A bad connection should not keep an already downloaded book waiting.
      const page = saved ? await Promise.race([live,new Promise(resolve=>setTimeout(resolve,3000,null))]) : await live;
      if (page?.ok || (!saved && page)) return page;
    } catch (_) {
      if (!saved && req.mode==='navigate') {
        const start = await (await cache)?.match(scope);
        if (start && !home) {
          const url = new URL(scope);
          url.searchParams.set('offline','1');
          return Response.redirect(url.href,302);
        }
      }
    }
    return saved || Response.error();
  })());
});
