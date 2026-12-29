"use strict";
const guardians=[
 ['해랑','환도 검사','전투 첫 턴에 기력 +1','s0.webp','#af4530'],
 ['무진','수군 장수','매 턴 시작 시 방어 +3','media/crew1.webp','#ad5431'],
 ['서린','명궁','타격마다 피해 +1','media/crew2.webp','#27746e'],
 ['운학','백발 도사','전투 첫 만조에 기력 +2','media/crew3.webp','#6f8363'],
 ['금옥','노련한 해녀','전투 승리 시 체력 6 회복','media/crew4.webp','#824657'],
 ['강치','바다 수호령','만조 피해 +4','media/crew5.webp','#375d80']
];
const crewKey='dokdo.guardians.v1';
let crewOpen=false;
try{crewOpen=localStorage.getItem(crewKey)==='yes'}catch{}
const clearedTen=run=>!!run&&(run.lap>1||run.lap===1&&(run.stage>0||run.stage===0&&run.phase==='map'));
const guardian=()=>guardians[g.keeper]||guardians[0];
const crewPower=who=>!lesson&&g.keeper===who;
function checkCrew(){
 if(lesson||crewOpen)return;
 if(clearedTen(g)||clearedTen(suspended)||g.keeper!=null||suspended?.keeper!=null){
  crewOpen=true;
  g.newCrew=true;
  try{localStorage.setItem(crewKey,'yes')}catch{}
 }
}
const roster=document.getElementById('roster');
function crewCard(i,selectable){
 const [name,job,,src,tint]=guardians[i];
 const tag=selectable?'button':'div';
 return '<'+tag+' class="crewCard" style="--tint:'+tint+'" '+(selectable?'data-crew="'+i+'" aria-pressed="false"':'')+'><span class="crewArt"><img src="'+src+'" alt="" draggable="false"></span><strong>'+name+'</strong><span class="crewJob">'+job+'</span></'+tag+'>'
}
function crewMapButton(){
 return '<button class="crewSwitch" data-do="crew" aria-label="캐릭터 선택 · '+guardian()[0]+'"><img alt="" src="'+guardian()[3]+'"><span>'+guardian()[0]+'</span> <b>교체</b></button>'
}
function crewCaption(){
 return g.keeper==null?'':'<div class="crewCaption">'+guardian()[0]+'　·　'+guardian()[2]+'</div>'
}
function showCrew(unlock=false){
 if(!crewOpen||lesson||g.phase!=='map'||atHome||inMap||sub)return;
 roster.className=unlock?'award':'chooser';
 if(unlock){
  roster.innerHTML='<div class="crewLabel">10층 돌파</div><h2 id="crewTitle">새로운 캐릭터가 <span>잠금 해제 되었습니다!</span></h2><div class="crewGrid">'+[1,2,3,4,5].map(i=>crewCard(i,false)).join('')+'</div><p>다섯 수호자가 합류했습니다.<br>이제 새 항해에서도 함께할 수 있어요.</p><button class="btn gold" id="seeCrew">캐릭터 선택</button>';
  roster.querySelector('#seeCrew').onclick=()=>{g.newCrew=false;save();sound('draw');showCrew()};
  sound('win')
 }else{
  roster.innerHTML='<div class="crewLabel">독도의 수호자</div><h2 id="crewTitle">캐릭터 선택</h2><div class="crewGrid">'+guardians.map((_,i)=>crewCard(i,true)).join('')+'</div><div id="crewSkill" aria-live="polite"></div><div class="choiceButtons"><button class="btn" id="crewBack">돌아가기</button><button class="btn gold" id="crewChoose"></button></div>';
  const choices=Array.from(roster.querySelectorAll('[data-crew]')),confirm=roster.querySelector('#crewChoose');
  let selected=g.keeper??0;
  function preview(i){
   selected=i;
   choices.forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
   roster.querySelector('#crewSkill').innerHTML='<strong>'+guardians[i][0]+'</strong><span>'+guardians[i][2]+'</span>';
   confirm.textContent=guardians[i][0]+' 선택'
  }
  choices.forEach((el,i)=>el.onclick=()=>{sound('tap');preview(i)});
  preview(selected);
  function finish(i){
   g.keeper=i;g.newCrew=false;roster.close();save();
   $('atlas').querySelector('.crewSwitch').outerHTML=crewMapButton();
   sound('relic');msg(guardian()[0]+' · '+guardian()[2])
  }
  confirm.onclick=()=>finish(selected);
  const back=roster.querySelector('#crewBack');
  back.textContent=g.keeper==null?'해랑 유지':'돌아가기';
  back.onclick=()=>{if(g.keeper==null)finish(0);else{roster.close();sound('close')}}
 }
 if(!roster.open)roster.showModal();
 roster.scrollTop=0;
 roster.querySelector(unlock?'#seeCrew':'[aria-pressed="true"]').focus({preventScroll:true})
}
roster.addEventListener('cancel',ev=>{
 ev.preventDefault();
 roster.querySelector('#seeCrew,#crewBack')?.click()
});
roster.addEventListener('keydown',ev=>{
 ev.stopPropagation();
 if(!ev.target.matches('[data-crew]'))return;
 const i=Number(ev.target.dataset.crew),cols=getComputedStyle(roster.querySelector('.crewGrid')).gridTemplateColumns.split(' ').length;
 const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-cols,ArrowDown:cols}[ev.key];
 if(!step)return;
 ev.preventDefault();
 const next=roster.querySelector('[data-crew="'+((i+step+6)%6)+'"]');
 next.focus();next.click()
});
