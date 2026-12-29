"use strict";
const topics=['물결과 만조','턴과 방어','카드 읽기','상태 효과'];
function tideHint(b){
 if(b.tideReady)return '만조 상태 · 첫 카드로 전체 정화 '+b.surge;
 if(b.tide===3)return '충전 완료 · 다음 내 턴에 만조 상태가 돼요.';
 return '물결 '+b.tide+'/3 · 카드 '+(3-b.tide)+'장 더 쓰면 충전 완료'
}
function tideMeter(b){
 const full=b.tide===3,active=b.tideReady;
 const status=active?'만조 상태':full?'다음 턴 만조':'만조 충전';
 const extra=active?'첫 카드로 전체 정화 '+b.surge:full?'3/3':b.tide+'/3';
 return '<button class="meter '+(active?'ready':full?'filled':'')+'" data-do="tide" aria-label="'+tideHint(b)+' · 만조 설명 보기">'+icon('wave')+'<strong>'+status+'</strong><span>'+extra+'</span><b>?</b></button>'
}
function rule(name,desc){return '<div class="rule"><b>'+name+'</b><div>'+desc+'</div></div>'}
function tidePage(live){
 const b=live?g.b:{tide:2,surge:5},n=b.tide,d=b.surge,practice=lesson&&g.used===2;
 return '<div class="surge">'+icon('wave')+'<strong>'+(live?'현재':'예시')+' 물결 '+n+' / 3</strong><span>'+[0,1,2].map(i=>'<i class="'+(i<n?'on':'')+'"></i>').join('')+'</span></div>'+
 '<h3>'+tideHint(b)+'</h3>'+
 '<p>카드 한 장마다 물결이 한 칸 차요. 3/3을 채우면 <b>다음 내 턴에 만조</b>가 돼요. 그때 첫 카드를 쓰면 카드 효과에 이어 <b>전체 정화 '+d+'</b>가 발동해요.</p>'+
 (practice?rule('이번 턴 · 파도 몰이','콩집게의 어둠을 4만큼 정화하면 3/3이 돼요. 다음 턴 첫 카드인 삼연참에 만조 정화 5가 더해져요.'):rule('만조 상태에서 방패를 쓰면?','태극 방패로 방어 '+(5+(b.boon||0))+'를 얻고, 모든 정령의 어둠을 '+d+'씩 정화해요. 적의 방어가 있으면 먼저 깎아요.'))+
 rule('남은 물결과 만조','3/3이 되면 더 쌓이지 않아요. 턴이 바뀌어도 물결은 남고, 만조는 카드를 쓸 때까지 유지돼요. 발동 후에는 0/3이 돼요.')+
 rule('충전과 해제','비용이 0인 카드도, 여러 번 정화하는 카드도 한 칸씩 채워요. 만조는 먹물, 꽃가루, 별기린의 힘을 지워요. 기본 정화량은 5예요.')
}
function turnPage(live){
 const b=g.b;
 const damage=live?(b.pack?b.pack.filter(f=>f.hp).reduce((s,f)=>s+plans(f).d,0):dotDue(b)>=b.hp?0:intent().d):7,guard=live?b.block:5;
 return '<h3>'+(live?'이번 턴':'예시')+' · 적의 공격 '+damage+' − 내 방어 '+guard+'</h3>'+
 '<p>지금 턴을 끝내면 방어를 뚫는 공격 피해는 <b>'+Math.max(0,damage-guard)+'</b>예요. 유물과 꽃가루 효과는 별도로 계산해요.</p>'+
 rule('정화 · 정령을 구하는 방법','정화 6은 정령에게 깃든 어둠을 6 줄여요. 방어가 있으면 방어부터 줄어요. 어둠이 0이 되면 정령이 풀려나요.')+
 rule('기력 · 카드 사용 비용','기본 기력은 3이고 손패는 최대 5장이에요. 한기나 벼락돛을 쓰고 난 뒤에는 기력이 줄어요. 카드 왼쪽 위 숫자만큼 기력을 써요. 기력이 0이면 적 차례가 돼요. 비용 0인 카드가 남으면 3초 동안 더 쓸 수 있어요.')+
 rule('연속 공격','공격 4 × 3에 방어가 5라면 첫 공격은 막고, 둘째에 체력 3, 셋째에 체력 4를 잃어요. 황동 닻과 불씨 반지는 한 번씩 따로 판정해요.')+
 rule('적 머리 위의 표시','다음에 할 행동이에요. 칼 4 × 2는 공격 4가 두 번, 방패는 방어, 하트는 어둠 증가예요. 적의 행동 표시를 누르면 기술을 살펴볼 수 있어요.')+
 rule('방어 · 피해를 먼저 막는 수치','공격을 받는 순서대로 방어가 줄어요. 남은 방어는 내 턴이 시작될 때 사라지고, 몽돌이 있으면 새로 3을 얻어요. 체력은 다음 전투에도 이어져요.')+
 rule('정화할 대상 고르기','정화 카드를 누르고 정령을 고르거나 정령에게 카드를 끌어 놓으세요. 골랐던 카드를 다시 누르면 취소돼요. 적이 하나면 바로 써요.')+
 rule('항로와 유물','점선으로 연결된 지점에서 다음 길을 고르세요. ×2는 두 정령을 구하는 곳이에요. 유물은 가진 동안 조건에 맞으면 자동으로 발동해요. 정화를 마칠 때마다 능력 하나를 올려요. 9층에서 강치를 구한 뒤에는 끝없이 올라갈 수 있어요.')
}
const cardDetails=[
 '선택한 정령의 어둠을 한 번 정화해요.','적의 공격을 막을 방어를 얻어요.','한 대상을 정화하고 내 방어도 올려요.','같은 대상을 세 번 정화해요. 정화력과 먹물 효과는 매번 적용돼요.',
 '기력을 얻어요. 비용이 0이어도 물결이 한 칸 차요.','만조 상태에서 첫 카드로 쓰면 같은 대상을 두 번 정화하고, 만조는 모든 적에게 한 번만 터져요.','이번 턴에 방어를 크게 올려요.','정화한 뒤 카드를 한 장 뽑아요. 기력은 들지 않아요.',
 '먼저 방어를 올린 뒤 쌓인 방어만큼 정화해요. 정화해도 방어는 남아요.','이번 전투가 끝날 때까지 직접 정화량이 올라가요.','이번 전투의 만조 정화량을 높여요. 이 카드로 만조가 터지면 바로 적용돼요.','정화 후 잔불을 남겨요. 정령이 행동하기 전에 방어를 무시하고 어둠을 줄여요.',
 '최대 체력까지만 회복하고 이번 턴에 방어도 얻어요.','한 대상을 정화하고 약화시켜 공격 피해를 약 35% 낮춰요.','기력을 쓰지 않고 방어를 얻어요.','고른 대상의 어둠을 한 번에 크게 줄여요.'
,
 '정령 하나에 잔불을 쌓아요. 방어를 무시하고 매 턴 1씩 약해져요.',
 '모든 정령에게 3턴 동안 같은 양의 정화를 줘요. 여러 장을 쓰면 각각 따로 남아요.',
 '대상의 잔불을 전부 소모해 그 수치의 3배만큼 추가 정화해요. 침식은 남아요.',
 '방어를 얻고 먹물, 꽃가루, 별기린의 힘을 지워요. 벼락돛으로 쓴 기력은 돌려주지 않아요.',
 '방어를 무시하고 내 체력 5를 써요. 체력이 6 이상이어야 해요. 월식과 함께 쓰면 좋아요.',
 '내 방어를 전부 없애고 그 수치의 2배를 기본 정화에 더해요. 방어가 8이라면 기본 3에 16을 더해요.',
 '이번 턴에 기력을 얻고 다음 턴 기력이 1 줄어요. 이번 전투에서 한 번만 사용해요.',
 '내 체력이 최대치의 절반 이하면 3회, 그보다 많으면 1회 정화해요.',
 '다음 내 턴부터 3번, 턴 시작마다 체력을 회복해요. 전투가 끝나면 재생은 사라져요.',
 '나에게 방어를 더하고 모든 정령의 공격을 약하게 만들어요.',
 '모든 정령에게 한 번씩 정화를 적용해요. 만조가 준비됐다면 만조도 이어서 발동해요.',
 '이번 전투가 끝날 때까지 매 턴 정령이 행동하기 전에 모두에게 잔불을 더해요. 첫 턴부터 발동해요.'
];
function cardPage(live){
 const choices=sub==='gift'?[]:g.phase==='reward'&&!atHome?g.offers:g.phase==='shop'&&!atHome?g.shop.filter(c=>c!=null):live?g.b.hand:[];
 const ids=[...new Set([...choices,...Array.from({length:CARD_COUNT},(_,i)=>i).filter(id=>!choices.some(c=>c%CARD_COUNT===id))])];
 return '<p>손패의 정화 수치는 정화력과 먹물까지 반영해요. 적의 방어와 만조 추가 정화는 따로 계산해요. 길게 누르면 자세히 볼 수 있어요. 아래는 기본 수치예요. 아래에서 카드 이름을 누르면 강화 수치도 볼 수 있어요. <b>소멸</b>한 카드는 이번 전투에서만 빠져요.</p>'+
 ids.map((c,i)=>{const id=c%CARD_COUNT,[name,,cost,base,plus]=cards[id];return '<details '+(i===0?'open':'')+'><summary><img src="c'+id+'.webp" alt="">'+name+(c>=CARD_COUNT?'+':'')+'<span>기력 '+cost+'</span></summary><div>'+cardDetails[id]+'<small>기본　'+base.replace('\n',' · ')+'<br>강화　'+plus.replace('\n',' · ')+'</small></div></details>'}).join('')+
 rule('덱과 손패','내 카드 전체가 덱, 지금 손에 든 카드가 손패예요. 턴이 끝나면 남은 손패를 버려요. 뽑을 카드가 없으면 버린 카드를 섞어 다시 뽑아요.')+
 rule('강화와 제거','쉼터에서 강화한 카드에는 +가 붙어요. 상점에서 제거한 카드는 이번 항해 동안 덱에서 빠져요.')
}
function effectsPage(live){
 const b=g.b,active=live?[
 b.debt&&'다음 기력 −'+b.debt,b.lamp&&'등대불 +'+b.lamp,...(b.regen||[]).map(r=>'회복 '+r.rate+' · '+r.left+'턴'),b.boon&&(b.boon>0?'축복 +1':'쇠약 −1'),b.power&&'내 정화력 +'+b.power,b.ink&&'먹물 1턴',b.pollen&&'꽃가루 '+b.pollen+'턴',b.fury&&'적의 힘 +'+b.fury,
 ...(b.pack||[b]).filter(f=>f.hp).flatMap(f=>[f.weak&&beasts[f.id][0]+' 약화 '+f.weak+'턴',...(f.erosion||[]).map(r=>beasts[f.id][0]+' 침식 '+r.rate+' · '+r.left+'턴'),f.poison&&beasts[f.id][0]+' 잔불 '+f.poison,[4,13].includes(f.id)&&f.armor&&'가시 2'])].filter(Boolean):[];
 return (live?'<h3>'+(active.join(' · ')||'지금 걸린 상태 효과가 없어요')+'</h3>':'')+
 rule('퀴즈 · 축복과 쇠약','축복은 카드의 정화량, 방어, 회복, 기력 획득, 뽑기, 잔불, 침식, 약화 기간과 강화량을 1씩 높여요. 비용과 정화 횟수는 같고 손패는 최대 5장이에요. 쇠약은 직접 정화량과 카드 방어를 1씩 낮춰요. 손패에 바뀐 수치가 표시되고 전투가 끝나면 사라져요.')+
 rule('정화력과 힘','내 정화력이 2 오르면 정화 5 × 3이 7 × 3이 돼요. 만조와 잔불은 그대로예요. 별기린이 어둠을 늘리며 쌓은 힘은 만조로 지울 수 있어요.')+
 rule('잔불 · 방어 무시','잔불 4는 행동 직전에 어둠을 4만큼 줄여요. 다음에는 3, 2, 1 순서로 정화해요.')+
 rule('침식 · 3턴 지속','침식 2는 매 턴 방어를 무시하고 2씩 세 번 정화해요. 지속 수치는 잔불과 침식, 등대불을 합쳐 다음에 줄어드는 어둠을 나타내요.')+
 rule('위험과 보상','붉은 맹세는 내 체력 5를 쓰고, 방패쇄도는 방어를 모두 소모해요. 벼락돛은 다음 턴의 기력 1을 미리 써요.')+
 rule('한기 · 흡수 · 가시꽃','찬물살은 다음 기력을 1 줄이고 그림자 흡수는 잃은 체력만큼 어둠을 최대 8 늘려요. 가시꽃은 꽃가루를 남겨요. 공격을 완전히 막으면 셋 모두 피할 수 있어요.')+
 rule('약화 · 적의 공격 감소','적이 주는 공격 피해가 약 35% 줄어요. 약화 2턴은 이번 적 차례부터 두 번이에요. 공격 표시에 이미 반영돼요.')+
 rule('먹물 · 정화량 감소','이번 턴 직접 정화량이 2씩 줄어요. 만조가 터지면 씻겨 나가요.')+
 rule('꽃가루 · 지속 피해','내 턴이 끝날 때 방어를 무시하고 체력을 2씩 잃어요. 만조로 남은 꽃가루를 지울 수 있어요.')+
 rule('가시 · 반격','고비깨비나 가시복실에게 방어가 남아 있을 때 직접 정화하면 카드 한 장당 피해 2를 돌려받아요. 내 방어로 막을 수 있어요.')+
 rule('격노 · 강치 수호령과 잔영','어둠이 절반 이하가 되면 공격이 3 강해져요. 만조로도 사라지지 않아요.')+
 rule('물결 감소','바람괭이의 날갯바람으로 체력이 줄면 물결을 한 칸 잃어요. 방어로 전부 막거나 3칸을 채웠다면 유지돼요.')
}
function showRules(page=0){
 const panel=$('rules'),live=!atHome&&g.phase==='battle'&&!inMap&&sub!=='gift';
 stopAutoEnd();
 const topic=[tidePage,turnPage,cardPage,effectsPage][page];
 panel.innerHTML='<div class="topics">'+topics.map((label,i)=>'<button data-topic="'+i+'" aria-pressed="'+(page===i)+'">'+label+'</button>').join('')+'</div><section tabindex="0">'+topic(live)+'</section><button class="btn gold" data-return>닫기</button>';
 if(!panel.open)panel.showModal();
 panel.querySelector('[data-return]').textContent=lesson&&live&&g.used===2&&aiming<0?'파도 몰이 써 보기':live&&!sub?'전투로 돌아가기':'닫기';
 panel.querySelector('[aria-pressed=true]').focus({preventScroll:true});
}
const bookPanel=document.getElementById('rules');
bookPanel.addEventListener('click',e=>{
 const el=e.target.closest('button');
 if(el?.hasAttribute('data-return'))bookPanel.close();
 else if(el?.dataset.topic!=null)showRules(Number(el.dataset.topic));
});
bookPanel.addEventListener('close',()=>{if(!bookPanel.open)scheduleAutoEnd()});
function readHandCard(el){
 const handIndex=Number(el.dataset.do.split(':')[1]),c=g.b.hand[handIndex];
 if(c==null)return;
 const id=c%CARD_COUNT,[name,,cost,base,plus]=cards[id],panel=$('readCard');
 panel.innerHTML='<b>'+name+(c>=CARD_COUNT?'+':'')+'　·　기력 '+cost+'</b><span>'+battleText(c).replace('\n',' · ')+'</span>'+cardDetails[id];
 panel.hidden=false
}
function cardText(c,inHand=false){
 const id=c%CARD_COUNT,desc=inHand?battleText(c):cards[id][c>=CARD_COUNT?4:3];
 return desc.replace(' · ','\n').replace('\n이번 전투 소멸','')
  .replace('방어 전부 사용','방어 소모').replace('다음 기력 −1','다음 턴 −1').replace('체력 절반↓ ×3','절반↓ 3회')
}
