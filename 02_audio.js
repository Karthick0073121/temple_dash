/* ============ AUDIO (fully synthesized, no assets) ============ */
const mtof=m=>440*Math.pow(2,(m-69)/12);
const AU={ctx:null,master:null,sfxG:null,musG:null,ambG:null,noiseBuf:null,chase:0,chaseT:0,timer:null,amb:null,ambTimer:null,m:null,step:0,next:0,last:{},
init(){if(this.ctx)return;try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=this.ctx=new C();
  this.master=c.createGain();this.master.connect(c.destination);
  this.sfxG=c.createGain();this.musG=c.createGain();this.ambG=c.createGain();
  [this.sfxG,this.musG,this.ambG].forEach(g=>g.connect(this.master));
  const len=c.sampleRate*2,b=c.createBuffer(1,len,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;this.noiseBuf=b;
  const dl=c.createDelay(1),fb=c.createGain(),lp=c.createBiquadFilter(),wet=c.createGain();dl.delayTime.value=.34;fb.gain.value=.32;lp.type='lowpass';lp.frequency.value=1700;wet.gain.value=.5;
  dl.connect(lp);lp.connect(fb);fb.connect(dl);lp.connect(wet);wet.connect(this.musG);this.echo=dl;
  this.vol();}catch(e){this.ctx=null}},
resume(){if(this.ctx&&this.ctx.state==='suspended')this.ctx.resume().catch(()=>{})},
vol(){if(!this.ctx)return;this.sfxG.gain.value=S.set.sfx;this.musG.gain.value=S.set.music*.5;this.ambG.gain.value=S.set.music*.6},
tone(f,d,type='sine',v=.25,slide=0,delay=0,dest){const c=this.ctx;if(!c)return;const t=c.currentTime+delay,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);
  if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,f*slide),t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(g);g.connect(dest||this.sfxG);o.start(t);o.stop(t+d+.05)},
noise(d,type='lowpass',f0=1000,f1=0,v=.3,delay=0,q=1,dest){const c=this.ctx;if(!c)return;const t=c.currentTime+delay,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=this.noiseBuf;
  f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);if(f1)f.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  s.connect(f);f.connect(g);g.connect(dest||this.sfxG);s.start(t,Math.random()*1.5);s.stop(t+d+.05)},
sfx(n,a){const c=this.ctx;if(!c||c.state!=='running')return;const now=c.currentTime;if(this.last[n]&&now-this.last[n]<.03)return;this.last[n]=now;
 switch(n){
 case'coin':{const p=a||0;const f=880*Math.pow(2,Math.min(p,12)/12);this.tone(f,.09,'square',.09);this.tone(f*1.5,.16,'square',.07,0,.06);break}
 case'gem':this.tone(1318,.12,'triangle',.2);this.tone(1760,.12,'triangle',.2,0,.07);this.tone(2093,.3,'triangle',.2,0,.14);break;
 case'jump':this.tone(300,.22,'sine',.25,2.2);this.noise(.12,'highpass',2000,0,.05);break;
 case'jump2':this.tone(450,.2,'triangle',.22,2);break;
 case'land':this.tone(90,.12,'sine',.3,.5);this.noise(.08,'lowpass',500,0,.12);break;
 case'slide':this.noise(.5,'bandpass',1800,500,.2,0,1.5);break;
 case'swipe':this.noise(.08,'highpass',3000,0,.04);break;
 case'hit':this.noise(.35,'lowpass',1400,120,.55);this.tone(120,.3,'sawtooth',.3,.4);break;
 case'smash':this.noise(.25,'lowpass',2200,300,.4);this.tone(180,.2,'square',.15,.3);break;
 case'power':[0,4,7,12].forEach((s,i)=>this.tone(523*Math.pow(2,s/12),.14,'triangle',.18,0,i*.06));break;
 case'shield':this.tone(400,.4,'sine',.22,2);this.tone(800,.4,'sine',.12,1.5,.05);break;
 case'shieldbreak':this.noise(.3,'highpass',1500,5000,.3);this.tone(600,.25,'sawtooth',.15,.3);break;
 case'boost':this.noise(.8,'bandpass',400,3000,.28,0,.8);this.tone(150,.6,'sawtooth',.14,3);break;
 case'tele':this.tone(900,.5,'sine',.2,.25);this.tone(300,.5,'sine',.2,3,.02);this.noise(.4,'bandpass',3000,200,.2);break;
 case'ghost':this.tone(600,.5,'sine',.15,.5);this.tone(610,.5,'sine',.15,.5);break;
 case'freeze':this.tone(1500,.5,'triangle',.15,.4);this.noise(.5,'highpass',5000,2000,.1);break;
 case'wings':this.noise(.5,'bandpass',900,2200,.2,0,1);this.tone(700,.4,'triangle',.12,1.6);break;
 case'roar':{const p=a||1,c2=this.ctx,t=c2.currentTime,o=c2.createOscillator(),lfo=c2.createOscillator(),lg=c2.createGain(),g=c2.createGain(),f=c2.createBiquadFilter();
  o.type='sawtooth';o.frequency.setValueAtTime(110*p,t);o.frequency.exponentialRampToValueAtTime(48*p,t+1.1);lfo.frequency.value=22;lg.gain.value=18;lfo.connect(lg);lg.connect(o.frequency);
  f.type='lowpass';f.frequency.value=900;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.4,t+.08);g.gain.exponentialRampToValueAtTime(.001,t+1.2);
  o.connect(f);f.connect(g);g.connect(this.sfxG);o.start(t);lfo.start(t);o.stop(t+1.3);lfo.stop(t+1.3);this.noise(.9,'lowpass',1800,200,.25);break}
 case'warn':this.tone(880,.12,'square',.12);this.tone(880,.12,'square',.12,0,.16);break;
 case'strike':this.noise(.5,'lowpass',900,60,.55);this.tone(70,.4,'sine',.4,.4);break;
 case'click':this.tone(700,.05,'triangle',.12);break;
 case'back':this.tone(420,.07,'triangle',.12);break;
 case'unlock':[0,4,7,12,16].forEach((s,i)=>this.tone(440*Math.pow(2,s/12),.2,'triangle',.18,0,i*.07));break;
 case'chest':this.noise(.3,'bandpass',600,1800,.2);[0,3,7,12].forEach((s,i)=>this.tone(392*Math.pow(2,s/12),.2,'square',.1,0,.2+i*.07));break;
 case'level':[0,4,7,12,7,12,16].forEach((s,i)=>this.tone(523*Math.pow(2,s/12),.18,'triangle',.2,0,i*.08));break;
 case'gate':this.noise(.9,'lowpass',500,60,.6);this.tone(60,.9,'sine',.4,.5);break;
 case'win':[0,4,7,12,16,19].forEach((s,i)=>this.tone(523*Math.pow(2,s/12),.3,'triangle',.2,0,i*.1));break;
 case'lose':[0,-2,-5,-9].forEach((s,i)=>this.tone(392*Math.pow(2,s/12),.35,'sawtooth',.14,0,i*.2));break;
 case'thunder':this.noise(1.6,'lowpass',700,40,.6);break;
 case'portal':this.tone(200,1,'sine',.2,5);this.noise(1,'bandpass',500,4000,.2);break;
 case'pad':this.tone(500,.3,'sawtooth',.14,3);break;
 case'count':this.tone(660,.15,'square',.14);break;
 case'go':this.tone(990,.4,'square',.16);break;
 }},
