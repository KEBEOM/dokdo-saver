"use strict";
// Full screen for phones and tablets. iPhone browsers only offer it from the Home Screen.
const canFull=()=>!!document.fullscreenEnabled;
const onApple=()=>typeof navigator!=='undefined'&&/iPhone|iPad|Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;
const installed=()=>typeof navigator!=='undefined'&&(navigator.standalone===true||matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches);
function screenButton(){
 if(canFull()&&(!installed()||document.fullscreenElement))return btn(document.fullscreenElement?'전체 화면 끄기':'전체 화면','full');
 return onApple()&&!installed()?'<p class="homeHint">공유 버튼에서 ‘홈 화면에 추가’를 누르면 전체 화면으로 할 수 있어요.</p>':''
}
function toggleFull(){
 const done=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen({navigationUI:'hide'});
 Promise.resolve(done).catch(()=>msg('이 브라우저에서는 전체 화면을 쓸 수 없어요.'))
}
document.addEventListener('fullscreenchange',()=>{if(sub==='settings')overlay()});
