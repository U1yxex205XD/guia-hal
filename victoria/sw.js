// Victoria S2200 de estudio: modo sin internet. Sube V cuando cambien los archivos.
const V='vic-v10';
const CORE=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','victoria.gltf.json','props/baby.gltf.json','props/placenta.gltf.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
  // los videos piden rangos de bytes: van directo a la red
  if(r.headers.has('range')||/\.mp4($|\?)/.test(r.url))return;
  const u=new URL(r.url),page=r.mode==='navigate';
  // la página se pide primero a la red (para ver cambios) y si no hay conexión sale de la caché
  if(page){e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put('index.html',c));return res;}).catch(()=>caches.match('index.html')));return;}
  // el resto (modelo, imágenes, three.js, fuentes): caché primero y se guarda al bajarlo
  if(u.origin===location.origin||/cdn\.jsdelivr\.net|fonts\.(googleapis|gstatic)\.com|cdnjs\.cloudflare\.com/.test(u.host))
    e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const c=res.clone();caches.open(V).then(x=>x.put(r,c));}return res;})));});
