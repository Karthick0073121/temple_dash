/* ============ GAME: run state, player, power-ups, monsters, bosses, modes ============ */
let R={menu:true,dist:0,speed:14,mode:'classic',tut:null,boss:null,luck:0,gemB:0,pw:{},A:{}};
const GM={state:'menu',t:0,ts:1,shake:0,cam:{mode:'menu',t:0},PL:null,pet:null,M:null,focus:'char',paused:false,last:0,rivals:[],intro:0,fpsAcc:0,fpsN:0,menuA:0,sprite:null};
const GRAV=50,ENV_STRIKE={volcano:'lava',haunted:'scream',sea:'tentacle',ancient:'pillar',future:'laser'};
const curWorld=()=>WORLDS.find(w=>w.id===S.selWorld)||WORLDS[0];
const isLethal=()=>!['time','treasure','multi'].includes(R.mode)&&!R.tut;

/* ---- player rig ---- */
function buildPlayer(){const old=GM.PL;if(old)GFX.scene.remove(old.root);
 const pvc=GM.pv&&GM.pv.char,def=charDef(pvc||S.selChar),cos=pvc?GM.pv.cos:(S.chars[S.selChar].cur||0),rig=buildChar(def,cos);
 const PL=old||{x:0,y:0,z:0,vy:0,lane:1,ph:0,st:'idle',air:false,slide:0,jumps:0,t:0};PL.rig=rig;PL.root=rig.root;GFX.scene.add(rig.root);GM.PL=PL;
 if(!GM.shield){const m=new THREE.Mesh(new THREE.SphereGeometry(1.35,16,12),new THREE.MeshBasicMaterial({color:0x4aa8ff,transparent:true,opacity:.22,depthWrite:false}));m.visible=false;GFX.scene.add(m);GM.shield=m;
  const mg=new THREE.Mesh(new THREE.TorusGeometry(2.2,.06,6,28).rotateX(PI/2),new THREE.MeshBasicMaterial({color:0xff4a4a,transparent:true,opacity:.6}));mg.visible=false;GFX.scene.add(mg);GM.magRing=mg}
 buildPetMesh()}
function buildPetMesh(){if(GM.pet)GFX.scene.remove(GM.pet.g);const d=petDef(S.selPet);if(!d){GM.pet=null;return}const c=S.pets[d.id]||{color:0,cur:0,acc:[0]};GM.pet=buildPet(d,c.color||0,c.cur||0);GFX.scene.add(GM.pet.g)}

/* ---- run setup ---- */
function abilities(){const A={lives:0,prot:0},ch=charDef(S.selChar),cl=S.chars[S.selChar].lvl;
 ch.ab.forEach(ab=>{const v=abilVal(ab,cl);if(ab[0]==='life'){A.lives++;A.prot=Math.max(A.prot,v)}else A[ab[0]]=(A[ab[0]]||0)+v});
 const pd=petDef(S.selPet);if(pd&&S.pets[pd.id]){const v=abilVal(pd.ab,S.pets[pd.id].lvl),k=pd.ab[0],m={coinP:'coin',scoreP:'score',xpP:'xp',powdurP:'powdur',magnetP:'magnet'}[k]||k;
  if(k==='lifeP'){A.lives++;A.prot=Math.max(A.prot,v)}else A[m]=Math.max(A[m]||0,v)+(['coin','score','xp','powdur'].includes(m)?0:0)}
 return A}
function newRun(mode){const A=abilities(),w=curWorld();
 R={menu:false,mode,world:w.id,tut:S.tutorial||mode!=='classic'?null:{step:0,t:0,lc:0,jumped:false,slid:false,wait:0},dist:0,score:0,scoreB:0,coins:0,coinF:0,gems:0,speed:0,t:0,A,
  pw:{magnet:0,shield:0,boost:0,double:0,wings:0,ghost:0,freeze:0},inv:0,stumbleT:0,strikes:0,slowT:0,pad:0,hearts:3,lives:A.lives,prot:A.prot,combo:0,comboT:0,luck:A.luck||0,gemB:A.gem||0,
  st:{jumps:0,slides:0,powerups:0,gems:0,nearMiss:0,bosses:0,chests:0,relics:0,coins:0},boss:null,nextBossD:['classic','hardcore'].includes(mode)?2000:mode==='boss'?350:1e9,bossCount:0,bossIntermission:false,
  timeLeft:mode==='time'?90+(A.time||0):mode==='treasure'?75+(A.time||0):0,revived:0,regenT:A.regen||0,hopD:600,mis:null,envT:w.mods.strike?rr(4,7):0,mT:5,chests:[],relicsFound:[],worldsSeen:[w.id],hit:0,topSpeed:0,endReason:'',paused:false};
 if(mode==='mission')R.mis={i:0,done:0,list:[{k:'coins',n:40},{k:'jumps',n:8},{k:'dist',n:400},{k:'slides',n:6},{k:'powerups',n:2}].map(m=>({...m,p:0}))};
 if(mode==='multi'){rnd=seeded(hashStr('race'+dayKey()));}else rnd=Math.random;
 return R}
function startRun(mode){TRK('run-'+mode);AU.init();AU.resume();hideAllScreens();newRun(mode);
 const w=curWorld();let pz=0;buildPlayer();const PL=GM.PL;PL.x=0;PL.y=0;PL.z=pz;PL.vy=0;PL.lane=1;PL.slide=0;PL.air=false;PL.jumps=0;PL.ph=0;PL.st='run';
 WLD.setWorld(w,pz);WLD.ensure(pz);applyWorldAudio(w);
 // monster
 if(GM.M)GFX.scene.remove(GM.M.rig.g);const mt=MONSTERS[w.monster];const rig=buildMonster(w.monster);GFX.scene.add(rig.g);GM.M={rig,type:w.monster,gap:15,x:0,lungeT:0,nextLunge:mt.lunge,nextStrike:mt.strike.every,boss:false,emerge:1,sc:mt.sc,roarT:0,seed:rnd()*9};
 // rivals
 clearRivals();if(mode==='multi')setupRace();
 // powers at start
 if(R.A.shield)R.pw.shield=R.A.shield;if(R.A.speedstart)R.pw.boost=R.A.speedstart;
 GM.state='intro';GM.intro=0;GM.cam={mode:'intro',t:0};GM.ts=1;R.speed=0;
 UI.showHud(true);UI.setMenuVisible(false);AU.startMusic(w);AU.setChase(.15);
 UI.banner(mode==='boss'?'BOSS ESCAPE':MODES.find(m=>m.id===mode).n.toUpperCase(),w.n);GFX.flash=.6;
 GM.cdLast=4;}
function applyWorldAudio(w){GFX.cbThunder=()=>{AU.sfx('thunder');UI.caption('Thunder rumbles')};GFX.onStorm=()=>UI.banner('SANDSTORM!','Visibility reduced');AU.startMusic(w)}

