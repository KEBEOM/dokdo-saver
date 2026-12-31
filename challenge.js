"use strict";
function startTrial(kind){
 const boss=kind==='boss',base=24+3*((g.lap||0)%4);
 let ids,review=false;
 if(boss) ids=[base,base+1,base+2];
 else if(lesson) ids=[0];
 else{
  g.studyCount=(g.studyCount||0)+1;
  g.reviewQueue??=[];
  if(g.reviewQueue.length&&g.reviewQueue[0].due<=g.studyCount){
   ids=[g.reviewQueue.shift().id];review=true
  }else{
   const all=Array.from({length:24},(_,i)=>i);
   const available=all.filter(i=>!(g.recentTrials||[]).includes(i>>1)&&!g.reviewQueue.some(x=>(x.id>>1)===(i>>1)));
   const topics=[...new Set(available.map(i=>trials[i][0]))];
   const topic=mix(topics.filter(t=>t!==g.lastTopic))[0]||topics[0];
   ids=[mix(available.filter(i=>trials[i][0]===topic))[0]??mix(all)[0]]
  }
  g.lastTopic=trials[ids[0]][0];
  g.recentTrials=[...(g.recentTrials||[]),ids[0]>>1].slice(-5)
 }
 g.trial={revision:15,kind,ids,review,orders:ids.map(()=>mix([0,1,2])),index:0,answers:[],score:0};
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
 if(i!==0&&!lesson&&t.ids.length===1){
  g.reviewQueue??=[];
  g.reviewQueue.push({id:t.ids[0]^1,due:(g.studyCount||0)+3})
 }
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
 const label=lesson?'연습 문제':n===3?topic:t.review?'복습 문제':t.kind==='elite'?'정예전':'일반전';
 const header='<div class="trialTop"><b>'+label+' · '+(j+1)+' / '+n+'</b><span>'+t.ids.map((_,i)=>'<i class="'+(i<t.answers.length?(t.answers[i]===0?'yes':'no'):j===i?'now':'')+'">'+(i<t.answers.length?(t.answers[i]===0?'✓':'×'):i+1)+'</i>').join('')+'</span></div>';
 const rules=lesson?'연습에서는 능력치가 바뀌지 않아요.':n===3?'3개 맞히면 카드 효과 +1　·　2개는 그대로　·　1개 이하는 쇠약':'맞히면 30% 확률로 카드 효과 +1　·　틀리면 쇠약';
 let body;
 if(!answered){
  body='<h3>'+q+'</h3><div class="answers">'+t.orders[j].map((x,k)=>'<button data-do="trialAnswer:'+x+'"><span>'+(k+1)+'</span>'+answers[x]+'</button>').join('')+'</div><div class="quizNote">'+rules+'</div>'+(lesson?'<div class="quizNote">실제 항해에서는 맞히면 30% 확률로 카드 효과가 1 오르고, 틀리면 쇠약에 걸려요.</div>':'<small>쇠약 · 이번 전투 동안 직접 정화량과 카드 방어 −1</small>')
 }else{
  const source='6학년 사회과 학습 보완 자료 '+trials[t.ids[j]][6]+'쪽';
  body='<h3 class="'+(correct?'good':'bad')+'">'+(correct?'정답이에요!':'아쉬워요!')+'</h3><div class="explanation"><p class="asked">'+q+'</p><strong>정답　'+right+'</strong>'+(correct?'':'<p class="myPick">내가 고른 답　'+answers[picked]+'</p>')+'<p>'+why+'</p><small>'+source+'</small></div>';
  if(final){
   const outcome=lesson?'연습 완료 · 능력치는 그대로':t.effect===1?'축복 · 모든 카드 효과 +1':t.effect===-1?'쇠약 · 직접 정화량과 카드 방어 −1':'능력치는 그대로';
   const note=lesson?'이제 카드로 정령 두 마리를 구해 봐요.':n===3?n+'문제 중 '+t.score+'개 정답':t.effect===0?'정답이에요. 이번에는 축복이 나오지 않았어요.':t.effect>0?'30% 확률의 축복을 받았어요!':'쇠약은 이번 전투가 끝나면 사라져요.';
   body+='<div class="verdict v'+t.effect+'"><small>'+note+'</small><b>'+outcome+'</b></div>'
  }else body+='<div class="quizNote">현재 '+t.score+'개 정답 · '+(n-j-1)+'문제 남음</div>';
  body+=row(btn(final?'전투 시작':'다음 문제','trialContinue','gold'))
 }
 modal(n===3?'보스전 · 독도 탐구':topic,'<div class="trial">'+header+body+'</div>'+(lesson?'<button class="quitTrial" data-do="quitLesson">연습 종료</button>':''));
 const panel=$('veil').querySelector('.panel');panel.tabIndex=-1;panel.focus({preventScroll:true})
}
// Localized wording is independent of battle math. Repeat counts and costs stay fixed.
function valuesFor(c,mod=0){
 const spec=cards[c%CARD_COUNT],values=spec[c>=CARD_COUNT?4:3];
 return values.map((v,i)=>v+(mod>0?1:mod<0?-spec[5][i]:0))
}
function directAmount(base,b=g.b){return Math.max(0,base+b.power-(b.ink?2:0))}
function battleText(c){return cardLabel(c,true)}
// Short faces are read top to bottom. The guide below uses complete sentences.
function cardLabel(c,live=false){
 const id=c%CARD_COUNT,b=live?g.b:null,[v,w]=valuesFor(c,b?.boon);
 const hit=b?directAmount(v):v;
 switch(id){
 case 0:case 15:return '정령 하나\n정화 '+hit;
 case 1:case 6:case 14:return '이번 턴\n내 방어 +'+v;
 case 2:return '정령 하나\n정화 '+hit+'\n내 방어 +'+w;
 case 3:case 5:return '같은 정령에\n정화 '+hit+' × '+(id===3?3:2)+'회';
 case 4:return '이번 턴\n내 기력 +'+v;
 case 7:return '정령 하나\n정화 '+hit+'\n카드 '+w+'장 뽑기';
 case 8:return '내 방어 +'+v+'\n'+(b?'정화 '+directAmount(v+b.block):'방어만큼 정화')+'\n방어 유지';
 case 9:return '전투 끝까지\n직접 정화할 때\n매번 +'+v;
 case 10:return b&&canUseTide(b)?'만조 '+b.surge+' → '+(b.surge+v)+'\n전투 끝까지':'이번 만조부터\n전투 끝까지\n만조 정화 +'+v;
 case 11:return '즉시 정화 '+hit+'\n잔불 +'+w+'\n최대 3턴';
 case 12:return b&&g.hp===g.max?'내 체력 가득\n내 방어 +'+w:'내 체력 +'+(b?Math.min(g.max-g.hp,v):v)+'\n내 방어 +'+w;
 case 13:return '정화 '+hit+'\n그 적의 공격\n'+w+'턴간 약화';
 case 16:return '잔불 +'+v+'\n매 턴 1 감소\n최대 3턴';
 case 17:return '전체 침식\n3턴 동안\n매 턴 정화 '+v;
 case 18:{
  const foes=b?living(b):[],embers=foes[0]?.poison||0;
  if(foes.length&&foes.every(f=>f.poison===embers))return !embers?'잔불 없음\n정화 '+hit:'잔불 '+embers+' 소모\n정화 '+directAmount(v+3*embers);
  if(foes.length){const hits=foes.map(f=>directAmount(v+3*f.poison));return '잔불 전부 소모\n대상에 따라\n정화 '+Math.min(...hits)+'~'+Math.max(...hits)}
  return '잔불 전부 소모\n정화 '+v+'\n+ 잔불 × 3'
 }
 case 19:return '내 방어 +'+v+'\n내 먹물·꽃가루\n별기린 공격 강화\n모두 해제';
 case 20:return b&&g.hp<=5?'체력 부족\n6 이상 필요\n정화 '+hit:'체력 6 이상\n내 체력 −5\n정화 '+hit;
 case 21:return b?'내 방어 '+b.block+' 소모\n정화 '+directAmount(v+2*b.block):'방어 전부 소모\n정화 '+v+'\n+ 방어 × 2';
 case 22:return '지금 기력 +'+v+'\n다음 턴\n내 기력 −1';
 case 23:return b?'정화 '+hit+' × '+(g.hp*2<=g.max?3:1)+'회\n'+(g.hp*2<=g.max?'내 체력\n절반 이하':'체력 '+Math.floor(g.max/2)+' 이하\n3회 정화'):'정화 '+hit+'\n체력 절반 이하\n3회 정화';
 case 24:return '다음 턴부터\n3턴 동안\n매 턴 체력 +'+v;
 case 25:return '내 방어 +'+v+'\n모든 적의 공격\n'+w+'턴간 약화';
 case 26:return '모든 정령\n각각 정화 '+hit;
 case 27:return '모든 정령에\n매 턴 잔불 +'+v+'\n최대 3턴'
 }
}
