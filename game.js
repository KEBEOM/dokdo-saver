"use strict";
const $=id=>document.getElementById(id), rand=n=>Math.floor(Math.random()*n);
function mix(seq){let a=seq.slice();for(let i=a.length-1;i>0;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const paths={
 wave:'<path fill="#79eeff" d="M0 17h3v-3h2v-4h2V7h3V5h4V3h6v2h2v2h2v6h-3v-3h-4v2h-2v4h3v2h6v2H0z"/><path fill="#278ed7" d="M2 18h4v-3h2v-4h2V9h4V7h6v1h-4v2h-3v3h-2v4h2v2h6v2H2z"/><path fill="#fff" d="M10 5h4v-2h6v2h2v2h-3V6h-6v2h-3zM2 7h3v3H2zM1 20h6v1h7v-1h4v2H1z"/>',
 heart:'<path fill="#32162d" d="M0 5h3V2h7v2h4V2h7v3h3v9h-3v3h-3v3h-3v3H9v-3H6v-3H3v-3H0z"/><path fill="#ff4657" d="M2 7h3V4h4v2h2v2h2V6h2V4h4v3h3v6h-3v3h-3v2h-3v3h-2v-3H8v-2H5v-3H2z"/><path fill="#ffc6b7" d="M5 7h4v2H7v2H5z"/>',
 coin:'<path fill="#c97828" d="M6 2h12v2h3v3h2v11h-3v3h-3v2H7v-2H4v-3H1V7h2V4h3z"/><path fill="#ffda59" d="M7 2h10v2h3v3h2v9h-3v3h-3v2H7v-2H4v-3H2V7h2V4h3z"/><path fill="#e89022" d="M8 6h8v2h2v7h-2v2H8v-2H6V8h2z"/><path fill="#fff1a2" d="M4 6h3V4h6v2H8v2H6v5H4zM11 8h3v7h-3z"/>',
 bolt:'<path fill="#764325" d="M10 1h11l-6 9h6L6 24l3-10H3z"/><path fill="#ffe372" d="M11 1h8l-6 9h6L7 22l4-10H5z"/>',
 sword:'<path fill="#ff805d" d="M3 2h5l10 11-4 4L3 7zm18 0h-5L6 13l4 4L21 7z"/><path fill="#ffe6be" d="M2 2h4l9 10-2 2zm20 0h-4L7 14l2 2z"/><path fill="#ffbe60" d="M2 12h3v3h3v3h3v3H8v-2H6v3H2v-4h3v-2H2zm20 0h-3v3h-3v3h-3v3h3v-2h2v3h4v-4h-3v-2h3z"/>',
 shield:'<path fill="#9ee7ff" d="M2 3h6V1h8v2h6v11h-2v3h-3v3h-3v2h-4v-2H7v-3H4v-3H2z"/><path fill="#3f89dc" d="M5 6h5V4h4v2h5v7h-2v3h-3v2h-4v-2H7v-3H5z"/><path fill="#74c8ff" d="M5 6h5V4h2v14h-2v-2H7v-3H5z"/>',
 deck:'<path d="M4 5h13v17H4zM8 2h12v17M8 13l3-4 3 4-3 4z"/>',
 map:'<path d="M2 5l6-3 8 3 6-3v17l-6 3-8-3-6 3zM8 2v17M16 5v17"/>',
 gear:'<path d="m10 2-.6 2.6-2.1.9L5 4.1 2.5 8l2 1.9-.1 3.2-2 1.8 2.5 4.2 2.7-.9 2.1 1.3.4 2.5h4l.6-2.5 2.1-1.3 2.7.9 2.2-4.2-2-1.8V10l2-2-2.4-3.9-2.5 1.4-2.2-.9L14 2z"/><circle cx="12" cy="12" r="3.2"/>',
 trash:'<path d="M4 6h16M9 3h6M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',
 star:'<path d="M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z"/>',
 rest:'<path d="M5 15a7 7 0 1012-6l-2 3Q16 5 10 2q1 6-3 8l-1-2q-3 4-1 7z"/>',
 shop:'<path d="M3 10l2-7h14l2 7-3 2-3-2-3 2-3-2-3 2zM5 12v9h14v-9m-9 9v-6h4v6"/>',
 boss:'<path d="M2 5l5 6 5-8 5 8 5-6-3 14H5zM5 15h14"/>',
 book:'<path d="M12 6Q6 2 2 4v15q5-2 10 2 5-4 10-2V4q-4-2-10 2v15"/>'
};
function icon(key){return '<svg viewBox="0 0 24 24" aria-hidden="true" '+(paths[key].includes('fill=')?'shape-rendering="crispEdges"':'fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"')+'>'+paths[key]+'</svg>'}
// Name, color, energy, base values, upgraded values, effects reduced by weakness, exhaust.
const cards=[
 ["환도 베기","red",1,[6],[9],[1],false],
 ["태극 방패","blue",1,[5],[8],[1],false],
 ["파도 몰이","green",1,[4,4],[6,6],[1,1],false],
 ["삼연참","red",2,[5],[7],[1],false],
 ["순풍","green",0,[1],[2],[0],true],
 ["벼락","purple",1,[8],[12],[1],false],
 ["서도 절벽","blue",2,[15],[21],[1],false],
 ["괭이갈매기","green",0,[2,1],[4,1],[1,0],false],
 ["닻 내리기","blue",1,[5],[8],[1],false],
 ["수호의 맹세","purple",1,[2],[3],[0],true],
 ["등대의 빛","purple",1,[5],[8],[0],true],
 ["산호 가시","red",1,[5,4],[8,6],[1,0],false],
 ["물골의 샘","green",1,[6,5],[9,7],[0,1],true],
 ["먹물 분사","red",2,[13,2],[18,3],[1,0],false],
 ["동해의 일출","green",0,[4],[7],[1],true],
 ["불화살","red",2,[18],[25],[1],false],
 ["불씨깃","red",1,[5],[7],[0],false],
 ["소용돌이","purple",2,[2],[3],[0],false],
 ["불꽃연화","red",1,[5],[8],[1],false],
 ["조개결계","blue",1,[6],[10],[1],false],
 ["붉은 맹세","red",1,[19],[25],[1],false],
 ["방패쇄도","red",1,[3],[7],[1],false],
 ["벼락돛","purple",0,[2],[3],[0],true],
 ["월식","purple",1,[6],[8],[1],false],
 ["약초이슬","green",1,[3],[4],[0],true],
 ["강치의 숨","blue",2,[8,2],[12,3],[1,0],false],
 ["큰물결","green",2,[9],[13],[1],false],
 ["등대불","purple",2,[2],[3],[0],true]
];
const exhausts=id=>cards[id][6];
const CARD_COUNT=cards.length;
const relics=[
 ['해돋이 부적','전투의 첫 턴에 기력을 1 더 얻어요.'],
 ['몽돌','내 턴이 시작될 때마다 방어를 3 얻어요.'],
 ['푸른 진주','만조가 발동할 때마다 모든 정령에게 4씩 피해를 더 줘요.'],
 ['먹빛 벼루','카드로 피해를 줄 때마다 2씩 더 줘요. 여러 번 공격하는 카드는 매번 늘어요.'],
 ['등대 조각','전투에서 이길 때마다 체력을 최대 6 회복해요.'],
 ['파도 깃털','전투를 시작할 때 물결 2칸이 차 있어요.'],
 ['황동 닻','전투마다 처음 체력을 잃을 때 피해를 7까지 막아요. 붉은 맹세로 쓰는 체력은 막지 않아요.'],
 ['비취 매듭','전투의 첫 만조가 발동하면 기력을 1 얻어요.'],
 ['가시 소라','정령의 공격을 방어로 전부 막으면 그 정령에게 5의 피해를 줘요. 연속 공격도 전부 막아야 하고, 반격은 한 번이에요.'],
 ['뱃길 나침반','전투에서 이길 때마다 금화를 12개 더 얻어요.'],
 ['붉은 산호','전투를 시작할 때 모든 정령에게 잔불 4를 붙여요. 3턴 동안 4 → 3 → 2씩 피해를 줘요.'],
 ['불씨 반지','항해 중 한 번, 쓰러져도 체력 18로 다시 일어나요.']
];
let pulses=[];
function fire(i){if(has(i)&&!pulses.includes(i))pulses.push(i)}
const moves=[null,
 ['가위치기','등딱지','집게 강타','옆걸음 베기'],
 ['날갯바람','부리 찍기','상승 기류','급강하'],
 ['꽃가루','꽃피우기','꽃잎바람','씨앗탄'],
 ['가시 잎벽','바위 주먹','잎새치기','덩굴 채찍'],
 ['파도치기','물갈퀴 연타','폭풍 준비','큰너울','꼬리치기','해일'],
 ['먹물 분사','먹물 장막','물대포','촉수 휘감기'],
 ['별씨 심기','별꽃비','별빛 개화','별똥별'],
 ['껍데기 잠복','껍데기 돌진','뿔 치기','회전 박치기']
];
const places=['독도 앞바다','괭이갈매기 길','서도 물골','촛대바위','동도 선착장','독립문바위','동도 해안','등대 오름길','독도 등대'];
const types={fight:['일반','sword'],elite:['정예','star'],quiz:['기록','book'],shop:['상점','shop'],rest:['쉼터','rest'],boss:['수호령','boss'],cache:['보물','cache']};
const questions=trials.slice(36).map(([topic,q,a,b,c,why,page])=>[q,[a,b,c],why,page]);
const beasts=[null,['홍집게',32,[8,0,12,7]],['바람괭이',38,[6,9,0,15]],['해국송이',42,[10,0,12,8]],['고비깨비',49,[0,15,9,11]],['강치 수호령',144,[12,16,0,24,10,15]],['먹구름이',45,[9,0,16,8]],['별기린',42,[8,10,0,15]],['뿔소라장',46,[0,14,8,11]]];
const eco=[null,
 ['홍게','가위치기','독도 주변 바다에 사는 게예요. 긴 다리와 한 쌍의 집게발이 있어요.','가위치기로 두 번 연속 공격해요. 다음 턴에는 등딱지로 몸을 보호해요.'],
 ['괭이갈매기','날갯바람','고양이처럼 울어요. 날개를 펴면 꼬리 끝의 검은 띠가 보여요.','날갯바람에 체력이 줄면 물결을 한 칸 잃어요. 물결 3칸을 다 채웠다면 잃지 않아요. 상승 기류 다음에는 겹물결이나 찬물살을 써요.'],
 ['해국','꽃가루','바닷가 바위틈에 뿌리를 내리고 연보라색 꽃을 피워요.','꽃가루 공격에 체력이 줄면 다음 두 번의 내 턴이 끝날 때마다 체력을 2씩 잃어요. 조개결계나 만조로 없앨 수 있어요.'],
 ['도깨비쇠고비','가시 잎벽','독도에 자라는 양치식물이에요. 윤기 나는 잎이 깃털처럼 갈라져요.','가시 잎벽으로 방어를 쌓아요. 방어가 남아 있을 때 카드로 피해를 주면 카드 한 장마다 가시 피해 2를 받아요. 내 방어로 막을 수 있어요.'],
 ['독도 강치','밀어붙이기','독도는 한때 강치의 주요 번식지였어요. 무분별한 포획으로 수가 줄어 지금은 멸종했어요.','방어가 남아 있으면 밀어붙이기가 강해져요. 체력이 절반 이하면 공격이 3 강해져요.'],
 ['오징어','먹물 분사','독도 주변 바다에 살아요. 위험을 느끼면 먹물을 뿜어 몸을 숨겨요.','먹물 분사에 체력이 줄면 다음 턴 카드 피해가 2씩 줄어요. 조개결계나 만조로 없앨 수 있어요.'],
 ['섬기린초','별빛 개화','독도에서도 자라는 여러해살이풀이에요. 노란 별 모양 꽃이 모여 피어요.','별빛 개화를 쓰면 체력을 10 회복하고 공격력이 2 올라요. 올라간 공격력은 조개결계나 만조로 없앨 수 있어요.'],
 ['소라','껍데기 돌진','나선형 껍데기를 지닌 바다 동물이에요. 독도 주변 바다에서도 살아요.','껍데기 돌진은 남은 방어 2마다 1씩 강해져요. 공격 카드로 방어를 먼저 줄여 보세요.']
];
addPackData();
beasts[17]=['강치의 잔영',151,[10,18,0,21,12,17]];
moves[17]=['그림자 너울','잔영 삼연격','껍데기 봉합','검은 해일','허물 베기','밤의 파도'];
eco[17]=['강치의 잔영','잔영 삼연격','풀려난 강치의 형상을 본떠 어둠이 남긴 빈 껍데기예요.','잔영 삼연격으로 세 번 연속 공격해요. 껍데기를 봉합해 방어를 쌓은 다음 검은 해일을 일으켜요. 체력이 절반 이하면 공격이 3 강해져요.'];
function sourceFor(n){
 if(n===15||n===16)return 'https://www.nibr.go.kr/aiibook/catImage/78/Dokdo.pdf';
 if(n===13||n===14)return 'https://dokdo.mofa.go.kr/kor/introduce/nature.jsp';
 if(n>=9)n=hatchlings[n-9][4];
 return n===5?'https://www.mof.go.kr/doc/ko/selectDoc.do?bbsSeq=10&docSeq=24968':n===4?'https://www.dokdo.re.kr/home/cms/cmsCont.do?cntnts_sn=68':n===2?'https://www.nibr.go.kr/aiibook/access/ecatalogt.jsp?Dir=13&callmode=admin&catimage=&eclang=ko&start=208':'https://dokdo.mofa.go.kr/kor/introduce/nature.jsp'
}
const key='dokdo.wave.v1';
let atHome=true, inMap=false, picked=null, mapScroll=null, started=false, suspended=null;
let g,locked=false,sub='',noticeTimer,muted=false;
function save(){if(!lesson)writeAuto()}

function msg(s){let el=$('toast');el.textContent=s;el.className='show';clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el.className='',1900)}
function fresh(hard=false){
 g={cardVersion:16,studyVersion:15,hard,hp:64,max:64,coins:35,deck:[0,1,16,1,3,0,2,20,1,1],relic:[],gift:false,lap:0,stats:{},kills:0,used:0};
 chartRun();g.stage=0;startFight('fight');g.stage=-1;g.phase='map';started=true;pulses=[];
}
const has=i=>g.relic.includes(i), heal=n=>g.hp=Math.min(g.max,g.hp+n);
function startFight(kind,boon=0){
 let stage=g.stage,id=foeAt(stage,g.path[stage]??0);
 let max=Math.round((beasts[id][1]+(kind==='boss'?0:stage*4)+(kind==='elite'?7:0))*(g.hard?1.13:1)*foeScale());
 g.phase='battle';g.b={id,kind,boon,max,hp:max,turn:1,block:0,armor:0,energy:3,tide:has(5)?2:0,power:attribute('power'),surge:attribute('wave'),poison:has(10)?4:0,weak:0,fury:0,ink:0,pollen:0,hand:[],discard:[],draw:stage===0&&!g.lap?g.deck.slice():mix(g.deck),gone:[]};
 deployPack();migrateEmbers(g.b);g.b.pattern=lesson?0:rand(2);pulses=[];[0,3,5,10].forEach(fire);beginTurn()
}
function draw(n){
 let b=g.b;
 while(n-->0&&b.hand.length<5){
 if(!b.draw.length){b.draw=mix(b.discard);b.discard=[]}
 if(!b.draw.length)break;
 b.hand.push(b.draw.shift())
 }
}
function beginTurn(){
 let b=g.b;b.tideReady=b.tide===3;b.block=attribute('guard');b.recovery=0;b.energy=Math.max(1,3+(b.turn===1?Number(has(0)):0)-(b.debt||0)-(b.cold||0));b.debt=b.cold=0;fire(1);draw(5);
 if(b.regen?.length){let before=g.hp,n=0;for(const r of b.regen){n+=r.rate;r.left--}b.regen=b.regen.filter(r=>r.left);heal(n);b.recovery=g.hp-before}
}
function intent(){
 const b=g.b,cycle=beasts[b.id][2],slot=(b.turn-1)%cycle.length,v=cycle[slot];
 const effect=extraMove(b,slot);
 const rage=b.kind==='boss'&&b.hp-dotDue(b)<=b.max/2;
 let boost=2*(g.lap||0)+(b.kind==='elite'?3:0)+(g.hard?3:(g.stage>0?1:0))+Math.floor(Math.max(g.stage,0)/3)+Math.floor((b.turn-1)/4)*2+(rage?3:0)+(b.fury||0);
 if(b.id===8&&slot===1)boost+=Math.floor(b.armor/2);
 if(effect?.bonus)boost+=effect.bonus;
 const count=effect?.repeat|| (b.id===1&&slot===0?2:b.kind==='boss'&&slot===1?3:b.id===7&&slot===1?2:1);
 const total=v?Math.floor((v+boost)*(b.weak?.65:1)):0;
 let per=total?Math.max(1,Math.round(total/count)):0,d=per*count;
 const r=!v?(b.id===3?7:b.id===7?10:0):0,a=v||r?0:6+g.stage+(b.id===8?6:b.id===4?4:0);
 const trait=slot===0&&b.id!==17?['','',b.tide===3?'물결 보호':'물결 −1','꽃가루 2턴','가시 2','','먹물 1턴','',''][b.id]:b.id===7&&slot===2?'공격력 +2':b.id===8&&slot===1?'방어 비례':rage?'격노 +3':'';
 return {d,r,a,trait:effect?.label||trait,per,count,slot,rage,effect,name:effect?.name||moves[b.id][slot]}
}
function healthResult(n,hp=g.hp,anchor=g.b.anchored,ring=g.revived){
 const absorb=n>0&&has(6)&&!anchor;
 const loss=Math.min(hp,Math.max(0,n-(absorb?7:0)));
 const revive=hp>0&&hp===loss&&has(11)&&!ring;
 return {hp:revive?18:hp-loss,absorb,revive,loss,prevented:absorb?Math.min(7,n):0}
}
function loseHealth(n){
 const v=healthResult(n);
 if(v.absorb){g.b.anchored=true;fire(6)}
 if(v.revive){g.revived=true;fire(11)}
 g.hp=v.hp;if(!g.hp)g.phase='lost';
 return v
}
// Resolve each strike separately. Frames retain the previous health and guard for playback.
const beatMs=345;
function strikesAgainstHero(per,count,preview=false,initial=null){
 const b=g.b,hits=[];
 let health=initial?.hp??g.hp,guard=b.block,anchor=b.anchored||initial?.absorb,ring=g.revived||initial?.revive;
 for(let i=0;i<count&&health>0;i++){
  const blocked=Math.min(guard,per);guard-=blocked;
  const item=preview?healthResult(per-blocked,health,anchor,ring):loseHealth(per-blocked);
  health=item.hp;anchor||=item.absorb;ring||=item.revive;
  hits.push({...item,blocked,guard,per});
  if(!preview)b.block=guard
 }
 return hits
}
function forecast(a){
 const b=g.b;
 if(dotDue(b)>=b.hp)return '잔불이나 침식으로 행동하기 전에 풀려나요.';
 const p=healthResult(b.pollen?2:0);
 const hits=a.d?strikesAgainstHero(a.per,a.count,true,p):[];
 const hp=hits.at(-1)?.hp??p.hp;
 return (a.d?'공격 '+a.per+(a.count>1?' × '+a.count:''):a.r?'정령 체력 +'+Math.min(a.r,b.max-b.hp+dotDue(b)):'방어 +'+a.a)+' · '+(p.revive||hits.some(h=>h.revive)?'부활 후 ':'예상 ')+'체력 '+hp
}
function hurt(n,b=g.b){let k=Math.min(n,b.armor);b.armor-=k;b.hp=Math.max(0,b.hp-n+k)}
function play(index,target){
 let b=g.b,c=b.hand[index],id=c%CARD_COUNT,cost=cards[id][2];
 if(g.phase!=='battle'||cost>b.energy||tideLocked(b,c))return;
 const victim=b.pack?(target!=null?b.pack[target]:b.pack.find(f=>f.hp)):b;
 if(!victim?.hp||hasAim(b,c)&&target==null)return;
 if(id===20&&g.hp<=5){msg('체력이 6 이상일 때만 쓸 수 있어요.');return}
 const was=b.pack?.map(o=>[o.hp,o.armor]);
 let old=victim.hp,oldArmor=victim.armor,guard=b.block,hp=g.hp;b.energy-=cost;b.hand.splice(index,1);g.used++;
 const [first,second]=valuesFor(c,b.boon);
 const surge=canUseTide(b);
 const cleared=surge||id===19?cleanseNames(b).join(', '):'';let thorn=0,spikes=null;
 const frames=[];
 const one=(unit,n)=>{
  const hp=unit.hp,armor=unit.armor;
  hurt(n,unit);
  return {which:b.pack?b.pack.indexOf(unit):-1,hp:unit.hp,max:unit.max,armor:unit.armor,loss:hp-unit.hp,blocked:armor-unit.armor,cleared:hp>0&&!unit.hp}
 };
 let hit=(n,t=1)=>{
  if((victim.id===4||victim.id===13)&&victim.armor>0)thorn=2;
  for(let i=0;i<t;i++)frames.push({hits:[one(victim,directAmount(n,b))]})
 };
 switch(id){
 case 0:case 15:hit(first);break;
 case 1:case 6:case 14:b.block+=first;break;
 case 2:hit(first);b.block+=second;break;
 case 3:hit(first,3);break;
 case 4:b.energy+=first;break;
 case 5:hit(first,2);break;
 case 7:hit(first);draw(second);break;
 case 8:b.block+=first;hit(b.block);break;
 case 9:b.power+=first;break;
 case 10:b.surge+=first;break;
 case 11:hit(first);ignite(victim,second);break;
 case 12:heal(first);b.block+=second;break;
 case 13:hit(first);victim.weak+=second;break;
 case 16:ignite(victim,first);break;
 case 17:for(const f of living(b)){f.erosion??=[];f.erosion.push({rate:first,left:3})}break;
 case 18:hit(first+3*victim.poison);clearEmbers(victim);break;
 case 19:b.block+=first;b.pollen=b.ink=b.fury=0;break;
 case 20:g.hp-=5;hit(first);break;
 case 21:hit(first+2*b.block);b.block=0;break;
 case 22:b.energy+=first;b.debt=(b.debt||0)+1;break;
 case 23:hit(first,g.hp*2<=g.max?3:1);break;
 case 24:b.regen??=[];b.regen.push({rate:first,left:3});break;
 case 25:b.block+=first;for(const f of living(b))f.weak+=second;break;
 case 26:{
  const targets=living(b);
  if(targets.some(f=>[4,13].includes(f.id)&&f.armor))thorn=2;
  frames.push({hits:targets.map(f=>one(f,directAmount(first,b)))});break
 }
 case 27:for(const f of living(b))ignite(f,first,true);break;
 }
 (exhausts(id)?b.gone:b.discard).push(c);
 const charged=!surge&&b.tide===2;
 b.tide=surge?0:Math.min(3,b.tide+1);b.tideReady=false;
 
 if(surge){
  frames.push({wave:true,hits:(b.pack||[b]).filter(f=>f.hp).map(f=>one(f,b.surge))});fire(2);b.pollen=b.ink=b.fury=0;

  if(has(7)&&!b.knotted){b.energy++;b.knotted=true;fire(7)}
 }
 if(b.pack?!b.pack.some(o=>o.hp):!b.hp){thorn=0;victory()}
 else if(thorn){const blocked=Math.min(thorn,b.block);b.block-=blocked;spikes={...loseHealth(thorn-blocked),blocked};thorn=spikes.loss}
 return {frames,spikes,spent:id===21?guard:0,changes:b.pack?.map((f,i)=>({loss:was[i][0]-f.hp,absorbed:was[i][1]-f.armor,dead:!f.hp})),absorbed:oldArmor-victim.armor,damage:old-victim.hp,shield:Math.max(0,b.block-guard),heal:id===12?Math.min(first,g.max-hp):0,surge,charged,thorn,cleared}
}
function endTurn(){
 let b=g.b,a=intent();
 const dots=dotEvent(b);
 if(b.hp===0){victory();return {...dots,skipped:true}}
 const event={...a,...dots,loss:0,retaliate:false};
 b.armor=a.a;b.ink=0;
 if(a.r){event.restored=Math.min(b.max-b.hp,a.r);b.hp+=event.restored;if(b.id===7)b.fury=(b.fury||0)+2}
 if(b.pollen){b.pollen--;event.tick=loseHealth(2);if(!g.hp)return {...event,skipped:true}}
 event.hits=a.d?strikesAgainstHero(a.per,a.count):[];
 event.loss=event.hits.reduce((n,h)=>n+h.loss,0);event.revived=event.hits.some(h=>h.revive);
 const fullyBlocked=event.hits.length===a.count&&event.hits.every(h=>h.per===h.blocked);
 if(!g.hp)return event;
 if(event.loss>0)afterImpact(b,a,event.loss,event);
 if(event.loss>0&&a.slot===0){
  if(b.id===2&&b.tide>0&&b.tide<3){b.tide--;event.status='물결 −1'}
  if(b.id===3){b.pollen=2;event.status='꽃가루 2턴'}
  if(b.id===6){b.ink=1;event.status='먹물 · 공격 −2'}
 }
 if(has(8)&&a.d&&fullyBlocked){fire(8);event.counter=Math.min(b.hp,5);hurt(5);event.retaliate=true;if(!b.hp){victory();return event}}
 b.weak=Math.max(0,b.weak-1);finishHand(b);return event
}
function relicPick(){return mix(relics.map((_,i)=>i).filter(i=>!has(i)))[0]}
function victory(){
 g.kills++;if(has(4)){heal(6);fire(4)}
 let elite=g.b.kind==='elite';g.money=elite?48:25+rand(10);if(has(9)){g.money+=12;fire(9)}g.coins+=g.money;
 if(g.b.kind==='boss'){g.wounds=g.hp;g.hp=g.max;g.phase='won';g.storySeen=!!g.lap;return}
 g.prize=elite?relicPick():undefined;if(g.prize!=null)g.relic.push(g.prize);
 g.offers=offerCards(3).map((v,i)=>v+(elite&&i===0?CARD_COUNT:0));g.phase='reward'
}
function foeAt(j,i){
 if(g.foes)return g.foes[j][i]?.[0]??1;
 if(j===1&&g.route[1][i]==='fight'&&g.route[1].indexOf('fight')!==i)return 3;
 if(j===5&&g.route[5][i]==='fight'&&g.route[5].indexOf('fight')!==i)return 8;
 return [1,2,3,4,3,6,7,8,5][j]
}
function edges(j,from){
 if(g.links)return g.links[j][from];
 let a=g.route[j].length,b=g.route[j+1].length;
 if(a===1)return Array.from({length:b},(_,i)=>i);
 if(b===1)return [0];
 if(a===2&&b===3)return from===0?[0,1]:[1,2];
 if(a===3&&b===2)return [[0],[0,1],[1]][from];
 if(a===3&&b===3)return (j===0?[[0,1],[1,2],[2]]:j%2?[[0],[0,1],[1,2]]:[[0,1],[1,2],[2]])[from];
 return from===0?[0,1]:[1]
}
function canVisit(i){
 if(g.phase!=='map'||!g.route[g.stage+1]?.[i])return false;
 return g.stage<0||edges(g.stage,g.path[g.stage]).includes(i);
}
function visit(i){
 if(!canVisit(i))return;
 picked=null;delete g.destination;mapScroll=null;
 let type=g.route[++g.stage][i];g.path.push(i);
 if(['fight','elite','boss'].includes(type))startTrial(type);
 else if(type==='cache'){g.phase='cache';g.find=relicPick()}
 else if(type==='quiz'){g.phase='quiz';g.q=g.questions.pop();g.options=mix([0,1,2])}
 else if(type==='shop'){g.phase='shop';g.shop=offerCards(2);g.stock=relicPick();g.removed=false}
 else g.phase='rest'
}
function btn(label,action,style='',off=false){return '<button class="btn '+style+'" data-do="'+action+'" '+(off?'disabled':'')+'>'+label+'</button>'}
function card(c,act='',off=false,i=0,n=1){
 let id=c%CARD_COUNT,[name,color,cost]=cards[id],a=i-(n-1)/2,tag=act?'button':'div';
 const hand=act.startsWith('play:'),lines=cardText(c,hand).split('\n');
 const guard=!hand&&id===19?'<span class="guardFlag">'+lines.shift()+'</span>':'';
 const desc=lines.join('\n');
 const water=tideOnly(c),waiting=water&&hand&&tideLocked(g.b,c);
 const tagText=!hand?'만조 전용':waiting?(g.b.tide===3?'다음 턴 만조':'<i>만조 전용 · </i>잠김'):off?'만조 전용':'지금 사용 가능';
 const flag=water?'<span class="tideFlag">'+tagText+'</span>':'';
 const hint=water?(waiting?tideNotice(g.b):'만조 전용 · 만조 상태의 첫 카드로만 사용'):'';
 const readOnly=hand&&off&&!locked&&!lesson;
 const unavailable=waiting||readOnly?' aria-disabled="true"':off?' disabled':'';
 const scope=cardScope(id),glance=hand?cardGlance(c):null;
 const exhaust=scope||exhausts(id)?'<span class="cardTags">'+(scope?'<i class="'+(scope==='전체'?'every':'one')+'">'+scope+'</i>':'')+(exhausts(id)?'<i class="exhaust">소멸</i>':'')+'</span>':'';
 const words=glance?'<small class="effectLines glance"><em>'+glance[0]+'</em><strong class="'+(String(glance[1]).length>4?'long':'')+'">'+glance[1]+'</strong>'+(glance[2]?'<span>'+glance[2]+'</span>':'')+'</small>':'<small class="effectLines lines'+desc.split('\n').length+'">'+desc+'</small>';
 return '<'+tag+' class="card '+color+(water?(waiting?' tideLock':hand?' tideGo':' tideCard'):'')+'" '+(hint?'title="'+hint+'" ':'')+'data-type="'+id+'" style="--offset:'+a+';--square:'+a*a+';--lift:'+a*a*1.8+'px;--rot:'+a*1.9+'deg" '+(act?'data-do="'+act+'"':'')+unavailable+'><div class="face"><div class="art" style="background-image:url(c'+id+'.webp)">'+exhaust+flag+guard+(!hand&&[20,21,22,23].includes(id)?'<span class="riskFlag">'+({20:'체력 소모',21:'방어 소모',22:'기력 빌림',23:'위기 강화'})[id]+'</span>':'')+'</div><b class="'+(c>=CARD_COUNT&&name.length>=5?'longName':'')+'">'+name+(c>=CARD_COUNT?'+':'')+'</b>'+words+'</div><span class="cost">'+cost+'</span></'+tag+'>'
}
function status(hero,frame=null){
 let b=g.b,life=hero?g.hp:b.hp,max=hero?g.max:b.max,guard=hero?b.block:b.armor;
 if(frame){life=frame.hp;guard=hero?frame.guard:frame.armor}
 return '<div class="status"><div class="names">'+(hero?'해랑':(b.kind==='elite'?'정예 ':'')+beasts[b.id][0])+(guard?'<span>'+icon('shield')+guard+'</span>':'')+(hero&&b.power?'<span>공격력 '+b.power+'</span>':'')+'</div>'+(!hero&&dotDue(b)?'<div class="foeTags">'+foeTags({...b,armor:0,weak:0})+'</div>':'')+'<div class="hp"><div style="width:'+100*life/max+'%"></div>'+(hero?icon('heart'):'')+'<b>'+(hero?'':'체력 ')+life+' / '+max+'</b></div></div>'
}
function actor(hero){
 let el=$(hero?'hero':'foe'),id=hero?0:g.b.id;
 if(el.dataset.id!==String(id)){

 el.dataset.id=id;el.innerHTML='<div class="unit"><img draggable="false" alt="'+(hero?'해랑':'')+'" src="'+(hero?'s0.webp':'s'+id+'.webp')+'"></div><div class="info"></div>'
 }
 if(!hero){let unit=el.querySelector('.unit');unit.dataset.do='inspect';unit.title=eco[id][0]+' · 도감 보기'}
 el.querySelector('.info').innerHTML=(hero?ailmentView():intentView(intent()))+status(hero);
}
function render(){
 let b=g.b;if(atHome)return homeView();Seasound.sync();$('home').hidden=true;$('game').hidden=false;
 $('hud').innerHTML=battleBar();
 $('field').classList.toggle('highSea',!!g.lap);$('field').dataset.hour=g.stage===8?'storm':g.stage>=4?'late':'day';
 if(g.phase==='battle'&&$('field').dataset.stage!==String(g.stage)){
  $('field').dataset.stage=g.stage;
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('field').animate([{filter:'brightness(1.5)',scale:'1.04'},{filter:'brightness(1)',scale:'1'}],{duration:450,easing:'ease-out'})
 }
 $('location').innerHTML='';
 $('sky').querySelector('.relics').innerHTML=g.relic.map(i=>'<button title="'+relics[i].join(' · ')+'" data-r="'+i+'" data-do="relic" aria-label="'+relics[i][0]+'"><img alt="" src="media/r'+i+'.webp"></button>').join('');
 actor(true);opponentList();
 $('tide').innerHTML=tideMeter(b);
 $('controls').innerHTML='<button class="energy" data-do="energy" aria-label="기력 '+b.energy+'">'+icon('bolt')+'<strong>'+b.energy+'</strong><span>/ 3</span></button><div class="finish"><small>'+b.turn+'턴</small>'+btn('턴 종료','end','gold',locked)+'</div>';
 let deal=g.stage+'-'+b.turn; $('hand').classList.toggle('deal',$('hand').dataset.turn!==deal); $('hand').dataset.turn=deal;
 $('hand').innerHTML=b.hand.map((c,i)=>card(c,'play:'+i,locked||cards[c%CARD_COUNT][2]>b.energy||c%CARD_COUNT===20&&g.hp<=5,i,b.hand.length)).join('');
 $('piles').innerHTML=pileButtons();
 save();overlay();showPulses();if(lesson&&g.phase==='battle'&&!sub)coach()
}
function modal(title,html,wide=false,close=false){
 let veil=$('veil');veil.hidden=false;
 veil.innerHTML='<section class="panel '+(wide?'wide':'')+'" role="dialog" aria-modal="true" aria-label="'+title+'">'+(close?'<button class="close" aria-label="닫기" data-do="close">×</button>':'')+'<h2>'+title+'</h2>'+html+'</section>'
}
const row=(...items)=>'<div class="row">'+items.join('')+'</div>';
const recap=()=>'<p>'+roundAt()+'라운드 '+floorAt(g.stage)+'층　·　승리 '+g.kills+'회　·　사용한 카드 '+g.used+'장</p>';
const relicInfo=i=>'<div class="item"><img src="media/r'+i+'.webp"><div>'+relics[i][0]+'<small>'+relics[i][1]+'</small></div></div>';
function overlay(){
 stopAutoEnd();
 document.getElementById("game").inert=false;
 $('veil').hidden=true;
 if(!sub){inMap=false;$('atlas').inert=false;if(!atHome&&g.phase==='map')return mapView(false)}
 if(!sub||sub==='route')$('atlas').hidden=true;
 if(!atHome&&!sub&&['challenge','quiz','answer','shop','cache','rest'].includes(g.phase)){
   mapView(true);inMap=false;$('atlas').inert=true
 }
 if(atHome&&!sub)return homeView();
 if(sub==='homeMore')return atHome?homeMore():(sub='',overlay());
 if(sub==='newrun')return modal('새 항해','<p>진행 중인 항해는 ‘불러오기’의 이전 기록에 남아요.</p>'+row(btn('돌아가기','close'),btn('출항하기','fresh','gold')),false,true);
 if(sub==='settings'&&atHome)return modal('설정','<div class="list">'+Seasound.controls()+screenButton()+btn('전투 방법','help')+btn('항로 안내','guide')+'</div>'+row(btn('닫기','close')),false,true);
 let b=g.b;
 if(sub){
 if(sub==='wonMore'&&g.phase==='won')return chapter();
 if(sub==='gift')return lesson?lessonGift():giftView();
 if(sub==='pack')return packInfo(null);
 if(sub.startsWith('unit:'))return packInfo(Number(sub.split(':')[1]));
 if(sub==='intent')return b.pack?packInfo(null):explainMove();
 if(sub==='collection')return relicLibrary();
 if(sub==='book')return renderBestiary();

 if(sub.startsWith('spec:'))return spiritPage(Number(sub.split(':')[1]));
 if(sub==='saveSlots'||sub==='loadSlots')return slotPanel(sub==='saveSlots');
 if(sub==='overwrite'||sub==='restoreSlot')return slotConfirm();
 if(sub==='route')return mapView(true);
 if(sub==='settings')return modal('항해 설정','<div class="list">'+Seasound.controls()+screenButton()+btn('저장하기','saveSlots')+btn('불러오기','loadSlots')+btn('전투 방법','help')+btn('유물 보기 · '+g.relic.length,'relic')+btn('메인 화면','home')+'</div><p>'+(autoProblem?autoHint():'진행 상황은 이 브라우저에 자동으로 저장돼요.')+'</p>'+row(btn('계속하기','close','gold')),false,true);
 
 if(sub==='relic')return modal('보유 유물 · '+g.relic.length,'<div class="list">'+(g.relic.map(relicInfo).join('')||'<p>출항 선물과 상점, 보물, 정예 전투에서 얻어요.</p>')+'</div>'+row(btn('유물 도감','collection'),btn('닫기','close')),false,true);
 if(sub==='guide')return modal('항로 안내',statLine()+'<div class="help"><div>아래에서 위로 이동해요. 진하게 표시된 지점을 눌러 목적지를 살펴본 뒤 이동하세요.</div><div><b>일반</b>　정령의 체력을 0으로 줄이면 금화를 얻어요. 그다음 카드를 고르고 능력 하나를 올려요.</div><div><b>잔불과 침식</b>　정령이 행동하기 전에 방어를 무시하고 피해를 줘요. 잔불은 매 턴 1씩 줄고 최대 3턴 뒤에 꺼져요. 침식은 3턴 동안 같은 피해를 줘요.</div><div><b>전투 전 퀴즈</b>　일반전과 정예전은 문제를 맞히면 30% 확률로 축복을 받고, 틀리면 쇠약에 걸려요. 보스전은 3문제 중 2개를 맞히면 쇠약을 피하고, 모두 맞히면 축복을 받아요.</div><div><b>정예</b>　정예 정령을 구하면 유물도 얻어요.</div><div><b>기록</b>　독도 문제를 풀면 추가 보상을 받아요.</div><div><b>상점</b>　카드와 유물을 사고 덱을 정리해요.</div><div><b>쉼터</b>　체력을 회복하거나 카드를 강화해요.</div><div><b>보물</b>　유물이나 금화를 얻어요.</div><div><b>수호령</b>　9층에서 강치를 구하고, 이후 9층마다 잔영과 싸워요. 오를수록 정령의 체력과 공격력이 높아져요. 새 항해를 시작하면 성장이 초기화돼요.</div></div>'+row(btn('닫기','close')),false,true);
 let deck=sub==='draw'?b.draw.slice().sort((a,b)=>a-b):sub==='discard'?b.discard:g.deck;
 let title={draw:'뽑을 카드',discard:'버린 카드',deck:'내 덱',remove:'제거할 카드 선택',upgrade:'강화할 카드 선택'}[sub];
 if(title)return modal(title+' · '+deck.length,(sub==='deck'?statLine():'')+(sub==='draw'?'<p>실제로 뽑는 순서와는 달라요.</p>':sub==='upgrade'?'<p>카드를 눌러 강화 결과를 확인하세요.</p>':sub==='remove'?'<p>언제든 다시 쓸 수 있는 공격 카드가 적어도 한 장은 남아야 해요. 흐린 카드는 제거할 수 없어요.</p>':'')+'<div class="cards">'+deck.map((c,i)=>card(c,sub==='remove'||sub==='upgrade'?sub+'pick:'+i:'',sub==='upgrade'&&c>=CARD_COUNT||sub==='remove'&&!canRemove(i))).join('')+'</div>'+row(btn('카드 설명','rules:2'),btn('닫기','close')),true,true);
 if(sub==='confirmup'||sub==='confirmrm'){
 let c=g.deck[chosen],up=sub==='confirmup';
 return modal(up?'카드 강화':'카드 제거','<div class="cards">'+card(c)+(up?card(c+CARD_COUNT):'')+'</div><p class="explainUp">'+explainCard(up?c+CARD_COUNT:c)+(exhausts(c%CARD_COUNT)?' '+exhaustNote:'')+'</p>'+row(btn('다시 선택',up?'upgrade':'remove'),btn(up?'강화하기':'제거 · 35 금화',up?'doUp':'doRm','gold')),false,true)
 }
 }
 switch(g.phase){
 case 'challenge':return trialPanel();
 case 'battle':return scheduleAutoEnd();
 case 'map':return mapView(false);
 case 'cache':return modal('파도에 실려 온 상자',g.find==null?'<p>금화 60개를 발견했어요.</p>'+row(btn('가져가기','claim','gold')):relicInfo(g.find)+row(btn('금화 45개','cash'),btn('유물 얻기','claim','gold')));
 case 'reward':if(lesson)return lessonReward();return modal('승리!','<div class="reward">'+icon('coin')+' 금화 +'+g.money+(has(4)?'　·　등대 조각 발동':'')+(has(9)?'　·　나침반 +12 포함':'')+'</div>'+(g.prize!=null?relicInfo(g.prize):'')+'<p>덱에 넣을 카드 한 장을 선택하세요.</p><div class="cards">'+g.offers.map((c,i)=>card(c,'take:'+i)).join('')+'</div>'+row(btn('카드 설명','rules:2'),btn('내 덱','deck'),btn('건너뛰기','next')));
 case 'shop':return modal('해상 상점',scenery('shop')+'<div class="reward">'+icon('coin')+' '+g.coins+' 금화</div><div class="list">'+g.shop.map((c,i)=>c==null?'':'<button data-do="buy:'+i+'" '+(g.coins<35?'disabled':'')+'><img src="c'+c+'.webp"><div>'+cards[c][0]+' · 기력 '+cards[c][2]+'<small>'+cardSummary(c)+(exhausts(c)?' · 소멸':'')+'</small></div><em>35 금화</em></button>').join('')+(g.stock==null?'':'<button data-do="get" '+(g.coins<65?'disabled':'')+'><img src="media/r'+g.stock+'.webp"><div>'+relics[g.stock][0]+' · 유물<small>'+relics[g.stock][1]+'</small></div><em>65 금화</em></button>')+(g.removed?'':'<button data-do="remove" '+(g.coins<35?'disabled':'')+'>카드 1장 제거<em>35 금화</em></button>')+'</div>'+row(btn('카드 설명','rules:2'),btn('내 덱','deck'),btn('항해 계속하기','next','gold')));
 case 'rest':return modal('바닷가 쉼터',scenery('rest')+'<p>'+icon('heart')+' 체력 '+g.hp+' / '+g.max+'　·　하나를 선택하세요.</p>'+row(btn('체력 22 회복','sleep','',g.hp>=g.max),btn('카드 강화','upgrade','gold',g.deck.every(c=>c>=CARD_COUNT)),btn('지나가기','next')));
 case 'quiz':return modal('독도 기록 발견','<p>'+questions[g.q][0]+'</p><div class="list">'+g.options.map(i=>btn(questions[g.q][1][i],'answer:'+i)).join('')+'</div>');
 case 'answer':return modal(g.correct?'정답이에요!':'아쉬워요!','<div class="explanation"><p class="asked">'+questions[g.q][0]+'</p><strong>정답　'+questions[g.q][1][0]+'</strong>'+(!g.correct&&g.chose?'<p class="myPick">내가 고른 답　'+questions[g.q][1][g.chose]+'</p>':'')+'<p>'+questions[g.q][2]+'</p></div><p class="reward">'+(g.correct?'금화 +30'+(g.recovered?' · 체력 '+g.recovered+' 회복':''):'금화 +10')+'</p><div class="gainNote">6학년 사회과 학습 보완 자료 '+questions[g.q][3]+'쪽</div>'+row(btn('계속','next','gold')));
 case 'growth':return growth();
 case 'won':return chapter();
 case 'lost':return modal('항해가 끝났어요','<p>'+placeAt(g.stage)+'에서 '+beasts[b.id][0]+'에게 쓰러졌어요.</p>'+recap()+row(btn('불러오기','loadSlots'),btn('내 덱','deck'),btn('다시 출항',g.hard?'hard':'fresh','gold'),...(g.hard?[btn('일반 모드','fresh')]:[]),btn('메인 화면','home')))
 }
}
function heroBeat(hit,effect,applied=''){
 const bar=$('hero').querySelector('.status');
 if(bar)bar.outerHTML=status(true,hit);
 const hud=$('hud').querySelector('.life');
 if(hud)hud.innerHTML=icon('heart')+hit.hp+'/'+g.max;
 sound(hit.loss?'crash':'parry');motion('hero','hurt');
 const kind=!hit.loss?'guard':effect?.cold?'rain':effect?.drain?'drain':effect?.rash?'flower':'harm';
 impact('hero',hitTaken(hit)+(applied?'\n'+applied:''),strikeSigns[kind][0],false,true,kind)
}
function replayCleansing(id,r){
 const b=g.b,frames=r.frames;
 const energy=$('controls').querySelector('.energy strong');
 if(energy)energy.textContent=b.energy;
 if(r.shield||r.heal)showSupport(r.shield,r.heal);
 if(r.charged&&!lesson)msg('물결 3/3 · 다음 턴에 만조가 돼요');
 frames.forEach((frame,k)=>{
  setTimeout(()=>{
   const wave=frame.wave,kind=hitStyle(id,wave),col=strikeSigns[kind][0];
   if(wave){sound('wave');crestWave();if(!lesson)msg('만조! 전체 피해 '+b.surge+(r.cleared?' · '+r.cleared+' 해제':''))}
   else{motion('hero','rush');sound(id===5?'bolt':'slash')}
   for(const h of frame.hits){
    const mob=h.which>=0,el=$(mob?'mob'+h.which:'foe');
    if(!el)continue;
    const [x,y]=mob?atMob(h.which):[76,52];
    arc(x,[-25,39,-9][k%3],col,0,y);
    const last=!frames.slice(k+1).some(t=>t.hits.some(other=>other.which===h.which));
    const caption=hitCaption(h,wave);
    if(mob){
     el.querySelector('.lifeBar i').style.width=h.hp*100/h.max+'%';
     el.querySelector('.lifeBar b').textContent='체력 '+h.hp+'/'+h.max;
     const f=b.pack[h.which];
     el.querySelector('.miniStatus small').innerHTML=foeTags(f,h.armor);
     mobImpact(h.which,caption,col,!h.hp&&last,true,kind)
    }else{
     el.querySelector('.status').outerHTML=status(false,h);
     motion('foe','hurt');burst(x,y,col,8);impact('foe',caption,col,false,true,kind)
    }
   }
  },k*beatMs)
 });
 const duration=(frames.length-1)*beatMs;
 if(r.spikes)setTimeout(()=>showHazard(r.spikes,'thorn'),duration+130);
 finishDelay(duration+490,true)
}
function impact(who,txt,color,cut=false,beat=false,kind=''){
 strikeLabel(who,txt,color,kind);
}
function motion(who,action){
 let unit=$(who).querySelector('.unit');unit.className='unit';void unit.offsetWidth;unit.classList.add(action)
}
// Use the same end action for manual and automatic turns, after card effects resolve.
let autoEndTimer;
function stopAutoEnd(){
 if(autoEndTimer==null)return;
 clearTimeout(autoEndTimer);autoEndTimer=null;
 $('controls').querySelector('.finish button').textContent='턴 종료'
}
function scheduleAutoEnd(){
 stopAutoEnd();
 if(bookPanel.open||locked||atHome||inMap||sub||document.hidden||aiming>=0||g.phase!=='battle'||g.b.energy!==0)return;
 const battle=g.b,turn=battle.turn,button=$('controls').querySelector('.finish button');
 let seconds=battle.hand.some(c=>cards[c%CARD_COUNT][2]===0)?3:0;
 function tick(){
  if(g.b!==battle||turn!==battle.turn||battle.energy!==0||g.phase!=='battle'||locked||sub||inMap||atHome||aiming>=0||document.hidden)return stopAutoEnd();
  if(seconds>0){
   button.textContent='자동 종료 '+seconds--;
   autoEndTimer=setTimeout(tick,1000);
   return
  }
  stopAutoEnd();act('end')
 }
 if(seconds)tick();
 else{
  button.textContent='자동 종료';
  autoEndTimer=setTimeout(tick,lesson?1500:460)
 }
}
document.addEventListener('visibilitychange',scheduleAutoEnd);
function finishDelay(ms,sameTurn=false){
 stopAutoEnd();
 locked=true;save();$('hand').querySelectorAll('button').forEach(e=>e.disabled=true);$('controls').querySelector('.finish button').disabled=true;
 setTimeout(()=>{locked=false;render();if(!sameTurn&&g.phase==='battle'&&g.b.recovery){showSupport(0,g.b.recovery);g.b.recovery=0}if(g.phase!=='battle')sound(g.phase==='lost'?'lose':'win');else if(!sameTurn){sound('deal');if(g.b.tideReady){sound('highTide');if(!lesson)msg('만조 상태 · 첫 카드로 전체 피해 '+g.b.surge)}}},ms)
}
let chosen;
function act(action){
 if(locked)return;
 let [k,v]=action.split(':'),i=Number(v),b=g.b;
 if(bookPanel.open)return;
 if(g.phase==='challenge'&&!atHome&&!sub){
  if(k==='trialAnswer')return answerTrial(i);
  if(k==='trialContinue')return proceedTrial();
  if(k!=='quitLesson')return
 }
 if(k==='tide'||k==='help')return showRules();
 if(k==='energy')return showRules(1);
 if(k==='rules')return showRules(i);
 if(lessonAction(k,v,i))return;
 if(k==='cancel'){clearTarget();return}
 if(k==='target'){
  if(!b.pack?.[i]?.hp)return;
  if(aiming>=0)return requestPlay(aiming,i);
  sub='unit:'+i;return overlay()
 }
 if(k==='summary'){sub='pack';return overlay()}
 if((k==='play'||k==='cast')&&tideLocked(b,b.hand[Number(v.split(',')[0])]))return msg(tideNotice(b));
 if(k==='play'&&b.hand[i]!=null&&cards[b.hand[i]%CARD_COUNT][2]>b.energy)return msg('기력이 부족해요. 길게 누르면 카드 설명을 볼 수 있어요.');
 if(k==='play'&&b.hand[i]%CARD_COUNT===20&&g.hp<=5)return msg('붉은 맹세는 체력 6 이상부터 쓸 수 있어요.');
 if(k==='play'&&b.hand[i]!=null&&hasAim(b,b.hand[i]))return chooseCard(i);
 if(aiming>=0)clearTarget();
 if(k==='gain')return gain(i);
 if(k==='ascend'&&g.phase==='won'){sub='';g.phase='growth';sound('draw');return render()}
 if(k==='homeMore'&&atHome){sub='homeMore';return overlay()}
 if(k==='wonMore'&&g.phase==='won'){sub='wonMore';return overlay()}
 if(k==='replayRescue'&&g.phase==='won')return showRescue();

 if(k==='symbol'){highlightStops(v);return}
 if(k==='legend'){toggleLegend();return}
 if(k==='full'){toggleFull();return}
 if(k==='testfx'){sound('slash');return}
 if(k==='giftpick'){
   if(sub!=='gift'||g.gift||![0,1,2].includes(i)||g.relic.includes(i))return;
   g.relic.push(i);g.gift=true;sound('relic');save();sub='';$('veil').hidden=true;
   if(g.phase==='map'&&picked!=null&&canVisit(picked))return act('visit:'+picked);
   if(g.phase==='battle'){if(i===0&&b.turn===1)b.energy++;if(i===1)b.block+=3;if(i===2)b.surge+=4;fire(i)}
   save();return render()
 }
 if(k==='visit'){
  if(!canVisit(i)||picked!==i)return;
  if(!g.gift&&!g.relic.length){sub='gift';return overlay()}
  locked=true;sound('draw');
  sailTo(i,()=>{locked=false;visit(i);sub='';render()});return
 }
 if(k==='home'){sub='';atHome=true;inMap=false;if(!autoProblem)save();return homeView()}
 if(k==='resume'||k==='restore'){if(k==='restore'&&!suspended)return;if(k==='restore'){[g,suspended]=[suspended,g];picked=null;mapScroll=null}picked=g.destination??null;sub='';atHome=false;started=true;sound('horn');if(!g.gift&&!g.relic.length&&g.phase==='battle')sub='gift';return render()}
 if(k==='new'){if(ongoing()){sub='newrun';return overlay()}return act('fresh')}
 if(k==='pick'){
  let [j,pos]=v.split(',').map(Number);
  if(j!==g.stage+1||!canVisit(pos)||inMap){return msg(placeAt(j)+' · '+previewNode(j,pos)[0])}
  picked=pos;g.destination=pos;save();sound('tap');return paintMap(false)
 }
 if(k==='returnMap'){sub='';inMap=false;return overlay()}
 if(k==='close'&&['restoreSlot','overwrite'].includes(sub)){sub=sub==='restoreSlot'?'loadSlots':'saveSlots';return overlay()}
 if(k==='close'&&sub==='gift'&&g.phase==='battle'){sub='';atHome=true;return homeView()}
 if(k==='close'&&inMap&&sub!=='route'){sub='route';return overlay()}
 if(slotAction(k,i))return;
 if(k==='spec'||k==='inspect'){rememberBook(k,i);sub='spec:'+(k==='inspect'?b.id:i);return overlay()}
 if(k==='book'&&!sub.startsWith('spec:'))bookPosition=null;
 if(['book','settings','deck','route','relic','guide','help','discard','draw','upgrade','remove','reset'].includes(k)){sound('tap');sub=k;return overlay()}
 if(k==='close'){sound('close');sub='';return overlay()}
 if(k==='mute'){muted=!muted;Seasound.mix();save();sound('tap');return overlay()}
 if(k==='intent'||k==='collection'){sound('tap');sub=k;return overlay()}
 if(k==='play'||k==='cast'){
 let target;
 if(k==='cast')[i,target]=v.split(',').map(Number);
 if(b.hand[i]==null||g.phase!=='battle')return;
 let castId=b.hand[i],id=castId%CARD_COUNT;let result=play(i,target);if(!result)return;
 let {damage,shield,heal,surge,absorbed}=result;castCard(i);
 if(id===9)msg('내 공격력 '+b.power+' · 전투가 끝날 때까지 유지돼요.');
 
 if(id===20)impact('hero','맹세 · 체력 −5','#ffa788',false,false,'cost');
 if(id===21&&result.spent)impact('hero','방어 소모 '+result.spent,'#a4eeff',false,false,'guard');
 if(id===22)msg('다음 턴 내 기력 −1');
 if(id===24)msg('다음 턴부터 3턴 동안 체력을 회복해요.');
 if(id===27)msg('등대불 · 최대 3턴 동안 매 턴 잔불 +'+valuesFor(castId,b.boon)[0]);
 if([16,17,25,27].includes(id)&&!surge){
  const [a,d]=valuesFor(castId,b.boon);
  const kind=id===17?'rain':id===25?'bolt':'ember';
  const mark=id===16?'잔불 +'+a:id===17?'침식 '+a+' · 3턴':id===25?'약화 '+d+'턴':'등대불 +'+a;
  const all=living(b),targets=id===16?[target==null?all[0]:b.pack[target]]:all;
  for(const f of targets)if(f)strikeLabel(b.pack?'mob'+b.pack.indexOf(f):'foe',mark,strikeSigns[kind][0],kind)
 }
 sound('flip');
 if(result.frames.length>1)return replayCleansing(id,result);
 sound(({5:'bolt',7:'deal',8:'anchor',11:'spine',12:'heal',13:'squid',15:'flame'})[id]||(shield?'guard':damage||absorbed?'slash':'special'),{surge});
 if(surge)sound('wave');
 if(result.charged&&g.phase==='battle'&&!lesson)msg('물결 3/3 · 다음 턴에 만조가 돼요');
 if(surge&&!lesson)msg((id===10?'등대의 빛 · 이번 만조부터 전체 피해 ':'만조! 전체 피해 ')+b.surge+(result.cleared?' · '+result.cleared+' 해제':''));
 else if(id===19&&result.cleared&&!result.charged)msg(result.cleared+' 해제');
 if(result.spikes)showHazard(result.spikes,'thorn');
 if(surge)crestWave();
 const frame=result.frames[0];
 if(frame?.hits.length){
  const kind=hitStyle(id,frame.wave),color=strikeSigns[kind][0];
  motion('hero','rush');
  for(const h of frame.hits){
   const caption=hitCaption(h,frame.wave)+(!frame.wave&&h.hp&&id===11?'\n잔불 +'+valuesFor(castId,b.boon)[1]:!frame.wave&&h.hp&&id===13?'\n약화 '+valuesFor(castId,b.boon)[1]+'턴':'');
   if(h.which>=0){
    const [x,y]=atMob(h.which);arc(x,-18,color,0,y);
    mobImpact(h.which,caption,color,h.cleared,false,kind)
   }else{
    playerArt(id);motion('foe','hurt');impact('foe',caption,color,false,false,kind)
   }
  }
 }
 if(shield||heal)showSupport(shield,heal);
 if(g.phase!=='battle'){if(!b.pack)actor(false);return finishDelay(650)}
 render();
 if(lesson&&g.used===2&&!lesson.tideSeen){lesson.tideSeen=true;explainStep()}
 if(b.pack)result.changes.forEach((c,j)=>{if(!c.dead&&(c.loss||c.absorbed))motion('mob'+j,'hurt')});
 return
 }
 if(k==='end'){
 stopAutoEnd();
 if(b.pack)return playQueue(packRound());
 let event=endTurn();
 const pause=enemyTurn(event);
 return finishDelay(pause+(event.skipped?170:795+beatMs*Math.max(0,(event.hits?.length||1)-1)))
 }
 sub='';sound(({fresh:'horn',hard:'horn',claim:'relic',cash:'buy',take:'flip',answer:i===0?'relic':'wrong',buy:'buy',get:'relic',sleep:'heal',doUp:'relic',doRm:'flip'})[k]||'tap');
 switch(k){
 case 'fresh':if(ongoing())suspended=g;atHome=false;fresh();break;
 case 'claim':if(g.find==null)g.coins+=60;else g.relic.push(g.find);g.phase='map';if(g.find!=null)msg(relics[g.find][0]+' 획득!');break;
 case 'cash':g.coins+=45;g.phase='map';break;
 case 'hard':if(ongoing())suspended=g;atHome=false;fresh(true);break;
 case 'next':g.phase=g.phase==='reward'?'growth':'map';break;

 case 'take':if(g.phase!=='reward')return;g.deck.push(g.offers[i]);g.phase='growth';break;
 case 'answer':g.recovered=Math.min(10,g.max-g.hp);g.correct=i===0;g.chose=i;g.coins+=g.correct?30:10;if(g.correct)heal(10);g.phase='answer';break;
 case 'buy':g.deck.push(g.shop[i]);g.shop[i]=null;g.coins-=35;msg('덱에 카드를 넣었어요.');break;
 case 'get':g.coins-=65;g.relic.push(g.stock);g.stock=null;msg(relics[g.relic.at(-1)][0]+' 획득!');break;
 case 'sleep':heal(22);g.phase='map';break;
 case 'upgradepick':chosen=i;sub='confirmup';break;
 case 'removepick':chosen=i;sub='confirmrm';break;
 case 'doUp':g.deck[chosen]+=CARD_COUNT;g.phase='map';break;
 case 'doRm':if(!canRemove(chosen))return;g.deck.splice(chosen,1);g.removed=true;g.coins-=35;break;
 }
 render()
}
document.addEventListener('click',ev=>{
 let el=ev.target.closest('[data-do]');
 if(!el||el.disabled||(!$('veil').hidden&&!$('veil').contains(el)))return;
 act(el.dataset.do)
});
document.addEventListener('keydown',ev=>{
 if(bookPanel.open||ev.repeat||locked)return;
 if(aiming>=0&&ev.key==='Escape'){clearTarget();return}
 if(aiming>=0&&/^[1-3]$/.test(ev.key)){act('target:'+(Number(ev.key)-1));return}
 if(ev.key==='Escape'&&lesson&&!sub){act('quitLesson');return}
 if(ev.key==='Escape'&&sub)act('close');
 else if(atHome||inMap||g.phase!=='battle')return;
 else if($('veil').hidden&&/^[1-5]$/.test(ev.key)&&g.b.hand.length>=Number(ev.key))act('play:'+(Number(ev.key)-1));
 else if($('veil').hidden&&ev.key.toLowerCase()==='e')act('end')
});
$('sky').innerHTML='<div class="relics"></div>'+Array.from({length:30},()=>'<i style="left:'+rand(100)+'%;top:'+(44+rand(36))+'%;animation-delay:-'+rand(60)/10+'s"></i>').join('');
try{lastAutoRaw=localStorage.getItem(key);let state=JSON.parse(lastAutoRaw);if(validVoyage(state?.g)){g=state.g;started=true;suspended=validVoyage(state.backup)?state.backup:null}muted=!!state?.muted}catch{}
for(const run of [g,suspended]){
 if(!run)continue;upgradeSave(run);if(run.studyVersion===15)continue;
 run.studyVersion=15;run.recentTrials=[];
 if(run.phase==='challenge'&&run.trial?.revision!==15){
  const parent=g;g=run;startTrial(run.trial?.kind||'fight');g=parent
 }
 if(run.phase==='answer'&&run.q!=null)run.phase='map';
}
if(!g){fresh();started=false}if(!g.squads)g.squads={3:1,5:1,6:1};if(g.relic.length)g.gift=true;render()
