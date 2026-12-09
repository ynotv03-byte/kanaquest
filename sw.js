const CACHE='kanaquest-v1.2-learning-1';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
const OLD=['kanaquest-v1.0','kanaquest-v1.0.1','kanaquest-v1.0.1-mobile-1','kanaquest-v1.1-experience-1'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>OLD.includes(k)).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const req=e.request,u=new URL(req.url),scope=new URL(self.registration.scope);
 if(req.method!=='GET'||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return;
 const shell=new URL('index.html',scope).href;
 if(req.mode==='navigate'){
  // Network-first for the app shell; cache-busting URLs still work offline.
  e.respondWith((async()=>{let c=await caches.open(CACHE);try{let r=await fetch(req,{cache:'no-store'});if(r.ok&&[scope.pathname,new URL(shell).pathname].includes(u.pathname)){await c.put(shell,r.clone());return r;}if(r.ok)return r;throw Error('Network response unavailable');}catch{return await c.match(shell)||await c.match('./index.html')||Response.error();}})());return;
 }
 e.respondWith((async()=>{let c=await caches.open(CACHE),hit=await c.match(req);if(hit)return hit;try{let r=await fetch(req);if(r.ok)await c.put(req,r.clone());return r;}catch{return Response.error();}})());
});
