"use strict";
function battleBar(){
 let stage=Math.max(0,g.stage);
 return `<div class="sailstats"><strong>${'해랑'}</strong><span class="stat life">${icon('heart')}${g.hp}/${g.max}</span><span class="stat">${icon('coin')}${g.coins}</span></div>
 <div class="progress">${floorMark(stage)}${g.b.boon?'<button data-do="rules:3" class="quizStatus '+(g.b.boon>0?'good':'bad')+'">'+(g.b.boon>0?'축복 +1':'쇠약 −1')+'</button>':'<span>'+placeAt(stage)+'</span>'}<em>${g.b.turn}턴</em></div>
 <nav class="nav"><button data-do="help" aria-label="전투 도움말"><b class="hintMark">?</b></button><button data-do="book" aria-label="정령 도감">${icon('book')}</button><button data-do="route" aria-label="항로 보기">${icon('map')}<span>항로</span></button><button data-do="deck" aria-label="덱 보기">${icon('deck')}${g.deck.length}</button><button data-do="settings" aria-label="설정">${icon('gear')}</button></nav>`
}
function pileButtons(){
 return ['draw','discard'].map((id,i)=>'<button class="pile" data-do="'+id+'" aria-label="'+(i?'버린 카드 ':'뽑을 카드 ')+g.b[id].length+'"><span>'+icon(i?'wave':'star')+'</span><b>'+g.b[id].length+'</b></button>').join('')
}
glyphs.quiz='<path d="M10 14A10 10 0 1 1 26 21Q20 24 20 28" stroke-width="5"/><circle cx="20" cy="35" r="2" fill="currentColor"/>';
glyphs.fight='<g fill="currentColor" stroke="none"><path fill-rule="evenodd" d="M12 5Q20-.8 28 5L35 11Q36.5 12.5 37 20Q37 22.5 35 24L24 33L21 37Q20 38.6 19 37L16 33L5 24Q3 22.5 3 20Q3.5 12.5 5 11ZM8 13L16.8 17.4L15 20Q8.2 18 8 13ZM32 13L23.2 17.4L25 20Q31.8 18 32 13ZM15.7 23Q20 22 24.3 23L20 34Z"/></g>';
glyphs.elite='<g fill="currentColor" stroke="none"><path fill-rule="evenodd" d="M6 24C-1 22-1 9 10 6L7.8 13.5L13 10Q14 13 12 17L15 15H25L28 17Q26 13 27 10L32.2 13.5L30 6C41 9 41 22 34 24L30 32Q29.5 33 28 33H12Q10.5 33 10 32ZM10.6 19.6L18 22.6L16.7 25.2Q10.6 24.5 10.6 19.6ZM29.4 19.6L22 22.6L23.3 25.2Q29.4 24.5 29.4 19.6Z"/></g>';
glyphs.boss='<g fill="currentColor" stroke="none"><path fill-rule="evenodd" d="M6 14C11.5 2 28.5 2 34 14Q39 15 36 20C46 32 32 35 20 35C8 35-6 32 4 20Q1 15 6 14ZM10 14L17.2 17.4L16 19.4Q10 18.2 10 14ZM30 14L22.8 17.4L24 19.4Q30 18.2 30 14ZM20 20C9 20 10.5 34 20 28C29.5 34 31 20 20 20ZM16.8 22Q20 21.5 23.2 22Q23.3 23.6 20 26.7Q16.7 23.6 16.8 22ZM3.5 26.5Q6 23 10.7 22.4L11 24.6ZM36.5 26.5Q34 23 29.3 22.4L29 24.6Z"/></g>';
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
