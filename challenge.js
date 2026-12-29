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
 const label=lesson?'연습 문제':n===3?topic:t.review?'다시 도전':t.kind==='elite'?'정예전':'일반전';
 const header='<div class="trialTop"><b>'+label+' · '+(j+1)+' / '+n+'</b><span>'+t.ids.map((_,i)=>'<i class="'+(i<t.answers.length?(t.answers[i]===0?'yes':'no'):j===i?'now':'')+'">'+(i<t.answers.length?(t.answers[i]===0?'✓':'×'):i+1)+'</i>').join('')+'</span></div>';
 const rules=lesson?'연습에서는 능력치가 바뀌지 않아요.':n===3?'0~1개 쇠약　·　2개 유지　·　3개 카드 효과 +1':'정답 시 30% 확률로 카드 효과 +1　·　오답 시 쇠약';
 let body;
 if(!answered){
  body='<h3>'+q+'</h3><div class="answers">'+t.orders[j].map((x,k)=>'<button data-do="trialAnswer:'+x+'"><span>'+(k+1)+'</span>'+answers[x]+'</button>').join('')+'</div><div class="quizNote">'+rules+'</div>'+(lesson?'<div class="quizNote">실전은 정답 시 30% 확률로 카드 효과 +1, 오답 시 쇠약이에요.</div>':'<small>쇠약 시 직접 정화량과 카드 방어 −1 · 이번 전투만 적용</small>')
 }else{
  const source='6학년 사회과 학습 보완 자료 '+trials[t.ids[j]][6]+'쪽';
  body='<h3 class="'+(correct?'good':'bad')+'">'+(correct?'정답이에요!':'아쉬워요!')+'</h3><div class="explanation"><strong>정답　'+right+'</strong><p>'+why+'</p><small>'+source+'</small></div>';
  if(final){
   const outcome=lesson?'연습 완료 · 능력치 유지':t.effect===1?'축복 · 모든 카드 효과 +1':t.effect===-1?'쇠약 · 직접 정화량과 카드 방어 −1':'능력치 유지';
   const note=lesson?'이제 카드로 두 마리를 상대해 봐요.':n===3?n+'문제 중 '+t.score+'개 정답':t.effect===0?'정답이지만 이번에는 축복이 발동하지 않았어요.':t.effect>0?'30% 확률로 축복이 발동했어요.':'다음 전투에서는 쇠약이 사라져요.';
   body+='<div class="verdict v'+t.effect+'"><small>'+note+'</small><b>'+outcome+'</b></div>'
  }else body+='<div class="quizNote">현재 '+t.score+'개 정답 · '+(n-j-1)+'문제 남음</div>';
  body+=row(btn(final?'전투 시작':'다음 문제','trialContinue','gold'))
 }
 modal(n===3?'보스전 · 독도 탐구':topic,'<div class="trial">'+header+body+'</div>'+(lesson?'<button class="quitTrial" data-do="quitLesson">연습 종료</button>':''));
 const panel=$('veil').querySelector('.panel');panel.tabIndex=-1;panel.focus({preventScroll:true})
}
// Variable effect magnitudes, in printed order. Costs and repeat counts stay fixed.
function valuesFor(c,mod){
 const id=c%CARD_COUNT,desc=cards[id][c>=CARD_COUNT?4:3];
 return Array.from(desc.matchAll(/(정화|방어|잔불|침식|기력|회복|정화력|약화|뽑기) *[+]?([0-9]+)/g),m=>Number(m[2])+(mod>0?1:mod<0&&(m[1]==='방어'||m[1]==='정화'&&id!==10)?-1:0))
}
// Same per-hit value as the resolver, before the target's guard and remaining darkness.
function directAmount(base,b=g.b){return Math.max(0,base+b.power-(b.ink?2:0))}
function battleText(c){
 const b=g.b,id=c%CARD_COUNT,values=valuesFor(c,b.boon),first=values[0];
 const desc=cards[id][c>=CARD_COUNT?4:3];
 const boosted=desc.replace(/(정화|방어|잔불|침식|기력|회복|정화력|약화|뽑기) *[+]?[0-9]+/g,m=>m.replace(/[0-9]+/,values.shift()));
 if(id===20&&g.hp<=5)return '체력 부족\n6 이상 필요';
 if(id===8)return '방어 '+first+'\n정화 '+directAmount(first+b.block);
 if(id===21)return '방어 전부 사용\n정화 '+directAmount(first+2*b.block);
 if(id===18){
  const foes=living(b),embers=foes[0]?.poison||0;
  if(foes.every(f=>f.poison===embers))return '정화 '+directAmount(first+3*embers)+'\n잔불 소모';
  return '정화 '+directAmount(first)+'\n+잔불 ×3'
 }
 if(id===5&&b.tideReady)return '정화 '+directAmount(first)+' × 2\n만조 발동';
 if(id===23)return '정화 '+directAmount(first)+(g.hp*2<=g.max?' × 3\n역전 발동':'\n절반↓ 3회');
 if([0,2,3,5,7,11,13,15,20,26].includes(id))return boosted.replace(/정화 [0-9]+/,'정화 '+directAmount(first));
 return boosted
}
