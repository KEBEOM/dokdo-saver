"use strict";
// Web version only. The offline HTML leaves this file out.
(()=>{
 if(!('serviceWorker' in navigator)||!/^https:|^http:\/\/(localhost|127\.)/.test(location.href))return;
 const version=new URL(document.currentScript.src).searchParams.get('v');
 const range=(a,n,b)=>Array.from({length:n},(_,i)=>a+i+b);
 const rest=['arena.webp','paper.webp',...range('s',18,'.webp'),...range('c',28,'.webp'),'media/surf.mp3','media/battle.mp3','media/shop.webp','media/rest.webp',...range('media/r',12,'.webp'),'media/guardian.mp3',...range('media/rescue',4,'.webp'),...range('media/story',4,'.webp')];
 addEventListener('load',()=>{
  navigator.serviceWorker.register('sw.js').catch(()=>{});
  // One quiet download at a time, after the title screen is ready.
  setTimeout(async()=>{
   if(navigator.connection?.saveData)return;
   await navigator.serviceWorker.ready;
   const box=await caches.open('dokdo-'+version).catch(()=>null);if(!box)return;
   // The first visit loads these before the worker takes over, so store them here.
   const first=performance.getEntriesByType('resource').map(r=>r.name).filter(u=>u.startsWith(new URL('./',location.href).href)&&!/sw\.js|web\.js/.test(u));
   for(const path of ['./','quiz.html','study.js?v='+version,...new Set(first),'web.js?v='+version,...rest]){
    try{if(!await box.match(path)){const r=await fetch(path,{priority:'low'});if(r.status===200)await box.put(path,r)}}catch{return}
    await new Promise(r=>setTimeout(r,120))
   }
  },3000)
 })
})();