foot(surf,v=1){const c=this.ctx;if(!c||c.state!=='running')return;const k=this.last.step=(this.last.stepc=(this.last.stepc||0)+1)%2;const a=.05*v,j=1+Math.random()*.2;
 switch(surf){case'sand':this.noise(.09,'lowpass',500*j,0,a);break;case'stone':this.noise(.04,'bandpass',1400*j,0,a*1.2,0,2);this.tone(120+k*20,.05,'sine',a);break;
  case'ice':this.noise(.05,'highpass',3500*j,0,a);this.tone(2400,.04,'sine',a*.4);break;case'water':this.noise(.12,'lowpass',900*j,300,a*1.3);break;
  case'metal':this.tone(1800*j,.05,'triangle',a*.6);this.noise(.03,'highpass',3000,0,a*.6);break;default:this.noise(.07,'lowpass',(650+k*150)*j,0,a)}},
/* music */
startMusic(w){if(!this.ctx)return;this.stopMusic();this.m=w.mus;this.step=0;this.next=this.ctx.currentTime+.15;this.rng=seeded(hashStr(w.id));this.bars=[];const r=seeded(hashStr(w.id)+7),len=w.mus.sc.length;this.motif=[];let d=2;for(let i=0;i<32;i++){const on=[0,3,6,8,11,14,16,19,22,24,27,30].includes(i);if(on){d=clamp(d+[-2,-1,-1,0,1,1,2][Math.floor(r()*7)],0,len+2);this.motif[i]=d}}
 this.timer=setInterval(()=>this.sched(),40);this.startAmb(w)},
stopMusic(){clearInterval(this.timer);this.timer=null;this.m=null;this.stopAmb()},
sched(){const c=this.ctx;if(!c||!this.m)return;this.chase+=(this.chaseT-this.chase)*.05;
 while(this.next<c.currentTime+.18){const sp=60/this.m.bpm/4/(1+this.chase*.12);this.play(this.step,this.next);this.next+=sp;this.step++}},
