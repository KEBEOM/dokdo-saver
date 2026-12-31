"use strict";
const topics=['물결과 만조','턴과 방어','카드 설명','상태 효과'];
function tideHint(b){
 if(b.tideReady)return '만조 상태 · 첫 카드로 전체 피해 '+b.surge;
 if(b.tide===3)return '물결 3/3 · 다음 내 턴에 만조가 돼요.';
 return '물결 '+b.tide+'/3 · 카드 '+(3-b.tide)+'장을 더 쓰면 가득 차요'
}
function tideMeter(b){
 const full=b.tide===3,active=b.tideReady;
 const status=active?'만조 상태':full?'다음 턴 만조':'물결';
 const extra=active?'첫 카드로 전체 피해 '+b.surge:full?'3/3':b.tide+'/3';
 return '<button class="meter '+(active?'ready':full?'filled':'')+'" data-do="tide" aria-label="'+tideHint(b)+' · 만조 설명 보기">'+icon('wave')+'<strong>'+status+'</strong><span>'+extra+'</span><b>?</b></button>'
}
function rule(name,desc){return '<div class="rule"><b>'+name+'</b><div>'+desc+'</div></div>'}
function tidePage(live){
 const b=live?g.b:{tide:2,surge:5},n=b.tide,d=b.surge,practice=lesson&&g.used===2;
 return '<div class="surge">'+icon('wave')+'<strong>'+(live?'현재':'예시')+' 물결 '+n+' / 3</strong><span>'+[0,1,2].map(i=>'<i class="'+(i<n?'on':'')+'"></i>').join('')+'</span></div>'+
 '<h3>'+tideHint(b)+'</h3>'+
 '<p>물결은 카드를 한 장 쓸 때마다 한 칸씩 차요. 3/3을 채우면 <b>다음 내 턴에 만조</b>가 돼요. 그때 첫 카드를 쓰면 카드 효과에 이어 <b>전체 피해 '+d+'</b>가 발동해요.</p>'+
 (practice?rule('이번 턴 · 파도 몰이','콩집게의 체력을 4 줄이면 3/3이 돼요. 다음 턴 첫 카드인 삼연참에 만조 피해 5가 더해져요.'):rule('만조 상태에서 방패를 쓰면?','태극 방패로 방어 '+(5+(b.boon||0))+'를 얻고, 모든 정령에게 '+d+'씩 피해를 줘요. 정령에게 방어가 있으면 방어부터 줄어요.'))+
 rule('만조 전용 · 벼락과 등대의 빛','물결 3/3으로 턴을 마치면 손에 든 전용 카드는 다음 턴에도 남아요. <b>만조 상태에서 첫 카드로 한 장만</b> 쓸 수 있어요. 다른 카드를 먼저 쓰면 만조가 끝나요.')+
 rule('남은 물결과 만조','3/3이 되면 더 쌓이지 않아요. 턴이 바뀌어도 물결은 남고, 만조는 카드를 쓸 때까지 유지돼요. 발동 후에는 0/3이 돼요.')+
 rule('물결이 차는 규칙과 없어지는 효과','비용이 0인 카드도, 여러 번 공격하는 카드도 한 칸씩 채워요. 만조는 내 먹물과 꽃가루, 별기린의 공격력 증가를 없애요. 퀴즈 쇠약과 보스의 격노는 남아요. 기본 피해는 5예요.')
}
function turnPage(live){
 const b=g.b;
 const damage=live?(b.pack?b.pack.filter(f=>f.hp).reduce((s,f)=>s+plans(f).d,0):dotDue(b)>=b.hp?0:intent().d):7,guard=live?b.block:5;
 return '<h3>'+(live?'이번 턴':'예시')+' · 적의 공격 '+damage+' − 내 방어 '+guard+'</h3>'+
 '<p>지금 턴을 끝내면 방어로 막고 남은 피해 <b>'+Math.max(0,damage-guard)+'</b>만큼 체력을 잃어요. 유물과 꽃가루 효과는 따로 계산해요.</p>'+
 rule('피해 · 정령을 구하는 방법','피해 6은 정령의 체력을 6 줄여요. 방어가 있으면 방어부터 줄어요. 체력이 0이 되면 정령이 풀려나요.')+
 rule('기력 · 카드 사용 비용','기본 기력은 3이고 손패는 최대 5장이에요. 찬물살에 체력을 잃거나 벼락돛을 쓰면 다음 턴 기력이 줄어요. 카드 왼쪽 위 숫자만큼 기력을 써요. 기력이 0이면 적 차례가 돼요. 비용 0인 카드가 남으면 3초 동안 더 쓸 수 있어요.')+
 rule('연속 공격','공격 4 × 3에 방어가 5라면 첫 공격은 막고, 둘째에 체력 3, 셋째에 체력 4를 잃어요. 황동 닻과 불씨 반지는 공격 한 번마다 따로 살펴봐요.')+
 rule('적 머리 위의 표시','다음에 할 행동이에요. 칼 4 × 2는 공격 4가 두 번, 방패는 방어, 하트는 정령의 체력 회복이에요. 적의 행동 표시를 누르면 기술을 살펴볼 수 있어요.')+
 rule('방어 · 피해를 먼저 막는 수치','공격을 받는 순서대로 방어가 줄어요. 남은 방어는 내 턴이 시작될 때 사라지고, 몽돌이 있으면 새로 3을 얻어요. 체력은 다음 전투에도 이어져요.')+
 rule('공격할 대상 고르기','공격 카드를 누르고 정령을 고르거나 정령에게 카드를 끌어 놓으세요. 골랐던 카드를 다시 누르면 취소돼요. 적이 하나면 바로 써요.')+
 rule('항로와 유물','점선으로 연결된 지점에서 다음 길을 고르세요. ×2는 두 정령을 구하는 곳이에요. 유물은 가지고만 있으면 때가 되었을 때 저절로 효과를 내요. 전투에서 이길 때마다 능력 하나를 올려요. 9층에서 강치를 구한 뒤에는 끝없이 올라갈 수 있어요.')
}
const emberExample='잔불 4는 이번 턴부터 4 → 3 → 2 순서로 총 9의 피해를 줘요. 잔불을 더해도 남은 턴은 늘지 않아요.';
const exhaustNote='이 카드 한 장은 쓰면 이번 전투에서 빠져요. 다음 전투에 돌아와요.';
const protect=v=>'이번 턴에 내 방어가 '+v+' 늘어요. 적의 공격을 방어 수치만큼 막고, 남은 방어는 다음 내 턴이 시작될 때 사라져요.';
const directOne=v=>'정령 하나를 골라 체력을 '+v+'만큼 줄여요. 정령에게 방어가 있으면 방어부터 줄여요.';
const weaken=w=>'이번 적 차례부터 '+w+'턴 동안 공격이 약 35% 약해져요. 공격하지 않는 턴도 세요.';
const emberRule='이번 턴부터 최대 3턴 동안 적이 행동하기 전에 잔불만큼 피해를 줘요. 방어를 무시하고 매번 1 줄어요. 더 붙여도 기간은 그대로예요.';
const onlyFirst='물결 3/3을 채우고 다음 턴에 만조가 되면 첫 카드로만 쓸 수 있어요.';
const cardDetails=[
 directOne,
 protect,
 (v,w)=>'정령 하나에게 '+v+'의 피해를 주고 내 방어를 '+w+' 올려요. 정령이 전부 막아도 나는 방어를 얻어요.',
 v=>'정령 하나를 골라 '+v+'씩 3번, 최대 '+(3*v)+'의 피해를 줘요. 도중에 구출해도 남은 횟수는 다른 정령에게 넘어가지 않아요.',
 v=>'이번 턴에 쓸 수 있는 기력이 '+v+' 늘어요. 남은 기력은 다음 턴으로 넘어가지 않아요.',
 v=>onlyFirst+' 같은 정령에게 '+v+'씩 2번 피해를 준 뒤 만조로 모든 정령에게 한 번 더 피해를 줘요.',
 protect,
 (v,w)=>'정령 하나에게 '+v+'의 피해를 준 뒤 카드 '+w+'장을 뽑아요. 손에는 최대 5장까지 들 수 있어요.',
 v=>'내 방어를 '+v+' 올린 다음, 모인 방어만큼 정령 하나에게 피해를 줘요. 공격한 뒤에도 내 방어는 그대로 남아요.',
 v=>'이번 전투가 끝날 때까지 카드로 피해를 줄 때마다 '+v+'씩 더 줘요. 연속 공격은 매번 늘어요. 잔불, 침식, 만조의 피해는 그대로예요.',
 v=>onlyFirst+' 이번 만조부터 전투가 끝날 때까지 만조가 올 때마다 모든 정령에게 '+v+'씩 피해를 더 줘요.',
 (v,w)=>'정령 하나에게 지금 '+v+'의 피해를 주고 그 정령의 잔불을 '+w+'만큼 늘려요. '+emberRule,
 (v,w)=>'내 체력을 최대 '+v+'만큼 회복하고 이번 턴 방어를 '+w+' 얻어요. 체력이 가득 차 있어도 방어는 얻어요.',
 (v,w)=>'정령 하나에게 '+v+'의 피해를 줘요. 그 정령은 이번 적 차례부터 '+w+'턴 동안 공격이 약 35% 약해져요. 공격하지 않는 턴도 세요.',
 v=>'기력을 쓰지 않고 이번 턴 내 방어를 '+v+' 올려요. 남은 방어는 다음 내 턴이 시작될 때 사라져요.',
 directOne,
 v=>'정령 하나의 잔불을 '+v+'만큼 늘려요. '+emberRule,
 v=>'모든 정령에게 침식을 걸어요. 이번 턴부터 3턴 동안 적이 행동하기 전에 방어를 무시하고 매번 '+v+'씩 피해를 줘요. 정령 하나당 총 '+(3*v)+'의 피해를 줘요.',
 v=>'선택한 정령의 잔불을 전부 써요. 기본 피해 '+v+'에 잔불 수치의 3배를 더해 한 번에 피해를 줘요. 그 정령의 등대불도 꺼져요. 침식은 남아요.',
 v=>'이번 턴 내 방어가 '+v+' 늘어요. 내 카드 피해를 줄이는 먹물과 내 체력을 깎는 꽃가루를 없애요. 별기린이 올린 공격력도 원래대로 돌려요.',
 v=>'내 체력이 6 이상일 때만 쓸 수 있어요. 내 체력을 5 써서 정령 하나에게 '+v+'의 피해를 줘요. 내 방어로 체력 소모를 막을 수 없어요.',
 v=>'내 방어를 전부 써서 정령 하나에게 피해를 줘요. 기본 피해 '+v+'에 쓴 방어의 2배를 더해요. 쓰고 나면 내 방어는 0이 돼요.',
 v=>'이번 턴에 기력을 '+v+' 얻고, 다음 턴은 기력이 1 줄어든 채로 시작해요. 기력은 최소 1로 시작해요. 전투가 끝나면 다음 전투에는 영향이 없어요.',
 v=>'내 체력이 절반을 넘으면 한 정령에게 '+v+'의 피해를 한 번 줘요. 절반 이하면 같은 정령에게 '+v+'씩 3번, 총 '+(v*3)+'의 피해를 줘요.',
 v=>'다음 내 턴부터 3번, 내 턴이 시작될 때마다 체력을 최대 '+v+'씩 회복해요. 이번 턴에는 회복하지 않아요. 전투가 끝나면 남은 회복도 사라져요.',
 (v,w)=>'이번 턴 내 방어를 '+v+' 올리고 모든 적의 공격을 약화해요. '+weaken(w),
 v=>'모든 정령에게 한 번에 '+v+'씩 피해를 줘요. 정령마다 자기 방어부터 줄어들어요.',
 v=>'이번 턴부터 최대 3턴 동안 모든 정령에게 매 턴 잔불을 '+v+'씩 더해요. 적이 행동하기 전에 방어를 무시하고 잔불만큼 피해를 줘요. 이미 잔불이 있다면 남은 턴 동안만 더하고, 잔불이 꺼지면 등대불도 꺼져요.'
];
function explainCard(c,live=false){
 const id=c%CARD_COUNT,[a,b]=valuesFor(c,live?g.b.boon:0);
 const direct=live&&[0,2,3,5,7,11,13,15,20,23,26].includes(id);
 return cardDetails[id](direct?directAmount(a):a,b)
}
function cardExample(c){
 const [v,w]=valuesFor(c);
 switch(c%CARD_COUNT){
 case 1:case 6:case 14:return '적의 공격이 '+(v+3)+'이고 내 방어가 '+v+'이면 체력이 3 줄어요.';
 case 3:return '공격력 +2가 있으면 한 번에 '+(v+2)+'씩, 3번에 총 '+(3*(v+2))+'의 피해를 줘요.';
 case 5:return '만조 피해가 5라면 선택한 정령은 최대 '+(2*v+5)+', 나머지는 각각 5의 피해를 받아요.';
 case 7:return '이 카드를 쓰면 손에 한 자리가 생겨요. 뽑을 카드가 없으면 버린 카드를 섞어 다시 뽑아요.';
 case 8:return '방어가 3이면 3 + '+v+' = '+(3+v)+'의 피해를 주고, 방어도 '+(3+v)+' 남아요.';
 case 9:return '삼연참의 피해 5 × 3회가 '+(5+v)+' × 3회로 바뀌어요.';
 case 10:return '기본 만조가 5라면 이번 만조부터 매번 '+(5+v)+'씩 피해를 줘요. 매 턴 더 커지지는 않아요.';
 case 11:case 16:{const n=c%CARD_COUNT===11?w:v;return '처음 붙인 잔불이 '+n+'이면 '+n+' → '+(n-1)+' → '+(n-2)+' 순서로 총 '+(n*3-3)+'의 피해를 주고 꺼져요.'}
 case 13:return '내가 쓴 먹물 분사는 적의 공격을 줄여요. 적이 내게 묻힌 먹물은 내 카드 피해를 줄여요.';
 case 17:return '침식은 3턴 내내 피해가 같아요. 잔불과 함께 걸어도 각각 피해를 줘요.';
 case 18:return '잔불이 4라면 '+v+' + 4 × 3 = '+(v+12)+'의 피해를 줘요. 잔불이 없어도 기본 피해는 쓸 수 있어요.';
 case 19:return '지울 효과가 없어도 방어는 얻어요. 퀴즈 쇠약과 보스의 격노, 적에게 건 약화와 잔불, 침식은 남아요.';
 case 20:return '내 체력이 6이면 쓰고 나서 1이 남아요. 체력이 5 이하면 쓸 수 없어요.';
 case 21:return '방어가 8이면 '+v+' + 8 × 2 = '+(v+16)+'의 피해를 줘요. 적의 공격을 막으려면 방어를 다시 쌓아야 해요.';
 case 22:return '기력이 3일 때 쓰면 지금 '+(3+v)+'까지 늘어나고 다음 턴은 2로 시작해요.';
 case 23:return '최대 체력이 64라면 체력 32까지는 3번, 33부터는 1번 피해를 줘요.';
 case 24:return '3번 모두 회복하면 최대 '+(3*v)+'까지 회복해요. 최대 체력을 넘길 수 없어요.';
 case 25:return '약화는 적의 공격을 줄여요. 적의 방어와 체력은 그대로예요.';
 case 27:return '잔불이 없었다면 '+v+' → '+(2*v-1)+' → '+(3*v-2)+' 순서로 피해를 줘요. 매번 잔불이 1 줄고 다음 피해 전에 '+v+'만큼 더 붙어요.';
 default:return ''
 }
}
// Only the three effects cleared in play(). Do not include weakness, rage or ongoing purifications.
function cleanseNames(b){
 return [b.ink&&'내 먹물',b.pollen&&'내 꽃가루',b.fury&&'별기린의 공격력 +'+b.fury].filter(Boolean)
}
function previewCard(c){
 const id=c%CARD_COUNT,b=g.b,[v,w]=valuesFor(c,b.boon);
 const foes=living(b),after=b.block+v;
 const result=[];
 if(tideLocked(b,c))return tideNotice(b);
 if(id===20&&g.hp<=5)return '체력이 6 이상이어야 해요. 지금은 쓸 수 없어요.';
 if(cards[id][2]>b.energy)return '기력이 '+(cards[id][2]-b.energy)+' 더 필요해요.';
 switch(id){
 case 1:case 6:case 14:case 19:case 25:
  result.push('내 방어 '+b.block+' → '+after);
  if(id===19){
   const list=cleanseNames(b);
   result.push(list.length?'지금 없앨 효과　'+list.join(', '):'지금 없앨 효과는 없어요.')
  }break;
 case 2:result.push('내 방어 '+b.block+' → '+(b.block+w));break;
 case 4:case 22:result.push('내 기력 '+b.energy+' → '+(b.energy+v));break;
 case 7:result.push('카드 '+Math.min(w,6-b.hand.length,b.draw.length+b.discard.length)+'장 뽑기');break;
 case 8:result.push('내 방어 '+b.block+' → '+after+' 유지 · 피해 '+directAmount(after));break;
 case 9:result.push('내 공격력 '+b.power+' → '+(b.power+v));break;
 case 12:result.push('내 체력 '+g.hp+' → '+Math.min(g.max,g.hp+v)+' · 방어 '+b.block+' → '+(b.block+w));break;
 case 18:result.push(foes.map((f,i)=>(foes.length>1?(i+1)+'. ':'')+beasts[f.id][0]+' 잔불 '+f.poison+' → 피해 '+directAmount(v+3*f.poison)).join(' / '));break;
 case 20:result.push('내 체력 '+g.hp+' → '+(g.hp-5));break;
 case 21:result.push('내 방어 '+b.block+' → 0 · 피해 '+directAmount(v+2*b.block));break;
 case 23:result.push('내 체력 '+g.hp+'/'+g.max+' · '+Math.floor(g.max/2)+' 이하면 3회 · 지금 '+(g.hp*2<=g.max?'3회':'1회'));break;
 case 24:result.push((b.turn+1)+'~'+(b.turn+3)+'턴 시작 때 회복');break;
 case 11:case 16:case 27:
  result.push(foes.map((f,i)=>{
   const copy={...f};ignite(copy,id===11?w:v,id===27);
   return (foes.length>1?(i+1)+'. '+beasts[f.id][0]+' ':'')+'잔불 '+emberSequence(copy)
  }).join(' / '));break;
 }
 if(id===19&&(b.boon<0||foes.some(f=>f.weak||f.poison||f.erosion?.length))){
  const keep=[b.boon<0&&'내 쇠약',foes.some(f=>f.weak)&&'적의 약화',foes.some(f=>f.poison)&&'잔불',foes.some(f=>f.erosion?.length)&&'침식'].filter(Boolean);
  result.push(keep.join(', ')+' 유지')
 }
 if(canUseTide(b))result.push(id===10?'만조 피해 '+b.surge+' → '+(b.surge+v):'이어서 만조로 전체 피해 '+b.surge);
 return result.join(' · ')
}
function cardSummary(c){
 const id=c%CARD_COUNT,[v,w]=valuesFor(c);
 const full={
  8:'내 방어 +'+v+' 후 내 방어만큼 한 정령에게 피해 · 방어 유지',
  9:'전투가 끝날 때까지 카드 피해 +'+v,
  11:'한 정령에게 '+v+'의 피해 · 잔불 +'+w+' (최대 3턴)',
  13:'한 정령에게 '+v+'의 피해 · 그 적의 공격을 '+w+'턴간 약화',
  16:'한 정령에게 잔불 +'+v+' · 최대 3턴 동안 적이 행동하기 전에 피해',
  17:'모든 정령에게 침식 · 방어를 무시하고 3턴간 매 턴 '+v+'씩 피해',
  18:'한 정령의 잔불 전부 소모 · 피해 '+v+' + 잔불의 3배',
  19:'내 방어 +'+v+' · 내 먹물과 꽃가루 해제 · 별기린의 공격력 증가 해제',
  21:'내 방어 전부 소모 · 피해 '+v+' + 쓴 방어의 2배',
  23:'한 정령에게 '+v+'의 피해 · 내 체력이 절반 이하면 3회',
  25:'내 방어 +'+v+' · 모든 적의 공격을 '+w+'턴간 약화',
  27:'모든 정령에게 매 턴 잔불 +'+v+' (최대 3턴)'
 };
 return (tideOnly(c)?'만조 전용 · ':'')+(full[id]||cardLabel(c).replaceAll('\n',' · '))
}
function cardPage(live){
 const hand=live&&!sub;
 const choices=sub==='gift'?[]:sub==='deck'||sub==='upgrade'||sub==='remove'?g.deck:sub==='draw'?g.b.draw:sub==='discard'?g.b.discard:g.phase==='reward'&&!atHome?g.offers:g.phase==='shop'&&!atHome?g.shop.filter(c=>c!=null):hand?g.b.hand:[];
 const ids=[...new Set([...choices.map(c=>c%CARD_COUNT),...cards.map((_,i)=>i)])];
 return '<p>'+(hand?'카드를 길게 누르면 전투 중에도 효과를 볼 수 있어요. ':'')+'이름을 눌러 <b>사용 방법과 강화 효과</b>를 확인하세요.</p>'+
 ids.map((id,i)=>{
  const [name,,cost]=cards[id],plus=id+CARD_COUNT,example=cardExample(id);
  const held=hand?[...new Set(choices.filter(c=>c%CARD_COUNT===id))]:[];
  const now=held.map(c=>{const preview=previewCard(c);return '<p class="nowCard"><b>현재 손패'+(c>=CARD_COUNT?' · 강화':'')+'</b> '+battleText(c).replaceAll('\n',' · ')+(preview?'<br>'+preview:'')+'</p>'}).join('');
  return '<details '+(i===0?'open':'')+'><summary><img src="c'+id+'.webp" alt="">'+name+'<span>기력 '+cost+'</span></summary><div>'+now+
   '<p class="cardBody"><b>기본 효과</b> '+explainCard(id)+'</p>'+
   (example?'<p class="emberNote">'+example+'</p>':'')+
   '<small class="compare"><b>기본</b><span>'+cardSummary(id)+'</span><b>강화</b><span>'+cardSummary(plus)+'</span></small>'+
   (exhausts(id)?'<small>소멸 · '+exhaustNote+'</small>':'')+'</div></details>'
 }).join('')+
 rule('카드를 길게 눌러 보세요','지금 쓸 때의 효과를 볼 수 있어요. 손패 숫자는 공격력, 먹물, 퀴즈 결과를 반영해요. 적의 방어와 만조로 더해지는 전체 피해는 따로 계산해요.')+
 rule('덱과 손패','내 카드 전체가 덱, 지금 손에 든 카드가 손패예요. 턴이 끝나면 남은 손패를 버려요. 단, 물결이 3/3이면 만조 전용 카드는 손에 남아요. 뽑을 카드가 없으면 버린 카드를 섞어 다시 뽑아요.')+
 rule('강화와 제거','쉼터에서 강화한 카드는 이름에 +가 붙어요. 상점에서 제거한 카드는 이번 항해 동안 덱에서 빠져요.')
}
function effectsPage(live){
 const b=g.b,active=live?[
 b.debt&&'다음 턴 내 기력 −'+b.debt,...(b.regen||[]).map(r=>'회복 '+r.rate+' · '+r.left+'턴'),b.boon&&(b.boon>0?'축복 +1':'쇠약 −1'),b.power&&'내 공격력 +'+b.power,b.ink&&'내 먹물 1턴',b.pollen&&'내 꽃가루 '+b.pollen+'턴',b.fury&&'별기린 공격력 +'+b.fury,
 ...(b.pack||[b]).filter(f=>f.hp).flatMap(f=>[f.weak&&beasts[f.id][0]+' 약화 '+f.weak+'턴',...(f.erosion||[]).map(r=>beasts[f.id][0]+' 침식 '+r.rate+' · '+r.left+'턴'),f.poison&&beasts[f.id][0]+' 잔불 '+f.poison+' · '+emberLeft(f)+'턴 남음',[4,13].includes(f.id)&&f.armor&&'가시 2'])].filter(Boolean):[];
 return (live?'<h3>'+(active.join(' · ')||'지금 걸린 상태 효과가 없어요')+'</h3>':'')+
 rule('조개결계와 만조로 지우는 효과','<b>내게 걸린 효과</b>　먹물, 꽃가루<br><b>적이 얻은 효과</b>　별기린의 공격력 증가<br>내 퀴즈 쇠약과 적의 격노는 남아요. 적에게 걸어 둔 약화, 잔불, 침식도 그대로예요.')+
 rule('퀴즈 · 축복과 쇠약','축복은 카드의 피해, 방어, 회복, 기력 획득, 뽑기, 잔불, 침식, 약화 기간과 강화량을 1씩 높여요. 비용과 공격 횟수는 같고 손패는 최대 5장이에요. 쇠약은 카드 피해와 카드 방어를 1씩 낮춰요. 손패에는 바뀐 수치가 나와요. 축복과 쇠약은 전투가 끝나면 사라져요.')+
 rule('내 공격력 · 카드로 피해를 줄 때마다 적용','공격력이 2 오르면 피해 5 × 3회가 7 × 3회가 돼요. 만조, 잔불, 침식은 그대로예요.')+
 rule('별기린의 공격력 증가','별기린이 별빛 개화를 쓰면 공격력이 2 올라요. 조개결계나 만조로 그동안 올라간 공격력을 없앨 수 있어요.')+
 rule('잔불 · 최대 3턴','이번 턴부터 적이 행동하기 전에 방어를 무시하고 잔불만큼 피해를 줘요. 매번 잔불이 1 줄고, 0이 되거나 3턴이 지나면 꺼져요. '+emberExample+' 체력이 0이 된 정령은 공격하지 않아요.')+
 rule('침식 · 3턴 지속','침식 2는 방어를 무시하고 3턴 동안 매 턴 2씩 피해를 줘요. 잔불과 침식이 함께 있으면 둘 다 적용돼요.')+
 rule('위험과 보상','붉은 맹세는 내 체력 5를 쓰고, 방패쇄도는 방어를 모두 소모해요. 벼락돛은 다음 턴의 기력 1을 미리 써요.')+
 rule('한기 · 흡수 · 가시꽃','찬물살은 다음 기력을 1 줄이고 그림자 흡수는 내가 잃은 체력만큼 정령의 체력을 최대 8 회복해요. 가시꽃은 꽃가루를 남겨요. 공격을 완전히 막으면 셋 모두 피할 수 있어요.')+
 rule('약화 · 적에게 걸려요','먹물 분사 카드와 강치의 숨으로 적의 공격을 약 35% 줄여요. 약화 2턴은 이번 적 차례와 다음 적 차례에 적용돼요. 공격 표시에 이미 반영돼요.')+
 rule('먹물 · 내 피해 감소','적이 내게 먹물을 묻힌 뒤 한 턴 동안 카드 피해가 매번 2씩 줄어요. 조개결계나 만조로 지울 수 있어요.')+
 rule('꽃가루 · 내 체력 감소','다음 두 번의 내 턴이 끝날 때마다 방어를 무시하고 체력을 2씩 잃어요. 조개결계나 만조로 지울 수 있어요.')+
 rule('가시 · 반격','고비깨비나 가시복실에게 방어가 남아 있을 때 카드로 피해를 주면 카드 한 장당 피해 2를 돌려받아요. 내 방어로 막을 수 있어요.')+
 rule('격노 · 강치 수호령과 잔영','정령의 체력이 절반 이하가 되면 공격이 3 강해져요. 조개결계와 만조를 써도 격노는 남아요.')+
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
 const id=c%CARD_COUNT,[name,,cost]=cards[id],panel=$('readCard');
 const now=previewCard(c);
 panel.innerHTML='<b>'+name+(c>=CARD_COUNT?'+':'')+'　·　기력 '+cost+'</b>'+
  (now?'<span>'+now+'</span>':'')+explainCard(c,true)+
  (exhausts(id)?'<small>소멸 · 다음 전투에 돌아와요.</small>':'')+
  '<small class="readOnly">손을 떼면 설명이 닫혀요. 카드는 쓰지 않아요.</small>';
 panel.hidden=false
}
function cardText(c,inHand=false){return cardLabel(c,inHand)}
