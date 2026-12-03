const CACHE='ai-stream-clipper-v9';
const FILES=['./','./index.html','./manifest.json','./icon.svg'];
self.addEventListener('install',event=>{self.skipWaiting();event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)))});
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||new URL(req.url).origin!==location.origin)return;
  event.respondWith((async()=>{
    try{
      const res=await Promise.race([fetch(req),new Promise((_,no)=>setTimeout(no,2500))]);
      if(res.status===200){const copy=res.clone();event.waitUntil(caches.open(CACHE).then(c=>c.put(req,copy)))}
      return res;
    }catch(e){return(await caches.match(req))||Response.error()}
  })());
});
