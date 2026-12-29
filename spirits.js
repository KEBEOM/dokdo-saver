"use strict";
function giftView(){
 const picks=[0,1,2].map(i=>'<button class="treasure" data-do="giftpick:'+i+'"><img src="media/r'+i+'.webp" alt=""><span><b>'+relics[i][0]+'</b><small>'+relics[i][1]+'</small></span></button>');
 modal('출항의 선물','<p>항해 내내 함께할 유물을 하나 고르세요.</p><div class="gifts">'+picks.join('')+'</div>'+row(btn('돌아가기','close'),btn('만조란?','tide')),true,true)
}
function relicLibrary(){
 modal('유물 도감','<div class="catalogue">'+relics.map(([name,desc],i)=>'<div class="treasure '+(has(i)?'owned':'')+'"><img src="media/r'+i+'.webp" alt=""><span><b>'+name+(has(i)?' ✓':'')+'</b><small>'+(i===11&&g.revived?'이번 항해에서 사용함':desc)+'</small></span></div>').join('')+'</div>'+row(btn('닫기','close')),true,true)
}
function showPulses(){
 const queue=pulses.splice(0);
 if(g.phase!=='battle')return;
 queue.forEach((i,n)=>{
  const target=$('sky').querySelector('[data-r="'+i+'"]');
  if(!target)return;
  target.classList.add('shining');
  target.style.animationDelay=n*.12+'s';
 });
 if(!queue.length)return;
 const texts=['기력 +1','방어 +3','만조 +4','정화력 +2','회복 +6','물결 +2','피해 흡수','기력 +1','반격 5','금화 +12','잔불 4','부활!'];
 const el=document.createElement('div');el.className='activated';
 el.innerHTML=queue.map(i=>'<span>'+relics[i][0]+' · '+texts[i]+'</span>').join('');
 $('sky').querySelector('.activated')?.remove();$('sky').append(el);setTimeout(()=>el.remove(),1600);
 if(queue.some(i=>[6,7,8,11].includes(i)))sound('relic')
}
function ailmentView(){
 const b=g.b;
 let text=[b.debt?'다음 기력 −'+b.debt:'',b.regen?.length?'재생':'',b.ink?'먹물 · 정화 −2':'',b.pollen?'꽃가루 '+b.pollen+'턴':''].filter(Boolean).join(' ');
 return text?'<button class="intent ailment" data-do="rules:3">'+text+'</button>':''
}
function intentView(a){
 let b=g.b,freeze=b.weak&&a.d;
 if(dotDue(b)>=b.hp)return '<button class="intent intentV" data-do="intent">지속 정화 예정</button>';
 let data=[a.trait,a.rage&&a.effect?'격노 +3':'',freeze?'약화 '+b.weak+'턴':'',b.fury?'힘 +'+b.fury:'',b.id===4&&b.armor?'가시 2':''].filter(Boolean);
 return '<button class="intent intentV" data-do="intent"><span>'+icon(a.d?'sword':a.r?'heart':'shield')+a.name+' <strong>'+(a.count>1?a.per+'×'+a.count:a.d||a.a||Math.min(a.r,b.max-b.hp+dotDue(b)))+'</strong></span>'+(data.length?'<small>'+data.join(' · ')+'</small>':'')+'</button>'
}
function explainMove(){
 const a=intent(),b=g.b,resolve=forecast(a);
 let details=[b.pollen?'꽃가루가 '+b.pollen+'턴 남았어요. 턴을 마칠 때 체력 2를 잃어요.':'',b.ink?'먹물 때문에 이번 턴 직접 정화량이 2씩 줄어요.':'',b.weak?'적의 공격이 '+b.weak+'턴 동안 약해져요.':''].filter(Boolean).join(' ');
 modal(a.name,'<div class="moveInfo"><img src="s'+b.id+'.webp" alt=""><div><b>'+beasts[b.id][0]+'</b><div>'+resolve+'</div></div></div><p>'+(a.effect?.tip||eco[b.id][3])+'</p>'+dotInfo(b)+(details?'<p class="effects">'+details+'</p>':'')+row(btn('상태 효과','rules:3'),btn('전투로','close','gold')),false,true)
}
const hues=['#ffe391','#ff9e60','#b2efff','#efa9ff','#a7ef73','#83e8ff','#d49bff','#ffe774','#ffb764'];
const motifs=[
 '',
 '<path d="M9 83Q-5 52 17 21L50 6 30 50 87 21Q77 66 53 77Z" fill="#d74529" stroke="#571c19" stroke-width="4"/><path d="m17 25 30-17-15 27m54-13L53 57l8-21" fill="#fff3ca"/>',
 '<path d="M1 60Q49 54 43 23 30 9 23 31 35 23 35 32T4 47Q52 38 14 71Q89 71 78 39T55 46Q85 25 55 56Z" fill="#e4fbff" stroke="#7bd6ff" stroke-width="2"/>',
 '<g fill="#e99ad2" stroke="#844d91" stroke-width="2">'+Array.from({length:8},(_,i)=>'<ellipse cx="50" cy="25" rx="11" ry="22" transform="rotate('+i*45+' 50 50)"/>').join('')+'<circle fill="#ffd67a" cx="50" cy="50" r="13"/></g>',
 '<path d="M8 82Q0 15 93 8 84 90 8 82" fill="#73b958" stroke="#175333" stroke-width="5"/><path d="M9 83 80 20M28 66 31 38M48 49 71 49" stroke="#d6ff89" fill="none" stroke-width="5"/>',
 '<path d="M4 76Q37 10 75 17T77 52Q67 28 58 52T94 64Q74 98 4 76" fill="#1ba9e8" stroke="#e2fdff" stroke-width="6"/>',
 '<path d="M50 2Q4 56 21 80T78 80Q93 58 50 2Z" fill="#251a4a" stroke="#9b70de" stroke-width="4"/><path d="M31 63Q39 44 46 39L40 63Z" fill="#b09adc"/>',
 '<path d="m50 2 14 32 35 5-26 23 7 35-30-18-30 18 7-35L1 39l35-5Z" fill="#ffcc42" stroke="#fff3bc" stroke-width="4"/>',
 '<path d="M11 62 2 45 17 36 20 14 41 18 58 4 68 18 91 22 86 45 98 61 82 72 80 91 60 87 45 98 30 86 11 82Z" fill="#cd7149" stroke="#512919" stroke-width="4"/><path d="M26 72Q-1 19 56 23T62 82Q27 83 35 53T65 56L51 60" stroke="#ffebb1" stroke-width="8" fill="none"/>'
];
function fxNode(html,cls,x,y,duration,frames,delay=0){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const o=document.createElement('div');o.className=cls;o.style.left=x+'%';o.style.top=y+'%';o.innerHTML=html;$('fx').prepend(o);
 const a=o.animate(frames,{duration,delay,fill:'both',easing:'ease-out'});a.onfinish=()=>o.remove()
}
function burst(x,y,hue,n=10){
 for(let i=0;i<n;i++){
 const a=2*Math.PI*i/n,d=30+Math.random()*65;
 fxNode('<i style="background:'+hue+';box-shadow:0 0 7px '+hue+'"></i>','streak',x,y,240+rand(150),[{transform:'rotate('+a+'rad) translateX(0)',opacity:1},{transform:'rotate('+a+'rad) translateX('+d+'px) scale(.1)',opacity:0}])
 }
}
function arc(x,angle,hue,delay,y=54){
 fxNode('<svg viewBox="0 0 240 120"><path d="M5 110Q78 14 235 8Q90 47 5 110" fill="'+hue+'"/><path d="M5 110Q90 9 235 8Q92 24 5 110" fill="white"/></svg>','arc',x,y,290,[{transform:'rotate('+angle+'deg) scale(.35)',opacity:0},{transform:'rotate('+angle+'deg) scale(1.05)',opacity:1,offset:.36},{transform:'rotate('+angle+'deg) scale(1.16)',opacity:0}],delay)
}
function playerArt(id){
 const color=id===5?'#de98ff':id===2?'#78fcff':'#ffbe71';
 arc(76,-17,color,35);if(id===3){arc(76,63,'#ffdc88',126);arc(76,7,'#ff7738',223)}
 setTimeout(()=>burst(76,52,color,9),120)
}
function launch(id,delay,offset){
 const image='<svg viewBox="0 0 100 100">'+motifs[id]+'</svg>';
 const high=id===2?-23:-8;
 fxNode(image,'missile m'+id,76,50+offset,370,[
 {transform:'translate(0,0) scale(.35) rotate(-20deg)',opacity:.1},
 {transform:'translate(-21vw,'+high+'vh) scale(1.1) rotate(15deg)',opacity:1,offset:.52},
 {transform:'translate(-52vw,0) scale(1) rotate('+(id===8?360:70)+'deg)',opacity:1,offset:.91},
 {transform:'translate(-52vw,0) scale(1.55)',opacity:0}
 ],delay)
}
function enemyTurn(e){
 const b=g.b,id=b.id===17?5:b.id,hue=b.id===17?'#d3adff':hues[id];
 if(e.poison)impact('foe','지속 정화 '+e.poison,'#acffbc');
 if(e.tick)impact('hero',e.tick.revive?'부활!':e.tick.loss?'꽃가루 −'+e.tick.loss:'꽃가루 흡수!','#ffa5ef');
 if(e.skipped)return;
 sound('foe',{id});
 if(e.d){
  e.hits.forEach((hit,i)=>{
   const t=i*beatMs;
   setTimeout(()=>{motion('foe','rush');launch(id,0,(i-(e.count-1)/2)*7)},t);
   setTimeout(()=>{
    burst(24,51,hue);heroBeat(hit);
    if(id===1||id===2||id===5)arc(24,i%2?48:-14,hue,0)
   },t+318)
  });
  if(e.drained)setTimeout(()=>impact('foe','흡수 +'+e.drained,'#edb1ff'),330);
  if(e.retaliate)setTimeout(()=>{impact('foe','정화 5','#8bfff1');burst(76,49,'#9dfcfa');motion('foe','hurt')},520+(e.hits.length-1)*beatMs)
 }else{
  const col=e.r?'#86ffc6':'#80e0ff';
  sound(e.r?'heal':'guard');impact('foe',e.r?'어둠 +'+(e.restored??e.r):'방어 +'+e.a,col);
  fxNode('<svg viewBox="0 0 100 100">'+motifs[id]+'</svg>','boon',76,52,620,[{transform:'scale(.3)',opacity:0},{transform:'scale(1)',opacity:.92},{transform:'scale(1.4)',opacity:0}]);
  burst(76,55,col,13)
 }
}