/* ---- input actions ---- */
function actLane(d){if(GM.state!=='run'&&GM.state!=='intro')return;const PL=GM.PL,n=clamp(PL.lane+d,0,2);if(n!==PL.lane){PL.lane=n;AU.sfx('swipe');if(R.tut)R.tut.lc++}else{PL.bump=.25}}
function actJump(){if(GM.state!=='run')return;const PL=GM.PL;if(R.pw.wings>0)return;const g=curWorld().mods.grav,jv=17*Math.sqrt(g)*(1+(R.A.jump||0));
 if(PL.y<=.06){PL.vy=jv;PL.air=true;PL.jumps=0;PL.slide=0;R.st.jumps++;AU.sfx('jump');GFX.burst(PL.x,.1,PL.z,0xffffff,6,3,.4,-2);if(R.tut)R.tut.jumped=true}
 else if(R.A.dbl&&PL.jumps<1){PL.jumps++;PL.vy=jv*R.A.dbl;AU.sfx('jump2');GFX.burst(PL.x,PL.y,PL.z,0xbfe8ff,10,4,.4,-2);R.st.jumps++}}
function actSlide(){if(GM.state!=='run')return;const PL=GM.PL;if(R.pw.wings>0)return;if(PL.y>.1){PL.vy=-26;PL.diveQ=true}else if(PL.slide<=0){PL.slide=.8;R.st.slides++;AU.sfx('slide');if(R.tut)R.tut.slid=true}}
function togglePause(force){if(GM.state==='run'||GM.state==='intro'){GM.prevState=GM.state;GM.state='paused';UI.showPause(true);AU.ctx&&AU.ctx.suspend&&AU.ctx.suspend()}
 else if(GM.state==='paused'&&force!==true){GM.state=GM.prevState||'run';UI.showPause(false);AU.resume()}}
function resumeFromPause(){if(GM.state==='paused'){GM.state=GM.prevState||'run';UI.showPause(false);AU.resume()}}

/* ---- power-ups ---- */
function usePower(id){const pw=POWERS.find(p=>p.id===id),lvl=upLvl(id),dur=powerDur(pw,lvl)*(1+(R.A.powdur||0));R.st.powerups++;AU.sfx('power');
 UI.toast(pw.ic+' '+pw.n);const PL=GM.PL;GFX.burst(PL.x,1,PL.z,pw.col,22,7,.8);
 switch(id){
  case'teleport':{const dist=110+22*lvl;AU.sfx('tele');GFX.flash=.9;GFX.burst(PL.x,1,PL.z,0xb04aff,30,9,.8);PL.z-=dist;R.inv=Math.max(R.inv,2.4);GM.M.gap=26;WLD.ensure(PL.z);R.distAdj=(R.distAdj||0);UI.fx('flash');break}
  case'wings':R.pw.wings=dur;AU.sfx('wings');PL.slide=0;WLD.skyZ=PL.z-20;break;
  case'shield':R.pw.shield=dur;AU.sfx('shield');break;
  case'boost':R.pw.boost=dur;AU.sfx('boost');break;
  case'ghost':R.pw.ghost=dur;AU.sfx('ghost');break;
  case'freeze':R.pw.freeze=dur;AU.sfx('freeze');break;
  default:R.pw[id]=dur}}
function endWings(){R.inv=Math.max(R.inv,1.8);GM.PL.vy=0}

/* ---- hit / death ---- */
function hit(src){if(R.inv>0||R.pw.ghost>0||R.pw.boost>0||GM.state!=='run')return;const PL=GM.PL;R.hit++;
 if(R.pw.shield>0){R.pw.shield=0;R.inv=1.3;AU.sfx('shieldbreak');GFX.burst(PL.x,1,PL.z,0x4aa8ff,26,8,.7);GM.shake=.5;UI.fx('flash');return}
 AU.sfx('hit');GM.shake=Math.max(GM.shake,.9);PL.stumble=.8;GFX.burst(PL.x,1,PL.z,0xff5a3a,14,6,.5);if(S.set.haptics&&navigator.vibrate)try{navigator.vibrate(40)}catch(e){}UI.fx('hit');
 R.inv=1.2;
 if(R.tut){R.slowT=.8;return}
 switch(R.mode){
  case'hardcore':die(src);return;
  case'survival':R.hearts--;if(R.hearts<=0){die(src)}else{stumble()}return;
  case'time':R.timeLeft=Math.max(0,R.timeLeft-3);UI.popup('-3s',0xff5a5a);R.slowT=.9;return;
  case'treasure':R.timeLeft=Math.max(0,R.timeLeft-2);R.slowT=.9;return;
  case'multi':R.slowT=1.4;return;
  default:R.strikes=(R.stumbleT>0?R.strikes:0)+1;if(R.strikes>=3){UI.banner('CAUGHT!','Third hit — the monster got you');die('caught')}else stumble()}}
function stumble(){R.stumbleT=7;R.slowT=.9;if(GM.M){GM.M.nextLunge=Math.max(GM.M.nextLunge,3);AU.sfx('roar',MONSTERS[GM.M.type].roar)}if(R.strikes>=2){R.slowT=1.2;GM.shake=1;if(GM.M)GM.M.gap=Math.min(GM.M.gap,3.6);UI.banner('LAST WARNING!','The monster is on your heels — one more hit and you are caught')}else UI.banner('STUMBLED!','The monster is closing in — 2 more hits and you are caught');}
function die(src){if(GM.state!=='run')return;
 if(R.lives>0){R.lives--;R.inv=Math.max(2,R.prot);GFX.flash=.8;AU.sfx('shield');GFX.burst(GM.PL.x,1,GM.PL.z,0xffc040,40,9,1);UI.banner('SECOND WIND!','Protected for '+R.prot.toFixed(1)+'s');R.stumbleT=0;R.strikes=0;if(GM.M)GM.M.gap=20;return}
 R.endReason=src==='caught'?'Caught by the '+MONSTERS[GM.M.type].n:src==='strike'?'Struck down!':'Crashed!';
 GM.state='dying';GM.dyT=0;GM.cam={mode:'caught',t:0};AU.sfx('lose');AU.sfx('roar',MONSTERS[GM.M.type].roar);GM.shake=1;GM.M.lunging=1.2;GM.M.caught=true;AU.setChase(1)}
function revive(){if(S.gems<revCost())return false;S.gems-=revCost();R.revived++;save();GM.state='run';GM.cam={mode:'follow',t:0};GM.ts=1;R.inv=3.5;R.stumbleT=0;R.strikes=0;R.pw.shield=0;
 const PL=GM.PL;PL.st='run';PL.y=0;PL.vy=0;PL.stumble=0;WLD.obs.forEach(o=>{if(Math.abs(o.z-PL.z)<40&&o.z<PL.z+10){o.mesh.visible=false;o.dead=true}});WLD.strikes.forEach(s=>{s.t=-1;s.done=true;s.life=0});GM.M.gap=18;GM.M.caught=false;GM.M.lunging=0;
 UI.hideModal();UI.banner('REVIVED','Keep running!');AU.sfx('unlock');GFX.flash=.7;return true}
const revCost=()=>5*(1+R.revived*1);

