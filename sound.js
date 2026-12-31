"use strict";
const Seasound=(()=>{
 const cuts={"deal": [0.0, 0.46], "snap": [0.535, 0.21733], "card": [0.82733, 0.31048], "block": [1.21281, 0.41387], "gold": [1.70169, 1.03873], "blade": [2.81542, 0.9], "hit": [3.79042, 0.5734], "sea": [4.43881, 1.5]};
 let ctx,master,music,effects,ambience,duck,playing,tide,requested='',ready=false;
 const decoded={},jobs={};
 let prefs={music:44,effects:75};
 try{Object.assign(prefs,JSON.parse(localStorage.getItem('dokdo.audio.1')||'{}'))}catch{}
 const gain=(target,v=1)=>{let n=ctx.createGain();n.gain.value=v;n.connect(target);return n};
 const ramp=(n,v,s=.04)=>{n.gain.cancelScheduledValues(ctx.currentTime);n.gain.setTargetAtTime(v,ctx.currentTime,s)};
 function load(name){
  if(!jobs[name])jobs[name]=fetch('media/'+name+'.mp3').then(r=>{if(!r.ok)throw Error('audio');return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).then(v=>decoded[name]=v).catch(()=>{delete jobs[name];return null});
  return jobs[name]
 }
 function unlock(){
  if(document.hidden)return;
  try{
   if(!ctx){
    ctx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});
    let limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-9;limiter.knee.value=10;limiter.ratio.value=6;limiter.attack.value=.004;limiter.release.value=.16;limiter.connect(ctx.destination);
    master=gain(limiter,muted?0:.94);duck=gain(master);music=gain(duck,0);effects=gain(master,0);ambience=gain(effects,0);
    load('bank');ready=true;mix();sync();
   }
   if(ctx.state!=='running')ctx.resume().catch(()=>{});
  }catch{}
 }
 function mix(){
  if(!ready)return;
  ramp(master,muted?0:.94,.012);ramp(music,prefs.music*.009);ramp(effects,prefs.effects*.011);
 }
 function loop(buffer,channel){
  let source=ctx.createBufferSource();source.buffer=buffer;source.loop=true;
  let level=gain(channel,0);source.connect(level);source.start();
  return {source,level}
 }
 function sync(){
  if(!ready)return;
  let mode=document.getElementById('prologue')?.open?'story':atHome?'home':g.phase, name=mode==='battle'?(g.b.kind==='boss'?'guardian':'battle'):'dawn';
  if(mode==='lost')name='';
  let vol=mode==='story'?.43:mode==='reward'?.52:mode==='battle'?1:mode==='home'?.9:.8;
  ramp(ambience,mode==='story'?.28:mode==='home'?.16:mode==='map'?.1:mode==='rest'?.13:mode==='battle'?.024:0,.25);
  if(!tide)load('surf').then(b=>{if(b&&!tide){tide=loop(b,ambience);ramp(tide.level,1,.4)}});
  if(name!==requested){
   requested=name;
   if(playing){let previous=playing;ramp(previous.level,0,.16);previous.source.stop(ctx.currentTime+.88);playing=null}
   if(name)load(name).then(b=>{
    if(!b||name!==requested||playing){if(!b&&name===requested)requested='';return}
    playing=loop(b,music);ramp(playing.level,vol,.24)
   });
  }else if(playing)ramp(playing.level,vol,.15);
  if(mode==='map')load('battle');
  if(g.stage>=6)load('guardian')
 }
 function sample(key,amount=1,rate=1,delay=0,pan=0){
  const buf=decoded.bank;if(!buf)return;
  let [start,length]=cuts[key],src=ctx.createBufferSource(),a=gain(effects,amount);
  src.buffer=buf;src.playbackRate.value=rate;
  if(ctx.createStereoPanner&&pan){let p=ctx.createStereoPanner();p.pan.value=pan;src.connect(p);p.connect(a)}else src.connect(a);
  src.start(ctx.currentTime+delay,start,length);
  src.onended=()=>{src.disconnect();a.disconnect()};
 }
 function ping(freq,delay=.01,strength=.09,dur=.32,end=1){
  let t=ctx.currentTime+delay;
  for(let [mul,w] of [[1,1],[2,.25],[3.01,.09]]){
   const osc=ctx.createOscillator(),v=gain(effects,0);
   osc.frequency.setValueAtTime(freq*mul,t);osc.frequency.exponentialRampToValueAtTime(freq*mul*end,t+dur);
   v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(strength*w,t+.006);v.gain.exponentialRampToValueAtTime(.0001,t+dur);
   osc.connect(v);osc.start(t);osc.stop(t+dur+.02);osc.onended=()=>v.disconnect()
  }
 }
 // Ship's horn: two low reeds a third apart, a short call and a long one, with a faint echo off the cliffs.
 function horn(){
  const out=ctx.createBiquadFilter(),body=ctx.createBiquadFilter(),wet=gain(effects,.24),echo=ctx.createDelay(1);
  out.type='lowpass';out.frequency.value=950;out.Q.value=.5;
  body.type='peaking';body.frequency.value=330;body.Q.value=.9;body.gain.value=7;
  out.connect(body);body.connect(effects);body.connect(echo);echo.delayTime.value=.42;echo.connect(wet);
  let last;
  for(const [at,length] of [[.02,.5],[.78,1.75]]){
   const t=ctx.currentTime+at;
   for(const [freq,amount] of [[116.5,.1],[117.3,.06],[146.8,.08]]){
    const osc=ctx.createOscillator(),v=gain(out,0);
    osc.type='sawtooth';osc.frequency.setValueAtTime(freq*.955,t);osc.frequency.exponentialRampToValueAtTime(freq,t+.16);
    osc.frequency.setValueAtTime(freq,t+length);osc.frequency.exponentialRampToValueAtTime(freq*.965,t+length+.3);
    v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(amount,t+.1);v.gain.setValueAtTime(amount,t+length);v.gain.exponentialRampToValueAtTime(.0001,t+length+.32);
    osc.connect(v);osc.start(t);osc.stop(t+length+.36);osc.onended=()=>v.disconnect();last=osc
   }
  }
  last.addEventListener('ended',()=>setTimeout(()=>{body.disconnect();wet.disconnect()},900))
 }
 function dip(){
  let t=ctx.currentTime;duck.gain.cancelScheduledValues(t);duck.gain.setTargetAtTime(.54,t,.018);duck.gain.setTargetAtTime(1,t+.18,.15)
 }
 function cue(kind,opt={}){
  if(!ready||muted||!prefs.effects||document.hidden)return;
  let p=.95+Math.random()*.1;
  const run=(notes,interval=.073,amp=.11)=>notes.forEach((v,i)=>ping(v,i*interval,amp,.48));
  switch(kind){
   case 'horn':horn();sample('sea',.2,.9,.1);break;
   case 'ember':sample('snap',.35,p*1.7);sample('snap',.18,p*2.2,.075);ping(560,0,.065,.18,.25);ping(1080,.09,.035,.2,.46);break;
   case 'rain':sample('sea',.29,2.15);ping(830,0,.055,.19,.53);ping(620,.075,.045,.18,.51);break;
   case 'pollen':run([660,494,330],.055,.046);break;
   case 'rescue':
    if(opt.page===1){sample('sea',.42,.96);run([294,440,587],.18,.06)}
    if(opt.page===2){dip();sample('sea',.42,.62);sample('hit',.43,.5);ping(98,.02,.08,1.5)}
    if(opt.page===3){sample('sea',.48,1.13);run([294,392,440,587,784],.16,.07)}
    break;
   case 'chapter':
    if(opt.page===1){sample('sea',.38,.7);ping(147,.04,.065,1.25,.58)}
    if(opt.page===2){sample('sea',.26,.88);ping(294,.05,.068,1.35);ping(587,.25,.046,1.32)}
    if(opt.page===3){sample('blade',.32,.85);run([294,440,587],.16,.063)}
    break;
   case 'arrival':run([392,587,784],.11,.058);break;
   case 'tap':sample('snap',.19,p*1.35);ping(740*p,0,.053,.11);break;
   case 'close':sample('card',.22,1.2);break;
   case 'deal':sample('deal',.52,p*1.4);break;
   case 'draw':sample('deal',.53,1.2);sample('sea',.2,1.45);run([294,440,587],.085,.07);break;
   case 'flip':sample('card',.48,p);break;
   case 'slash':sample('blade',.64,1.4*p,0,.16);sample('hit',.71,p*1.1,.115,.25);break;
   case 'bolt':dip();for(let i=0;i<(opt.surge?2:1);i++){let t=i*.16;sample('snap',.74,1.62,t);ping(1430,t,.115,.15,.1);sample('hit',.76,.76,t+.06,.22)}break;
   case 'squid':sample('sea',.46,2.22);ping(580,.02,.115,.33,.22);sample('hit',.62,.84,.12,.23);break;
   case 'spine':sample('blade',.45,1.85);sample('snap',.71,1.27,.08);run([988,740,494],.063,.066);break;
   case 'flame':dip();sample('sea',.44,2.32);sample('blade',.55,1.32);sample('hit',.91,.71,.17,.24);break;
   case 'anchor':sample('block',.8,.85);sample('hit',.76,.8,.122,.24);break;
   case 'triple':dip();for(let i=0;i<3;i++){sample('blade',.45,1.78-i*.19,i*.093,.22);sample('hit',.53+i*.1,1.31-.14*i,.092+i*.102,.25)}break;
   case 'guard':sample('block',.62,p*1.2,0,-.19);ping(392,0,.084,.3);ping(587,.035,.065);break;
   case 'parry':sample('blade',.65,p*1.55);sample('block',.72,.9,.11);run([784,1175],.094,.073);break;
   case 'crash':sample('hit',.87,.86*p,.02,-.23);sample('block',.39,.8,.05);break;
   case 'highTide':sample('sea',.23,1.7);run([392,587,784],.085,.055);break;
   case 'wave':dip();sample('sea',.43,1.42,.02);sample('hit',.65,.69,.21);run([294,440,587,880],.053);break;
   case 'heal':run([523,659,784],.078,.078);sample('sea',.14,1.9);break;
   case 'relic':sample('gold',.43,1.26);run([587,880,1175],.084,.075);break;
   case 'buy':sample('gold',.78,p);break;
   case 'win':dip();run([294,370,440,587,740,880],.083);sample('gold',.54,p,.25);break;
   case 'lose':dip();run([330,294,220,147],.19);sample('hit',.42,.61);break;
   case 'wrong':run([277,220],.1,.077);break;
   case 'special':sample('sea',.22,2.1);ping(320,.005,.12,.4,2.5);break;
   case 'foe':{
    const id=opt.id;
    if(id===13){ping(370,.01,.1,.17,2.2);ping(620,.09,.065,.13,1.7)}
    if(id===14){sample('sea',.36,1.9);sample('blade',.34,1.2,.08)}
    if(id===15)for(let i=0;i<3;i++)sample('blade',.31,2.25-i*.17,i*.095);
    if(id===16)run([740,988,1480],.054,.061);
    if(id===1){sample('blade',.55,1.72);sample('snap',.5,1.35,.12)}
    if(id===2){sample('sea',.23,2.6);ping(820,0,.046,.3,.45)}
    if(id===3||id===7){run(id===3?[780,880,660]:[880,1175,1480],.045,.062)}
    if(id===4){sample('deal',.7,1.54);sample('block',.42,.68,.15)}
    if(id===5){dip();sample('sea',.46,1.24);ping(146,0,.21,.62,.5);sample('hit',.68,.6,.16)}
    if(id===6){sample('sea',.33,1.7);ping(370,.05,.12,.29,.21)}
    if(id===8){sample('block',.5,.8);sample('hit',.57,.8,.09)}
    break;
   }
  }
 }
 function controls(){
  return '<div class="mixer">'+[['music','배경음'],['effects','효과음']].map(([key,txt])=>'<label>'+txt+'<input aria-label="'+txt+' 음량" type="range" min="0" max="100" data-volume="'+key+'" value="'+prefs[key]+'"><output>'+prefs[key]+'%</output></label>').join('')+'<div>'+btn(muted?'소리 켜기':'전체 음소거','mute')+btn('공격 소리 듣기','testfx','',muted||!prefs.effects)+'</div></div>'
 }
 document.addEventListener('input',e=>{
  const key=e.target.dataset.volume;
  if(!key)return;
  prefs[key]=Number(e.target.value);
  e.target.nextElementSibling.value=prefs[key]+'%';
  if(muted&&prefs[key]){muted=false;save();document.querySelector('[data-do="mute"]').textContent='전체 음소거'}
  document.querySelector('[data-do="testfx"]').disabled=muted||!prefs.effects;
  mix();try{localStorage.setItem('dokdo.audio.1',JSON.stringify(prefs))}catch{}
 });
 document.addEventListener('change',e=>{if(e.target.dataset.volume==='effects')cue('slash')});
 for(let ev of ['pointerdown','touchend','keydown','click'])document.addEventListener(ev,unlock,{capture:true,passive:true});
 document.addEventListener('visibilitychange',()=>{if(ctx){if(document.hidden)ctx.suspend().catch(()=>{});else unlock()}});
 window.addEventListener('pageshow',()=>{if(ctx)unlock()});
 return {sync,mix,cue,controls}
})();
const sound=(key,opt)=>Seasound.cue(key,opt);
