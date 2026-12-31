"use strict";
// Only the original sixteen cards used the old +16 upgrade marker.
function upgradeSave(run){
 if(!run)return;
 migrateEmbers(run.b);
 if(run.cardVersion===16)return;
 for(const pack of [run.deck,run.offers,run.shop,run.b?.hand,run.b?.draw,run.b?.discard,run.b?.gone]){
  if(!Array.isArray(pack))continue;
  for(let i=0;i<pack.length;i++)if(pack[i]>=16)pack[i]+=CARD_COUNT-16
 }
 if(run.b&&run.keeper===2)run.b.power=Math.max(0,run.b.power-1);
 if(run.b&&run.keeper===5)run.b.surge=Math.max(0,run.b.surge-4);
 delete run.keeper;delete run.newCrew;
 run.cardVersion=16
}
function offerCards(n){
 const old=mix(Array.from({length:14},(_,i)=>i+2)),added=mix(Array.from({length:CARD_COUNT-16},(_,i)=>i+16));
 return mix([old.shift(),added.shift(),...mix([...old,...added]).slice(0,n-2)])
}
const living=b=>(b.pack||[b]).filter(f=>f.hp>0);
// The first application starts a three-action window. Adding strength cannot restart it.
const EMBER_LIMIT=3;
function clearEmbers(f){
 f.poison=0;f.emberTurns=0;f.emberFuel=0
}
function ignite(f,n,continuous=false){
 if(f.hp<=0||n<=0)return;
 f.emberTurns=f.poison?emberLeft(f):EMBER_LIMIT;
 f.poison=(f.poison||0)+n;
 if(continuous)f.emberFuel=(f.emberFuel||0)+n
}
function migrateEmbers(b){
 if(!b)return;
 for(const f of b.pack||[b]){
  if(!f.hp){clearEmbers(f);continue}
  if(b.lamp)ignite(f,b.lamp,true);
  if(f.poison>0){
   if(!Number.isInteger(f.emberTurns)||f.emberTurns<1||f.emberTurns>EMBER_LIMIT)f.emberTurns=EMBER_LIMIT
  }else clearEmbers(f)
 }
 delete b.lamp
}
function emberLeft(f){
 if(!f.poison)return 0;
 const cap=f.emberTurns??EMBER_LIMIT;
 return f.emberFuel?cap:Math.min(cap,f.poison)
}
const dotDue=f=>(f.poison||0)+(f.erosion||[]).reduce((sum,r)=>sum+r.rate,0);
function dotEvent(f){
 const oldArmor=f.armor,embers=Math.min(f.hp,f.poison||0);
 const poison=resolveDots(f);
 return {poison,embers,water:poison-embers,remaining:f.hp,max:f.max,oldArmor,dead:!f.hp,expired:embers>0&&!f.poison&&f.hp>0}
}
function dotName(f){
 const a=[];
 if(f.poison)a.push('잔불 '+f.poison+' · '+emberLeft(f)+'턴');
 if(f.erosion?.length)a.push('침식 '+f.erosion.reduce((sum,r)=>sum+r.rate,0));
 return a.join(' / ')
}
// Each status is its own chip, so a number never breaks away from its name.
function foeTags(f,armor=f.armor){
 const tags=[];
 if(armor)tags.push('방어 '+armor);
 if(armor&&[4,13].includes(f.id))tags.push('가시 2');
 if(f.weak)tags.push('약화 '+f.weak+'턴');
 if(f.poison)tags.push('잔불 '+f.poison+' · '+emberLeft(f)+'턴');
 if(f.erosion?.length)tags.push('침식 '+f.erosion.reduce((sum,r)=>sum+r.rate,0)+' · '+Math.max(...f.erosion.map(r=>r.left))+'턴');
 return tags.map(t=>'<i>'+t+'</i>').join('')
}
function resolveDots(f){
 const amount=Math.min(f.hp,dotDue(f));
 f.hp-=amount;
 if(f.poison>0){
  f.emberTurns=(f.emberTurns??EMBER_LIMIT)-1;
  if(!f.hp||f.emberTurns<=0)clearEmbers(f);
  else{
   f.poison=f.poison-1+(f.emberFuel||0);
   if(f.poison<=0)clearEmbers(f)
  }
 }
 f.erosion=(f.erosion||[]).filter(r=>--r.left>0);
 return amount
}
function emberSequence(f){
 return Array.from({length:emberLeft(f)},(_,i)=>f.poison+i*((f.emberFuel||0)-1)).join(' → ')
}
function dotInfo(f){
 const lines=[];
 if(f.poison){
  lines.push('잔불 '+emberLeft(f)+'턴 남음 · 이번 턴부터 '+emberSequence(f));
  if(f.emberFuel)lines.push('등대불로 매 턴 잔불 '+f.emberFuel+'씩 추가')
 }
 for(const r of f.erosion||[])lines.push('침식 '+r.left+'턴 남음 · 매 턴 '+r.rate);
 return lines.length?'<div class="dotRead">'+lines.join('<br>')+'<br>행동 전에 방어를 무시하고 '+Math.min(f.hp,dotDue(f))+' 피해</div>':''
}
// A charged meter is not yet high tide. Only the next turn's first play qualifies.
const tideOnly=c=>c%CARD_COUNT===5||c%CARD_COUNT===10;
const canUseTide=b=>b.tide===3&&b.tideReady===true;
const tideLocked=(b,c)=>tideOnly(c)&&!canUseTide(b);
function tideNotice(b){
 return b.tide===3?'충전 완료 · 다음 턴 첫 카드로 쓰세요.':'만조 전용 · 물결 3/3을 채운 다음 턴에 먼저 쓰세요.'
}
function finishHand(b){
 const keep=[];
 for(const c of b.hand){
  if(b.tide===3&&tideOnly(c))keep.push(c);
  else b.discard.push(c)
 }
 b.hand=keep;b.turn++;beginTurn()
}
// Determine variants only from saved combat state, never reroll an announced attack.
function extraMove(f,slot){
 const b=g.b;if(lesson)return null;
 const alt=((b.pattern||0)+Math.floor((b.turn-1)/beasts[f.id][2].length))%2;
 const drain={name:'그림자 흡수',label:'흡수',drain:true,tip:'줄어든 내 체력만큼 정령이 체력을 최대 8 회복해요. 방어로 막을 수 있어요.'};
 const frost={name:'찬물살',label:'한기',cold:true,tip:'내 체력이 줄면 다음 턴 기력이 1 줄어요. 방어로 막으세요.'};
 const rash={name:'가시꽃',label:'꽃가루',rash:true,tip:'내 체력이 줄면 다음 두 번의 내 턴이 끝날 때마다 체력을 2씩 잃어요. 조개결계나 만조로 없앨 수 있어요.'};
 const double={name:'겹물결',label:'2연타',repeat:2,tip:'두 번 연속 공격해요. 방어는 공격마다 줄어들어요.'};
 const charged={name:'밀어붙이기',label:'방어 비례',bonus:Math.floor(f.armor/2),tip:'남은 방어 2마다 공격이 1 강해져요. 공격 카드로 방어를 먼저 줄여 보세요.'};
 switch(f.id){
  case 1:if(slot===2)return charged;break;
  case 2:if(slot===3)return alt?double:frost;break;
  case 3:if(slot===3)return alt?drain:double;break;
  case 4:if(slot===3)return alt?rash:frost;break;
  case 5:if(slot===3)return charged;if(slot===4)return alt?frost:double;break;
  case 6:if(slot===3)return alt?drain:frost;break;
  case 7:if(slot===3)return alt?rash:drain;break;
  case 8:if(slot===3)return double;break;
  case 9:if(slot===2)return charged;break;
  case 10:if(slot===1&&alt)return frost;break;
  case 11:if(slot===2)return rash;break;
  case 12:if(slot===1)return drain;break;
  case 13:if(slot===2&&alt)return frost;break;
  case 14:if(slot===1)return charged;break;
  case 15:if(slot===2&&alt)return drain;break;
  case 16:if(slot===2)return rash;break;
  case 17:if(slot===3)return {...charged,name:'검은 해일'};if(slot===4)return alt?drain:frost;if(slot===5)return {...double,repeat:3,label:'3연타',name:'밤의 삼연파'}
 }
 return null
}
function afterImpact(f,a,loss,e){
 const effect=a.effect;if(!effect||!loss)return;
 if(effect.cold){g.b.cold=1;e.status='다음 기력 −1'}
 if(effect.rash){g.b.pollen=2;e.status='꽃가루 2턴'}
 if(effect.drain){e.drained=Math.min(loss,8,f.max-f.hp);f.hp+=e.drained}
}
function scenery(kind){
 return '<img class="shelter '+kind+'" src="media/'+kind+'.webp" alt="'+(kind==='shop'?'노을 진 선착장의 등불 켜진 매대':'등대가 보이는 해안의 모닥불')+'">'
}
let bookPosition=null;
function rememberBook(k,i){
 const p=$('veil').querySelector('.panel');
 bookPosition=k==='spec'&&p?{id:i,top:p.scrollTop}:null
}
function renderBestiary(){
 const ids=[1,2,3,4,6,7,8,9,10,11,12,13,14,15,16,5];
 if(g.lap||g.phase==='won'||suspended?.lap||suspended?.phase==='won')ids.push(17);
 modal('독도 정령 도감','<div class="bestiary">'+ids.map(id=>'<button data-do="spec:'+id+'"><img src="s'+id+'.webp" alt=""><b>'+beasts[id][0]+'</b><small>'+eco[id][0]+'</small></button>').join('')+'</div>'+row(btn('유물 도감','collection'),btn('닫기','close')),true,true);
 const p=$('veil').querySelector('.panel');
 if(p&&bookPosition){
  p.scrollTop=bookPosition.top;
  p.querySelector('[data-do="spec:'+bookPosition.id+'"]')?.focus({preventScroll:true})
 }
}
function spiritPage(id){
 const e=eco[id],shadow=id===17;
 const body='<img class="portrait" src="s'+id+'.webp" alt="'+beasts[id][0]+'"><div class="help"><div><b>'+(shadow?'강치가 남긴 껍데기':'실제 생물 · '+e[0])+'</b><br>'+e[2]+'</div><div><b>정령 기술 · '+e[1]+'</b><br>'+e[3]+'</div></div>';
 const source=shadow?'':'<p><a href="'+sourceFor(id)+'" target="_blank" rel="noopener">생태 자료 보기</a></p>';
 modal(beasts[id][0],body+source+'<div class="spiritNav">'+row(btn('전체 도감','book'),btn(!atHome&&g.phase==='battle'?'전투로':'닫기','close','gold'))+'</div>',false,true)
}
// Automatic save shares the v15 key. Manual slots are independent JSON snapshots.
// Compare saved snapshots as well as listening for storage changes in the other tab.
let slotNumber=0,autoProblem='',lastAutoRaw=null,overwriteRaw=null;
const slotKey=n=>n?'dokdo.manual.v1.'+n:key;
function autoHint(){
 return autoProblem==='conflict'?'다른 탭에서 기록이 바뀌어 자동 저장을 멈췄어요. 지금 항해를 수동 저장한 뒤 자동 저장 칸에서 최신 기록을 열어 주세요.':
 autoProblem?'자동 저장 실패 · 브라우저 저장 공간과 사이트 설정을 확인하세요.':'이 기기에서 지금 쓰는 브라우저에 저장돼요.'
}
function autoWarning(problem){
 const changed=autoProblem!==problem;autoProblem=problem;
 if(changed){
  const help=document.querySelector('.localTip'),flag=document.querySelector('.mapSave');
  if(help)help.textContent=autoHint();
  if(flag)flag.textContent=problem?'저장 확인':'저장하기';
 }
 if(changed&&problem)msg(autoHint())
}
function writeAuto(){
 if(!started)return;
 try{
  if(localStorage.getItem(key)!==lastAutoRaw){autoWarning('conflict');return}
  // Merely opening a menu or resuming an unchanged voyage must not reset its time.
  const snapshot={g,backup:suspended,muted};
  if(lastAutoRaw){
   let prior;
   try{prior=JSON.parse(lastAutoRaw)}catch{}
   if(prior?.time&&JSON.stringify({g:prior.g,backup:prior.backup,muted:prior.muted})===JSON.stringify(snapshot)){autoWarning('');return}
  }
  const raw=JSON.stringify({...snapshot,time:Date.now()});
  localStorage.setItem(key,raw);lastAutoRaw=raw;autoWarning('')
 }catch{autoWarning('error')}
}
if(typeof window!=='undefined')window.addEventListener('storage',e=>{
 if(e.key===key||e.key===null){
  try{if(localStorage.getItem(key)!==lastAutoRaw)autoWarning('conflict')}catch{autoWarning('error')}
 }
});
function validVoyage(run){
 if(!run?.b||typeof run.b!=='object')return false;
 const b=run.b,range=(v,n)=>Number.isInteger(v)&&v>=0&&v<n;
 const cardOK=i=>range(i,run.cardVersion===16?CARD_COUNT*2:32);
 const cardsOK=a=>Array.isArray(a)&&a.every(cardOK);
 const spirit=f=>f&&range(f.id,beasts.length)&&f.id>0&&Number.isFinite(f.hp)&&Number.isFinite(f.max)&&f.max>0&&
  (f.erosion==null||Array.isArray(f.erosion)&&f.erosion.every(x=>x&&Number.isFinite(x.rate)&&Number.isFinite(x.left)));
 const choices=a=>Array.isArray(a)&&a.length===3&&new Set(a).size===3&&a.every(i=>range(i,3));
 if(!Array.isArray(run.route)||run.route.length!==9||!run.route.every(row=>Array.isArray(row)&&row.length&&row.length<=3&&row.every(t=>Object.hasOwn(types,t)))||
   !Array.isArray(run.path)||!Number.isInteger(run.stage)||run.stage< -1||run.stage>=9||
   !Number.isFinite(run.hp)||!Number.isFinite(run.max)||!Number.isFinite(run.coins)||
   !Array.isArray(run.relic)||!run.relic.every(i=>range(i,relics.length))||
   !cardsOK(run.deck)||!run.deck.length||!cardsOK(b.hand)||!cardsOK(b.draw)||!cardsOK(b.discard)||
   !cardsOK(b.gone)||!spirit(b)||!Number.isInteger(b.turn)||b.turn<1||!Number.isFinite(b.energy)||
   (b.pack!=null&&(!Array.isArray(b.pack)||b.pack.length<2||b.pack.length>3||!b.pack.every(f=>spirit(f)&&f.id>=9&&f.id<=16)))||
   (b.regen!=null&&(!Array.isArray(b.regen)||!b.regen.every(x=>x&&Number.isFinite(x.rate)&&Number.isFinite(x.left)))))return false;
 if(run.links&&(!Array.isArray(run.links)||run.links.length!==8||!run.links.every((layer,j)=>Array.isArray(layer)&&layer.length===run.route[j].length&&layer.every(a=>Array.isArray(a)&&a.length&&a.every(i=>range(i,run.route[j+1].length))))))return false;
 const gridOK=(grid,ok)=>Array.isArray(grid)&&grid.length===run.route.length&&grid.every((row,j)=>Array.isArray(row)&&row.length===run.route[j].length&&row.every(ok));
 if(run.foes&&!gridOK(run.foes,ids=>ids==null||Array.isArray(ids)&&ids.length>0&&ids.length<=3&&ids.every(id=>range(id,beasts.length)&&id>0)))return false;
 if(run.offsets&&!gridOK(run.offsets,Number.isFinite))return false;
 if(run.phase==='map')return run.stage<8&&(run.stage<0||range(run.path[run.stage],run.route[run.stage].length));
 if(run.phase==='reward')return cardsOK(run.offers)&&run.offers.length>0;
 if(run.phase==='shop')return Array.isArray(run.shop)&&run.shop.every(i=>i==null||range(i,CARD_COUNT))&&(run.stock==null||range(run.stock,relics.length));
 if(run.phase==='cache')return run.find==null||range(run.find,relics.length);
 if(run.phase==='challenge'){
  const t=run.trial;
  if(run.studyVersion!==15&&t?.revision!==15)return true;
  return !!(t&&Array.isArray(t.ids)&&[1,3].includes(t.ids.length)&&t.ids.every(i=>range(i,trials.length))&&range(t.index,t.ids.length)&&
  Array.isArray(t.orders)&&t.orders.length===t.ids.length&&t.orders.every(choices)&&Array.isArray(t.answers)&&[t.index,t.index+1].includes(t.answers.length)&&t.answers.every(i=>range(i,3)))
 }
 if(run.phase==='quiz'||run.phase==='answer')return range(run.q,questions.length)&&choices(run.options);
 return ['battle','lost','won','rest','growth'].includes(run.phase)
}
function slotRead(n){
 try{
  const raw=localStorage.getItem(slotKey(n)),data=JSON.parse(raw);
  if(!data?.g)return null;
  if(!validVoyage(data.g))return {error:true};
  upgradeSave(data.g);return {...data,raw}
 }catch{return {error:true}}
}
function slotSummary(record){
 if(record?.error)return '기록을 읽을 수 없어요';
 if(!record)return '비어 있음';
 const r=record.g;
 const title={map:'항로',battle:'전투 '+r.b.turn+'턴',growth:'성장',challenge:'전투 퀴즈',lost:'항해 종료',won:'보스 격파',shop:'상점',rest:'쉼터',answer:'기록',quiz:'기록',reward:'보상',cache:'보물'};
 const floor=floorAt(r.stage,r);
 const when=record.time?new Date(record.time).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}):record.label||'이전 버전 기록';
 return roundAt(r)+'라운드 '+(r.phase==='map'?(floor+1)+'층 출발 전':floor+'층')+' · '+(title[r.phase]||'항해')+' · 체력 '+r.hp+'/'+r.max+'<small>'+when+'</small>'
}
function slotPanel(writing,notice=''){
 const entries=(writing?[1,2,3]:[0,1,2,3]).map(n=>{
  const r=slotRead(n),lockedOut=!writing&&(!r||r.error||r.g.phase==='lost');
  return '<button class="slot '+(n?'':'auto')+'" data-do="'+(writing?'writeSlot':'readSlot')+':'+n+'" '+(lockedOut?'disabled':'')+'><strong>'+(n?'수동 저장 '+n:'자동 저장')+'</strong><span>'+slotSummary(r)+'</span><b>'+(lockedOut?'':writing?'저장':'열기')+'</b></button>'
 }).join('');
 const before=!writing&&atHome&&suspended&&suspended.phase!=='lost'?'<button class="slot backup" data-do="restore"><strong>이전 기록</strong><span>'+slotSummary({g:suspended,label:'새 항해나 불러오기 전에 하던 항해'})+'</span><b>열기</b></button>':'';
 const tabs=atHome||g.phase==='lost'?'':'<nav class="slotTabs" aria-label="항해 기록"><button data-do="saveSlots" aria-pressed="'+writing+'">저장하기</button><button data-do="loadSlots" aria-pressed="'+(!writing)+'">불러오기</button></nav>';
 modal(atHome||g.phase==='lost'?'불러오기':'항해 기록',tabs+'<div class="slotGroup">'+entries+before+'</div><p class="localTip" role="status">'+(notice||autoHint())+'</p>'+row(btn('돌아가기','close','gold')),false,true)
}
function slotConfirm(){
 const writing=sub==='overwrite';
 modal(writing?'덮어쓸까요?':'이어서 할까요?','<p>'+(slotNumber?'수동 저장 '+slotNumber:'자동 저장')+'<br>'+slotSummary(slotRead(slotNumber))+'</p><p>'+(writing?'이 칸에 있던 기록은 사라지고 지금 항해가 저장돼요.':autoProblem==='conflict'&&slotNumber?'이 탭의 자동 저장이 멈춰 있어요. 수동 저장을 써 주세요.':'지금 항해는 이전 기록에 남기고, 고른 기록에서 이어서 해요.')+'</p>'+row(btn('취소','close'),btn(writing?'덮어쓰기':'불러오기',writing?'writeConfirmed':'loadConfirmed','gold')))
}
function slotAction(k,n){
 if(lesson)return false;
 if(k==='loadSlots'||k==='saveSlots'){
  if(k==='saveSlots'&&(atHome||!started||g.phase==='lost'))return true;
  sub=k;overlay();return true
 }
 if(k==='writeSlot'||k==='readSlot'){
  if(!Number.isInteger(n)||n<0||n>3)return true;
  const writing=k==='writeSlot';if(sub!==(writing?'saveSlots':'loadSlots')||writing&&!n)return true;
  slotNumber=n;
  if(writing){
   try{overwriteRaw=localStorage.getItem(slotKey(n))}catch{slotPanel(true,'저장 공간에 접근할 수 없어요.');return true}
   if(overwriteRaw!=null){sub='overwrite';overlay();return true}
  }
  if(!writing&&(n||autoProblem)&&ongoing()){sub='restoreSlot';overlay();return true}
 }else if(k==='writeConfirmed'){if(sub!=='overwrite')return true}
 else if(k==='loadConfirmed'){if(sub!=='restoreSlot')return true}
 else return false;
 if(k==='writeSlot'||k==='writeConfirmed'){
  sub='saveSlots';
  try{
   if(localStorage.getItem(slotKey(slotNumber))!==overwriteRaw){
    slotPanel(true,'다른 탭에서 이 칸을 바꿨어요. 기록을 확인하고 다시 선택하세요.');return true
   }
   localStorage.setItem(slotKey(slotNumber),JSON.stringify({g,time:Date.now()}));
   sound('relic');slotPanel(true,'수동 저장 '+slotNumber+'에 저장했어요.')
  }catch{slotPanel(true,'저장하지 못했어요. 브라우저 저장 공간을 확인해 주세요.')}
  return true
 }
 const record=slotRead(slotNumber);
 if(!record||record.error||record.g.phase==='lost'){sub='loadSlots';slotPanel(false,'이 기록은 불러올 수 없어요.');return true}
 stopAutoEnd();
 if((slotNumber||autoProblem)&&ongoing())suspended=g;
 if(!slotNumber){
  if(!autoProblem&&validVoyage(record.backup)){upgradeSave(record.backup);suspended=record.backup}
  lastAutoRaw=record.raw;autoWarning('')
 }
 g=record.g;started=true;atHome=false;inMap=false;sub='';picked=g.destination??null;mapScroll=null;marked='';legendOpen=false;aiming=-1;pulses=[];bookPosition=null;
 $('game').classList.remove('targeting','tracking');
 if(g.phase==='battle'&&!g.gift&&!g.relic.length)sub='gift';
 render();sound('horn');return true
}
