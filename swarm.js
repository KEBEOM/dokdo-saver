"use strict";
// Battle data stays in g.b.pack. Selection is transient and never spends energy.
const hatchlings=[
 ['콩집게',18,[4,0,7],['톡 집기','집게 방패','돌진'],1,'집게 방패로 방어를 5 얻고, 다음 턴에 돌진해요.'],
 ['솜괭이',13,[4,5,6],['쌍부리','날개치기','쌍부리'],2,'쌍부리는 두 번 물어요. 두 타격의 합만큼 방어를 준비하세요.'],
 ['이슬송이',12,[3,0,5],['꽃씨탄','이슬 나눔','줄기 채찍'],3,'두 번째 턴부터 세 턴마다 아직 정화되지 않은 동료들의 어둠을 4씩 늘려요.'],
 ['먹방울',14,[3,4,5],['먹물 방울','촉수치기','물총'],6,'먹물 방울에 체력이 줄면 다음 턴에 직접 정화량이 2씩 줄어요. 만조로 씻어낼 수 있어요.'],
 ['가시복실',15,[3,0,7],['물방울','가시 팽창','몸통박치기'],8,'가시 팽창으로 방어를 5 얻어요. 방어가 남아 있을 때 직접 정화하면 가시 피해 2를 받아요.','복어','독도 주변 바다에서 볼 수 있는 물고기예요. 위협을 느끼면 몸을 부풀려요.'],
 ['금꼬리',17,[0,9,4],['물살 모으기','급류 돌진','꼬리치기'],2,'첫 턴에 방어를 5 쌓고 다음 턴에 세게 돌진해요.','방어','날렵한 몸과 노란 꼬리를 가진 바닷물고기예요. 독도 주변 바다에서 볼 수 있어요.'],
 ['노을잠이',11,[6,3,3],['삼단 찌르기','바람침','바람침'],2,'삼단 찌르기로 세 번 연속 공격해요. 어둠이 적으니 먼저 정화해 보세요.','된장잠자리','황갈색 몸을 가진 잠자리예요. 바다를 가로지를 만큼 먼 거리를 날 수 있어요.'],
 ['꽃비나래',12,[2,0,4],['날갯가루','비단 장막','꽃잎바람'],3,'비단 장막으로 자기편 모두에게 방어를 3씩 더해요.','작은멋쟁이나비','독도에서 관찰된 나비예요. 주황빛 날개 끝에 검은색과 흰색 무늬가 있어요.']
];
function addPackData(){
 for(const [name,hp,cycle,actions,base,tip,species,bio] of hatchlings){
  beasts.push([name,hp,cycle]);moves.push(actions);eco.push([species||eco[base][0],actions[[1,3,8].includes(base)?1:0],bio||eco[base][2],tip])
 }
}
function formation(j,i){
 if(g.foes){const ids=g.foes[j]?.[i];return ids?.length>1?ids:null}
 const row=g.route[j];
 if(row?.[i]!=='fight')return null;
 if(j===0&&i===1)return [9,13];
 if(j===1&&i===row.lastIndexOf('fight'))return [10,15,16];
 if(j===3&&g.squads?.[3]&&!g.squads?.[6])return [11,15];
 if(j===5&&i===row.indexOf('fight')&&g.squads?.[5])return [12,14,13];
 if(j===6&&g.squads?.[6])return [16,10,11];
 return null
}
function deployPack(){
 let b=g.b,ids=formation(g.stage,g.path[g.stage]??0);
 if(!ids)return;
 b.pack=ids.map(id=>{
  const max=Math.round((beasts[id][1]+Math.floor(g.stage*1.65))*(g.hard?1.13:1)*foeScale());
  return {id,hp:max,max,armor:0,weak:0,poison:b.poison}
 });
 b.id=ids[0];b.poison=0;
}
function plans(f){
 const id=f.id,b=g.b,slot=(b.turn-1)%3;
 if(dotDue(f)>=f.hp)return {name:'지속 정화',skip:true,d:0};
 let d=beasts[id][2][slot],heal=id===11&&!d,shield=(id===9||id===13||id===14)&&!d,team=id===16&&!d;
 let strikes=id===15&&slot===0?3:id===10&&slot!==1?2:1,ink=id===12&&!slot;
 const effect=extraMove(f,slot);
 if(effect?.repeat)strikes=effect.repeat;
 if(d)d+=(effect?.bonus||0)+(g.lap||0)+Math.floor(g.stage/3)+(g.hard?1:0)+Math.floor((b.turn-1)/4);
 if(d&&f.weak)d=Math.max(1,Math.floor(d*.65));
 if(strikes>1)d=Math.max(1,Math.round(d/strikes))*strikes;
 return {effect,name:effect?.name||moves[id][slot],d,shield,heal,strikes,ink,team}
}
function packRound(){
 const b=g.b,queue=[],foes=b.pack;
 b.ink=0;
 const actions=foes.map(plans);
 foes.forEach((f,i)=>{
  if(!f.hp)return;
  if(dotDue(f)){
   const amount=resolveDots(f);
   queue.push({i,poison:amount,dead:!f.hp})
  }
  f.armor=0
 });
 if(b.pollen&&foes.some(f=>f.hp)){
  b.pollen--;const tick=loseHealth(2);queue.push({tick});
  if(!g.hp)return queue
 }
 for(const [i,f] of foes.entries()){
  if(!f.hp)continue;
  const a=actions[i],e={i,...a};
  if(a.heal){
   e.healed=foes.map(o=>{
    const n=o.hp?Math.min(4,o.max-o.hp):0;o.hp+=n;return n
   })
  }else if(a.team)foes.forEach(o=>{if(o.hp)o.armor+=3});
  else if(a.shield)f.armor+=5;
  else{
   e.hits=strikesAgainstHero(a.d/a.strikes,a.strikes);
   if(a.ink&&e.hits.some(h=>h.loss))b.ink=1;
   if(g.hp)afterImpact(f,a,e.hits.reduce((v,h)=>v+h.loss,0),e);
   if(has(8)&&e.hits.length===a.strikes&&e.hits.every(h=>h.blocked===h.per)){
    fire(8);e.counter=Math.min(5,f.hp);hurt(5,f);e.dead=!f.hp
   }
  }
  queue.push(e);
  f.weak=Math.max(0,f.weak-1);
  if(!g.hp){b.id=f.id;return queue}
 }
 if(!foes.some(f=>f.hp))victory();
 else{b.discard.push(...b.hand);b.hand=[];b.turn++;beginTurn()}
 return queue
}
function packText(f){
 let a=plans(f);
 return a.skip?'지속 정화 예정':a.heal?'전체 어둠 +4':a.shield?'방어 +5':a.team?'전체 방어 +3':a.name+' '+(a.strikes>1?a.d/a.strikes+'×'+a.strikes:a.d)
}
const hasAim=(b,c)=>!!b.pack&&b.pack.filter(f=>f.hp).length>1&&[0,2,3,5,7,8,11,13,15,16,18,20,21,23].includes(c%CARD_COUNT);
let aiming=-1;
function opponentList(){
 const b=g.b;
 $('foe').hidden=!!b.pack;$('game').dataset.size=b.pack?.length||1;
 if(!b.pack){$('mobLine').innerHTML='';actor(false);return}
 $('mobLine').innerHTML=b.pack.map((f,i)=>{
  if(!f.hp)return '';
  const a=plans(f),name=beasts[f.id][0],info=[f.armor?(f.id===13?'가시 2 · 방어 ':'방어 ')+f.armor:'',f.weak?'약화 '+f.weak:'',dotDue(f)?'지속 '+dotDue(f):''].filter(Boolean).join(' · ');
  return `<button id="mob${i}" data-do="target:${i}" class="minor pos${i} species${f.id}" aria-label="${name} 어둠 ${f.hp}, ${packText(f)}">
    <span class="tell ${a.d?'':'buff'}" title="${packText(f)}">${a.skip?'정화 예정':icon(a.shield||a.team?'shield':a.heal?'heart':'sword')+'<span>'+a.name+'</span><strong>'+(a.strikes>1?a.d/a.strikes+'×'+a.strikes:a.d|| (a.heal?'+4':a.team?'+3':'+5'))+'</strong>'}</span>
    <span class="unit"><img draggable="false" src="s${f.id}.webp" alt=""></span>
    <span class="miniStatus"><span class="lifeBar"><i style="width:${f.hp/f.max*100}%"></i><b>어둠 ${f.hp}/${f.max}</b></span><b>${name}</b><small>${info}</small></span>
  </button>`
 }).join('');
 updateHint()
}
function updateHint(){
 const b=g.b;if(!b.pack)return;
 const foes=b.pack.filter(f=>f.hp>0);
 const incoming=foes.reduce((n,o)=>n+plans(o).d,0);
 const label=aiming>=0?cards[b.hand[aiming]%CARD_COUNT][0]+' · 정화 대상 선택':('적 '+foes.length+' · 총 공격 '+incoming);
 $('squadNote').innerHTML=label+(aiming>=0?' <b>취소 ×</b>':'');
 $('squadNote').dataset.do=aiming>=0?'cancel':'summary';
 $('squadNote').classList.toggle('active',aiming>=0)
}
function packInfo(i){
 const b=g.b;
 const living=b.pack.filter(f=>f.hp);
 const line=f=>'<div class="packrow"><img src="s'+f.id+'.webp" alt=""><div><b>'+beasts[f.id][0]+' · '+packText(f)+'</b><small>'+(plans(f).effect?.tip||eco[f.id][3])+'</small>'+dotInfo(f)+'</div></div>';
 modal(i==null?'적의 다음 행동':beasts[b.pack[i].id][0],(i==null?living:[b.pack[i]]).map(line).join('')+'<p>방어는 적의 공격 순서대로 소모돼요.<br>'+tideHint(b)+'</p>'+row(btn('상태 효과','rules:3'),btn('전투로','close','gold')),false,true)
}
function atMob(i){
 const r=$('mob'+i).getBoundingClientRect(),z=$('field').getBoundingClientRect();
 return [(r.left+r.width/2-z.left)*100/z.width,(r.top+r.height*.55-z.top)*100/z.height]
}
function mobImpact(i,label,col,dead=false,beat=false){
 const unit=$('mob'+i);if(!unit)return;
 let [x,y]=atMob(i);
 const text=document.createElement('b');text.className='float minorHit'+(beat?' beat':'');text.style.cssText='left:'+x+'%;top:'+(y-15)+'%;color:'+col;text.textContent=label;
 $('fx').append(text);setTimeout(()=>text.remove(),850);
 burst(x,y,col,8);
 if(dead){
  const ghost=unit.querySelector('.unit img').cloneNode();
  ghost.className='vanish';ghost.style.cssText='position:absolute;left:'+x+'%;top:'+y+'%;width:'+unit.clientWidth+'px;height:'+unit.clientHeight+'px;object-fit:contain;translate:-50% -50%';
  $('fx').append(ghost);setTimeout(()=>ghost.remove(),430);unit.style.visibility='hidden'
 }else motion('mob'+i,'hurt')
}
function playQueue(list){
 let t=0;
 for(const e of list){
  if(e.tick){setTimeout(()=>impact('hero',e.tick.revive?'부활!':e.tick.loss?'꽃가루 −'+e.tick.loss:'흡수!','#ff9acc'),t);t+=340;continue}
  setTimeout(()=>{
   const el=$('mob'+e.i);if(!el)return;
   let [x,y]=atMob(e.i);
   if(e.poison)return mobImpact(e.i,'지속 정화 '+e.poison,'#acffab',e.dead);
   const species=g.b.pack[e.i].id,id=hatchlings[species-9][4];
   sound('foe',{id:species>=13?species:id});
   if(e.heal||e.shield||e.team){
    sound(e.heal?'heal':'guard');
    if(e.team)g.b.pack.forEach((o,k)=>{if($('mob'+k)?.style.visibility==='')mobImpact(k,'방어 +3','#9deaff')});
    else if(e.shield)mobImpact(e.i,'방어 +5','#9deaff');
    else e.healed.forEach((v,j)=>{if(v)mobImpact(j,'어둠 +'+v,'#81ffc0')});
    return
   }
   const z=$('field').getBoundingClientRect(),h=$('hero').getBoundingClientRect();
   let dx=h.left+h.width*.5-z.left-x*z.width/100,dy=h.top+h.height*.5-z.top-y*z.height/100;
   e.hits.forEach((hit,k)=>{
    setTimeout(()=>{
     motion('mob'+e.i,'rush');
     fxNode('<svg viewBox="0 0 100 100">'+(aquaticFX[species]||motifs[id])+'</svg>','missile',x,y,300,[{transform:'scale(.6)'},{transform:'translate('+dx*.5+'px,'+(dy*.5-42)+'px)'},{transform:'translate('+dx+'px,'+dy+'px) scale(.9)'}],0)
    },k*beatMs);
    setTimeout(()=>{heroBeat(hit);burst(18,51,'#ffd4a1',6);
     if(e.drained&&k===e.hits.length-1)mobImpact(e.i,'흡수 +'+e.drained,'#edb1ff');
     if(e.counter&&k===e.hits.length-1)mobImpact(e.i,'정화 '+e.counter,'#84fff2',e.dead)
    },280+beatMs*k)
   });
  },t);t+=e.poison?235:480+beatMs*((e.hits?.length||1)-1)
 }
 finishDelay(t+240)
}
function chooseCard(i){
 const b=g.b;if(!hasAim(b,b.hand[i])||cards[b.hand[i]%CARD_COUNT][2]>b.energy)return;
 if(i===aiming){clearTarget();sound('close');return}
 stopAutoEnd();aiming=i;sound('flip');
 $('game').classList.add('targeting');
 [...$('hand').children].forEach((el,j)=>el.classList.toggle('chosen',i===j));updateHint();if(lesson)coach()
}
function clearTarget(){
 aiming=-1;$('game').classList.remove('targeting','tracking');
 $('hand').querySelector('.chosen')?.classList.remove('chosen');
 $('mobLine').querySelector('.focused')?.classList.remove('focused');
 $('aimPath').innerHTML='';
 if(g.b.pack)updateHint();if(lesson)coach();
 scheduleAutoEnd()
}
function requestPlay(i,ix){
 const b=g.b;
 if(!b.pack||!b.pack[ix]?.hp||b.hand[i]==null||locked||g.phase!=='battle')return;
 clearTarget();act('cast:'+i+','+ix)
}
function aimAt(d,e){
 const cardIndex=+d.el.dataset.do.split(':')[1];
 if(!hasAim(g.b,g.b.hand[cardIndex]))return;
 if(aiming!==cardIndex)chooseCard(cardIndex);
 $('game').classList.add('tracking');
 const z=$('game').getBoundingClientRect(),x=e.clientX-z.left,y=e.clientY-z.top;
 let nearest=null,best=Infinity;
 for(const el of $('mobLine').children){
  const r=el.getBoundingClientRect();
  const rx=e.clientX-r.left-r.width/2,ry=e.clientY-r.top-r.height/2;
  let distance=Math.hypot(rx/r.width,ry/r.height);
  if(Math.abs(rx)<r.width*.57&&ry>=-r.height*.55-24&&ry<=r.height*.55+33&&distance<best){best=distance;nearest=el}
  el.classList.remove('focused')
 }
 d.ix=nearest?+nearest.dataset.do.split(':')[1]:null;
 if(nearest)nearest.classList.add('focused');
 const col=nearest?'#ff795c':'#fff4cc';
 const dx=x-d.x,dy=y-d.y,mx=d.x+dx*.5+dy*.22,my=d.y+dy*.5-dx*.22;
 const angle=Math.atan2(y-my,x-mx)*180/Math.PI;
 $('aimPath').innerHTML='<path d="M'+d.x+' '+d.y+' Q'+mx+' '+my+' '+x+' '+y+'" stroke="'+col+'" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 12" fill="none"/><path d="M0 0 -29 -13 -23 0 -29 13Z" transform="translate('+x+' '+y+') rotate('+angle+')" fill="'+col+'" stroke="#341923" stroke-width="2"/>';
 d.ok=!!nearest;d.multi=true
}
const aquaticFX={
 13:'<g fill="#57dfff" stroke="#d0ffff" stroke-width="4"><circle cx="41" cy="52" r="29"/><circle cx="75" cy="20" r="11"/><circle cx="81" cy="70" r="7"/><path d="M20 50Q26 34 39 33" fill="none" stroke-width="7"/></g>',
 14:'<path d="M1 56 62 13 49 37 98 23 57 57 95 65 32 72Z" fill="#47c8ff" stroke="#cdffff" stroke-width="4"/><path d="M3 55 72 40 39 55Z" fill="#ffdc58"/>',
 15:'<path d="m2 50 63-26-12 15 43 11-43 11 12 15z" fill="#ffbf47" stroke="#fff0a8" stroke-width="3"/><path d="M8 50 76 48 37 55Z" fill="#fff"/>',
 16:'<g fill="#ff8769" stroke="#fff1c1" stroke-width="3">'+[0,72,144,216,288].map(a=>'<ellipse cx="50" cy="25" rx="13" ry="20" transform="rotate('+a+' 50 50)"/>').join('')+'<circle cx="50" cy="50" r="13" fill="#ffce47"/></g>'
};