/* ---- monster & boss ---- */
function monsterStrikeNow(def,boss){const lanes=def.strike.lanes+(boss?1:0),PL=GM.PL;let tgt=PL.lane;const zHit=PL.z-Math.max(R.speed,10)*1.2-2;const used=[];
 for(let i=0;i<Math.min(2,lanes);i++){const l=WLD.pickLaneSafe(i===0?tgt:ri(0,2),zHit);if(l<0||used.includes(l))continue;used.push(l);const s=WLD.addStrike(def.strike.t,l,zHit,1.2);s.onImpact=impactStrike}}
function impactStrike(s){AU.sfx('strike');GM.shake=Math.max(GM.shake,.5);const PL=GM.PL;if(GM.state==='run'&&PL.y<1.5&&Math.abs(PL.x-s.x)<1.45&&Math.abs(PL.z-s.z)<3.6&&R.pw.wings<=0)hit('strike')}
function startBoss(){const len=(R.mode==='boss'?480:600)+R.bossCount*110;R.boss={state:'intro',t:0,startD:R.dist,endD:R.dist+len,n:R.bossCount};const M=GM.M;M.boss=true;M.emerge=0;
 const gz=-(R.dist+len),g=WLD.get('bossgate');g.position.set(0,0,gz);const door=WLD.get('bossgateDoor');door.position.set(0,9,gz+1.5);WLD.specials.push({kind:'gate',z:gz,mesh:g,door,closing:false,dt:0});
 UI.banner('BOSS APPROACHING!',MONSTERS[M.type].n+' awakens');AU.sfx('roar',.5);GM.cam={mode:'boss',t:0};GM.shake=1;AU.setChase(1);R.bossIntermission=false;M.nextStrike=3.2}
function winBoss(){const b=R.boss;b.state='win';b.t=0;R.bossCount++;R.st.bosses++;const sp=WLD.specials.find(s=>s.kind==='gate');if(sp){sp.closing=true}AU.sfx('gate');AU.sfx('win');GM.shake=1.2;GM.slowmo=.9;
 const c=250+R.bossCount*60,g=2+Math.min(4,R.bossCount);R.coinF+=c;R.coins=Math.floor(R.coinF);R.gems+=g;R.scoreB+=1500*R.bossCount;UI.banner('ESCAPED!','+'+c+' coins  +'+g+' gems');GFX.flash=.8;GFX.burst(GM.PL.x,1.5,GM.PL.z,[0x6aff8a,0xffe04a],50,12,1.2);
 GM.cam={mode:'win',t:0};R.nextBossD=R.dist+(R.mode==='boss'?260:2400);R.bossIntermission=true;GM.M.gap=34;}

/* ---- rivals (multiplayer race) ---- */
function clearRivals(){GM.rivals.forEach(r=>GFX.scene.remove(r.rig.root));GM.rivals=[]}
function makeRival(name,defId,live){const def=charDef(defId)||pick(CHARS),rig=buildChar(def,0);GFX.scene.add(rig.root);return{name,rig,d:0,lane:ri(0,2),x:0,ki:.9+rnd()*.14,live,ph:rnd()*9,fin:null,id:null,seen:0}}
function setupRace(){R.race={finish:2000,ranked:false};const names=['Nova','Blitz','Echo','Rift'];for(let i=0;i<3;i++)GM.rivals.push(makeRival(names[i]+' (AI)',pick(CHARS).id,false))}
function syncPeers(){if(R.mode!=='multi'||!Net.peers)return;const now=performance.now();Net.peers.forEach(p=>{let r=GM.rivals.find(k=>k.id===p.id);if(!r){const ai=GM.rivals.findIndex(k=>!k.live);if(ai>=0){GFX.scene.remove(GM.rivals[ai].rig.root);GM.rivals.splice(ai,1)}r=makeRival(p.name||'Player',p.c,true);r.id=p.id;GM.rivals.push(r)}r.targetD=p.d;r.lane=p.l;r.seen=now});
 for(let i=GM.rivals.length-1;i>=0;i--){const r=GM.rivals[i];if(r.live&&now-r.seen>4000){GFX.scene.remove(r.rig.root);GM.rivals.splice(i,1)}}}
function updRivals(dt){const PL=GM.PL;GM.rivals.forEach(r=>{if(r.live){if(r.targetD!=null)r.d+=(r.targetD-r.d)*Math.min(1,dt*6)}else{if(GM.state==='run'||GM.state==='dying')r.d+=(Math.max(R.speed,12)*r.ki+Math.sin(R.t*.7+r.ph)*1.4)*dt;if(rnd()<dt*.15)r.lane=ri(0,2)}
  r.x+=(LANES[r.lane]-r.x)*Math.min(1,dt*8);r.ph+=dt*Math.max(R.speed,10)*.6;const root=r.rig.root;root.position.set(r.x,0,-r.d);poseChar(r.rig,'run',R.t,r.ph,0);root.visible=Math.abs(-r.d-PL.z)<140;if(!r.fin&&r.d>=R.race.finish)r.fin=R.t})}

