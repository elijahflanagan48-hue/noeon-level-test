const CACHE='books-v2';
const SHELL=['/','/manifest.webmanifest?v=2','/icons/icon-192.png?v=2','/icons/icon-512.png?v=2','/icons/apple-touch-icon.png?v=2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/audio/'))return;
  /* every address of the site is the same page: keep one copy for offline use */
  if(r.mode==='navigate'){e.respondWith(fetch(r).then(res=>{if(res.ok&&!res.redirected){const c=res.clone();caches.open(CACHE).then(x=>x.put('/',c))}return res}).catch(()=>caches.match('/')));return}
  e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(CACHE).then(x=>x.put(r,c))}return res})));
});
