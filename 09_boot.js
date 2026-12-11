/* ============ BOOT: loading page -> login -> menu ============ */
const TIPS=['Swipe up to jump and down to slide under high bars.','Run through a glowing portal to travel to another world.','Companions collect coins and give permanent bonuses.','Stumble once and the monster closes in — stumble twice and it catches you.','Power-ups can be upgraded in the Shop.','Near-misses earn bonus points.','Golden chests hide characters and companions.','Time Freeze slows the whole world — great for tight spots.','Secret paths hide behind translucent walls.','Complete a world\'s relic set for a big reward.'];
const $l=id=>document.getElementById(id);
function setProg(p,msg){const b=$l('lfill'),t=$l('lstat');if(b)b.style.width=p+'%';if(t&&msg)t.textContent=msg}
const tick=()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,16)));
function enterProfile(p,fresh,cloud){TRK(p.id==='guest'?'login-guest':p.cloud?'login-claude':fresh?'new-profile':'login-profile');PROF.cur=p;PROF.last=p.id;saveProfiles();SAVE_KEY=p.key;S=defSave();load();
 if(cloud&&cloud.json&&cloud.ts>(S.ts||0)){try{S=mergeDeep(defSave(),JSON.parse(cloud.json))}catch(e){}}
 if(fresh||(!S.ts&&p.id!=='guest'&&p.id!=='claude'))S.name=p.name;
 initMissions();if(!S.pets[S.selPet])S.selPet=Object.keys(S.pets)[0];if(!S.chars[S.selChar])S.selChar='kai';if(!S.worlds.includes(S.selWorld))S.selWorld='jungle';
 save();UI.applySettings();AU.vol();UI.hideScreens();GFX.setQuality();GM.pv=null;buildPlayer();buildPetMesh();enterMenuWorld(curWorld());GM.cam={mode:'menu',t:0};AU.resume();UI.showScreen('main');UI.toast('Welcome, '+S.name+'!');AU.sfx('unlock')}
function showLogin(){PROF.cur=null;S=defSave();UI.loginSel=null;UI.loginErr='';UI.showScreen('login');GM.focus='char'}
async function boot(){
 const t0=performance.now();
 if(typeof THREE==='undefined'){setProg(0,'Could not load the 3D engine. Check your connection and reload.');$l('lspin').style.display='none';return}
 let ti=0;const tipEl=$l('ltip');const tipT=setInterval(()=>{ti=(ti+1)%TIPS.length;tipEl.style.opacity=0;setTimeout(()=>{tipEl.textContent='💡 '+TIPS[ti];tipEl.style.opacity=1},250)},2600);tipEl.textContent='💡 '+TIPS[0];
 setProg(6,'Waking up the temple…');await tick();
 loadProfiles();S=defSave();
 try{GFX.init()}catch(e){$l('lstat').innerHTML='<b>WebGL is not available on this device.</b><br>Try a different browser or enable hardware acceleration.';$l('lspin').style.display='none';console.error(e);return}
 setProg(22,'Starting 3D engine…');await tick();initGeo();WLD.init();
 // pre-build every world's props so runs start without hitches
 let k=0;for(const w of WORLDS){['low','high','full','d1','d2','d3','lamp','bridge','tunnel','blade'].forEach(n=>propGeo(w.id+'.'+n));k++;setProg(22+k*6,'Building '+w.n+'…');await tick()}
 ['chest','gchest','relic','heart','clock','gem','padFx','pit','secret','portal','bossgate','bossgateDoor','orb'].forEach(n=>propGeo(n));
 setProg(76,'Tuning audio…');await tick();AU.vol();
 setProg(84,'Preparing runners & companions…');await tick();UI.init();buildPlayer();
 setProg(92,'Setting the stage…');await tick();R.menu=true;enterMenuWorld(WORLDS[0]);GM.state='menu';GM.cam={mode:'menu',t:0};
 requestAnimationFrame(t=>{GM.last=t;requestAnimationFrame(frame)});
 const un=()=>{AU.init();AU.resume();if(!AU.m&&GM.state==='menu'&&WLD.w)AU.startMusic(WLD.w)};['pointerdown','keydown','touchstart'].forEach(e=>addEventListener(e,un,{once:true}));
 addEventListener('beforeunload',()=>{if(PROF.cur)save()});addEventListener('pagehide',()=>{if(PROF.cur)save()});
 Net.init().then(()=>{Net.checked=true;if(UI.cur==='login')UI.render()});setTimeout(()=>{Net.checked=true;if(UI.cur==='login')UI.render()},4000);
 setProg(100,'Ready!');const wait=Math.max(0,2200-(performance.now()-t0));await new Promise(r=>setTimeout(r,wait));
 showLogin();clearInterval(tipT);
 const L=$l('loader');L.classList.add('gone');setTimeout(()=>L.remove(),700);
}
window.addEventListener('error',e=>{console.error(e.error||e.message)});
boot();