/* ---- main run update ---- */
function runUpdate(rdt){const PL=GM.PL,w=WLD.w,M=GM.M,dt=rdt*GM.ts;GM.t+=dt;
 if(GM.state==='intro'){GM.intro+=rdt;const n=Math.ceil(2.4-GM.intro);if(n!==GM.cdLast&&n>=1&&n<=3){GM.cdLast=n;AU.sfx('count');UI.countdown(String(n))}if(GM.intro>=2.4){GM.state='run';GM.cam={mode:'follow',t:0};AU.sfx('go');UI.countdown('GO!')}}
 const run=GM.state==='run',dying=GM.state==='dying';
 if(GM.slowmo>0){GM.slowmo-=rdt;GM.ts=.35;if(GM.slowmo<=0)GM.ts=1}
 else if(dying){GM.ts=lerp(GM.ts,.4,rdt*4)}
 if(run||GM.state==='intro'){
  R.t+=dt;const fz=R.pw.freeze>0,wdt=dt*(fz?.6:1);
  // speed
  let base=(13.5+17*(1-Math.exp(-R.dist/2600)))*w.mods.speed;if(R.mode==='hardcore')base*=1.14;if(R.mode==='survival')base*=1.06;if(R.mode==='time')base*=1.05;if(S.set.assist)base*=.88;if(R.tut)base=Math.min(base,11);
  if(R.boss&&R.boss.state!=='win'&&R.boss.state)base=Math.max(base,Math.min(30,21+R.boss.n*1.2)*(S.set.assist?.9:1));
  if(R.mode==='multi')base=Math.min(base,24);
  let tgt=GM.state==='intro'?0:base;if(R.pw.boost>0)tgt*=1.55;if(R.pad>0){tgt*=1.3;R.pad-=dt}if(R.slowT>0){tgt*=.55;R.slowT-=dt}if(fz)tgt*=.6;
  R.speed+=(tgt-R.speed)*Math.min(1,dt*(GM.state==='intro'?1.5:2.2));R.topSpeed=Math.max(R.topSpeed,R.speed);
  const adv=R.speed*dt;PL.z-=adv;R.dist=Math.max(R.dist,-PL.z);
  // timers
  for(const k in R.pw){if(R.pw[k]>0){R.pw[k]-=dt;if(R.pw[k]<=0){R.pw[k]=0;if(k==='wings')endWings();if(k==='boost')R.inv=Math.max(R.inv,1);if(k==='ghost')R.inv=Math.max(R.inv,1)}}}
  if(R.inv>0)R.inv-=dt;if(R.stumbleT>0){R.stumbleT-=dt*(1+(R.A.stumble||0));if(R.stumbleT<=0&&R.mode!=='survival'){R.strikes=0;UI.toast('Monster fell back')}}
  if(R.A.regen&&R.pw.shield<=0){R.regenT-=dt;if(R.regenT<=0){R.regenT=R.A.regen;R.pw.shield=6;AU.sfx('shield');UI.toast('🛡️ Companion shield')}}
  if(R.timeLeft>0||R.mode==='time'||R.mode==='treasure'){R.timeLeft-=dt;if(R.timeLeft<=0){R.timeLeft=0;finishRun('Time up!')}}
  // lane / vertical
  const rate=w.mods.slip;PL.x+=(LANES[PL.lane]-PL.x)*Math.min(1,dt*rate);
  PL.sliding=PL.slide>0;if(PL.slide>0)PL.slide-=dt;
  if(R.pw.wings>0){PL.y+=(5.4+Math.sin(R.t*3)*.3-PL.y)*Math.min(1,dt*3.5);PL.vy=0;PL.air=true;PL.slide=0;
   // sky coins
   if(WLD.skyZ===undefined||WLD.skyZ>PL.z-10)WLD.skyZ=PL.z-10;while(WLD.skyZ>PL.z-110){WLD.skyZ-=2.2;const l=Math.floor(WLD.skyZ/-2.2)%12;const x=Math.sin(l*.5)*2.4;WLD.addCoin(x,5.3+Math.sin(l*.7)*.4,WLD.skyZ)}}
  else{const gs=w.mods.grav*(PL.vy>0?1-(R.A.float||0)*.5:1);PL.vy-=GRAV*gs*dt;PL.y+=PL.vy*dt;if(PL.y<=0){if(PL.air&&PL.vy<-6){AU.sfx('land');GFX.burst(PL.x,.1,PL.z,0xffffff,5,3,.3,-2)}PL.y=0;PL.vy=0;PL.air=false;PL.jumps=0;PL.diveQ=false}}
  R.hgt=PL.sliding?.7:1.8;
  PL.ph+=dt*R.speed*.55;const sPh=Math.sin(PL.ph);if(!PL.air&&!PL.sliding&&Math.sign(sPh)!==PL.lastSign){PL.lastSign=Math.sign(sPh);if(R.speed>5)AU.foot(w.steps)}
  PL.st=R.pw.wings>0?'fly':PL.stumble>0?'stumble':PL.sliding?'slide':PL.air?'jump':'run';if(PL.stumble>0)PL.stumble-=dt;
  if(run){
   WLD.ensure(PL.z);WLD.update(dt,PL.z,GM.t);
   collide(dt);updMagnet(dt);
   // world specials
   let hopTo=null;for(const s of WLD.specials){if(s.kind==='gate'&&!s.passed&&PL.z<s.z){s.passed=true;if(R.boss&&R.boss.state==='chase')winBoss()}
    if(s.kind==='portal'&&!s.passed&&PL.z<s.z){s.passed=true;if(!hopTo&&Math.abs(PL.x-s.x)<1.5&&PL.y<4)hopTo=s}}
   if(hopTo)worldHop(hopTo);
   // modes
   if(R.mode==='multi'&&R.race){syncPeers();updRivals(dt);if(R.dist>=R.race.finish&&!R.race.ranked){R.race.ranked=true;const rank=1+GM.rivals.filter(r=>r.d>=R.race.finish||r.fin!=null).length;R.race.rank=rank;finishRun('Race finished!')}}
   else if(GM.rivals.length)updRivals(dt);
   if(R.mis)updMissions();
   if(R.tut)updTutorial(dt);
   // boss scheduling
   if(!R.boss&&R.dist>=R.nextBossD&&!R.tut&&!WLD.specials.some(s=>s.kind==='gate'))startBoss();
   if(R.boss){R.boss.t+=dt;if(R.boss.state==='intro'&&R.boss.t>3.2){R.boss.state='chase'}if(R.boss.state==='win'&&R.boss.t>3){R.boss=null;M.boss=false}}
   // world portals: two portals ahead (left/right lane) lead to other worlds
   if(S.autoWorld&&['classic','survival','hardcore','mission','treasure'].includes(R.mode)&&R.dist>=R.hopD&&!R.tut&&!R.boss&&!WLD.specials.length){const others=WORLDS.filter(x=>x.id!==WLD.w.id).sort(()=>rnd()-.5).slice(0,2),pz=-(R.dist+100);
    WLD.obs.forEach(o=>{if(Math.abs(o.z-pz)<12){o.dead=true;o.mesh.visible=false;if(o.decal)o.decal.visible=false}});
    others.forEach((nw,i)=>{const lane=i===0?0:2,p=WLD.get('portal:'+nw.id);p.position.set(LANES[lane],0,pz);WLD.specials.push({kind:'portal',z:pz,x:LANES[lane],mesh:p,next:nw})});
    UI.banner('PORTALS AHEAD','Left: '+others[0].ic+' '+others[0].n+'   Right: '+others[1].ic+' '+others[1].n+'   (or stay in the middle)');AU.sfx('portal');R.hopD=R.dist+1100}
   // env strikes
   if(w.mods.strike&&!R.tut&&GM.state==='run'&&!R.boss){R.envT-=dt;if(R.envT<=0){R.envT=w.mods.strike*rr(.8,1.3);const z=PL.z-Math.max(R.speed,10)*1.2-2,l=WLD.pickLaneSafe(rnd()<.7?PL.lane:ri(0,2),z);if(l>=0){const s=WLD.addStrike(ENV_STRIKE[w.id],l,z,1.2);s.onImpact=impactStrike}}}
   // score
   R.score=Math.floor((R.dist*2+R.coinF*5+R.scoreB)*(1+(R.A.score||0)+(R.pw.boost>0?.0:0)));
  }
  if(R.combo>0){R.comboT-=dt;if(R.comboT<=0)R.combo=0}
  // monster
  if(M)monsterUpdate(dt,wdt,fz);
  // trail
  const tr=TRAILS.find(t=>t.id===S.trail);if(tr&&tr.c.length&&run&&!S.set.reduce&&rnd()<dt*40)GFX.spawnTrail(PL.x,PL.y,PL.z,tr.c);
  if(R.pw.boost>0&&!S.set.reduce&&rnd()<dt*50)GFX.spawnTrail(PL.x,PL.y,PL.z,[0xffe04a,0xffffff]);
  if(R.pw.ghost>0&&rnd()<dt*30)GFX.spawnTrail(PL.x,PL.y,PL.z,[0xc8d0ff]);
 }
 if(dying){GM.dyT+=rdt;const M2=GM.M;PL.st=GM.finishedOk?'win':'dead';if(!GM.finishedOk)M2.gap=lerp(M2.gap,2.2,rdt*3);monsterUpdate(dt,dt,false);if(GM.dyT>1.9){GM.ts=1;finishDeath()}}
 // visuals
 pose(dt);cameraUpdate(rdt);
 GFX.updEnv(dt,PL.x,PL.z,R.speed);GFX.updWeather(dt,PL.x,PL.z,S.set.reduce);GFX.updFX(dt);
 AU.setChase(Math.min(1,(M?clamp(1-(M.gap-4)/16,0,1)*.55:0)+(R.boss&&R.boss.state!=='win'?.45:0)+(R.stumbleT>0?.3:0)));
 UI.hudUpdate();}

