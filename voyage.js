"use strict";
function ongoing(){return started&&g.phase!=='lost'}
function homeView(){
 Seasound.sync();
 $('atlas').hidden=$('veil').hidden=$('game').hidden=true;
 const home=$('home');home.hidden=false;
 const again=ongoing();
 const sparks=Array.from({length:36},(_,i)=>'<i style="left:'+rand(100)+'%;top:'+(34+rand(66))+'%;animation-delay:-'+rand(130)/10+'s;animation-duration:'+(6+rand(7))+'s"></i>').join('');
 home.innerHTML=`
 <div class="morning"></div><div class="mist">${sparks}</div>
 <button class="replayStory" data-prologue aria-label="프롤로그 다시 보기">${icon('book')}프롤로그</button>
 <button class="settingRound helpRound" data-do="help" aria-label="게임 방법">?</button>
 <button class="settingRound" data-do="settings" aria-label="설정">${icon('gear')}</button>
 <section class="front">
 <div class="logo">
 <h1>독도</h1>
 <div class="subtitle"><i></i>파도의 수호자<i></i></div>
 </div>
 <div class="menu">
 <button class="sail" data-do="${again?'resume':'new'}"><span>${again?'이어하기':'새 항해'}</span></button>
 ${again?'<div class="saved">'+roundAt()+'라운드 · '+(g.phase==='map'?floorAt(g.stage+1)+'층 출발 전 · '+placeAt(g.stage+1):placeAt(g.stage)+' · '+floorAt(g.stage)+'층')+'</div>':''}
 <button class="loadVoyage" data-do="loadSlots">불러오기</button>
 <div class="options">${again?'<button data-do="new">'+compassArt()+'새 항해</button><i></i>':''}<button data-do="book">${icon('book')}정령 도감</button><i></i><button data-do="practice">${icon('sword')}튜토리얼</button></div>
 ${suspended&&suspended.phase!=='lost'?'<button class="backup" data-do="restore">이전 기록 · '+(floorAt(suspended.stage+(suspended.phase==='map'?1:0),suspended)+'층 · '+placeAt(suspended.stage+(suspended.phase==='map'?1:0),suspended))+'</button>':''}
 </div></section>`;
}
function compassArt(){
 return '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="16" cy="16" r="12"/><path d="m16 0 2 13 14 3-14 2-2 14-2-14-14-2 14-3z" fill="currentColor" stroke="none"/><path d="m23 8-4 11-10 5 4-11z" fill="#13283b"/><path d="m23 8-4 11-6-6z" fill="currentColor"/></svg>'
}
function previewNode(j,i){
 const ids=formation(j,i);
 if(ids)return ['무리 전투 · '+ids.length+'마리',ids.map(id=>beasts[id][0]).join(' · ')];
 let kind=g.route[j][i],foe=beasts[foeAt(j,i)][0];
 return {fight:['전투 · '+foe,'금화 획득 · 카드 선택 · 능력 강화'],elite:['정예 · '+foe,'금화와 유물 획득 · 강화된 카드도 고를 수 있어요'],quiz:['독도 기록','문제를 맞히면 체력과 금화 획득'],rest:['쉼터','체력 22 회복과 카드 한 장 강화 중 하나'],shop:['해상 상점','카드와 유물 구매 또는 카드 제거'],cache:['보물 상자','유물과 금화 중 하나'],boss:g.lap?['강치의 잔영','어둠이 남긴 빈 껍데기 파괴']:['강치 수호령','강치를 뒤덮은 안개를 베고 불씨 되찾기']}[kind];
}
const glyphs={
 fight:'<path d="M7 5l5 1 17 18-5 5L6 11zM33 5l-5 1-17 18 5 5 18-18z" fill="currentColor" stroke="#452a2a" stroke-width="1.4"/><path d="m8 21 10 10M22 31l10-10M13 26l-8 8m22-8 8 8" stroke-width="3.6"/>',
 quiz:'<path d="M12 27a4 4 0 0 0 0 8h18a4 4 0 0 0 4-4V9a4 4 0 0 0-4-4H10a4 4 0 0 0-4 4v6h6M12 27V9a4 4 0 0 0-3-4m21 30a4 4 0 0 1-4-4v-4H12M17 12h11m-11 5h11m-11 5h6"/>',
 shop:'<path d="M4 16 9 6h22l5 10q-3 7-8 1-4 6-8 0-4 6-8 0-5 6-8-1zM8 20v13h24V20M16 33v-9h8v9M12 17l3-11m5 11V6m8 11L25 6"/>',
 rest:'<path d="M22 2c1 9-6 10-4 16l-5-6C-2 29 17 36 19 32c-6-6 2-8 2-13 7 6 6 10 3 13C39 30 34 16 22 2Z" stroke="none" fill="currentColor"/><path d="M8 36l25-4M7 32l25 4"/>',
 elite:'<path d="m6 6 4 6 10-5 10 5 4-6v11l-3 5v8l-11 6-11-6v-8l-3-5zM10 17l8 4-6 1zm20 0-8 4 6 1zM16 33v-6l4-3 4 3v6M20 12v4"/>',
 cache:'<path d="M4 17v-3q0-6 6-6h20q6 0 6 6v18H4zM4 18h32M10 9v22M30 9v22M17 17v7h6v-7" />',
 boss:'<path d="M5 31h30M9 27 4 9l10 8 6-13 6 13 10-8-5 18zM18 21l2-3 2 3-2 3z"/>'
};
const medallion=t=>'<svg viewBox="0 0 40 40" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" fill="none" aria-hidden="true">'+glyphs[t]+'</svg>';
function mapView(read){
 inMap=read;
 const map=$('atlas');
 let old=map.querySelector('.chartscroll');
 if(!map.hidden&&old&&!map.inert)mapScroll=old.scrollTop;
 map.hidden=false;map.inert=false;$('game').inert=true;
 map.classList.toggle('above',!!g.lap);map.innerHTML=`<div class="chartsea${g.lap?' upperSea':''}"></div>
 <header class="mapbar">
 ${'<div class="chartname">'+compassArt()+'<span>'+(g.lap?'잔영 추적':'독도 항로')+'</span>'+(lesson?'':floorMark(read?Math.max(0,g.stage):Math.min(8,g.stage+1)))+'</div>'}
 <nav class="nav"><span class="health">${icon('heart')} ${g.hp}<small> / ${g.max}</small></span><span class="stat">${icon('coin')}${g.coins}</span>
 ${!lesson&&!read?'<button class="mapSave" data-do="saveSlots" aria-label="저장하기">'+(autoProblem?'저장 확인':'저장하기')+'</button>':''}
 <button data-do="relic" class="mapGem" aria-label="보유 유물"><img alt="" src="media/r${g.relic[0]??0}.webp"><small>${g.relic.length}</small></button><button data-do="deck" aria-label="덱 보기">${icon('deck')} 덱 ${g.deck.length}</button><button data-do="guide" aria-label="항로 안내">${icon('book')}<span>안내</span></button>
 <button data-do="${read?'returnMap':'home'}" aria-label="${read?'항로 닫기':'메인 화면'}">${read?'×':'<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"><path d="m2 11 10-9 10 9M5 9v12h5v-7h4v7h5V9"/></svg>'}</button></nav></header>
 <div class="chartscroll"><div class="paper"><div id="chart"></div></div></div>
 ${mapLegend()}
 <div id="dock"></div>`;
 paintMap(read);
 let scroll=map.querySelector('.chartscroll');
 let level=read?Math.max(0,g.stage):Math.min(8,g.stage+1);
 scroll.scrollTop=mapScroll??(scroll.scrollHeight*(.084+(8-level)*.1062)-scroll.clientHeight*.62);
 scroll.onscroll=()=>{mapScroll=scroll.scrollTop};

}
function paintMap(read){
 const chart=$('chart'),next=g.stage+1;
 let links='',pins='';
 function pos(j,i){
 let xs=[ [50],[32,68],[18,50,82] ][g.route[j].length-1];
 let shift=g.offsets?g.offsets[j][i]:g.nav===2?[[2,-3,-4],[1,4,1],[6,0,-4],[-3,1],[5,-3,-2],[-2,2,5],[4,5,-6],[1,-2],[0]][j][i]:0;
 return [xs[i]+shift,8.4+(8-j)*10.62]
 }
 const options=read?[]:g.route[next].map((_,i)=>i).filter(canVisit);
 if(!read&&!options.includes(picked))picked=options.length===1?options[0]:null;
 const future=g.route.map(()=>new Set());
 if(next<9){for(let i=0;i<g.route[next].length;i++)if(read?edges(g.stage,g.path[g.stage]).includes(i):canVisit(i))future[next].add(i);
 for(let j=next;j<8;j++)for(let i of future[j])for(let x of edges(j,i))future[j+1].add(x)}
 g.route.forEach((layer,j)=>layer.forEach((t,i)=>{
 let [x,y]=pos(j,i),done=g.path[j]===i,now=done&&j===g.stage,open=j===next&&options.includes(i),active=open&&picked===i,dim=!done&&!future[j].has(i);
 if(j<8){
 let outlets=edges(j,i);
 if(done&&g.path[j+1]!=null&&!outlets.includes(g.path[j+1]))outlets=[...outlets,g.path[j+1]];
 for(let to of outlets){
 let [x2,y2]=pos(j+1,to),passed=done&&g.path[j+1]===to,glow=now&&!read&&(picked===null||picked===to),bend=(i+j+to)%2?2:-2;
 let d='M '+x+' '+y+' C '+(x+bend)+' '+(y-4.7)+' '+(x2-bend)+' '+(y2+4.7)+' '+x2+' '+y2;
 links+='<path data-end="'+to+'" d="'+d+'" class="'+(passed?'traversed':glow?'travel':dim||j<g.stage?'lostroad':j===next&&picked===i?'planned':'possible')+'"/>'
 }
 }
 let group=formation(j,i),label=group?'무리 전투':types[t][0],desc=previewNode(j,i);
 pins+=`<button class="stop ${x>66?"rightside":x>34?"middle":""} pin-${t} ${open?'open':''} ${active?'selected':''} ${done?'seen':''} ${now?'here':''} ${dim?'mutedpin':''}" style="left:${x}%;top:${y}%" data-do="pick:${j},${i}" title="${placeAt(j)} · ${desc[0]}" aria-label="${floorAt(j)}층 ${desc[0]}${open?' 선택 가능':''}" ${open?'aria-pressed="'+active+'"':''}><span>${medallion(t)}</span>${group?'<b class="packSize">×'+group.length+'</b>':''}${done?'<em>✓</em>':''}${open||now?'<strong>'+(now?'현재 위치':label)+'</strong>':''}</button>`;
 }));
 chart.innerHTML='<svg class="roads" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" aria-hidden="true">'+links+'</svg>'+g.route.map((_,j)=>'<span class="floorTag '+(j===(read?g.stage:next)?'current':j<=g.stage?'passed':'')+'" style="top:'+(8.4+(8-j)*10.62)+'%" aria-hidden="true">'+floorAt(j)+'층</span>').join('')+pins;highlightStops(null);
 let p=read?g.stage:next,info=(read||picked==null)?null:previewNode(p,picked);
 $('dock').innerHTML=`<div class="place"><small>${(read?'현재 ':'')+(g.lap?'잔영 추적':'독도 항로')} ${floorMark(p)}</small><b>${placeAt(p)}</b></div>
 <div class="details">${read?'<b>항해 중</b><span>지금 하는 일을 마치면 이동할 수 있어요.</span>':!info?'<b>다음 항로 선택</b><span>진한 동그라미 가운데 하나를 고르세요.</span>':'<b>'+info[0]+'</b><span>'+info[1]+'</span>'}</div>
 ${read?btn('돌아가기','returnMap','gold'):btn(p===0?(g.lap?'올라가기':'출항하기'):p===8?'도전하기':'이동하기','visit:'+picked,'gold',picked==null)}`
 if(lesson)coach()
}
function sailTo(i,then){
 const chart=$('chart'),line=chart.querySelector('.travel[data-end="'+i+'"]');
 if(!chart||matchMedia('(prefers-reduced-motion: reduce)').matches){then();return}
 const boat=document.createElement('div');
 boat.className='boat';
 boat.innerHTML='<svg viewBox="0 0 52 52" fill="#fff3c2" stroke="#392119" stroke-linejoin="round" stroke-width="1.8"><path d="M24 38V5h3v33zM21 10L6 33l15-2zM29 12q12 7 14 20L29 30z"/><path fill="#e36c40" d="M25 3h15l-4 4 4 3H25z"/><path fill="#ba6032" d="m3 35 12 2h23l10-5-7 12H12z"/><path d="M6 46q4 3 10 0 4 3 10 0 4 3 10 0 4 3 10 0" stroke="#8efaff" fill="none" stroke-width="3"/></svg>';
 chart.append(boat);
 const goal=chart.querySelector('.stop.selected'),x=parseFloat(goal.style.left),y=parseFloat(goal.style.top);
 const duration=line?580:385,start=performance.now(),len=line?.getTotalLength();
 function frame(now){
  let t=Math.min(1,(now-start)/duration),p=t*t*(3-2*t);
  let point=line?line.getPointAtLength(p*len):{x,y:101+(y-101)*p};
  boat.style.cssText='left:'+point.x+'%;top:'+point.y+'%;opacity:'+Math.min(1,t*7,(1-t)*8);
  if(t<1)requestAnimationFrame(frame);else{boat.remove();then()}
 }
 requestAnimationFrame(frame)
}
function crestWave(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 let fx=document.createElement('div');fx.className='crest';
 fx.innerHTML='<svg viewBox="0 0 430 160" fill="none" stroke-linecap="round"><path d="M5 139Q160 176 272 58T418 107Q366 27 339 118Q224 179 5 139Z" fill="#2bceecaa"/><path d="M10 133Q173 178 276 52T420 111Q400 46 342 80" stroke="#e5fffc" stroke-width="7"/><path d="M78 144Q223 146 292 66M175 154Q286 134 323 86M247 154L307 129" stroke="#8ff9ff" stroke-width="4"/><path d="M252 54l2-3M280 22l3-3M310 11h4M238 89h1" stroke="white" stroke-width="9"/></svg>';
 $('fx').prepend(fx);setTimeout(()=>fx.remove(),650)
}
