"use strict";
function battleBar(){
 let stage=Math.max(0,g.stage);
 return `<div class="sailstats"><strong>${'해랑'}</strong><span class="stat life">${icon('heart')}${g.hp}/${g.max}</span><span class="stat">${icon('coin')}${g.coins}</span></div>
 <div class="progress">${g.b.boon?'<button data-do="rules:3" class="quizStatus '+(g.b.boon>0?'good':'bad')+'">'+(g.b.boon>0?'축복 +1':'쇠약 −1')+'</button>':'<span>'+placeAt(stage)+'</span>'}<b>${floorAt(stage)}층</b><em>${g.b.turn}턴</em></div>
 <nav class="nav"><button data-do="help" aria-label="전투 도움말"><b class="hintMark">?</b></button><button data-do="book" aria-label="정령 도감">${icon('book')}</button><button data-do="route" aria-label="항로 보기">${icon('map')}<span>항로</span></button><button data-do="deck" aria-label="덱 보기">${icon('deck')}${g.deck.length}</button><button data-do="settings" aria-label="설정">${icon('gear')}</button></nav>`
}
function pileButtons(){
 return ['draw','discard'].map((id,i)=>'<button class="pile" data-do="'+id+'" aria-label="'+(i?'버린 카드 ':'뽑을 카드 ')+g.b[id].length+'"><span>'+icon(i?'wave':'star')+'</span><b>'+g.b[id].length+'</b></button>').join('')
}
glyphs.quiz='<path d="M10 14A10 10 0 1 1 26 21Q20 24 20 28" stroke-width="5"/><circle cx="20" cy="35" r="2" fill="currentColor"/>';
glyphs.fight='<path d="M5 6 16 11Q20 9 24 11L35 6 33 18Q39 30 24 35L20 37 16 35Q1 30 7 18Z" fill="currentColor"/><path d="M10 19 17 22 15 25 10 23ZM30 19 23 22 25 25 30 23Z" stroke="none" fill="#f7e5bf"/><path d="M17 30l3-2 3 2" stroke="#f7e5bf" stroke-width="2"/>';
glyphs.elite='<path d="m4 4 10 10 6-8 6 8L36 4 34 19 38 23 31 25 30 31 20 37 10 31 9 25 2 23 6 19Z" fill="currentColor"/><path d="m10 19 6 3M30 19l-6 3M15 30l3-3 2 2 2-2 3 3" stroke="#f5dfb6" stroke-width="2.5"/>';
let marked='',legendOpen=false;
function mapLegend(){
 return '<aside class="legend '+(legendOpen?'expanded':'')+'"><button class="lhead" data-do="legend" aria-expanded="'+legendOpen+'">'+compassArt()+'범례</button><div>'+['quiz','shop','cache','rest','fight','elite','boss'].map(t=>'<button data-do="symbol:'+t+'" aria-pressed="'+(marked===t)+'">'+medallion(t)+types[t][0]+'</button>').join('')+'</div></aside>'
}
function toggleLegend(){
 const box=document.querySelector('.legend');legendOpen=!legendOpen;box.classList.toggle('expanded',legendOpen);
 box.querySelector('.lhead').setAttribute('aria-expanded',legendOpen);
}
function highlightStops(t){
 if(t!==null){marked=t===marked?'':t;sound('tap')}
 document.querySelectorAll('.legend [data-do^="symbol:"]').forEach(e=>e.setAttribute('aria-pressed',e.dataset.do==='symbol:'+marked));
 document.querySelectorAll('#chart .stop').forEach(e=>e.classList.toggle('found',!!marked&&e.classList.contains('pin-'+marked)));
 if(t&&legendOpen&&matchMedia('(max-width:760px),(max-height:520px)').matches)toggleLegend()
}
function castCard(i){
 const el=$('hand').children[i];
 if(!el||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 let r=el.getBoundingClientRect(),clone=el.cloneNode(true);
 clone.removeAttribute('data-do');clone.setAttribute('inert','');
 clone.style.cssText='position:fixed;pointer-events:none;z-index:7;left:'+r.x+'px;top:'+r.y+'px;width:'+r.width+'px;height:'+r.height+'px';
 $('game').append(clone);
 clone.animate([{opacity:.93},{transform:'translateY(-11vh) scale(.9)',offset:.43,filter:'brightness(1.5)'},{opacity:0,transform:'translate(8vw,-23vh) rotate(13deg) scale(.38)',filter:'brightness(2)'}],{duration:320,easing:'ease-out',fill:'both'}).onfinish=()=>clone.remove();
}
(()=>{
 let drag=null,ignore=false;
 const hand=document.getElementById('hand');
 function end(cancel=false){
  if(!drag)return;
  let d=drag;drag=null;document.getElementById("readCard").hidden=true;
  scheduleAutoEnd();
  clearTimeout(d.timer);
  d.el.classList.remove('peek','pull');d.el.style.removeProperty('--dx');d.el.style.removeProperty('--dy');
  hand.classList.remove('aiming','release');
  if(d.moved||d.peek||cancel){
    ignore=true;setTimeout(()=>ignore=false,320);
    if(d.multi){
      if(!cancel&&d.ok&&d.el.isConnected&&$('veil').hidden)requestPlay(+d.el.dataset.do.split(':')[1],d.ix);
      else clearTarget();
      return
    }
    if(!cancel&&d.ok&&d.el.isConnected&&$('veil').hidden&&!locked&&g.phase==='battle')act(d.el.dataset.do);
  }
 }
 document.addEventListener('pointerdown',e=>{
  if(!e.isPrimary)return;
  ignore=false;
  const el=e.target.closest('#hand .card');
  if(bookPanel.open||!el||el.disabled||locked||e.button!==0||drag)return;
  el.setPointerCapture(e.pointerId);
  stopAutoEnd();
  drag={el,id:e.pointerId,x:e.clientX,y:e.clientY};
  drag.timer=setTimeout(()=>{if(drag&&!drag.moved){drag.peek=true;readHandCard(el);el.classList.add('peek');sound('tap')}},350)
 });
 hand.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  // Once the description is open this gesture only reads. Sliding the finger must not play the card.
  if(drag.peek||drag.el.hasAttribute('aria-disabled'))return;
  let d=drag,x=e.clientX-d.x,y=e.clientY-d.y;
  if(!d.moved&&Math.hypot(x,y)<10)return;
  d.moved=true;document.getElementById("readCard").hidden=true;clearTimeout(d.timer);
  d.ok=y<-Math.min(68,innerHeight*.095)&&e.clientX>=0&&e.clientX<=innerWidth;
  aimAt(d,e);
  if(d.multi)return;
  d.el.classList.add('pull');d.el.style.setProperty('--dx',x+'px');d.el.style.setProperty('--dy',y+'px');
  hand.classList.add('aiming');hand.classList.toggle('release',d.ok)
 });
 document.addEventListener('pointerup',e=>{if(drag?.id===e.pointerId)end()});
 document.addEventListener('pointercancel',()=>end(true));
 window.addEventListener('blur',()=>end(true));
 hand.addEventListener('contextmenu',e=>e.preventDefault());
 document.addEventListener('click',e=>{if(ignore&&e.detail){e.stopImmediatePropagation();e.preventDefault();ignore=false}},true);
 document.addEventListener('keydown',e=>{if(drag){e.preventDefault();e.stopImmediatePropagation();if(e.key==='Escape')end(true)}},true)
})();