function pose(dt){const PL=GM.PL,root=PL.root,rig=PL.rig,t=GM.t;
 root.position.set(PL.x,PL.y,PL.z);root.rotation.y=clamp((PL.x-LANES[PL.lane])*.22,-.4,.4);root.rotation.z=clamp((LANES[PL.lane]-PL.x)*.06,-.2,.2);
 poseChar(rig,PL.st,t,PL.ph,PL.vy);
 root.visible=!(R.pw&&R.pw.ghost>0&&Math.floor(t*14)%2&&!S.set.reduce)&&!(R.inv>0&&R.pw.ghost<=0&&Math.floor(t*16)%2&&GM.state==='run'&&!S.set.reduce);
 if(PL.bump>0){PL.bump-=dt;root.position.x+=Math.sin(PL.bump*40)*.12}
 const sh=GM.shield;sh.visible=R.pw.shield>0;if(sh.visible){sh.position.set(PL.x,PL.y+1,PL.z);sh.scale.setScalar(1+Math.sin(t*6)*.04);sh.material.opacity=R.pw.shield<2?(.12+.12*Math.sin(t*20)):.22}
 const mr=GM.magRing;mr.visible=R.pw.magnet>0;if(mr.visible){mr.position.set(PL.x,PL.y+.9,PL.z);mr.scale.setScalar(1+((t*1.4)%1)*.4);mr.material.opacity=.6-((t*1.4)%1)*.5}
 WLD.shadow.position.set(PL.x,.03,PL.z);WLD.shadow.scale.setScalar(Math.max(.4,1-PL.y*.12));WLD.shadow.visible=PL.y<8;
 // pet
 if(GM.pet){const p=GM.pet.g,tx=PL.x+(PL.lane===2?-1.5:1.5),ty=1.6+Math.sin(t*3)*.15+PL.y*.5,tz=PL.z-2.2;p.position.x+=(tx-p.position.x)*Math.min(1,dt*6);p.position.y+=(ty-p.position.y)*Math.min(1,dt*8);p.position.z+=(tz-p.position.z)*Math.min(1,dt*10);p.rotation.y=Math.PI*0;animPet(GM.pet,t,true)}}

/* ---- collisions & pickups ---- */
function collide(dt){const PL=GM.PL,t=GM.t,r=R,A=r.A;
 const hgt=r.hgt||1.8,py=PL.y;
 for(const o of WLD.obs){if(o.dead||o.hd===0)continue;const dz=o.z-PL.z;
  if(dz>o.hd+.35&&!o.checked){o.checked=true;const gap=Math.abs(PL.x-o.x)-o.hw;if(gap>.0&&gap<.72&&o.k!=='pit'&&r.pw.wings<=0&&GM.state==='run'){r.st.nearMiss++;const b=Math.round(60*(1+(A.near||0)));r.scoreB+=b;UI.popup('NEAR MISS +'+b,0xffe04a);AU.sfx('swipe');GFX.burst(PL.x,1,PL.z,0xffe04a,6,4,.4)}
   else if(o.k==='low'&&py>o.y1-.1&&py<o.y1+.9&&Math.abs(PL.x-o.x)<o.hw){r.st.nearMiss++;r.scoreB+=40;UI.popup('CLOSE CALL +40',0x4af0ff)}continue}
  if(Math.abs(dz)>o.hd+.3)continue;if(Math.abs(PL.x-o.x)>o.hw+.3)continue;
  if(!(py<o.y1-.1&&py+hgt>o.y0+.1))continue;
  if(r.pw.ghost>0)continue;
  if(r.pw.boost>0){smash(o);continue}
  if(r.inv>0&&r.pw.shield<=0&&o.k==='pit')continue;
  smash(o,true);hit(o.k);}
 // coins
 const L=WLD.coinList,mag=(r.pw.magnet>0?10:0)+(A.magnet||0),col=A.collect||0,mult=(r.pw.double>0?2:1)*(1+(A.coin||0));
 for(let i=L.length-1;i>=0;i--){const c=L[i],dz=c.z-PL.z;if(dz>3||dz<-24)continue;let dx=c.x-PL.x,dy=c.y-(py+.9);
  if(mag>0&&dz<2){const d2=dx*dx+dz*dz;if(d2<mag*mag){c.mag=true}}
  if(c.mag){const k=Math.min(1,dt*10);c.x+=(PL.x-c.x)*k;c.y+=(py+.9-c.y)*k;c.z+=(PL.z-c.z)*k;dx=c.x-PL.x;dy=c.y-(py+.9)}
  const near=col>0&&dx*dx+dz*dz<col*col&&Math.abs(dy)<2.5;
  if(near||(Math.abs(dz)<.95&&Math.abs(dx)<1.05&&Math.abs(dy)<1.5)||(c.mag&&dx*dx+dz*dz+dy*dy<.8)){L[i]=L[L.length-1];L.pop();getCoin(c,mult)}}
 // pickups
 for(let i=WLD.picks.length-1;i>=0;i--){const p=WLD.picks[i],dz=p.z-PL.z;if(Math.abs(dz)>1.6)continue;if(Math.abs(p.x-PL.x)>1.5)continue;
  if(p.kind==='pad'){if(py<.5){WLD.free(p.mesh);WLD.picks.splice(i,1);r.pad=1.6;AU.sfx('boost');GFX.burst(PL.x,.3,PL.z,0x00f0ff,16,8,.5);UI.fx('flash')}continue}
  if(Math.abs(p.y-(py+.9))>1.9)continue;WLD.free(p.mesh);WLD.picks.splice(i,1);getPick(p)}}
