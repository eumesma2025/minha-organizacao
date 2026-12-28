const CACHE='minha-organizacao-v1';
const SHELL=['./','./index.html','./manifest.json','./icon.svg'];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  // Só guarda os arquivos do próprio app; Google (agenda/login) sempre pela internet.
  if(url.origin!==self.location.origin||e.request.method!=='GET')return;
  e.respondWith(
    caches.match(e.request).then(hit=>{
      const net=fetch(e.request).then(res=>{
        const copy=res.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));
        return res;
      }).catch(()=>hit);
      return hit||net;
    })
  );
});
