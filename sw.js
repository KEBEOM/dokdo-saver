"use strict";
// Keeps the game playable when classroom Wi-Fi drops. Pages come from the network first, so updates arrive at once.
const VERSION='30',CACHE='dokdo-'+VERSION;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('dokdo-')&&k!==CACHE)await caches.delete(k);
 await self.clients.claim()
})()));
const keep=async(req,res)=>{if(res.status===200)try{await (await caches.open(CACHE)).put(req,res.clone())}catch{}return res};
async function page(req){
 const box=await caches.open(CACHE),old=await box.match(req,{ignoreSearch:true})||(/\/(index\.html)?$/.test(new URL(req.url).pathname)?await box.match('./'):null);
 const fresh=fetch(req).then(r=>keep(req.url.split(/[?#]/)[0],r));
 if(!old)return fresh;
 return Promise.race([fresh.catch(()=>old),new Promise(ok=>setTimeout(ok,4000,old))])
}
self.addEventListener('fetch',e=>{
 const req=e.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==location.origin||!url.href.startsWith(self.registration.scope))return;
 if(req.mode==='navigate'){e.respondWith(page(req));return}
 if(url.searchParams.has('v')||/\.(webp|mp3|woff|png)$/.test(url.pathname))
  e.respondWith(caches.open(CACHE).then(c=>c.match(req.url)).then(hit=>hit||fetch(req).then(r=>keep(req.url,r))))
});