function smash(o,silent){o.dead=true;o.mesh.visible=false;if(o.decal)o.decal.visible=false;GFX.burst(o.x,1,o.z,0xc9a35f,14,7,.6);if(!silent){AU.sfx('smash');GM.shake=Math.max(GM.shake,.35)}}
function getCoin(c,mult){const v=c.v*mult;R.coinF+=v;R.coins=Math.floor(R.coinF);R.st.coins+=c.v;R.combo++;R.comboT=.8;AU.sfx('coin',Math.min(R.combo,14));if(R.combo%5===0)GFX.burst(c.x,c.y,c.z,0xffd23a,5,3,.4,-1);if(R.mis)R.mis.cc=(R.mis.cc||0)+1}
function getPick(p){const PL=GM.PL;switch(p.kind){
 case'power':usePower(p.data);break;
 case'gem':{const g=Math.random()<(R.gemB||0)%1?2:1;R.gems+=g;R.st.gems+=g;AU.sfx('gem');UI.popup('💎 +'+g,0x4af0ff);GFX.burst(p.x,p.y,p.z,0x4af0ff,14,5,.6);break}
 case'chest':{S.chests[p.data]=(S.chests[p.data]||0)+1;R.st.chests++;R.chests.push(p.data);AU.sfx('chest');UI.popup((p.data==='gold'?'🥇 Golden':'🎁 Wooden')+' chest!',0xffd23a);GFX.burst(p.x,p.y,p.z,0xffd23a,22,6,.8);break}
 case'relic':{giveRelic();break}
 case'heart':{if(R.hearts<3){R.hearts++;UI.popup('❤️ +1',0xff5a7a)}else{R.scoreB+=200;UI.popup('Bonus +200',0xff5a7a)}AU.sfx('power');break}
 case'clock':{R.timeLeft+=5;UI.popup('⏱️ +5s',0x6af0ff);AU.sfx('power');break}}}
function giveRelic(){const w=WLD.w,have=S.relics[w.id]||[],miss=w.relics.map((n,i)=>i).filter(i=>!have.includes(i));
 let wid=w.id,idx;if(miss.length){idx=pick(miss)}else{const others=WORLDS.filter(x=>(S.relics[x.id]||[]).length<5);if(others.length){const ow=pick(others),h=S.relics[ow.id]||[];wid=ow.id;idx=pick(ow.relics.map((n,i)=>i).filter(i=>!h.includes(i)))}}
 if(idx===undefined){S.gems+=2;R.gems+=0;UI.popup('Relic duplicate: +2 💎',0xc46bff);AU.sfx('gem');return}
 (S.relics[wid]=S.relics[wid]||[]).push(idx);R.st.relics++;R.relicsFound.push(WORLDS.find(x=>x.id===wid).relics[idx]);AU.sfx('unlock');UI.banner('RELIC FOUND!',WORLDS.find(x=>x.id===wid).relics[idx]);GFX.burst(GM.PL.x,1.2,GM.PL.z,0xc46bff,30,8,1);
 const ww=WORLDS.find(x=>x.id===wid);if((S.relics[wid]||[]).length===5){S.gems+=10;S.coins+=1000;setTimeout(()=>UI.banner('COLLECTION COMPLETE!',ww.n+': +10 gems +1000 coins'),1800)}}
function updMagnet(dt){}
function worldHop(s){const nw=s.next;AU.sfx('portal');GFX.flash=1;UI.fx('flash');const pz=GM.PL.z;
 const keepM=GM.M;WLD.setWorld(nw,pz);WLD.ensure(pz);applyWorldAudio(nw);R.world=nw.id;R.worldsSeen.push(nw.id);R.envT=nw.mods.strike?rr(5,8):0;R.hopD=R.dist+1100;
 // swap monster type
 GFX.scene.remove(keepM.rig.g);const rig=buildMonster(nw.monster);GFX.scene.add(rig.g);GM.M={...keepM,rig,type:nw.monster,sc:MONSTERS[nw.monster].sc,nextLunge:MONSTERS[nw.monster].lunge,nextStrike:MONSTERS[nw.monster].strike.every};
 UI.banner(nw.n.toUpperCase(),nw.ch);R.scoreB+=500;R.stumbleT=0;R.strikes=0}

function monsterUpdate(dt,wdt,fz){const M=GM.M,PL=GM.PL,d=MONSTERS[M.type],run=GM.state==='run';
 const boss=M.boss;if(boss)M.emerge=Math.min(1,M.emerge+dt*.45);else M.emerge=Math.min(1,M.emerge+dt*.8);
 let tg=boss?(R.boss&&R.boss.state==='win'?34:20):15;if(R.stumbleT>0)tg=boss?(R.strikes>=2?6:9):(R.strikes>=2?2.4:4.5);if(R.mode==='survival'&&!boss)tg=Math.max(tg,12);
 if(R.boss&&R.boss.state==='win')M.gap+=(tg-M.gap)*Math.min(1,dt*.8);else if(!fz)M.gap+=(tg-M.gap)*Math.min(1,dt*(R.stumbleT>0?3:.7)*(1+(R.A.stumble||0)*.5));
 if(GM.state==='intro')M.gap=15+(1-clamp(GM.intro/2.4,0,1))*4;
 let off=0;
 if(run&&!fz&&!R.tut){M.nextLunge-=dt;if(M.nextLunge<=0&&!boss&&R.stumbleT<=0&&M.vis>.5){M.lunging=.9;M.nextLunge=d.lunge+rr(-2,3);AU.sfx('roar',d.roar);GM.shake=Math.max(GM.shake,.4);UI.caption(d.n+' roars!')}
  if(M.lunging>0){M.lunging-=dt;const u=1-M.lunging/.9;off=-6*Math.sin(clamp(u,0,1)*PI);if(R.stumbleT>0&&R.strikes>=2&&M.gap+off<3.1&&isLethal())die('caught')}
  // strikes
  const ev=R.boss&&R.boss.state==='chase';M.nextStrike-=dt;if(M.nextStrike<=0&&(ev||(!R.boss&&R.dist>350))){M.nextStrike=ev?Math.max(1.8,3.2-R.boss.n*.25):d.strike.every*rr(.85,1.2)*(R.mode==='hardcore'?.8:1)*(S.set.assist?1.4:1);monsterStrikeNow(d,ev&&R.boss.n>0);if(ev)AU.sfx('roar',d.roar*.7)}
  if(R.boss&&R.boss.state==='chase'&&Math.random()<dt*.15)GM.shake=Math.max(GM.shake,.25)}
 if(M.caught){off=-1;}
 const nearF=clamp((M.gap+off-2.5)/9,0,1);M.nearF=GM.state==='dying'?1:nearF;const op=GM.state==='dying'?1:.2+.8*nearF;
 if(M.vis===undefined)M.vis=1;const wantV=1;M.vis+=(wantV-M.vis)*Math.min(1,dt*(wantV?3:2.2));const op2=op*M.vis;
 if(M.op!==op2){M.op=op2;M.rig.mats.forEach(m=>{m.opacity=op2;m.depthWrite=op2>.95})}
 const side=PL.lane===2?-1:1;M.x+=(PL.x+(M.caught?0:side*(1-nearF)*1.7)-M.x)*Math.min(1,dt*(M.caught?8:2.2));const sc=d.sc*(boss?1.8:1)*(.2+.8*M.emerge),g=M.rig.g;
 g.scale.setScalar(sc);g.position.set(M.x+Math.sin(GM.t*1.3+M.seed)*.4,(boss?(1-M.emerge)*-6:0)+(['wraith','kraken','drone'].includes(M.type)?1.2+Math.sin(GM.t*2)*.4:0),PL.z+M.gap+off);
 M.rig.g.rotation.y=0;M.rig.anim(GM.t,boss?7:10);M.rig.g.visible=M.vis>.04;
 M.rig.eyes.forEach(e=>e.scale.setScalar(1+Math.sin(GM.t*6)*.12));
 if(fz)M.rig.g.rotation.z=Math.sin(GM.t*30)*.01}

