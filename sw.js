const CACHE='essenthiam-faith-beta-500alpha21';
const ASSETS=['./index.html','./connected-config.js','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS).then(()=>self.skipWaiting()))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('essenthiam-faith-beta-')&&k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
 e.respondWith(fetch(e.request).catch(async()=>{const hit=await caches.match(e.request);return hit||(e.request.mode==='navigate'?await caches.match('./index.html'):Response.error());}));
});