play(s,t){const m=this.m,c=this.ctx,b=s%16,bar=Math.floor(s/16),deg=m.prog[bar%m.prog.length],root=m.root,sc=m.sc,ch=this.chase;
 const note=(d,oct=0)=>root+sc[((d%sc.length)+sc.length)%sc.length]+12*(Math.floor(d/sc.length)+oct);
 const V=(f,d,type,v,dest)=>{const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(dest||this.musG);o.start(t);o.stop(t+d+.05)};
 const N=(d,type,f0,v,q=1)=>{const s2=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s2.buffer=this.noiseBuf;f.type=type;f.frequency.value=f0;f.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s2.connect(f);f.connect(g);g.connect(this.musG);s2.start(t,Math.random());s2.stop(t+d+.05)};
 // pad per bar
 if(b===0){[0,2,4].forEach(i=>V(mtof(note(deg+i,-1)),60/m.bpm*4*.95,'sine',.06))}
 // bass
 const bp=ch>.5?[0,2,3,4,6,8,10,11,12,14]:[0,3,6,8,11,14];
 if(bp.includes(b))V(mtof(note(deg,-2)+(b===8?7:0)),.2,m.bass,.16+ch*.05);
 // arp
 if(b%2===0||ch>.4){const idx=[0,2,1,3,2,4,3,1][(s>>1)%8]+(b>7?1:0);V(mtof(note(deg+idx,0)),.18,m.lead==='sawtooth'||m.lead==='square'?'triangle':m.lead,.04+ch*.02)}
 // melody
 const mi=s%32,md=this.motif&&this.motif[mi];if(md!==undefined){const f=mtof(note(deg+md,1));const o=c.createOscillator(),o2=c.createOscillator(),g=c.createGain(),fl=c.createBiquadFilter();o.type='triangle';o2.type='sine';o.frequency.value=f;o2.frequency.value=f*2.005;fl.type='lowpass';fl.frequency.value=2200;
   const dur=60/m.bpm*.9;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.075,t+.04);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(fl);o2.connect(fl);fl.connect(g);g.connect(this.musG);g.connect(this.echo);o.start(t);o2.start(t);o.stop(t+dur+.05);o2.stop(t+dur+.05)}
 // drums
 const st=m.drum,kick=()=>{V(120,.18,'sine',.3);const o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(40,t+.15);g.gain.setValueAtTime(.35,t);g.gain.exponentialRampToValueAtTime(.001,t+.18);o.connect(g);g.connect(this.musG);o.start(t);o.stop(t+.2)};
 if(st==='soft'||st==='spooky'){if(b%8===0)kick();if(b%4===2)N(.05,'highpass',7000,.05)}
 else if(st==='techno'||st==='heavy'){if(b%4===0)kick();if(b%4===2)N(.06,'highpass',8000,.08);if(b===4||b===12)N(.15,'bandpass',1800,.14,.8)}
 else{if(b===0||b===8||b===10)kick();if(b===4||b===12)N(.14,'bandpass',1500,.13,.8);if(b%2===1)N(.03,'highpass',8000,.04)}
 if(ch>.35){if(b%4===2&&st!=='techno')kick();if(b%2===0)N(.04,'highpass',9000,.07*ch);if(b===14)N(.2,'bandpass',2200,.12*ch,.8)}},
setChase(v){this.chaseT=clamp(v,0,1)},
startAmb(w){const c=this.ctx;if(!c)return;this.stopAmb();const type=w.mus.amb,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=this.noiseBuf;s.loop=true;
 const P={rain:['lowpass',420,.02],breeze:['lowpass',380,.025],wind:['bandpass',450,.05],rumble:['lowpass',110,.4],water:['lowpass',420,.18],crickets:['bandpass',4500,.012],hum:['lowpass',200,.1]}[type]||['lowpass',300,.05];
 f.type=P[0];f.frequency.value=P[1];g.gain.value=P[2];s.connect(f);f.connect(g);g.connect(this.ambG);s.start();
 const lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=type==='wind'?.15:.3;lg.gain.value=P[1]*.4;lfo.connect(lg);lg.connect(f.frequency);lfo.start();
 this.amb=[s,lfo,g];
 this.ambTimer=setInterval(()=>this.ambEvent(w.id),rr(4000,7000))},
stopAmb(){if(this.amb){try{this.amb[0].stop();this.amb[1].stop()}catch(e){}this.amb=null}clearInterval(this.ambTimer)},
ambEvent(id){if(!this.ctx||this.ctx.state!=='running')return;const d=this.ambG;
 const T=(f,dur,type,v,sl,del)=>this.tone(f,dur,type,v,sl,del,d);
 switch(id){case'jungle':T(1800,.14,'sine',.07,1.4,0);T(2200,.14,'sine',.07,1.3,.16);T(2000,.16,'sine',.06,1.5,.34);break;
  case'desert':this.noise(2,'bandpass',300,900,.12,0,1,d);break;case'volcano':this.noise(1.4,'lowpass',200,40,.4,0,1,d);T(50,1,'sine',.2,.6,0);break;
  case'ice':T(3000,.3,'triangle',.08,.5,0);T(4000,.2,'sine',.05,.6,.1);break;
  case'haunted':if(Math.random()<.4&&this.cbThunder)this.cbThunder();else{T(330,.5,'sine',.12,.8,0);T(300,.6,'sine',.12,.7,.5)}break;
  case'sea':T(180,2.4,'sine',.14,.55,0);T(190,2.4,'sine',.1,.6,.1);break;case'ancient':T(660,1.5,'sine',.12,.99,0);T(990,1.5,'sine',.07,.99,0);break;
  case'future':[0,3,7,10].forEach((s,i)=>T(880*Math.pow(2,s/12),.08,'square',.05,1,i*.08));break}}
};