/* ---- missions (mode) & tutorial ---- */
function updMissions(){const m=R.mis,cur=m.list[m.i];if(!cur)return;
 const prog={coins:R.mis.cc||0,jumps:R.st.jumps-(cur.j0===undefined?(cur.j0=R.st.jumps):cur.j0),slides:R.st.slides-(cur.s0===undefined?(cur.s0=R.st.slides):cur.s0),dist:R.dist-(cur.d0===undefined?(cur.d0=R.dist):cur.d0),powerups:R.st.powerups-(cur.p0===undefined?(cur.p0=R.st.powerups):cur.p0)}[cur.k];
 if(cur.k==='coins'&&cur.c0===undefined)cur.c0=m.cc||0;const pv=cur.k==='coins'?(m.cc||0)-cur.c0:prog;cur.p=Math.min(cur.n,pv||0);
 if(cur.p>=cur.n){m.i++;m.done++;const rw=100*m.done;R.coinF+=rw;AU.sfx('win');UI.banner('MISSION '+m.done+'/5 COMPLETE','+'+rw+' coins');if(m.done===5){R.coinF+=800;R.gems+=8;R.scoreB+=2500;setTimeout(()=>UI.banner('ALL MISSIONS DONE!','+800 coins  +8 gems'),1700)}}}
const MIS_TXT={coins:'Collect coins',jumps:'Jump',slides:'Slide',dist:'Run meters',powerups:'Grab power-ups'};
function updTutorial(dt){const T=R.tut,PL=GM.PL;T.t+=dt;
 const say=(t)=>{if(T.msg!==t){T.msg=t;UI.tutorial(t)}};
 if(T.step===0){say('⬅️ ➡️  Swipe left / right (or A / D) to change lanes');if(T.lc>=3){T.step=1;T.t=0;WLD.addObs('low',PL.lane,PL.z-34)}}
 else if(T.step===1){say('⬆️  Swipe up (or W / Space) to JUMP over low obstacles!');if(T.jumped&&T.t>1.5&&!WLD.obs.some(o=>!o.dead&&o.k==='low'&&o.z<PL.z+3&&o.z>PL.z-60)){T.step=2;T.t=0;T.jumped=false;WLD.addObs('high',PL.lane,PL.z-34)}
   else if(T.t>8&&!WLD.obs.some(o=>!o.dead&&o.k==='low'&&o.z<PL.z+3)){T.t=0;WLD.addObs('low',PL.lane,PL.z-34)}}
 else if(T.step===2){say('⬇️  Swipe down (or S) to SLIDE under high bars!');if(T.slid&&T.t>1.5&&!WLD.obs.some(o=>!o.dead&&o.k==='high'&&o.z<PL.z+3&&o.z>PL.z-60)){T.step=3;T.t=0}
   else if(T.t>8&&!WLD.obs.some(o=>!o.dead&&o.k==='high'&&o.z<PL.z+3)){T.t=0;WLD.addObs('high',PL.lane,PL.z-34)}}
 else if(T.step===3){say('Collect coins and power-ups. Outrun the monster behind you!');if(T.t>7){UI.tutorial('');S.tutorial=true;save();R.tut=null;WLD.rowZ=Math.min(WLD.rowZ,PL.z-60)}}}

/* ---- end of run ---- */
function finishRun(reason){if(GM.state!=='run')return;R.endReason=reason;GM.state='dying';GM.dyT=0;GM.cam={mode:'win',t:0};GM.finishedOk=true;AU.sfx('win')}
function finishDeath(){const ok=GM.finishedOk;GM.finishedOk=false;GM.state='over';
 if(!ok&&R.revived<2&&isLethal()&&R.mode!=='hardcore'&&S.gems>=revCost()&&R.dist>150){UI.showRevive();return}
 concludeRun()}
function concludeRun(){const mult=R.mode==='hardcore'?2:1,coins=Math.floor(R.coinF)*mult,xpB=1+(R.A.xp||0);let score=R.score;
 if(R.mode==='multi'&&R.race&&R.race.rank){const rk=R.race.rank;R.coinF+=[500,300,180,100][rk-1]||60;R.gems+=[3,2,1,0][rk-1]||0;score+=[3000,2000,1000,0][rk-1]||0}
 const tc=Math.floor(R.coinF)*mult;S.coins+=tc;S.gems+=R.gems;const xp=Math.floor((score/60+R.dist/25+tc/12)*xpB*(R.mode==='hardcore'?1.5:1));const lv=addXp(xp);
 const s=S.stats;s.dist+=Math.floor(R.dist);s.coins+=Math.floor(R.coinF);s.runs++;['jumps','slides','powerups','gems','bosses','chests','relics','nearMiss'].forEach(k=>s[k]+=R.st[k]);
 const newBest=score>(S.best[R.mode]||0);if(newBest)S.best[R.mode]=score;S.bestDist=Math.max(S.bestDist,Math.floor(R.dist));s.bestScore=Math.max(s.bestScore,score);
 // missions
 S.missions.forEach(m=>{if(!m.done){const add={coins:R.st.coins,dist:Math.floor(R.dist),jumps:R.st.jumps,slides:R.st.slides,powerups:R.st.powerups,nearMiss:R.st.nearMiss,gems:R.st.gems}[m.k]||0;m.p=Math.min(m.n,m.p+add);if(m.p>=m.n)m.done=true}});
 S.weekly.goals.forEach(g=>{const k=WEEKLY_POOL[g.i].k;const add={dist:Math.floor(R.dist),coins:Math.floor(R.coinF),bosses:R.st.bosses,powerups:R.st.powerups,runs:1,relics:R.st.relics}[k]||0;g.p=Math.min(WEEKLY_POOL[g.i].n,g.p+add)});
 S.lb.unshift({score,mode:R.mode,world:R.world,dist:Math.floor(R.dist),date:dayKey()});S.lb.sort((a,b)=>b.score-a.score);S.lb=S.lb.slice(0,30);save();Net.submit(R.mode,score);
 AU.stopMusic();AU.setChase(0);
 UI.showGameOver({score,coins:tc,gems:R.gems,xp,lv,newBest,mult})}
function backToMenu(){hideAllScreens();UI.showHud(false);GM.state='menu';R.menu=true;R.pw={};R.boss=null;clearRivals();if(GM.M){GFX.scene.remove(GM.M.rig.g);GM.M=null}WLD.shadow.visible=false;GM.shield&&(GM.shield.visible=false);GM.magRing&&(GM.magRing.visible=false);
 enterMenuWorld(curWorld());GM.cam={mode:'menu',t:0};UI.showScreen('main');GM.ts=1}
