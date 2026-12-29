"use strict";
// Each item has a topic, a prompt, its correct answer, two distractors and a short explanation.
const quizSources={
 위치:['외교부 · 독도의 위치','https://dokdo.mofa.go.kr/kor/introduce/location.jsp'],
 자연:['외교부 · 자연환경','https://dokdo.mofa.go.kr/kor/introduce/nature.jsp'],
 역사:['외교부 · 독도 이야기','https://dokdo.mofa.go.kr/kor/'],
 주소:['국가유산청 · 독도 천연보호구역','https://www.heritage.go.kr/heri/cul/culSelectDetail.do?VdkVgwKey=16%2C03360000%2C37&pageNo=1_1_1_0']
};
const trials=[
 ['위치','독도를 이루는 두 큰 섬은?','동도와 서도','남도와 북도','울릉도와 죽도','동쪽 섬은 동도, 서쪽 섬은 서도예요.'],
 ['위치','독도는 어느 바다에 있을까요?','동해','서해','남해','독도는 울릉도에서 동남쪽으로 떨어진 동해의 섬이에요.'],
 ['위치','울릉도에서 독도까지의 거리는?','87.4 km','8.7 km','874 km','울릉도와 독도 사이의 거리는 약 87.4 km예요.'],
 ['위치','동도와 서도 중 더 높은 섬은?','서도','동도','높이가 같다','서도는 168.5 m, 동도는 98.6 m예요.'],
 ['위치','독도에서 더 가까운 섬은?','울릉도','일본 오키섬','거리가 같다','울릉도까지는 87.4 km, 오키섬까지는 157.5 km예요.'],
 ['위치','동도와 서도 주변의 부속 도서는 몇 개일까요?','89개','9개','189개','동도와 서도에 작은 섬과 바위섬 89개를 더하면 모두 91개예요.'],
 ['위치','동도와 서도 중 면적이 더 넓은 섬은?','서도','동도','면적이 같다','서도의 면적은 약 8만 9천 ㎡로 동도보다 넓어요.'],
 ['주소','독도가 속한 도는 어디일까요?','경상북도','전라남도','경기도','독도의 행정 주소는 경상북도 울릉군 울릉읍 독도리예요.'],
 ['주소','독도가 속한 군은 어디일까요?','울릉군','울진군','영덕군','독도는 경상북도 울릉군에 속해요.'],
 ['주소','독도의 자연을 지키기 위해 지정한 국가유산은?','천연기념물','국보','보물','독도 천연보호구역은 천연기념물로 지정되어 있어요.'],
 ['자연','독도에서 고양이처럼 우는 바닷새는?','괭이갈매기','참새','까치','야옹 소리를 닮은 울음 때문에 괭이갈매기라는 이름이 붙었어요.'],
 ['자연','독도 바위틈에서 보랏빛 꽃을 피우는 식물은?','해국','소나무','강아지풀','해국은 바닷가에서 자라는 국화과 식물이에요.'],
 ['자연','독도 앞바다에 사는 동물 중 먹물을 뿜는 것은?','오징어','홍합','전복','오징어는 위험할 때 먹물로 시야를 가리고 달아나요.'],
 ['자연','독도 바다에서 볼 수 있는 해조류는?','다시마','소라','복어','다시마와 미역은 해조류예요. 소라와 복어는 동물이에요.'],
 ['자연','독도의 기후는 어떤 특징이 있을까요?','바다의 영향을 많이 받는다','일 년 내내 비가 오지 않는다','항상 얼음으로 덮여 있다','독도는 주변 바다와 난류의 영향을 받는 해양성 기후예요.'],
 ['자연','독도에서 작은 물방울이 공중에 떠서 앞이 흐려지는 현상은?','안개','무지개','오로라','독도에는 작은 물방울이 공중에 떠 있는 안개가 자주 껴요.'],
 ['역사','옛 문헌에서 독도를 부른 이름은?','우산도','탐라','한양','옛 기록에 나오는 우산도는 오늘날의 독도예요.'],
 ['역사','1900년 대한제국 칙령 제41호에 나오는 독도 이름은?','석도','강화도','거문도','칙령은 석도를 울도군이 관할한다고 밝혔어요.'],
 ['역사','우산과 무릉 두 섬을 기록한 조선의 책은?','세종실록 지리지','동의보감','훈민정음 해례본','세종실록 지리지에는 맑은 날 두 섬이 서로 보인다고 적혀 있어요.'],
 ['역사','이사부가 신라에 복속시킨 섬나라는?','우산국','가야','발해','신라 장군 이사부는 512년에 우산국을 복속시켰어요.']
];
function startTrial(kind){
 const count=kind==='boss'?3:1;
 const ids=[],topics=new Set();
 for(let i=0;i<count;i++){
  let options=trials.map((q,j)=>j).filter(j=>!topics.has(trials[j][0]));
  const unseen=options.filter(j=>!(g.recentTrials||[]).includes(j));
  const id=lesson?0:mix(unseen.length?unseen:options)[0];
  ids.push(id);topics.add(trials[id][0])
 }
 g.recentTrials=[...(g.recentTrials||[]),...ids].slice(-10);
 g.trial={kind,ids,orders:ids.map(()=>mix([0,1,2])),index:0,answers:[],score:0};
 g.phase='challenge'
}
function gradeTrial(n,score){
 if(n===3)return score===3?1:score===2?0:-1;
 return score===0?-1:Math.random()<.30?1:0
}
function answerTrial(i){
 const t=g.trial;
 if(!t||g.phase!=='challenge'||t.answers.length!==t.index||!t.orders[t.index].includes(i))return;
 t.answers.push(i);if(i===0)t.score++;
 if(t.answers.length===t.ids.length)t.effect=lesson?0:gradeTrial(t.ids.length,t.score);
 save();sound(i===0?'relic':'wrong');trialPanel()
}
function proceedTrial(){
 const t=g.trial;
 if(!t||g.phase!=='challenge'||t.answers.length!==t.index+1)return;
 if(t.index+1<t.ids.length){t.index++;save();sound('tap');return trialPanel()}
 delete g.trial;startFight(t.kind,t.effect);render();sound(t.effect>0?'highTide':'deal')
}
function trialPanel(){
 const t=g.trial,n=t.ids.length,j=t.index,[topic,q,right,a,b,why]=trials[t.ids[j]],answered=t.answers.length>j;
 const picked=t.answers[j],correct=picked===0,final=answered&&j+1===n,answers=[right,a,b];
 const label=lesson?'연습 문제':n===3?'보스전':t.kind==='elite'?'정예전':'일반전';
 const header='<div class="trialTop"><b>'+label+' · '+(j+1)+' / '+n+'</b><span>'+t.ids.map((_,i)=>'<i class="'+(i<t.answers.length?(t.answers[i]===0?'yes':'no'):j===i?'now':'')+'">'+(i<t.answers.length?(t.answers[i]===0?'✓':'×'):i+1)+'</i>').join('')+'</span></div>';
 const rules=lesson?'연습에서는 능력치가 바뀌지 않아요.':n===3?'0~1개 쇠약　·　2개 유지　·　3개 카드 효과 +1':'정답 시 30% 확률로 카드 효과 +1　·　오답 시 쇠약';
 let body;
 if(!answered){
  body='<h3>'+q+'</h3><div class="answers">'+t.orders[j].map((x,k)=>'<button data-do="trialAnswer:'+x+'"><span>'+(k+1)+'</span>'+answers[x]+'</button>').join('')+'</div><div class="quizNote">'+rules+'</div>'+(lesson?'<div class="quizNote">실전은 정답 시 30% 확률로 카드 효과 +1, 오답 시 쇠약이에요.</div>':'<small>쇠약 시 타격 피해와 카드 방어 −1 · 이번 전투만 적용</small>')
 }else{
  const [source,url]=quizSources[topic];
  body='<h3 class="'+(correct?'good':'bad')+'">'+(correct?'정답이에요!':'아쉬워요!')+'</h3><div class="explanation"><strong>정답　'+right+'</strong><p>'+why+'</p><a href="'+url+'" target="_blank" rel="noopener">'+source+' ↗</a></div>';
  if(final){
   const outcome=lesson?'연습 완료 · 능력치 유지':t.effect===1?'축복 · 모든 카드 효과 +1':t.effect===-1?'쇠약 · 타격 피해와 카드 방어 −1':'능력치 유지';
   const note=lesson?'이제 카드로 두 마리를 상대해 봐요.':n===3?n+'문제 중 '+t.score+'개 정답':t.effect===0?'정답이지만 이번에는 축복이 발동하지 않았어요.':t.effect>0?'30% 확률로 축복이 발동했어요.':'다음 전투에서는 쇠약이 사라져요.';
   body+='<div class="verdict v'+t.effect+'"><small>'+note+'</small><b>'+outcome+'</b></div>'
  }else body+='<div class="quizNote">현재 '+t.score+'개 정답 · '+(n-j-1)+'문제 남음</div>';
  body+=row(btn(final?'전투 시작':'다음 문제','trialContinue','gold'))
 }
 modal('독도 퀴즈','<div class="trial">'+header+body+'</div>'+(lesson?'<button class="quitTrial" data-do="quitLesson">연습 종료</button>':''));
 const panel=$('veil').querySelector('.panel');panel.tabIndex=-1;panel.focus({preventScroll:true})
}
// Variable effect magnitudes, in printed order. Costs and repeat counts stay fixed.
function valuesFor(c,mod){
 const id=c%16,desc=cards[id][c>=16?4:3];
 return Array.from(desc.matchAll(/(피해|방어|중독|기력|회복|공격력|약화|뽑기) *[+]?([0-9]+)/g),m=>Number(m[2])+(mod>0?1:mod<0&&(m[1]==='방어'||m[1]==='피해'&&id!==10)?-1:0))
}
function battleText(c){
 const mod=g.b.boon||0,desc=cards[c%16][c>=16?4:3];
 if(!mod)return desc;
 const values=valuesFor(c,mod);
 return desc.replace(/(피해|방어|중독|기력|회복|공격력|약화|뽑기) *[+]?[0-9]+/g,m=>m.replace(/[0-9]+/,values.shift()))
}
