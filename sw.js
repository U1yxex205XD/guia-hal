// Guía HAL S3201: guarda la guía para usarla sin internet.
// La página se pide primero a la red (para recibir cambios) y si no hay señal se usa la copia guardada.
// Modelo, instrumentos, imágenes, three.js y fuentes: primero la copia guardada.
// Videos: solo los que se guardaron con el botón "Guardar los videos", con soporte de rangos para Safari.
const V='hal-v3',CORE=['./','index.html','hal.gltf.json','manifest.json','icon-192.png','icon-512.png',
 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js',
 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js',
 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js',
 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/utils/BufferGeometryUtils.js',
 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/environments/RoomEnvironment.js'];
const PROPS=['bpcuff','bvm','eye','hands','iodrill','oximeter','paddles','stetho','syringe','tourniquet'].map(p=>'props/'+p+'.gltf.json');
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all([...CORE,...PROPS].map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!=='hal-videos').map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
async function fromVideos(req){const c=await caches.open('hal-videos');const url=new URL(req.url);const hit=await c.match(url.pathname.replace(/^.*\/clips\//,'clips/'))||await c.match(req.url);
  if(!hit)return fetch(req);const range=req.headers.get('range');if(!range)return hit;
  const buf=await hit.arrayBuffer(),m=/bytes=(\d*)-(\d*)/.exec(range),size=buf.byteLength;let a=m&&m[1]?+m[1]:0,b=m&&m[2]?+m[2]:size-1;b=Math.min(b,size-1);
  return new Response(buf.slice(a,b+1),{status:206,headers:{'Content-Type':'video/mp4','Content-Range':`bytes ${a}-${b}/${size}`,'Content-Length':String(b-a+1),'Accept-Ranges':'bytes'}});}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.pathname.includes('/clips/')){e.respondWith(fromVideos(r));return;}
  if(r.mode==='navigate'||u.pathname.endsWith('/index.html')){e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put('index.html',cp));return res;}).catch(()=>caches.match('index.html',{ignoreSearch:true})));return;}
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(hit=>hit||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));}return res;})));});
