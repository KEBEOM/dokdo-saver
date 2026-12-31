"use strict";
// The practice run uses the real combat engine but never writes to the voyage slot.
let lesson=null;
const lessonKey='dokdo.lesson.v1';
let learned=false;
try{learned=localStorage.getItem(lessonKey)==='yes'}catch{}
function rememberLesson(){
 learned=true;
 try{localStorage.setItem(lessonKey,'yes')}catch{}
}
function offerLesson(){
 sub='intro';
 modal('첫 항해를 준비해요',`<div class="rookie">${compassArt()}<p>빛나는 곳을 눌러 두 턴만 연습해 봐요.<br>길 찾기부터 만조와 능력 강화까지 함께해요.</p></div>`+row(btn('바로 출항','direct'),btn('튜토리얼 시작','practice','gold')),false,true)
}
function startLesson(){
 stopAutoEnd();
 lesson={g,started,suspended,picked,mapScroll,marked,legendOpen,pulses};
 sub='';atHome=false;inMap=false;marked='';legendOpen=false;
 fresh();
 // A fixed second hand makes the finishing combo repeatable.
 g.deck=[0,1,2,1,3,0,1,3,1,0];
 document.body.classList.add('learning');
 sound('draw');render()
}
function leaveLesson(proceed=false){
 const prior=lesson;if(!prior)return;
 if(aiming>=0)clearTarget();
 stopAutoEnd();
 lesson=null;
 ({g,started,suspended,picked,mapScroll,marked,legendOpen,pulses}=prior);
 sub='';inMap=false;atHome=true;
 $('coach').hidden=true;$('veil').hidden=true;$('atlas').hidden=true;
 document.body.classList.remove('learning');
 document.querySelectorAll('.teach').forEach(e=>e.classList.remove('teach'));
 clearTimeout(noticeTimer);$('toast').className='';
 $('hand').dataset.turn='';
 if(proceed){rememberLesson();return act(ongoing()?'resume':'fresh')}
 sound('close');homeView()
}
function learnGrowth(i){
 g.deck.push(g.offers[i]);lesson.cardName=cards[g.offers[i]%CARD_COUNT][0];
 g.phase='growth';sound('flip');growth()
}
function completeLesson(i){
 const [key,name,n]=growthStats[i],from=attribute(key);
 if(key==='max'){g.max+=n;heal(n)}else g.stats[key]=n;
 rememberLesson();lesson.done=true;sub='learned';sound('relic');
 const back=lesson.started&&lesson.g.phase!=='lost';
 modal('첫 전투 승리!',`<div class="rookie"><img alt="" src="s10.webp"><p>덱에 <b>${lesson.cardName}</b> 추가 · ${name} <b>${from} → ${attribute(key)}</b></p><p>실전에서는 점선을 따라 9층까지 올라가 강치를 구해요. 그다음엔 잔영을 쫓아 계속 오를 수 있어요.</p><small>연습은 여기까지예요. 실제 항해 기록은 그대로예요.</small></div>`+row(btn('메인 화면','quitLesson'),btn(back?'이어서 항해':'새 항해 시작','launchLesson','gold')),false,false)
}
function lessonReward(){
 $('coach').hidden=true;
 modal('8 / 9　카드 보상','<p>정령을 구하면 금화와 카드를 받아요.<br><b>카드 한 장</b>을 골라 다음 전투에 쓸 카드 묶음인 덱에 넣어 보세요.</p><div class="cards tutorCards">'+g.offers.map((c,i)=>card(c,'take:'+i)).join('')+'</div>'+row(btn('카드 설명','rules:2'),btn('연습 종료','quitLesson')),false,false)
}
function lessonGift(){
 $('coach').hidden=true;
 giftView();
 const panel=$('veil');
 panel.querySelector('.close')?.remove();
 panel.querySelector('h2').textContent='2 / 9　유물 선택';
 panel.querySelector('p').textContent='가운데 몽돌을 눌러 보세요. 지니고만 있어도 내 턴이 시작될 때마다 방어 3을 얻어요.';
 panel.querySelectorAll('.treasure').forEach((el,i)=>{el.disabled=i!==1;el.classList.toggle('teach',i===1)});
 panel.querySelector('.row button').textContent='연습 종료';
 panel.querySelector('.row button').dataset.do='quitLesson'
}
// Card id, required enemy slot (if any), prompt and targeting hint.
const exercises=[
 [0,1,'<b>환도 베기</b>를 누르세요.','카드 왼쪽 위의 1은 쓰는 기력이에요.','오른쪽 <b>가시복실</b>을 누르세요.','피해 6으로 체력이 15에서 9로 줄어요.'],
 [1,null,'<b>태극 방패</b>를 누르세요.','적의 공격은 4 + 3 = 7이에요. 방어를 3에서 8로 올려요.'],
 [2,0,'<b>파도 몰이</b>를 누르세요.','방어는 8이면 충분해요. 물결을 한 칸 더 채워 봐요.','왼쪽 <b>콩집게</b>를 누르세요.','물결 3/3이 되면 다음 턴에 만조가 돼요.'],
 [3,0,'<b>만조 상태!</b> 삼연참을 누르세요.','첫 카드로 모든 정령에게 5씩 피해를 더 줘요.','왼쪽 <b>콩집게</b>를 누르세요.','삼연참은 세 번, 만조는 전체에 한 번 적용돼요.'],
 [0,null,'<b>환도 베기</b>로 마무리하세요.','만조로 가시복실의 체력이 4만 남았어요.']
];
const pointers=[
 ['항로 읽기','맨 아래가 출발점이에요. ×2는 정령 둘을 구하는 곳이에요.','지점을 누르면 아래에 적 이름이 나와요. 실전에서는 점선을 따라 원하는 길을 골라요.'],
 ['유물','가지고만 있으면 전투에서 저절로 도움을 주는 물건이에요.','몽돌은 매 턴 시작할 때 해랑에게 방어 3을 줘요.'],
 ['기력과 카드','기력 3으로 시작해요. 기력 1짜리 환도 베기를 쓰면 2가 남아요.','카드를 길게 누르면 효과를 볼 수 있어요. 공격 카드를 짧게 누른 뒤 정령을 고르세요.'],
 ['먼저 공격을 읽어요','적 머리 위 숫자는 이번 턴이 끝날 때 받을 공격이에요. 콩집게 4와 가시복실 3을 합쳐 7이에요.','몽돌 3 + 태극 방패 5 = 방어 8. 공격 7을 모두 막으면 체력은 줄지 않아요.'],
 ['물결을 채워요','카드 한 장에 한 칸씩 차요. 환도 베기와 태극 방패로 두 칸이 찼어요.','파도 몰이로 3/3을 채우면 다음 내 턴이 만조예요. 만조 전용 카드는 그때 첫 카드로만 쓸 수 있어요.'],
 ['공격 7을 전부 막았어요','방어 12로 공격 7을 모두 막았어요. 새 턴에는 남은 방어가 사라지고 몽돌로 방어 3을 얻어요.','이번 턴은 만조예요. 첫 카드로 삼연참을 쓰면 한 정령에게 3번 피해를 주고, 모든 정령의 체력을 5씩 더 줄여요.'],
 ['마지막 한 마리','만조로 가시복실의 체력이 9에서 4로 줄었어요. 물결은 다시 0/3이에요.','정령이 한 마리만 남으면 카드를 누르는 것만으로 바로 써요. 기력 1로 피해 6을 주는 환도 베기를 써 보세요.']
];
function explainStep(){
 const step=Number($('coach').dataset.step);
 const [title,one,two]=pointers[step-1];
 stopAutoEnd();
 bookPanel.innerHTML='<section class="stepNote"><h3>'+title+'</h3><p>'+one+'</p><p>'+two+'</p></section>'+btn('연습으로 돌아가기','returnPractice','gold');
 bookPanel.querySelector('button').removeAttribute('data-do');bookPanel.querySelector('button').setAttribute('data-return','');
 bookPanel.showModal()
}
function teachPoint(el){if(el)el.classList.add('teach')}
function coach(){
 if(!lesson)return;
 const box=$('coach'),b=g.b;
 document.querySelectorAll('.teach').forEach(e=>e.classList.remove('teach'));
 if(sub||!['map','battle'].includes(g.phase)){box.hidden=true;return}
 let step,text,why;
 if(g.phase==='map'){
  step=1;
  const chosen=picked===1;
  text=chosen?'아래 <b>출항하기</b>를 누르세요.':'맨 아래 가운데 <b>×2</b>를 누르세요.';
  why=chosen?'콩집게와 가시복실이 기다리고 있어요.':'×2는 적이 두 마리라는 뜻이에요.';
  teachPoint(document.querySelector(chosen?'#dock [data-do="visit:1"]':'#chart [data-do="pick:0,1"]'))
 }else{
  if(!b.energy){step=5;text='<b>3/3 충전 완료!</b>';why='기력이 0이라 자동으로 턴이 끝나요.'}
  else{
   const ex=exercises[g.used];if(!ex)return;
   step=3+g.used;text=aiming>=0?ex[4]:ex[2];why=aiming>=0?ex[5]:ex[3];
   [...$('hand').children].forEach((el,i)=>{
    el.disabled=b.hand[i]%CARD_COUNT!==ex[0];
    if(!el.disabled&&aiming<0&&b.hand.findIndex(c=>c%CARD_COUNT===ex[0])===i)teachPoint(el)
   });
   if(aiming>=0)teachPoint($('mob'+ex[1]));
   if(g.used===2||g.used===3)teachPoint($('tide').firstElementChild);
  }
  $('controls').querySelector('.finish button').disabled=true
 }
 box.hidden=false;
 box.className=g.phase;
 box.dataset.step=step;
 box.innerHTML='<div class="teachNumber">'+step+'<small> / 9</small></div><div class="teachLine" role="status"><strong>'+text+'</strong><span>'+why+'</span></div><div class="lessonTools"><button data-do="explainStep" '+(g.phase==='battle'&&!b.energy?'disabled':'')+'>설명</button><button aria-label="연습 종료" data-do="quitLesson">종료</button></div>'
}
function lessonAction(k,v,i){
 if(!lesson){
  if(k==='practice'&&atHome){startLesson();return true}
  if(k==='direct'&&sub==='intro'){rememberLesson();sub='';act('fresh');return true}
  if(k==='new'&&!started&&!learned){offerLesson();return true}
  return false
 }
 if(k==='explainStep'){explainStep();return true}
 if(k==='gain'&&g.phase==='growth'&&!lesson.done&&growthStats[i]){completeLesson(i);return true}
 if(k==='quitLesson'||k==='home'){leaveLesson();return true}
 if(k==='launchLesson'){leaveLesson(true);return true}
 if(k==='close'&&lesson.done){leaveLesson();return true}
 if(lesson.done)return true;
 if(sub==='gift')return k!=='close'&&!(k==='giftpick'&&i===1);
 if(g.phase==='reward'){
  if(k==='take'&&g.offers[i]!=null)learnGrowth(i);
  return true
 }
 if(g.phase==='growth')return true;
 if(g.phase==='map'){
  if(k==='pick'&&v==='0,1'||k==='visit'&&i===1)return false;
  const stop=document.querySelector('#chart [data-do="pick:0,1"]');
  if(stop)stop.scrollIntoView({block:'center',behavior:'smooth'});
  msg('가운데 ×2 지점에서 연습해요.');return true
 }
 const b=g.b,ex=exercises[g.used];
 if(k==='end'&&b.energy===0)return false;
 if(k==='cancel')return false;
 if(!b.energy||!ex)return true;
 if(k==='summary'||k==='relic'){explainStep();return true}
 if(k==='play'&&b.hand[i]%CARD_COUNT===ex[0])return false;
 if(k==='target'&&aiming>=0&&i===ex[1])return false;
 if(k==='cast'){
  const [slot,enemy]=v.split(',').map(Number);
  if(b.hand[slot]%CARD_COUNT===ex[0]&&enemy===ex[1])return false
 }
 if(k==='cast'||k==='target'||k==='play')msg(ex[1]!=null&&(aiming>=0||k==='cast')?'빛나는 정령을 눌러 보세요.':'빛나는 카드를 먼저 눌러 보세요.');
 else msg(aiming>=0?'빛나는 정령을 눌러 보세요.':cards[ex[0]][0]+' 카드를 눌러 보세요.');
 return true
}