function enterMenuWorld(w){R.menu=true;R.dist=0;buildPlayer();const PL=GM.PL;PL.x=0;PL.y=0;PL.z=0;PL.lane=1;PL.st='idle';PL.slide=0;PL.air=false;WLD.setWorld(w,0);WLD.ensure(0);AU.init();AU.startMusic(w);AU.setChase(0);
 const wf=WLD.w;GFX.setWorld(wf)}
function hideAllScreens(){UI.hideScreens()}

/* ---- camera ---- */
function cameraUpdate(rdt){const cam=GFX.cam,PL=GM.PL,c=GM.cam;c.t+=rdt;const sh=S.set.shake&&!S.set.reduce?GM.shake:0;GM.shake=Math.max(0,GM.shake-rdt*2.2);
 const camScale=S.set.cam||1;let px=PL.x,pos,look,fov=62;const asp=innerWidth/innerHeight;if(asp<.8)fov=74;
 const fz=PL.z;
 const follow=()=>{const hy=R.pw&&R.pw.wings>0?3:0;const nf=GM.M&&GM.state!=='dying'?1-(GM.M.nearF===undefined?1:GM.M.nearF):0;return[new THREE.Vector3(px*.7,4.4+hy*.6+PL.y*.25+nf*1.4,fz+8.6*camScale+nf*1.2),new THREE.Vector3(px*.55,1.6+PL.y*.5+hy*.5+nf*.6,fz-12-nf*4)]};
 switch(c.mode){
  case'menu':{GM.menuA+=rdt*.35;const f=GM.focus,r=f==='world'?9:4.2,a=GM.menuA,ty=f==='pet'?1.2:1.3;let tx=PL.x,tz=PL.z;
   if(f==='pet'&&GM.pet){GM.pet.g.position.set(.4,.5,-.5);GM.pet.g.scale.setScalar(1.7);tx=.4;tz=-.5}
   pos=new THREE.Vector3(tx+Math.sin(a)*r*(f==='world'?1.4:.6)-0,ty+1.1+(f==='world'?2.5:0),tz-Math.cos(a)*r*.0-r*.95);look=new THREE.Vector3(tx,ty,tz);
   const wide=asp>1.15;look.x+=wide?-1.1:0;look.y+=wide?0:-.55;
   if(GM.pet&&f!=='pet'){GM.pet.g.scale.setScalar(.8);GM.pet.g.position.set(1.1,.9+Math.sin(GM.t*3)*.1,-.4);animPet(GM.pet,GM.t)}
   PL.ph=GM.t*5;poseChar(PL.rig,f==='pet'?'idle':'idle',GM.t,PL.ph,0);PL.root.position.set(0,0,0);PL.root.rotation.y=Math.sin(GM.t*.7)*.5;PL.root.visible=f!=='pet';PL.root.scale.set(1,1,1);const dd=charDef((GM.pv&&GM.pv.char)||S.selChar);PL.root.scale.set(dd.b[1],dd.b[0],dd.b[1]);
   if(f==='pet'&&GM.pet)animPet(GM.pet,GM.t);GFX.updEnv(rdt,PL.x,PL.z,0);GFX.updWeather(rdt,PL.x,PL.z,S.set.reduce);GFX.updFX(rdt);WLD.update(rdt,PL.z,GM.t);break}
  case'intro':{const u=clamp(c.t/2.4,0,1),e=u*u*(3-2*u);const a=[new THREE.Vector3(px+2.2,1.6,fz-4.2),new THREE.Vector3(px,1.5,fz)],b=follow();pos=a[0].lerp(b[0],e);look=a[1].lerp(b[1],e);break}
  case'boss':{const u=clamp(c.t/3.4,0,1);const b=follow();const back=[new THREE.Vector3(px+1.5,2.4,fz+5),new THREE.Vector3(px,3.5,fz+GM.M.gap)];const e=u<.65?0:(u-.65)/.35;const e2=e*e*(3-2*e);pos=back[0].clone().lerp(b[0],e2);look=back[1].clone().lerp(b[1],e2);fov=62-8*(1-e2);if(c.t>3.4)c.mode='follow';break}
  case'caught':{const u=clamp(c.t/1.8,0,1);pos=new THREE.Vector3(px+Math.sin(u*2.4)*3.6,2.2+u*.8,fz+4.2-u*3);look=new THREE.Vector3(px,1.4,fz+GM.M.gap*.35);fov=62-u*14;break}
  case'win':{const u=clamp(c.t/2.4,0,1);pos=new THREE.Vector3(px+Math.sin(u*2)*3,2.6+u,fz+7-u*2);look=new THREE.Vector3(px,1.6,fz-5);if(c.t>3&&GM.state==='run')c.mode='follow';break}
  default:{const f=follow();pos=f[0];look=f[1]}}
 if(c.mode==='follow'){fov=62+(R.speed-14)*.35+(R.pw&&R.pw.boost>0?8:0);if(asp<.8)fov+=10;if(S.set.reduce)fov=asp<.8?74:62}
 cam.fov+=(fov-cam.fov)*Math.min(1,rdt*5);cam.updateProjectionMatrix();
 if(!c.init||c.mode!==c.last){c.init=true;c.last=c.mode;cam.position.copy(pos)}else cam.position.lerp(pos,Math.min(1,rdt*(c.mode==='follow'?9:6)));
 if(sh>0){cam.position.x+=(Math.random()-.5)*sh*.35;cam.position.y+=(Math.random()-.5)*sh*.35}
 cam.lookAt(look);
 // view offset to place the character beside the menu panels
 if(c.mode==='menu'&&asp>1.15&&GM.focus!=='world'){cam.setViewOffset(innerWidth,innerHeight,-innerWidth*.14,0,innerWidth,innerHeight)}else cam.clearViewOffset()}

/* ---- frame loop ---- */
function frame(ts){requestAnimationFrame(frame);const rdt=Math.min(.05,(ts-GM.last)/1000||.016);GM.last=ts;
 if(GM.state==='menu'){GM.t+=rdt;try{menuFrame(rdt)}catch(e){console.error(e)}}
 else if(GM.state==='paused'){GFX.render();return}
 else{runUpdate(rdt)}
 // adaptive resolution
 if(S.set.quality==='auto'||!S.set.quality){GM.fpsAcc+=rdt;GM.fpsN++;if(GM.fpsAcc>2.5){const avg=GM.fpsAcc/GM.fpsN;if(avg>.026&&GFX.prScale>.55){GFX.prScale-=.15;GFX.resize()}else if(avg<.0175&&GFX.prScale<1){GFX.prScale=Math.min(1,GFX.prScale+.1);GFX.resize()}GM.fpsAcc=0;GM.fpsN=0}}
 GFX.render()}
function menuFrame(rdt){cameraUpdate(rdt)}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(S.set.pause&&(GM.state==='run'||GM.state==='intro'))togglePause();AU.ctx&&AU.ctx.suspend&&AU.ctx.suspend()}else if(GM.state!=='paused')AU.resume()});
