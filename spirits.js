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
 const texts=['기력 +1','방어 +3','만조 정화 +4','정화력 +2','체력 +6','물결 +2','피해 막음','기력 +1','반격 정화','금화 +12','잔불 4','다시 일어남!'];
 const el=document.createElement('div');el.className='activated';
 el.innerHTML=queue.map(i=>'<span>'+relics[i][0]+' · '+texts[i]+'</span>').join('');
 $('sky').querySelector('.activated')?.remove();$('sky').append(el);setTimeout(()=>el.remove(),1600);
 if(queue.some(i=>[6,7,8,11].includes(i)))sound('relic')
}
function ailmentView(){
 const b=g.b;
 const tags=[b.ink?'먹물 · 정화 −2':'',b.pollen?'꽃가루 '+b.pollen+'턴':'',b.debt?'다음 턴 기력 −'+b.debt:''].filter(Boolean).map(t=>'<i>'+t+'</i>');
 if(b.regen?.length)tags.push('<i class="good">회복 +'+b.regen.reduce((n,r)=>n+r.rate,0)+' · '+Math.max(...b.regen.map(r=>r.left))+'턴</i>');
 return tags.length?'<button class="intent ailment" data-do="rules:3" aria-label="내게 걸린 효과">'+tags.join('')+'</button>':''
}
function intentView(a){
 let b=g.b,freeze=b.weak&&a.d;
 if(dotDue(b)>=b.hp)return '<button class="intent intentV" data-do="intent">행동 전에 풀려나요</button>';
 let data=[a.trait,a.rage&&a.effect?'격노 +3':'',freeze?'약화 '+b.weak+'턴':'',b.fury?'공격력 +'+b.fury:'',b.id===4&&b.armor?'가시 2':''].filter(Boolean);
 return '<button class="intent intentV" data-do="intent"><span>'+icon(a.d?'sword':a.r?'heart':'shield')+a.name+' <strong>'+(a.count>1?a.per+'×'+a.count:a.d||a.a||Math.min(a.r,b.max-b.hp+dotDue(b)))+'</strong></span>'+(data.length?'<small>'+data.join(' · ')+'</small>':'')+'</button>'
}
function explainMove(){
 const a=intent(),b=g.b,resolve=forecast(a);
 let details=[b.pollen?'꽃가루가 '+b.pollen+'턴 남았어요. 내 턴이 끝날 때 체력을 2 잃어요.':'',b.ink?'먹물이 묻어 이번 턴에는 직접 정화량이 2씩 줄어요.':'',b.weak?'적의 공격이 '+b.weak+'턴 동안 약해져요.':''].filter(Boolean).join(' ');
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
function showSupport(shield,heal){
 const caption=[heal?'체력 +'+heal:'',shield?'방어 +'+shield:''].filter(Boolean).join('\n');
 impact('hero',caption,heal?'#94ffc2':'#a4eeff',false,false,heal?'heal':'guard')
}
function enemyTurn(e){
 let pause=0;
 if(e.poison){showDots(e);pause=490}
 if(e.tick){setTimeout(()=>showHazard(e.tick,'flower'),pause);pause+=485}
 if(!e.skipped){if(pause)setTimeout(()=>enemyMove(e),pause);else enemyMove(e)}
 return pause
}
function enemyMove(e){
 const b=g.b,id=b.id===17?5:b.id,hue=b.id===17?'#d3adff':hues[id];

 sound('foe',{id});
 if(e.d){
  e.hits.forEach((hit,i)=>{
   const t=i*beatMs;
   setTimeout(()=>{motion('foe','rush');launch(id,0,(i-(e.count-1)/2)*7)},t);
   setTimeout(()=>{
    burst(24,51,hue);heroBeat(hit,e.effect,i===e.hits.length-1?e.status:'');
    if(id===1||id===2||id===5)arc(24,i%2?48:-14,hue,0)
   },t+318)
  });
  if(e.drained)setTimeout(()=>impact('foe','어둠 흡수 +'+e.drained,'#edb1ff',false,false,'drain'),330);
  if(e.retaliate)setTimeout(()=>{impact('foe','반격 정화 '+e.counter,'#8bfff1',false,false,'thorn');burst(76,49,'#9dfcfa');motion('foe','hurt')},520+(e.hits.length-1)*beatMs)
 }else{
  const col=e.r?'#86ffc6':'#80e0ff';
  sound(e.r?'heal':'guard');impact('foe',e.r?'어둠 +'+(e.restored??e.r):'방어 +'+e.a,e.r?'#edb1ff':col,false,false,e.r?'drain':'guard');
  fxNode('<svg viewBox="0 0 100 100">'+motifs[id]+'</svg>','boon',76,52,620,[{transform:'scale(.3)',opacity:0},{transform:'scale(1)',opacity:.92},{transform:'scale(1.4)',opacity:0}]);
  burst(76,55,col,13)
 }
}

// Each effect uses a symbol as well as a color. Text stays visible when motion is reduced.
const strikeSigns={
 ember:['#ffb16a','<path fill="#a2321a" stroke="#ffcc7c" stroke-width="2" d="M48 93C19 91 11 59 25 36Q26 54 36 54C33 28 58 25 50 3Q76 23 68 50Q78 44 79 30C99 68 75 96 48 93Z"/><path fill="#ffe6a2" d="M48 88Q25 80 41 60L45 70Q58 59 53 40Q80 75 48 88Z"/>'],
 rain:['#7fdaff','<path fill="#2479a9" stroke="#a8f2ff" stroke-width="2" d="M49 4C48 32 13 45 24 70C36 98 80 90 79 60Q77 45 49 4Z"/><path fill="none" stroke="#d4ffff" stroke-width="4" d="M34 57Q31 70 46 75M27 80Q-8 89 51 94Q109 89 75 80"/>'],
 wave:['#88fff3','<path fill="#176d81" stroke="currentColor" stroke-width="3" d="M3 78C42 79 28 9 65 17Q91 18 89 40Q64 22 60 48Q57 73 98 68Q59 101 3 78Z"/><path d="M14 77Q31 74 40 45Q58 11 82 30Q63 25 57 47Q49 76 14 77" fill="#e3ffff"/>'],
 bolt:['#e5baff','<path d="M59 3L17 57H46L33 98L87 39H56L74 3Z" stroke="#492557" stroke-width="5" fill="currentColor"/><path fill="white" d="M60 9L29 51H54L45 76L74 44H50Z"/>'],
 guard:['#88efff','<path fill="#174c60" stroke="currentColor" stroke-width="4" d="M50 6L89 22Q91 72 50 93Q9 72 11 22Z"/><path d="M50 14V82Q21 61 20 28Z" fill="currentColor"/><path d="M58 22L80 29L66 38L73 46L56 61" fill="none" stroke="white" stroke-width="3"/>'],
 thorn:['#ecce89','<path fill="#925337" stroke="currentColor" stroke-width="3" d="M9 85L15 28L36 57L54 3L63 49L95 33L71 82Z"/><path d="M17 80L47 67L52 29L60 67L83 49L67 78Z" fill="#ffe8a5"/>'],
 flower:['#ffafdb','<g fill="#ba5277" stroke="currentColor" stroke-width="3">'+Array.from({length:5},(_,i)=>'<path transform="rotate('+i*72+' 50 50)" d="M50 52Q19 9 45 6L50 12L56 5Q81 12 50 52Z"/>').join('')+'</g><circle cx="50" cy="50" r="10" fill="#ffe5a1"/>'],
 cost:['#ff9a87','<path d="M50 84L13 45C-4 14 32 0 50 27C69 0 104 14 87 45Z" fill="#a5342c" stroke="currentColor" stroke-width="4"/><path d="M61 11L38 51H57L43 82" fill="none" stroke="#ffe3b3" stroke-width="6"/>'],
 harm:['#ff9a85','<path d="M8 89L32 48L6 41L44 32L68 5L62 36L97 31L61 56L82 90L49 66Z" fill="#cb4936" stroke="currentColor" stroke-width="3"/><path d="M6 85L87 15L51 55Z" fill="#fff1be"/>'],
 heal:['#8ef4c2','<path d="M36 9H64V36H91V64H64V91H36V64H9V36H36Z" fill="#177e63" stroke="currentColor" stroke-width="4"/>'],
 drain:['#e4adff','<path d="M50 4C78 45 97 69 62 90C19 105 6 62 50 4Z" fill="#763c8b" stroke="currentColor" stroke-width="3"/><path fill="#f5e3ff" d="M33 56H45V42H55V56H69V66H55V80H45V66H33Z"/>'],
 slash:['#ffdfa0','<path d="M3 91L42 48L25 25L47 38L98 4L61 51L81 77L51 63Z" fill="#fff1cb" stroke="#b67831" stroke-width="3"/>']
};
function strikePoint(who){
 const el=$(who),field=$('field').getBoundingClientRect(),box=(el.querySelector('.unit')||el).getBoundingClientRect();
 return [100*(box.left+box.width*.5-field.left)/field.width,100*(box.top+box.height*.49-field.top)/field.height]
}
function strikeMark(x,y,kind){
 const [color,shape]=strikeSigns[kind]||strikeSigns.slash;
 const swirl=kind==='rain'||kind==='flower',flame=kind==='ember';
 fxNode('<svg viewBox="0 0 100 100" style="color:'+color+'">'+shape+'</svg>','sealFX '+kind,x,y,flame?560:390,[
  {transform:'scale(.25) rotate(-18deg)',opacity:0},
  {transform:'scale(1.12)',opacity:1,offset:.27},
  {transform:'translateY('+(flame?'-48%':'-15%')+') scale('+(swirl?1.25:.91)+') rotate('+(swirl?72:6)+'deg)',opacity:0}
 ]);
 if(flame||swirl||kind==='wave'){
  for(let i=0;i<8;i++){
   const dx=Math.cos(i*2.4)*(24+rand(41)),dy=flame?-34-rand(49):Math.sin(i*2.4)*50;
   fxNode('<i style="background:'+color+'"></i>','moteFX '+kind,x,y,400+rand(165),[
    {transform:'translate(0,0) scale(.2)',opacity:1},
    {transform:'translate('+dx*.7+'px,'+(dy*.44-8)+'px) scale(1.2)',opacity:1,offset:.43},
    {transform:'translate('+dx+'px,'+dy+'px) scale(.12)',opacity:0}
   ],i*12)
  }
 }
}
function strikeLabel(who,label,color,kind){
 const [x,y]=strikePoint(who),stage=$('fx');
 const rows=String(label).split('\n');
 const compact=who.startsWith('mob')&&g.b.pack?.length===3;
 const tag=document.createElement('div');
 tag.className='strikeLabel '+(compact?'tight ':'')+'on-'+who;
 const margin=compact?13:16;
 tag.style.left=Math.max(margin,Math.min(100-margin,x))+'%';
 tag.style.top=Math.max(17,Math.min(65,y-7))+'%';
 tag.style.color=color;
 for(const line of rows){
  const span=document.createElement('b');span.textContent=line;
  if(line.startsWith('침식'))span.style.color=strikeSigns.rain[0];
  else if(/^(방어|닻)/.test(line))span.style.color=strikeSigns.guard[0];
  else if(line.startsWith('부활'))span.style.color=strikeSigns.heal[0];
  tag.append(span)
 }
 stage.querySelectorAll('.on-'+who).forEach(old=>{
  if(old.classList.contains('earlier'))old.remove();else old.classList.add('earlier')
 });
 stage.append(tag);setTimeout(()=>tag.remove(),830);
 if(kind)strikeMark(x,y,kind);
 if(label.includes('부활')){strikeMark(x,y,'heal');sound('relic')}
}
function hitStyle(id,wave){
 if(wave||id===26)return 'wave';
 if(id===5||id===23)return 'bolt';
 if([11,15,18].includes(id))return 'ember';
 if([8,21].includes(id))return 'guard';
 if(id===13)return 'rain';
 if(id===20)return 'cost';
 return 'slash'
}
function hitCaption(h,wave){
 const lines=[];
 if(h.blocked)lines.push('방어 −'+h.blocked);
 if(h.loss)lines.push((wave?'만조 ':'')+'정화 '+h.loss);
 if(!lines.length)lines.push(h.hp?'정화 0':'정화 완료');
 if(wave&&!h.loss&&h.blocked)lines[0]='만조 · '+lines[0];
 return lines.join('\n')
}
function hitTaken(h,reason=''){
 const lines=[];
 if(h.blocked)lines.push('방어 −'+h.blocked);
 if(h.absorb)lines.push('닻으로 '+h.prevented+' 흡수');
 if(h.loss)lines.push((reason?reason+' ':'체력 ')+'−'+h.loss);
 if(h.revive)lines.push('부활 · 체력 18');
 return lines.join('\n')||'막음'
}
function showHazard(h,kind){
 const flower=kind==='flower';
 impact('hero',hitTaken(h,flower?'꽃가루':'가시'),strikeSigns[kind][0],false,false,kind);
 sound(flower?'pollen':h.loss?'spine':'parry');
 if(h.loss)motion('hero','hurt')
}
function showDots(e){
 const who=e.i==null?'foe':'mob'+e.i;
 const caption=[e.embers?'잔불 정화 '+e.embers:'',e.water?'침식 정화 '+e.water:'',e.expired?'잔불 종료':''].filter(Boolean).join('\n');
 const kind=e.embers?'ember':'rain',color=strikeSigns[kind][0];
 sound(kind);
 if(e.embers&&e.water){const [x,y]=strikePoint(who);strikeMark(x+3,y+3,'rain')}
 if(e.i!=null){
  const m=$(who);
  m.querySelector('.lifeBar i').style.width=e.remaining*100/e.max+'%';
  m.querySelector('.lifeBar b').textContent='어둠 '+e.remaining+'/'+e.max;
  mobImpact(e.i,caption,color,e.dead,false,kind)
 }else{
  $('foe').querySelector('.status').outerHTML=status(false,{hp:e.remaining,armor:e.oldArmor});
  impact('foe',caption,color,false,false,kind);motion('foe','hurt')
 }
}
