const CACHE="clj-home-v2";
const HOME=new URL("./index.html",self.registration.scope).href;
self.addEventListener("install",event=>{
 event.waitUntil(caches.open(CACHE).then(c=>c.addAll(["./index.html","./manifest.json","./icon-192.png","./icon-512.png"])).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("clj-home-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",event=>{
 if(event.request.method!=="GET"||new URL(event.request.url).origin!==self.location.origin)return;
 if(event.request.mode==="navigate"){
 event.respondWith((async()=>{
 const c=await caches.open(CACHE);
 try{const response=await fetch(event.request);if(response.ok)await c.put(HOME,response.clone());return response;}
 catch(e){return (await c.match(HOME))||Response.error();}
 })());
 }else if(["manifest.json","icon-192.png","icon-512.png"].some(p=>event.request.url===new URL(p,self.registration.scope).href)){
 event.respondWith(fetch(event.request).catch(()=>caches.match(event.request)));
 }
});
