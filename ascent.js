"use strict";
const heights=['안개 초입','갈매기 고개','물안개 길','구름 계단','바람 쉼터','그림자 문','하늘 바다','잔영의 능선','검은 파도'];
const floorAt=(j,run=g)=>(run.lap||0)*9+j+1;
const placeAt=(j,run=g)=>(run.lap?heights:places)[j];
// Nine floors make a round. The guardian waits on the last one.
const roundAt=(run=g)=>(run.lap||0)+1;
function floorMark(j){
 return '<span class="floorMark"><b>'+roundAt()+'라운드</b><strong>'+floorAt(j)+'층</strong></span>'
}
const foeScale=()=>1+(g.lap||0)*.55;
const growthStats=[
 ['power','공격력',1,'카드로 피해를 줄 때마다 더해져요','sword'],
 ['guard','방어',1,'내 턴이 시작될 때마다 얻어요','shield'],
 ['wave','만조 피해',3,'만조 때마다 모든 정령에게','wave'],
 ['max','최대 체력',10,'지금 체력도 10 회복해요','heart']
];
function attribute(key){
 if(key==='max')return g.max;
 const fixed={power:has(3)?2:0,guard:has(1)?3:0,wave:has(2)?9:5};
 return fixed[key]+(g.stats?.[key]||0)
}
function statLine(){
 return '<div class="statLine">'+growthStats.map(([key,name])=>'<span>'+name+' <b>'+attribute(key)+'</b></span>').join('')+'</div>'
}
function canRemove(i){
 return g.deck.some((c,j)=>j!==i&&[0,2,3,7,8,11,13,15,16,17,18,21,23,26].includes(c%CARD_COUNT))
}
function growth(){
 const ascent=g.stage===8;
 const choices=growthStats.map(([key,name,n,desc,symbol],i)=>{
  const v=attribute(key);
  return '<button data-do="gain:'+i+'">'+icon(symbol)+'<strong>'+name+' +'+n+'</strong><span>'+v+' → <b>'+(v+n)+'</b></span><small>'+(ascent&&key==='max'?'늘어난 체력까지 모두 회복해요':desc)+'</small></button>'
 }).join('');
 if(lesson)return modal('9 / 9　능력 강화','<p>덱에 '+lesson.cardName+' 카드를 넣었어요.<br>이제 원하는 능력을 하나 올려 보세요.</p><div class="growth">'+choices+'</div><div class="gainNote">화살표 오른쪽이 강화 후 수치예요.</div>'+row(btn('연습 종료','quitLesson')));
 modal('해랑'+'의 성장','<p>능력 하나를 고르세요. 이번 항해가 끝날 때까지 유지돼요.</p><div class="growth">'+choices+'</div><div class="gainNote">'+(ascent?(roundAt()+1)+'라운드가 시작되는 '+(floorAt(8)+1)+'층으로 올라가요.':'유물 효과까지 더한 수치예요. · 체력 '+g.hp+' / '+g.max)+'</div>')
}
function gain(i){
 if(g.phase!=='growth'||!growthStats[i])return;
 let [key,name,n]=growthStats[i];
 g.stats??={};
 if(key==='max'){g.max+=n;heal(n)}else g.stats[key]=(g.stats[key]||0)+n;
 g.phase='map';
 if(g.stage===8){
  g.lap=(g.lap||0)+1;g.hp=g.max;
  chartRun();
 }
 sound('relic');msg(name+' +'+n);render()
}
// A monotone walk across two adjacent rows connects every node without crossing paths.
function crossings(a,b){
 const links=Array.from({length:a},()=>[]);
 let x=0,y=0;
 while(true){
  links[x].push(y);
  if(x===a-1&&y===b-1)return links;
  if(x===a-1)y++;
  else if(y===b-1)x++;
  else if(a===b&&x===y&&a>2&&rand(3)===0){x++;y++}
  else if(x/(a-1)<y/(b-1)||x/(a-1)===y/(b-1)&&rand(2))x++;
  else y++
 }
}
function chartRun(){
 const pick=a=>a[rand(a.length)];
 const row=(a,b,other)=>mix([a,b,...(rand(3)?[pick(other)]:[])]);
 g.stage=-1;delete g.destination;g.path=[];g.nav=3;g.questions=mix(questions.map((_,i)=>i));
 g.route=[
  mix(['fight','fight',pick(['fight','quiz','shop'])]),
  row('fight','quiz',['shop','fight']),
  row('fight','elite',['fight','cache','shop']),
  mix([pick(['fight','quiz','fight']),pick(['rest','shop']),'fight']),
  row('cache','rest',['quiz','shop']),
  row('fight','elite',['fight','shop']),
  row('fight',pick(['quiz','shop']),['fight','elite']),
  mix(['rest',pick(['elite','fight'])]),['boss']
 ];
 g.links=g.route.slice(1).map((layer,j)=>crossings(g.route[j].length,layer.length));
 g.offsets=g.route.map(layer=>layer.map(()=>rand(9)-4));
 const pool=[1,2,3,4,6,7,8],minors=[9,10,11,12,13,14,15,16];
 let last=-1;
 g.foes=g.route.map((layer,j)=>{
  let singles=mix(pool.filter(id=>id!==last)),group=layer.filter(t=>t==='fight').length>1||rand(100)<48;
  let groupSlot=group?pick(layer.map((t,i)=>t==='fight'?i:-1).filter(i=>i>=0)):-1;
  return layer.map((t,i)=>{
   if(t==='boss')return [g.lap?17:5];
   if(t!=='fight'&&t!=='elite')return null;
   if(i===groupSlot)return mix(minors).slice(0,j>0&&rand(2)?3:2);
   last=singles.pop();return [last]
  })
 });
 if(lesson){
  g.route[0]=['fight','fight','shop'];g.foes[0]=[[1],[9,13],null];g.offsets[0]=[0,0,0]
 }
 mapScroll=null;picked=null;marked='';legendOpen=false;pulses=[];
}
function chapter(){
 const first=!g.lap,level=floorAt(8);
 const title=first?'독도 등대가 다시 빛난다':level+'층 · 잔영을 깨뜨렸다';
 const lines=first?'강치는 자유를 되찾았다. 그러나 어둠이 남긴 빈 껍데기가 구름 위로 달아났다.':'껍데기가 부서지자 갇혔던 정령들이 바다로 돌아갔다. 검은 조각 하나가 안개 위로 달아났다.';
 const facts=first?'<div class="gainNote">실제 강치는 지금은 멸종한 바다사자의 한 종류예요.<br>게임 속 강치는 그 기억을 담은 수호령이에요. (자료 13쪽)</div>':'';
 if(sub==='wonMore')return modal('더 보기',recap()+facts+'<div class="moreList">'+btn('컷씬 다시 보기','replayRescue')+btn('새 항해','new')+btn('어려운 모드로 새 항해','hard')+'</div>'+row(btn('돌아가기','close','gold')));
 const healed=g.wounds==null?'':'<div class="fullHeal">'+icon('heart')+(g.wounds<g.max?' 체력 '+g.wounds+' → <b>'+g.max+'</b>':' 체력 <b>'+g.hp+' / '+g.max+'</b>')+' · 모두 회복</div>';
 modal(title,'<img class="scene beaconEnd" src="media/rescue3.webp" alt="파도 계단"><p>'+lines+'</p>'+healed+row(btn((roundAt()+1)+'라운드 시작 · '+(level+1)+'층','ascend','gold'))+row(btn('메인 화면','home'),btn('더 보기','wonMore')));
 if(first&&!g.storySeen)showRescue()
}
