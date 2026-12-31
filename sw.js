// Only switch once the entire shell matches the expected release.
const HASHES={"apple-touch-icon.png": "46de939b6a9fa67bcf7ae1f56da0d1a4740cf01f2dc8b2fb41917d01b546b3ad", "drive.html": "f9f0b45a045e0df3cca4eedf103a205cbea70825fb66af2f049e85e2b73f4123", "drive.js": "b313407ab7edbc0e4d58eb36fe8964fc906c90dc482419d3f6281fef10fea669", "icon-192.png": "c42af1ba5aea0b19b46afed4658876599221dc6d5e704f47a70eb66baa30a15e", "icon-512.png": "c5c88938e1aee273fd8d42bc18256ac444a1877d44d46d6c1b1e6a24276fe58d", "index.html": "adaa19f1605526db69369711cd49acef62cd2e4ba1bc58bb26acc43a2c34162b", "manifest.json": "ebbb74618b173a6a82b04ba4b1eeb2c08ca81a983795e0c7fc01ba09958b579f"};
const CACHE='essenthiam-life:5.1.2:'+self.registration.scope+':adaa19f1605526db';
const assets=new Map(Object.keys(HASHES).map(name=>[new URL(name,self.registration.scope).href,name]));
async function checked(url,name){
 const r=await fetch(url,{cache:'no-store',redirect:'error',credentials:'omit'});
 if(r.status!==200)throw Error('Archivo no disponible');
 const hash=await crypto.subtle.digest('SHA-256',await r.clone().arrayBuffer());
 const hex=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('');
 if(hex!==HASHES[name])throw Error('Actualización incompleta');
 return r
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const files=await Promise.all([...assets].map(async([url,name])=>[url,await checked(url,name)]));
 const c=await caches.open(CACHE);
 await Promise.all(files.map(([url,r])=>c.put(url,r)));
 // Do not force a reload or discard pending edits in older windows.
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||req.headers.has('range'))return;
 const url=new URL(req.url);
 if(req.mode==='navigate'&&url.pathname===new URL(self.registration.scope).pathname&&url.origin===self.location.origin)url.pathname+='index.html';
 if(req.mode==='navigate')url.search='';
 if(!assets.has(url.href))return;
 event.respondWith((async()=>{
  const c=await caches.open(CACHE),hit=await c.match(url.href);
  if(hit)return hit;
  const verified=await checked(url.href,assets.get(url.href));
  try{await c.put(url.href,verified.clone())}catch{}
  return verified
 })());
});
