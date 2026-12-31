"use strict";
let showRescue;
(()=>{
 const story=document.getElementById('prologue');
 const key='dokdo.prologue.v1';
 const opening=[
  ['해랑의 기억','열두 살 겨울, 나는 밤바다에서 길을 잃었다.','독도 등대가 파도 위에 집으로 가는 길을 그려 주었다.','거센 겨울 바다에서 어린 해랑이 등대의 불빛을 바라본다.'],
  ['독도 앞바다','오늘 밤, 그 불빛이 꺼졌다.','검은 안개에 홀린 섬의 정령들이 뱃길을 막았다.','불이 꺼진 독도 등대를 검은 안개가 휘감는다.'],
  ['강치 수호령','“해랑아, 마지막 불씨는 내 가슴에 있다.','내가 너를 공격하더라도, 내 안의 안개를 베어 다오.”','파도 속 강치 수호령의 가슴에 금빛 불씨가 빛난다.'],
  ['해랑','“그 겨울엔 독도가 나를 지켜 주었다.','이제는 내가 독도를 지킬 차례다.”','환도를 쥔 해랑이 새벽빛 속 독도를 향해 나선다.']
 ];
 const rescue=[
  ['강치 수호령','“해랑아, 네 목소리가 들렸어.”','맑아진 강치의 눈에 해랑이 비쳤다. 마지막 불씨가 손바닥에 내려앉았다.','해랑에게 불씨를 돌려주는 강치'],
  ['독도 등대','불빛이 바다를 가르자, 그림자가 둘로 갈라졌다.','하나는 강치 곁에 남고, 다른 하나는 하늘로 솟구쳤다.','빛이 돌아온 등대 아래에서 검은 그림자가 일어선다.'],
  ['강치 수호령','“어둠이 내 모습을 본떠 빈 껍데기를 남겼구나.”','“저 잔영이 돌아오면 섬은 다시 안개에 잠길 거야.”','구름 위에서 포효하는 강치의 잔영'],
  ['해랑','“이번엔 우리가 함께 지키자.”','강치가 파도로 계단을 놓았다. 해랑은 잔영을 쫓아 첫발을 내디뎠다.','구름 위로 이어진 파도 계단을 바라보는 해랑과 강치']
 ];
 let scenes=opening;
 const byId=id=>document.getElementById(id);
 const next=byId('storyNext'),back=byId('storyBack'),skip=byId('storySkip');
 const art=byId('storyArt');
 const paintings=scenes.map((s,i)=>{
  const img=new Image();img.alt=s[3];img.decoding='async';img.draggable=false;
  art.appendChild(img);return img
 });
 let index=0;
 function display(i){
  index=i;
  const [who,one,two]=scenes[i],last=i===scenes.length-1;
  paintings.forEach((img,n)=>{
   if(!img.hasAttribute('src')&&n<=i+1)img.src='media/'+(scenes===rescue?'rescue':'story')+n+'.webp';
   img.classList.toggle('inFrame',n===i);
   img.setAttribute('aria-hidden',String(n!==i))
  });
  story.dataset.scene=i;
  byId('storySpeaker').textContent=who;
  byId('storyFirst').textContent=one;
  byId('storySecond').textContent=two;
  byId('storyCount').textContent=(i+1)+' / '+scenes.length;
  byId('storyRail').style.setProperty('--read',((i+1)/scenes.length*100)+'%');
  back.disabled=i===0;
  skip.hidden=last;
  next.textContent=last?(scenes===rescue?'계속하기':'메인 화면'):'다음';
  if(back.disabled&&document.activeElement===back)next.focus({preventScroll:true})
 }
 function prepare(set){
  scenes=set;
  const after=set===rescue;
  story.classList.toggle('rescue',after);
  story.setAttribute('aria-label',after?'강치의 잔영':'프롤로그 · 마지막 불씨');
  story.querySelector('.storyLabel').firstChild.nodeValue=after?'강치의 잔영 ':'프롤로그 ';
  paintings.forEach((img,i)=>{img.alt=set[i][3];img.removeAttribute('src')});
 }
 showRescue=()=>{
  if(story.open)return;
  prepare(rescue);display(0);story.showModal();next.focus({preventScroll:true});
  Seasound.sync();sound('arrival')
 };
 function openStory(){
  if(story.open||!atHome||sub&&sub!=='homeMore'||lesson)return;
  if(scenes!==opening)prepare(opening);
  display(0);story.showModal();next.focus({preventScroll:true});
  Seasound.sync()
 }
 function finish(){
  if(!story.open)return;
  if(scenes===rescue){g.storySeen=true;save()}else try{localStorage.setItem(key,'seen')}catch{}
  story.close();if(sub==='homeMore'){sub='';overlay()}
  Seasound.sync();sound(index===3?'arrival':'close')
 }
 function step(offset){
  if(!story.open||index+offset<0)return;
  if(index+offset===scenes.length)return finish();
  display(index+offset);sound(offset<0?'close':scenes===rescue?'rescue':'chapter',{page:index})
 }
 next.onclick=()=>step(1);
 back.onclick=()=>step(-1);
 skip.onclick=finish;
 art.onclick=()=>step(1);
 story.addEventListener('cancel',e=>{e.preventDefault();finish()});
 story.addEventListener('keydown',e=>{
  e.stopPropagation();
  if(e.repeat){e.preventDefault();return}
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}
 });
 for(const id of ['home','veil'])byId(id).addEventListener('click',e=>{
  if(e.target.closest('[data-prologue]'))openStory()
 });
 let watched=false;
 try{watched=localStorage.getItem(key)==='seen'}catch{}
 if(!watched)openStory()
})();
