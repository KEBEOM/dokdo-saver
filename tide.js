"use strict";
// Only the original sixteen cards used the old +16 upgrade marker.
function upgradeSave(run){
 if(!run||run.cardVersion===16)return;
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
const dotDue=f=>(f.poison||0)+(g.b.lamp||0)+(f.erosion||[]).reduce((sum,r)=>sum+r.rate,0);
function resolveDots(f){
 const amount=Math.min(f.hp,dotDue(f));
 f.hp-=amount;
 f.poison=Math.max(0,(f.poison||0)+(g.b.lamp||0)-1);
 f.erosion=(f.erosion||[]).filter(r=>--r.left>0);
 return amount
}
function dotInfo(f){
 const fragments=[f.poison&&'잔불 '+f.poison,g.b.lamp&&'등대불 +'+g.b.lamp,...(f.erosion||[]).map(e=>'침식 '+e.rate+' · '+e.left+'턴')].filter(Boolean);
 return fragments.length?'<div class="dotRead">'+fragments.join(' / ')+'<br>행동 전 정화 '+Math.min(f.hp,dotDue(f))+'</div>':''
}
// Determine variants only from saved combat state, never reroll an announced attack.
function extraMove(f,slot){
 const b=g.b;if(lesson)return null;
 const alt=((b.pattern||0)+Math.floor((b.turn-1)/beasts[f.id][2].length))%2;
 const drain={name:'그림자 흡수',label:'흡수',drain:true,tip:'줄어든 내 체력만큼 정령의 어둠이 최대 8 늘어요. 방어로 막을 수 있어요.'};
 const frost={name:'찬물살',label:'한기',cold:true,tip:'내 체력이 줄면 다음 턴 기력이 1 줄어요. 방어로 막으세요.'};
 const rash={name:'가시꽃',label:'꽃가루',rash:true,tip:'내 체력이 줄면 다음 두 턴 종료 시 체력이 2씩 줄어요. 만조나 조개결계로 해제하세요.'};
 const double={name:'겹물결',label:'2연타',repeat:2,tip:'두 번 연속 공격해요. 방어는 공격마다 줄어들어요.'};
 const charged={name:'밀어붙이기',label:'방어 비례',bonus:Math.floor(f.armor/2),tip:'남은 방어 2마다 공격이 1 강해져요. 정화 카드로 방어를 먼저 줄여 보세요.'};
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
 if(effect.cold)g.b.cold=1;
 if(effect.rash)g.b.pollen=2;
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
let slotNumber=0,autoProblem=false;
const slotKey=n=>n?'dokdo.manual.v1.'+n:key;
function writeAuto(){
 try{
  localStorage.setItem(key,JSON.stringify({g:started?g:null,backup:suspended,muted,time:Date.now()}));autoProblem=false
 }catch{if(!autoProblem){autoProblem=true;msg('자동 저장 실패 · 브라우저 저장 공간을 확인해 주세요.')}}
}
function validVoyage(run){
 return !!(run?.b && Array.isArray(run.deck) && Array.isArray(run.relic) &&
  Array.isArray(run.route) && Array.isArray(run.path) && Number.isInteger(run.stage) &&
  run.stage>=-1 && run.stage<run.route.length && Number.isFinite(run.hp) && Number.isFinite(run.max) &&
  Array.isArray(run.b.hand) && Array.isArray(run.b.draw) && Array.isArray(run.b.discard))
}
function slotRead(n){
 try{
  const data=JSON.parse(localStorage.getItem(slotKey(n)));
  if(!data?.g)return null;
  if(!validVoyage(data.g))return {error:true};
  upgradeSave(data.g);return data
 }catch{return {error:true}}
}
function slotSummary(record){
 if(record?.error)return '기록을 읽을 수 없어요';
 if(!record)return '비어 있음';
 const r=record.g;
 const title={map:'항로',battle:'전투 '+r.b.turn+'턴',growth:'성장',challenge:'전투 퀴즈',lost:'항해 종료',won:'보스 정화',shop:'상점',rest:'쉼터',answer:'기록',quiz:'기록',reward:'보상',cache:'보물'};
 const floor=(r.lap||0)*9+r.stage+1;
 const when=record.time?new Date(record.time).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}):'이전 버전 기록';
 return (r.stage>=0?floor+'층':(floor+1)+'층 출항 준비')+' · '+(title[r.phase]||'항해')+' · 체력 '+r.hp+'/'+r.max+'<small>'+when+'</small>'
}
function slotPanel(writing,notice=''){
 const entries=(writing?[1,2,3]:[0,1,2,3]).map(n=>{
  const r=slotRead(n),lockedOut=!writing&&(!r||r.error||r.g.phase==='lost');
  return '<button class="slot '+(n?'':'auto')+'" data-do="'+(writing?'writeSlot':'readSlot')+':'+n+'" '+(lockedOut?'disabled':'')+'><strong>'+(n?'수동 저장 '+n:'자동 저장')+'</strong><span>'+slotSummary(r)+'</span><b>'+(lockedOut?'':writing?'저장':'열기')+'</b></button>'
 }).join('');
 const tabs=atHome||g.phase==='lost'?'':'<nav class="slotTabs" aria-label="항해 기록"><button data-do="saveSlots" aria-pressed="'+writing+'">저장하기</button><button data-do="loadSlots" aria-pressed="'+(!writing)+'">불러오기</button></nav>';
 modal(atHome||g.phase==='lost'?'불러오기':'항해 기록',tabs+'<div class="slotGroup">'+entries+'</div><p class="localTip" role="status">'+(notice||'이 기기의 현재 브라우저에 저장돼요.')+'</p>'+row(btn('돌아가기','close','gold')),false,true)
}
function slotConfirm(){
 const writing=sub==='overwrite';
 modal(writing?'덮어쓸까요?':'이어서 할까요?','<p>수동 저장 '+slotNumber+'<br>'+slotSummary(slotRead(slotNumber))+'</p><p>'+(writing?'이 칸의 기록을 현재 항해로 바꿉니다.':'자동 저장은 불러온 지점부터 갱신돼요. 현재 항해는 이전 기록에 남아요.')+'</p>'+row(btn('취소','close'),btn(writing?'덮어쓰기':'불러오기',writing?'writeConfirmed':'loadConfirmed','gold')))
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
  if(writing&&slotRead(n)){sub='overwrite';overlay();return true}
  if(!writing&&n&&ongoing()){sub='restoreSlot';overlay();return true}
 }else if(k==='writeConfirmed'){if(sub!=='overwrite')return true}
 else if(k==='loadConfirmed'){if(sub!=='restoreSlot')return true}
 else return false;
 if(k==='writeSlot'||k==='writeConfirmed'){
  sub='saveSlots';
  try{
   localStorage.setItem(slotKey(slotNumber),JSON.stringify({g,time:Date.now()}));
   sound('relic');slotPanel(true,'수동 저장 '+slotNumber+'에 저장했어요.')
  }catch{slotPanel(true,'저장하지 못했어요. 브라우저 저장 공간을 확인해 주세요.')}
  return true
 }
 const record=slotRead(slotNumber);
 if(!record||record.error||record.g.phase==='lost'){sub='loadSlots';slotPanel(false,'이 기록은 불러올 수 없어요.');return true}
 stopAutoEnd();
 if(slotNumber&&ongoing())suspended=g;
 g=record.g;started=true;atHome=false;inMap=false;sub='';picked=null;mapScroll=null;marked='';legendOpen=false;aiming=-1;pulses=[];bookPosition=null;
 $('game').classList.remove('targeting','tracking');
 if(g.phase==='battle'&&!g.gift&&!g.relic.length)sub='gift';
 render();sound('draw');return true
}
