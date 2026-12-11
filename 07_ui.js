/* ============ UI ============ */
const rarBadge=r=>`<span class="rar" style="background:${RAR[r].c}">${RAR[r].n}</span>`;
const costTxt=d=>d.gem?`💎 ${fmt(d.price)}`:`🪙 ${fmt(d.price)}`;
const canPay=d=>d.gem?S.gems>=d.price:S.coins>=d.price;
const pay=d=>{if(d.gem)S.gems-=d.price;else S.coins-=d.price};
const claimables=()=>{let n=0;if(S.daily.last!==dayKey())n++;S.missions.forEach(m=>{if(m.done&&!m.claimed)n++});S.weekly.goals.forEach(g=>{if(g.p>=WEEKLY_POOL[g.i].n&&!g.claimed)n++});ACHS.forEach(a=>{const c=S.ach[a.id];if(achProgress(a.k)>=a.tgt&&!(c&&c.claimed))n++});return n};
const bar=(p,c)=>`<div class="bar"><i style="width:${clamp(p*100,0,100)}%;${c?'background:'+c:''}"></i></div>`;

const UI={cur:null,tab:{},hud:{},els:{},lbMode:'classic',
init(){const g=id=>document.getElementById(id);['screen','hud','toasts','banner','caption','cd','tut','fx','modal','popups','trans'].forEach(k=>this.els[k]=g(k));
 const ids=['h-score','h-coins','h-gems','h-dist','h-sub','h-pw','h-boss','h-bossf','h-combo','h-race','h-pause','h-world'];ids.forEach(k=>this.hud[k]=g(k));
 document.body.classList.toggle('left',!!S.set.left);this.applySettings();
 document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;AU.init();AU.resume();const a=b.dataset.a;AU.sfx(a==='back'?'back':'click');if(ACT[a])ACT[a](b.dataset,b)});
 document.addEventListener('input',e=>{const t=e.target;if(t.dataset&&t.dataset.k){const k=t.dataset.k;S.set[k]=parseFloat(t.value);if(k==='music'||k==='sfx')AU.vol();this.applySettings();saveSoon();const o=t.parentNode.querySelector('output');if(o)o.textContent=Math.round(S.set[k]*100)+'%'}});
 document.addEventListener('change',e=>{const t=e.target;if(t.id==='nameIn'){S.name=t.value.replace(/[^\w \-]/g,'').trim().slice(0,16)||'Runner';t.value=S.name;saveSoon()}});
 this.initInput()},
applySettings(){document.documentElement.style.setProperty('--u',S.set.ui);document.body.classList.toggle('left',!!S.set.left);document.body.classList.toggle('reduce',!!S.set.reduce)},
/* ---- input ---- */
initInput(){const K={ArrowLeft:()=>actLane(-1),KeyA:()=>actLane(-1),ArrowRight:()=>actLane(1),KeyD:()=>actLane(1),ArrowUp:actJump,KeyW:actJump,Space:actJump,ArrowDown:actSlide,KeyS:actSlide,Escape:()=>togglePause(),KeyP:()=>togglePause()};
 addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA')return;const f=K[e.code];if(f){if(GM.state==='run'||GM.state==='intro'||GM.state==='paused'){e.preventDefault();if(!e.repeat||e.code==='Escape'){if(GM.state==='paused'&&e.code!=='Escape'&&e.code!=='KeyP')return;f()}}}});
 let o=null;const th=()=>Math.max(18,34/(.5+(S.set.swipe==null?.5:S.set.swipe)));
 addEventListener('pointerdown',e=>{if(GM.state!=='run'&&GM.state!=='intro')return;if(e.target.closest('#hud button,#modal,#screen'))return;o={x:e.clientX,y:e.clientY,t:performance.now(),sw:false,id:e.pointerId}});
 addEventListener('pointermove',e=>{if(!o||e.pointerId!==o.id)return;const dx=e.clientX-o.x,dy=e.clientY-o.y,T=th();if(Math.abs(dx)>T&&Math.abs(dx)>Math.abs(dy)){actLane(dx>0?1:-1);o.x=e.clientX;o.y=e.clientY;o.sw=true}else if(dy<-T&&Math.abs(dy)>Math.abs(dx)){actJump();o.x=e.clientX;o.y=e.clientY;o.sw=true}else if(dy>T&&Math.abs(dy)>Math.abs(dx)){actSlide();o.x=e.clientX;o.y=e.clientY;o.sw=true}});
 addEventListener('pointerup',e=>{if(!o||e.pointerId!==o.id)return;if(!o.sw&&performance.now()-o.t<260&&Math.hypot(e.clientX-o.x,e.clientY-o.y)<12)actJump();o=null});
 addEventListener('pointercancel',()=>{o=null});
 document.addEventListener('contextmenu',e=>{if(GM.state==='run')e.preventDefault()})},
/* ---- screens ---- */
hideScreens(){this.cur=null;this.els.screen.innerHTML='';this.els.screen.className='';this.hideModal()},
setMenuVisible(v){this.els.screen.style.display=v?'':'none'},
showScreen(n,arg){this.cur=n;this.arg=arg;GM.focus=n==='worlds'?'world':n==='pets'?'pet':'char';if(n!=='chars'&&GM.pv){GM.pv=null;buildPlayer()}this.els.screen.style.display='';this.render()},
render(){const n=this.cur;if(!n)return;const el=this.els.screen,sc=el.querySelector('.body'),st=sc?sc.scrollTop:0;el.className='s-'+n;el.innerHTML=(n==='login'?'':this.top())+(this['s_'+n]?this['s_'+n]():'');const b=el.querySelector('.body');if(b)b.scrollTop=st},
top(){const need=needXp(S.level);return`<div class="top"><div class="lvl"><b>Lv ${S.level}</b>${bar(S.xp/need)}<small>${fmt(S.xp)}/${fmt(need)} XP</small></div><div class="name">${esc(S.name)}</div><div class="cur">🪙 ${fmt(S.coins)}</div><div class="cur">💎 ${fmt(S.gems)}</div></div>`},
hdr(t,back='main'){return`<div class="hdr"><button class="btn sm" data-a="back" data-s="${back}">◀ Back</button><h2>${t}</h2></div>`},
s_login(){const last=PROF.list.find(p=>p.id===PROF.last)||(PROF.last==='guest'?GUEST:null),sel=this.loginSel,ago=t=>{if(!t)return'new';const d=Math.floor((Date.now()-t)/864e5);return d<1?'today':d===1?'yesterday':d+' days ago'};
 const row=p=>{const i=profInfo(p);return`<div class="card prof"><i class="big">${p.cloud?'☁️':'🧑'}</i><div class="grow"><b>${esc(p.name)}</b> ${p.pin?'🔒':''}<small> Lv ${i.lvl} · 🪙 ${fmt(i.coins)} · ${ago(i.ts)}</small></div><button class="btn sm" data-a="loginProf" data-id="${esc(p.id)}">${p.pin?'Sign in':'Play'}</button>${p.id==='guest'?'':`<button class="btn sm danger" data-a="delProf" data-id="${esc(p.id)}">${this.delSel===p.id?'Sure?':'✕'}</button>`}</div>${sel===p.id?`<div class="pinrow"><input id="pinIn" type="password" inputmode="numeric" maxlength="4" placeholder="4-digit PIN" autocomplete="off"><button class="btn sm gold" data-a="loginPin" data-id="${esc(p.id)}">Unlock</button></div>`:''}`};
 return`<div class="main login"><div class="logo">TEMPLE DASH<small>PREMIUM 3D ENDLESS RUNNER</small></div><div class="playbox lbox"><h2>Welcome, Runner</h2>
 ${last&&!last.pin&&(last.id==='guest'||PROF.list.some(p=>p.id===last.id))?`<button class="btn big play" data-a="loginProf" data-id="${esc(last.id)}">▶ Continue as ${esc(last.name)}</button>`:''}
 ${PROF.list.length?`<div class="sub">Profiles on this device</div>${PROF.list.map(row).join('')}`:''}
 <div class="sub">Create a new profile</div><div class="row wrap"><input id="newName" maxlength="16" placeholder="Name" autocomplete="off"><input id="newPin" type="password" inputmode="numeric" maxlength="4" placeholder="PIN (optional)" autocomplete="off" style="width:130px"></div>
 <button class="btn gold" data-a="createProf">✚ Create & play</button>${this.loginErr?`<div class="err">${esc(this.loginErr)}</div>`:''}
 <div class="sub">Or just play</div><button class="btn" data-a="loginGuest">👤 Play as guest</button>
 <small class="muted">Profiles and PINs are stored only on this device to keep separate save files — they are not secure accounts.</small></div></div>`},
s_main(){const m=MODES.find(x=>x.id===S.selMode),w=curWorld(),cl=claimables(),ch=charDef(S.selChar),pd=petDef(S.selPet);
 return`<div class="main"><div class="logo">TEMPLE DASH<small>PREMIUM 3D ENDLESS RUNNER</small></div>
 <div class="playbox"><button class="btn big play" data-a="play">▶ PLAY</button>
 <div class="chips"><button class="chip" data-a="go" data-s="modes"><i>${m.ic}</i><span>Mode<b>${m.n}</b></span></button><button class="chip" data-a="go" data-s="worlds"><i>${w.ic}</i><span>World<b>${w.n}</b></span></button></div>
 <div class="mini">Runner: <b>${esc(ch.n)}</b>${pd?` &nbsp;·&nbsp; Pet: <b>${pd.ic} ${esc(pd.n)}</b>`:''}</div></div>
 <div class="mgrid">${[['chars','🧑‍🚀','Characters'],['pets','🐾','Companions'],['worlds','🌍','Worlds'],['shop','🛒','Shop'],['missions','📜','Missions'+(cl?`<em>${cl}</em>`:'')],['collection','🏺','Collection'],['leaderboard','🏆','Leaderboard'],['settings','⚙️','Settings']].map(a=>`<button class="tile" data-a="go" data-s="${a[0]}"><i>${a[1]}</i><span>${a[2]}</span></button>`).join('')}</div>
 ${S.daily.last!==dayKey()?`<button class="btn gold daily" data-a="go" data-s="missions" data-t="daily">🎁 Daily reward ready!</button>`:''}</div>`},
s_modes(){return this.hdr('Game Modes')+`<div class="body list">${MODES.map(m=>`<button class="card ${S.selMode===m.id?'sel':''}" data-a="selMode" data-id="${m.id}"><i class="big">${m.ic}</i><div><b>${m.n}</b><p>${m.d}</p><small>Best: ${fmt(S.best[m.id]||0)}${m.id==='multi'?` &nbsp;·&nbsp; Live players online: ${Net.peers.length}`:''}</small></div></button>`).join('')}</div>`},
s_worlds(){return this.hdr('Worlds')+`<div class="body list">${WORLDS.map(w=>{const un=worldUnlocked(w.id),sel=S.selWorld===w.id,rel=(S.relics[w.id]||[]).length,pr=worldCost(w.id);
  return`<div class="card wcard ${sel?'sel':''} ${un?'':'locked'}"><i class="big">${w.ic}</i><div class="grow"><b>${w.n}</b><p>${w.ch}</p><small>Weather: ${w.weather} · Monster: ${MONSTERS[w.monster].n} · Relics ${rel}/5</small></div>
  ${un?`<button class="btn sm ${sel?'on':''}" data-a="selWorld" data-id="${w.id}">${sel?'Selected':'Select'}</button>`:`<div class="col"><button class="btn sm gold" ${S.gems>=pr.gem?'':'disabled'} data-a="unlockWorld" data-cur="gem" data-id="${w.id}">💎 ${fmt(pr.gem)}</button><button class="btn sm gold" ${S.coins>=pr.coin?'':'disabled'} data-a="unlockWorld" data-cur="coin" data-id="${w.id}">🪙 ${fmt(pr.coin)}</button></div>`}</div>`}).join('')}
  <label class="row"><input type="checkbox" ${S.autoWorld?'checked':''} data-a="toggleHop"> Portals: two glowing portals appear every ~1,100m — run through one to jump to another world (any world, even locked ones, as a free visit)</label></div>`},
s_chars(){const sel=(GM.pv&&GM.pv.char)||S.selChar,d=charDef(sel),own=S.chars[sel],lvl=own?own.lvl:1,cos=GM.pv?GM.pv.cos:(own?own.cur:0);
 return this.hdr('Characters')+`<div class="split"><div class="body list grid">${CHARS.map(c=>`<button class="ch ${sel===c.id?'sel':''} ${S.chars[c.id]?'':'locked'}" style="--rc:${RAR[c.r].c}" data-a="pvChar" data-id="${c.id}"><i class="av" style="background:#${c.pal[1].toString(16).padStart(6,'0')}">${S.chars[c.id]?'🧑':'🔒'}</i><span>${esc(c.n)}</span></button>`).join('')}</div>
 <div class="detail"><h3>${esc(d.n)} ${rarBadge(d.r)}</h3>
 ${d.ab.map(a=>`<p class="ab">✨ ${ABIL[a[0]].t(abilVal(a,lvl))}</p>`).join('')}
 ${own?`<div class="lv">Level ${lvl}/8 ${bar(lvl/8)}${lvl<8?`<button class="btn sm" data-a="upChar" data-id="${sel}" ${S.coins>=charUpCost(lvl)?'':'disabled'}>Upgrade 🪙 ${fmt(charUpCost(lvl))}</button>`:'<b>MAX</b>'}</div>
 <div class="sub">Costumes</div><div class="row wrap">${COSTUMES.map((c,i)=>{const h=own.cos.includes(i);return`<button class="chip2 ${cos===i?'on':''}" data-a="costume" data-id="${sel}" data-i="${i}">${c.n}${h?'':` 🪙${fmt(c.price*(1+d.r*.5))}`}</button>`}).join('')}</div>
 <div class="sub">Trail effect</div><div class="row wrap">${TRAILS.map(t=>{const h=S.trails.includes(t.id);return`<button class="chip2 ${S.trail===t.id?'on':''}" data-a="trail" data-id="${t.id}">${t.n}${h?'':` 🪙${fmt(t.price)}`}</button>`}).join('')}</div>
 ${S.selChar===sel?'<div class="eq">✔ Equipped</div>':`<button class="btn big" data-a="selChar" data-id="${sel}">Equip</button>`}`
 :`<p class="muted">Locked · ${ABIL[d.ab[0][0]].t(d.ab[0][1])} at level 1</p><button class="btn gold big" ${canPay(d)?'':'disabled'} data-a="buyChar" data-id="${sel}">Unlock ${costTxt(d)}</button>`}
 </div></div>`},
s_pets(){const sel=S.selPet,d=petDef(UI.arg&&UI.arg.pv||sel),own=S.pets[d.id];
 return this.hdr('Companions')+`<div class="split"><div class="body list grid">${PETS.map(p=>`<button class="ch ${d.id===p.id?'sel':''} ${S.pets[p.id]?'':'locked'}" style="--rc:${RAR[p.r].c}" data-a="pvPet" data-id="${p.id}"><i class="av">${S.pets[p.id]?p.ic:'🔒'}</i><span>${esc(p.n)}</span></button>`).join('')}</div>
 <div class="detail"><h3>${d.ic} ${esc(d.n)} ${rarBadge(d.r)}</h3><p class="ab">✨ ${ABIL[d.ab[0]].t(abilVal(d.ab,own?own.lvl:1))}</p>
 ${own?`<div class="lv">Level ${own.lvl}/8 ${bar(own.lvl/8)}${own.lvl<8?`<button class="btn sm" data-a="upPet" data-id="${d.id}" ${S.coins>=petUpCost(own.lvl)?'':'disabled'}>Upgrade 🪙 ${fmt(petUpCost(own.lvl))}</button>`:'<b>MAX</b>'}</div>
 <div class="sub">Color</div><div class="row wrap">${PET_COLORS.map((c,i)=>`<button class="sw ${own.color===i?'on':''}" style="background:${c==null?'#'+d.body.toString(16).padStart(6,'0'):'#'+c.toString(16).padStart(6,'0')}" data-a="petColor" data-id="${d.id}" data-i="${i}"></button>`).join('')}</div>
 <div class="sub">Accessory</div><div class="row wrap">${PET_ACCS.map((a,i)=>`<button class="chip2 ${own.cur===i?'on':''}" data-a="petAcc" data-id="${d.id}" data-i="${i}">${a.n}${own.acc.includes(i)?'':' 🪙'+a.price}</button>`).join('')}</div>
 ${S.selPet===d.id?'<div class="eq">✔ Following you</div>':`<button class="btn big" data-a="selPet" data-id="${d.id}">Bring along</button>`}`
 :`<button class="btn gold big" ${canPay(d)?'':'disabled'} data-a="buyPet" data-id="${d.id}">Adopt ${costTxt(d)}</button>`}</div></div>`},
s_shop(){const t=this.tab.shop||'chests';
 let b='';if(t==='chests'){b=`<div class="chestrow">${[['wood','🎁','Wooden Chest',400],['gold','🥇','Golden Chest',1800]].map(c=>`<div class="card ch2"><i class="big">${c[1]}</i><div><b>${c[2]}</b><p>Owned: ${S.chests[c[0]]||0}</p></div><button class="btn sm gold" ${S.chests[c[0]]?'':'disabled'} data-a="openChest" data-id="${c[0]}">Open</button><button class="btn sm" ${S.coins>=c[3]?'':'disabled'} data-a="buyChest" data-id="${c[0]}">Buy 🪙${fmt(c[3])}</button></div>`).join('')}</div><p class="muted">Chests also drop in runs, from the daily calendar and via secret paths. Everything in the game can be earned by playing.</p>`}
 else if(t==='up'){b=POWERS.map(p=>{const l=upLvl(p.id),c=upCost(l);return`<div class="card"><i class="big">${p.ic}</i><div class="grow"><b>${p.n}</b><p>${p.d}</p><small>${p.id==='teleport'?`Warp distance ${110+22*l}m`:`Duration ${powerDur(p,l).toFixed(1)}s`} · Lv ${l}/5 ${bar(l/5)}</small></div>${l<5?`<button class="btn sm" ${S.coins>=c?'':'disabled'} data-a="upPower" data-id="${p.id}">🪙 ${fmt(c)}</button>`:'<b>MAX</b>'}</div>`}).join('')}
 else{b=`<div class="card"><i class="big">💱</i><div class="grow"><b>Gem exchange</b><p>Trade 5 💎 for 600 🪙 coins</p></div><button class="btn sm" ${S.gems>=5?'':'disabled'} data-a="exchange">Trade</button></div><div class="card"><i class="big">🎒</i><div class="grow"><b>Inventory</b><p>Characters ${Object.keys(S.chars).length}/${CHARS.length} · Companions ${Object.keys(S.pets).length}/${PETS.length} · Trails ${S.trails.length}/${TRAILS.length} · Worlds ${S.worlds.length}/${WORLDS.length}</p><small>Chests: 🎁 ${S.chests.wood||0}  🥇 ${S.chests.gold||0}</small></div></div>`}
 return this.hdr('Shop')+`<div class="tabs">${[['chests','Chests'],['up','Power-up upgrades'],['inv','Exchange & Inventory']].map(a=>`<button class="tabb ${t===a[0]?'on':''}" data-a="tab" data-g="shop" data-t="${a[0]}">${a[1]}</button>`).join('')}</div><div class="body list">${b}</div>`},
s_missions(){const t=this.tab.missions||(UI.arg&&UI.arg.t)||'missions';let b='';
 if(t==='missions'){b=S.missions.map((m,i)=>{const tp=MISSION_TPL.find(x=>x.k===m.k);return`<div class="card"><div class="grow"><b>${tp.t(m.n)}</b>${bar(m.p/m.n)}<small>${fmt(m.p)}/${fmt(m.n)} · Reward 🪙 ${m.rw}</small></div><button class="btn sm ${m.done?'gold':''}" ${m.done?'':'disabled'} data-a="claimMission" data-i="${i}">${m.done?'Claim':'In progress'}</button></div>`}).join('')}
 else if(t==='daily'){const ok=S.daily.last!==dayKey(),st=S.daily.streak;b=`<div class="days">${DAILY.map((d,i)=>`<div class="day ${i<st%7||(st>0&&st%7===0)?'done':''} ${ok&&i===(S.daily.last===dayKey(new Date(Date.now()-864e5))?st%7:0)?'next':''}"><small>Day ${i+1}</small><i>${d.chest?(d.chest==='gold'?'🥇':'🎁'):d.g?'💎':'🪙'}</i><b>${d.c?d.c:d.g?d.g:''}${d.chest&&d.g?' +'+d.g:''}</b></div>`).join('')}</div><button class="btn big gold" ${ok?'':'disabled'} data-a="claimDaily">${ok?'Claim today\'s reward':'Come back tomorrow!'}</button><p class="muted">Streak: ${st} day${st===1?'':'s'}</p>`}
 else if(t==='weekly'){b=`<p class="muted">Week ${S.weekly.wk} · resets every Monday</p>`+S.weekly.goals.map((g,i)=>{const d=WEEKLY_POOL[g.i],ok=g.p>=d.n;return`<div class="card"><div class="grow"><b>${d.t(d.n)}</b>${bar(g.p/d.n)}<small>${fmt(g.p)}/${fmt(d.n)} · Reward 💎 ${d.g}</small></div><button class="btn sm ${ok&&!g.claimed?'gold':''}" ${ok&&!g.claimed?'':'disabled'} data-a="claimWeekly" data-i="${i}">${g.claimed?'Claimed':ok?'Claim':'In progress'}</button></div>`}).join('')}
 else{b=ACHS.map(a=>{const p=achProgress(a.k),c=S.ach[a.id]&&S.ach[a.id].claimed,ok=p>=a.tgt;return`<div class="card ${c?'dim':''}"><div class="grow"><b>${a.n}</b><p>${a.t}</p>${bar(p/a.tgt)}<small>${fmt(Math.min(p,a.tgt))}/${fmt(a.tgt)} · ${a.rw.c?'🪙 '+a.rw.c:'💎 '+a.rw.g}</small></div><button class="btn sm ${ok&&!c?'gold':''}" ${ok&&!c?'':'disabled'} data-a="claimAch" data-id="${a.id}">${c?'✔':ok?'Claim':'🔒'}</button></div>`}).join('')}
 return this.hdr('Missions & Rewards')+`<div class="tabs">${[['missions','Missions'],['daily','Daily'],['weekly','Weekly'],['ach','Achievements']].map(a=>`<button class="tabb ${t===a[0]?'on':''}" data-a="tab" data-g="missions" data-t="${a[0]}">${a[1]}</button>`).join('')}</div><div class="body list">${b}</div>`},
s_collection(){return this.hdr('Treasure Collection')+`<div class="body list">${WORLDS.map(w=>{const h=S.relics[w.id]||[];return`<div class="card col"><div class="grow"><b>${w.ic} ${w.n} <small>${h.length}/5 ${h.length===5?'· complete! ✔':''}</small></b><div class="relics">${w.relics.map((n,i)=>`<span class="relic ${h.includes(i)?'got':''}">${h.includes(i)?'🏺 '+esc(n):'❓ ???'}</span>`).join('')}</div></div></div>`}).join('')}<p class="muted">Relics appear as purple glowing idols while running (hunt them in Treasure Hunt!). Complete a world's set for 💎 10 + 🪙 1000.</p></div>`},
s_leaderboard(){const t=this.tab.lb||'global',m=this.lbMode;let b='';
 const modeSel=`<div class="row wrap">${MODES.map(x=>`<button class="chip2 ${m===x.id?'on':''}" data-a="lbMode" data-id="${x.id}">${x.ic} ${x.n}</button>`).join('')}</div>`;
 if(t==='global'){const rows=Net.lb[m];b=modeSel+(rows===undefined?`<p class="muted">Loading…</p>`:rows===null?`<p class="muted">The global board needs a signed-in session with shared storage. Showing your local records instead (open the Local tab).</p>`:rows.length?`<div class="lbt">${rows.map((r,i)=>`<div class="lbr ${r.id===Net.uid?'me':''}"><b>${i+1}</b><span>${esc(r.name||'Runner')}</span><em>${fmt(r.score||0)}</em></div>`).join('')}</div>`:'<p class="muted">No scores yet — be the first!</p>')}
 else{const rows=S.lb.filter(r=>r.mode===m).slice(0,15);b=modeSel+(rows.length?`<div class="lbt">${rows.map((r,i)=>`<div class="lbr"><b>${i+1}</b><span>${fmt(r.dist)}m · ${r.date}</span><em>${fmt(r.score)}</em></div>`).join('')}</div>`:'<p class="muted">No runs recorded in this mode yet.</p>')}
 return this.hdr('Leaderboards')+`<div class="tabs"><button class="tabb ${t==='global'?'on':''}" data-a="tab" data-g="lb" data-t="global">🌍 Global</button><button class="tabb ${t==='local'?'on':''}" data-a="tab" data-g="lb" data-t="local">📱 Local</button></div><div class="body list">${b}</div>`},
s_settings(){const s=S.set,tg=(k,l)=>`<label class="row tog"><input type="checkbox" ${s[k]?'checked':''} data-a="tog" data-k="${k}"> ${l}</label>`,rg=(k,l,min,max,st)=>`<label class="row rng">${l}<input type="range" min="${min}" max="${max}" step="${st}" value="${s[k]}" data-k="${k}"><output>${k==='ui'||k==='cam'||k==='sens'?s[k].toFixed(2)+'x':Math.round(s[k]*100)+'%'}</output></label>`;
 return this.hdr('Settings')+`<div class="body list set"><h4>Graphics</h4><div class="row wrap">${['auto','low','medium','high'].map(q=>`<button class="chip2 ${s.quality===q?'on':''}" data-a="quality" data-id="${q}">${q[0].toUpperCase()+q.slice(1)}</button>`).join('')}</div><small class="muted">Currently: ${GFX.qk}${S.set.quality==='auto'?' (adaptive resolution)':''}. Low = no shadows, fewer particles, shorter view distance.</small>
 <h4>Audio</h4>${rg('music','Music',0,1,.05)}${rg('sfx','Sound effects',0,1,.05)}${tg('sub','Sound captions (visual cues for roars, thunder…)')}
 <h4>Accessibility</h4>${tg('reduce','Reduce motion & flashing (no shake, fewer particles)')}${tg('markers','Obstacle markers (▲ jump, ▼ slide, ✖ avoid)')}${tg('assist','Assist mode (slower speed, gentler monsters & hazards)')}${rg('ui','UI size',.85,1.4,.05)}${rg('cam','Camera distance',.8,1.4,.05)}${rg('swipe','Swipe sensitivity',0,1,.05)}
 <h4>Gameplay</h4>${tg('shake','Camera shake')}${tg('haptics','Vibration feedback')}${tg('pause','Auto-pause when tab loses focus')}${tg('left','Left-handed layout (pause button on left)')}
 <div class="row">Profile: <b>${esc(PROF.cur?PROF.cur.name:'Guest')}</b>${PROF.cur&&PROF.cur.cloud?(Net.cloudOk?' · ☁️ synced':' · ☁️ cloud save on'):''}<button class="btn sm" data-a="logout" style="margin-left:auto">Log out / Switch</button></div><label class="row">Name <input id="nameIn" maxlength="16" value="${esc(S.name)}"></label>
 <div class="row wrap"><button class="btn sm" data-a="replayTut">Replay tutorial</button><button class="btn sm" data-a="exportSave">Export save</button><button class="btn sm" data-a="importSave">Import save</button><button class="btn sm danger" data-a="resetSave">${this.confirmReset?'Tap again to ERASE':'Reset progress'}</button></div>
 <textarea id="saveBox" rows="3" placeholder="Save code appears here / paste a save code to import"></textarea>
 <small class="muted">Progress saves automatically to this browser.</small></div>`},
/* ---- HUD ---- */
transition(cb){if(this.busy)return;this.busy=true;const w=curWorld(),m=MODES.find(x=>x.id===S.selMode)||MODES[0],e=this.els.trans,tips=TIPS;
 e.innerHTML=`<div class="tw">${w.ic}</div><h2>${esc(w.n)}</h2><p>${esc(w.ch)}</p><div class="lbar"><i></i></div><small>${m.ic} ${esc(m.n)} · ${esc(pick(tips))}</small>`;e.classList.add('show');const b=e.querySelector('i');void b.offsetWidth;b.style.width='100%';
 setTimeout(()=>{try{cb()}catch(err){console.error(err)}setTimeout(()=>{e.classList.remove('show');this.busy=false},260)},850)},
showHud(v){this.els.hud.classList.toggle('hide',!v)},
hudUpdate(){const h=this.hud,c=this.hc||(this.hc={});const set=(k,v)=>{if(c[k]!==v){c[k]=v;h[k].textContent=v}};
 set('h-score',fmt(R.score));set('h-coins','🪙 '+fmt(R.coinF*(R.mode==='hardcore'?2:1)));set('h-gems','💎 '+R.gems);set('h-dist',fmt(R.dist)+' m');set('h-world',WLD.w?WLD.w.ic+' '+WLD.w.n:'');
 let sub='';if(R.mode==='time'||R.mode==='treasure')sub='⏱️ '+Math.ceil(R.timeLeft)+'s';else if(R.mode==='survival')sub='❤️'.repeat(Math.max(0,R.hearts))+'🖤'.repeat(Math.max(0,3-R.hearts));
 else if(R.mode==='mission'&&R.mis){const m=R.mis.list[R.mis.i];sub=m?`🎯 ${R.mis.done}/5 · ${MIS_TXT[m.k]} ${Math.floor(m.p)}/${m.n}`:'🎯 All missions complete!'}
 else if(R.mode==='hardcore')sub='💀 Hardcore ×2';else if(R.mode==='multi')sub='🏁 Race to 2,000m';else if(R.stumbleT>0)sub='⚠️ Monster close!';
 set('h-sub',sub);
 // power-ups
 let pw='';for(const p of POWERS){const t=R.pw[p.id];if(t>0){const d=powerDur(p,upLvl(p.id))*(1+(R.A.powdur||0));pw+=`<div class="pw" style="--c:#${p.col.toString(16).padStart(6,'0')}"><i>${p.ic}</i><u style="height:${clamp(t/d,0,1)*100}%"></u></div>`}}
 if(c.pw!==pw){c.pw=pw;h['h-pw'].innerHTML=pw}
 // boss bar
 const b=R.boss;if(b&&b.state!=='win'){h['h-boss'].classList.remove('hide');const p=clamp((R.dist-b.startD)/(b.endD-b.startD),0,1);h['h-bossf'].style.width=(p*100)+'%';}else h['h-boss'].classList.add('hide');
 set('h-combo',R.combo>=5?'x'+R.combo:'');
 // fx overlays
 const f=this.els.fx;f.classList.toggle('freeze',R.pw.freeze>0);f.classList.toggle('boost',R.pw.boost>0||R.pad>0);f.classList.toggle('danger',R.stumbleT>0&&GM.state==='run');
 // race
 if(R.mode==='multi'&&R.race){const now=performance.now();if(now-(c.rt||0)>250){c.rt=now;const arr=[{n:S.name+' (you)',d:R.dist,me:1}].concat(GM.rivals.map(r=>({n:r.name,d:r.d}))).sort((a,b)=>b.d-a.d);const box=h['h-race'];box.textContent='';arr.forEach((r,i)=>{const d=document.createElement('div');if(r.me)d.className='me';d.textContent=(i+1)+'. '+r.n+' — '+Math.floor(r.d)+'m';box.appendChild(d)});if(Net.peers.length>=0&&Net.room)Net.sendPresence()}}else if(c.rt!==-1){c.rt=-1;h['h-race'].textContent=''}
 },
toast(t){const e=document.createElement('div');e.className='toast';e.textContent=t;const box=this.els.toasts;box.appendChild(e);while(box.children.length>3)box.removeChild(box.firstChild);setTimeout(()=>e.remove(),1800)},
banner(t,s=''){const e=this.els.banner;e.innerHTML=`<b>${esc(t)}</b><small>${esc(s)}</small>`;e.classList.remove('show');void e.offsetWidth;e.classList.add('show');clearTimeout(this.bt);this.bt=setTimeout(()=>e.classList.remove('show'),2600)},
caption(t){if(!S.set.sub)return;const e=this.els.caption;e.textContent='['+t+']';e.classList.add('show');clearTimeout(this.ct);this.ct=setTimeout(()=>e.classList.remove('show'),1600)},
popup(t,col){const e=document.createElement('div');e.className='pop';e.textContent=t;e.style.color='#'+(col||0xffffff).toString(16).padStart(6,'0');e.style.left=(40+Math.random()*20)+'%';const box=this.els.popups;box.appendChild(e);while(box.children.length>4)box.removeChild(box.firstChild);setTimeout(()=>e.remove(),1200)},
countdown(t){const e=this.els.cd;e.textContent=t;e.classList.remove('show');void e.offsetWidth;e.classList.add('show')},
tutorial(t){const e=this.els.tut;e.textContent=t;e.classList.toggle('show',!!t)},
fx(n){const e=this.els.fx;const c=n==='hit'?'fhit':'fflash';e.classList.remove('fhit','fflash');void e.offsetWidth;if(!S.set.reduce)e.classList.add(c)},
showPause(v){if(!v){this.hideModal();return}this.modal(`<div class="mbox"><h2>Paused</h2><div class="col"><button class="btn big" data-a="resume">▶ Resume</button><button class="btn" data-a="restart">↻ Restart</button>
 <label class="row rng">Music<input type="range" min="0" max="1" step=".05" value="${S.set.music}" data-k="music"><output>${Math.round(S.set.music*100)}%</output></label><label class="row rng">Effects<input type="range" min="0" max="1" step=".05" value="${S.set.sfx}" data-k="sfx"><output>${Math.round(S.set.sfx*100)}%</output></label>
 <label class="row tog"><input type="checkbox" ${S.set.reduce?'checked':''} data-a="tog" data-k="reduce"> Reduce motion</label><button class="btn danger" data-a="quit">⌂ Quit to menu</button></div></div>`)},
modal(h){const m=this.els.modal;m.innerHTML=h;m.classList.add('show')},
hideModal(){const m=this.els.modal;m.classList.remove('show');m.innerHTML='';clearInterval(this.rvT)},
showRevive(){let t=6;const c=revCost();this.modal(`<div class="mbox"><h2>Keep running?</h2><p>${esc(R.endReason)}</p><div class="rv">${bar(1)}</div><button class="btn big gold" data-a="revive">Revive 💎 ${c}</button><button class="btn" data-a="skipRevive">No thanks</button><small class="muted">You have 💎 ${S.gems}</small></div>`);
 const b=this.els.modal.querySelector('.rv i');clearInterval(this.rvT);const t0=performance.now();this.rvT=setInterval(()=>{const u=1-(performance.now()-t0)/6000;if(b)b.style.width=Math.max(0,u*100)+'%';if(u<=0){clearInterval(this.rvT);ACT.skipRevive()}},100)},
showGameOver(r){const s=R.st,mm=Math.floor(R.t/60),ss=String(Math.floor(R.t%60)).padStart(2,'0');
 const lvh=r.lv.map(l=>`<div class="lvup">⭐ LEVEL UP! Lv ${l.lvl} · +🪙${l.c}${l.g?' +💎'+l.g:''}</div>`).join('');
 const rk=R.race&&R.race.rank?`<div class="rank">🏁 You finished #${R.race.rank}</div>`:'';
 this.modal(`<div class="mbox go"><h2>${esc(R.endReason||'Run over')}</h2>${rk}<div class="score">${fmt(r.score)}${r.newBest?'<em>NEW BEST!</em>':''}</div><small class="muted">Best ${MODES.find(m=>m.id===R.mode).n}: ${fmt(S.best[R.mode]||0)}</small>${lvh}
 <div class="stats">${[['📏 Distance',fmt(R.dist)+' m'],['🪙 Coins',fmt(r.coins)+(r.mult>1?' (×2)':'')],['💎 Gems',r.gems],['⭐ XP',r.xp],['⏱️ Time',mm+':'+ss],['🚀 Top speed',Math.round(R.topSpeed*3.6)+' km/h'],['🦘 Jumps',s.jumps],['🛷 Slides',s.slides],['⚡ Power-ups',s.powerups],['😮 Near-misses',s.nearMiss],['👹 Bosses escaped',s.bosses],['🎁 Chests',s.chests],['🏺 Relics',s.relics],['🛡️ Hits taken',R.hit]].map(a=>`<div><span>${a[0]}</span><b>${a[1]}</b></div>`).join('')}</div>
 ${R.relicsFound.length?`<small>Relics: ${R.relicsFound.map(esc).join(', ')}</small>`:''}
 <div class="row wrap"><button class="btn big gold" data-a="again">▶ Play again</button><button class="btn" data-a="quit">⌂ Menu</button>${R.chests.length?`<button class="btn" data-a="quitShop">🎁 Open ${R.chests.length} chest${R.chests.length>1?'s':''}</button>`:''}</div></div>`)}};
const petUpCost=l=>Math.round(500*Math.pow(l,1.6)/50)*50;

/* ============ ACTIONS ============ */
const ACT={
pause(){togglePause()},play(){if(!S.selMode)S.selMode='classic';UI.transition(()=>startRun(S.selMode))},go(d){UI.showScreen(d.s,{t:d.t});if(d.t)UI.tab.missions=d.t},back(d){UI.showScreen(d.s||'main')},
selMode(d){S.selMode=d.id;saveSoon();UI.render()},
selWorld(d){S.selWorld=d.id;saveSoon();enterMenuWorld(curWorld());UI.render()},
unlockWorld(d){const w=WORLDS.find(x=>x.id===d.id),pr=worldCost(w.id),g=d.cur==='gem';if(!S.worlds.includes(w.id)&&(g?S.gems>=pr.gem:S.coins>=pr.coin)){if(g)S.gems-=pr.gem;else S.coins-=pr.coin;S.worlds.push(w.id);S.selWorld=w.id;AU.sfx('unlock');save();enterMenuWorld(w);UI.render()}},
toggleHop(d,b){S.autoWorld=b.checked;saveSoon()},
pvChar(d){const c=charDef(d.id);GM.pv={char:d.id,cos:S.chars[d.id]?S.chars[d.id].cur:0};buildPlayer();UI.render()},
selChar(d){if(!S.chars[d.id])return;S.selChar=d.id;GM.pv=null;buildPlayer();save();UI.render();UI.toast('Equipped '+charDef(d.id).n)},
buyChar(d){const c=charDef(d.id);if(!canPay(c)||S.chars[c.id])return;pay(c);S.chars[c.id]={lvl:1,cos:[0],cur:0};S.selChar=c.id;GM.pv=null;buildPlayer();AU.sfx('unlock');save();UI.render()},
upChar(d){const o=S.chars[d.id],c=charUpCost(o.lvl);if(S.coins>=c&&o.lvl<8){S.coins-=c;o.lvl++;AU.sfx('power');saveSoon();UI.render()}},
costume(d){const c=charDef(d.id),o=S.chars[d.id],i=+d.i;if(!o)return;if(!o.cos.includes(i)){const p=Math.round(COSTUMES[i].price*(1+c.r*.5));if(S.coins<p)return;S.coins-=p;o.cos.push(i);AU.sfx('unlock')}o.cur=i;if(GM.pv)GM.pv.cos=i;buildPlayer();saveSoon();UI.render()},
trail(d){const t=TRAILS.find(x=>x.id===d.id);if(!S.trails.includes(t.id)){if(S.coins<t.price)return;S.coins-=t.price;S.trails.push(t.id);AU.sfx('unlock')}S.trail=t.id;saveSoon();UI.render()},
pvPet(d){UI.arg={pv:d.id};UI.render()},
selPet(d){if(!S.pets[d.id])return;S.selPet=d.id;buildPetMesh();saveSoon();UI.render()},
buyPet(d){const p=petDef(d.id);if(!canPay(p)||S.pets[p.id])return;pay(p);S.pets[p.id]={lvl:1,color:0,acc:[0],cur:0};S.selPet=p.id;buildPetMesh();AU.sfx('unlock');save();UI.render()},
upPet(d){const o=S.pets[d.id],c=petUpCost(o.lvl);if(S.coins>=c&&o.lvl<8){S.coins-=c;o.lvl++;AU.sfx('power');saveSoon();UI.render()}},
petColor(d){S.pets[d.id].color=+d.i;if(S.selPet===d.id)buildPetMesh();saveSoon();UI.render()},
petAcc(d){const o=S.pets[d.id],i=+d.i;if(!o.acc.includes(i)){if(S.coins<PET_ACCS[i].price)return;S.coins-=PET_ACCS[i].price;o.acc.push(i);AU.sfx('unlock')}o.cur=i;if(S.selPet===d.id)buildPetMesh();saveSoon();UI.render()},
tab(d){UI.tab[d.g]=d.t;UI.render();if(d.g==='lb'&&d.t==='global')Net.fetch(UI.lbMode)},
lbMode(d){UI.lbMode=d.id;UI.render();if((UI.tab.lb||'global')==='global')Net.fetch(d.id)},
upPower(d){const l=upLvl(d.id),c=upCost(l);if(S.coins>=c&&l<5){S.coins-=c;S.up[d.id]=l+1;AU.sfx('power');saveSoon();UI.render()}},
exchange(){if(S.gems>=5){S.gems-=5;S.coins+=600;AU.sfx('coin',3);saveSoon();UI.render()}},
buyChest(d){const p={wood:400,gold:1800}[d.id];if(S.coins>=p){S.coins-=p;S.chests[d.id]=(S.chests[d.id]||0)+1;saveSoon();UI.render()}},
openChest(d){if(!(S.chests[d.id]>0))return;S.chests[d.id]--;S.stats.chests++;const r=rollChest(d.id);AU.sfx('chest');save();UI.modal(`<div class="mbox"><h2>${d.id==='gold'?'🥇 Golden':'🎁 Wooden'} Chest</h2><div class="reward">${r}</div><button class="btn big" data-a="closeModal">Awesome!</button></div>`);UI.render()},
closeModal(){UI.hideModal()},
claimMission(d){const m=S.missions[+d.i];if(m&&m.done){S.coins+=m.rw;if(m.rw>=500)S.gems+=2;S.missions.splice(+d.i,1);initMissions();AU.sfx('unlock');save();UI.render()}},
claimDaily(){if(S.daily.last===dayKey())return;const y=dayKey(new Date(Date.now()-864e5));S.daily.streak=S.daily.last===y?S.daily.streak+1:1;S.daily.last=dayKey();const d=DAILY[(S.daily.streak-1)%7];let t='';if(d.c){S.coins+=d.c;t+='🪙 '+d.c+' '}if(d.g){S.gems+=d.g;t+='💎 '+d.g+' '}if(d.chest){S.chests[d.chest]=(S.chests[d.chest]||0)+1;t+=(d.chest==='gold'?'🥇':'🎁')+' chest'}AU.sfx('chest');save();UI.render();UI.modal(`<div class="mbox"><h2>Daily reward!</h2><div class="reward">${t}</div><button class="btn big" data-a="closeModal">Nice</button></div>`)},
claimWeekly(d){const g=S.weekly.goals[+d.i],p=WEEKLY_POOL[g.i];if(g.p>=p.n&&!g.claimed){g.claimed=true;S.gems+=p.g;AU.sfx('unlock');save();UI.render()}},
claimAch(d){const a=ACHS.find(x=>x.id===d.id);if(!a||achProgress(a.k)<a.tgt||(S.ach[a.id]&&S.ach[a.id].claimed))return;S.ach[a.id]={claimed:true};if(a.rw.c)S.coins+=a.rw.c;if(a.rw.g)S.gems+=a.rw.g;AU.sfx('unlock');save();UI.render()},
tog(d,b){S.set[d.k]=b.checked;UI.applySettings();if(d.k==='reduce'&&b.checked)S.set.shake=false;saveSoon();if(UI.cur==='settings')UI.render()},
quality(d){S.set.quality=d.id;GFX.setQuality();if(WLD.w)WLD.setWorld(WLD.w,GM.PL.z);saveSoon();UI.render()},
replayTut(){S.tutorial=false;S.selMode='classic';save();UI.toast('Tutorial will play in your next Classic run')},
exportSave(){const b=$('saveBox');b.value=btoa(unescape(encodeURIComponent(JSON.stringify(S))));b.select()},
importSave(){try{const b=$('saveBox').value.trim();const o=JSON.parse(decodeURIComponent(escape(atob(b))));S=mergeDeep(defSave(),o);initMissions();save();UI.applySettings();GFX.setQuality();buildPlayer();UI.render();UI.toast('Save imported')}catch(e){UI.toast('Invalid save code')}},
resetSave(){if(!UI.confirmReset){UI.confirmReset=true;UI.render();setTimeout(()=>{UI.confirmReset=false;UI.cur==='settings'&&UI.render()},3000);return}UI.confirmReset=false;S=defSave();initMissions();save();UI.applySettings();buildPlayer();buildPetMesh();enterMenuWorld(curWorld());UI.render();UI.toast('Progress reset')},
resume(){resumeFromPause()},restart(){UI.hideModal();GM.state='run';AU.resume();UI.transition(()=>startRun(R.mode))},quit(){UI.hideModal();AU.resume();backToMenu()},
again(){UI.hideModal();UI.transition(()=>startRun(R.mode))},quitShop(){UI.hideModal();backToMenu();UI.tab.shop='chests';UI.showScreen('shop')},
loginProf(d){const p=d.id==='guest'?GUEST:PROF.list.find(x=>x.id===d.id);if(!p)return;if(p.pin){UI.loginSel=p.id;UI.loginErr='';UI.render();const i=$('pinIn');i&&i.focus();return}enterProfile(p)},
async loginPin(d){const p=PROF.list.find(x=>x.id===d.id),v=($('pinIn').value||'').trim();if(!p)return;if(await pinHash(p.id,v)===p.pin){UI.loginSel=null;UI.loginErr='';enterProfile(p)}else{UI.loginErr='Wrong PIN — try again';UI.render()}},
async createProf(){const name=($('newName').value||'').replace(/[^\w \-]/g,'').trim().slice(0,16),pin=($('newPin').value||'').trim();
 if(name.length<2){UI.loginErr='Pick a name with at least 2 characters';return UI.render()}if(pin&&!/^\d{4}$/.test(pin)){UI.loginErr='PIN must be exactly 4 digits (or leave it empty)';return UI.render()}
 if(PROF.list.some(p=>p.name.toLowerCase()===name.toLowerCase())){UI.loginErr='That name is already taken on this device';return UI.render()}
 const id='p'+Date.now().toString(36),p={id,name,key:'tdash_p_'+id,pin:pin?await pinHash(id,pin):null};PROF.list.push(p);saveProfiles();UI.loginErr='';enterProfile(p,true)},
delProf(d){if(UI.delSel!==d.id){UI.delSel=d.id;UI.render();setTimeout(()=>{UI.delSel=null;UI.cur==='login'&&UI.render()},3000);return}const p=PROF.list.find(x=>x.id===d.id);if(p){try{localStorage.removeItem(p.key)}catch(e){}delete memSaves[p.key];PROF.list=PROF.list.filter(x=>x!==p);if(PROF.last===p.id)PROF.last=null;saveProfiles()}UI.delSel=null;UI.render()},
loginGuest(){enterProfile(GUEST)},
logout(){save();AU.stopMusic();backToMenu();hideAllScreens();showLogin()},
revive(){if(!revive())UI.toast('Not enough gems')},skipRevive(){clearInterval(UI.rvT);UI.hideModal();concludeRun()}};
function rollChest(type){const g=type==='gold',r=Math.random();let t='';
 const coins=n=>{S.coins+=n;return`🪙 ${fmt(n)} coins`},gems=n=>{S.gems+=n;return`💎 ${n} gems`};
 if(!g){if(r<.7)t=coins(ri(150,450));else if(r<.92)t=gems(ri(1,3));else{const o=TRAILS.filter(x=>x.id&&!S.trails.includes(x.id));if(o.length&&r<.97){const x=pick(o);S.trails.push(x.id);t='✨ New trail: '+x.n}else t=coins(ri(400,700))}}
 else{if(r<.45)t=coins(ri(600,1600));else if(r<.8)t=gems(ri(4,10));else if(r<.92){const o=CHARS.filter(c=>!S.chars[c.id]&&c.r<=2);if(o.length){const c=pick(o);S.chars[c.id]={lvl:1,cos:[0],cur:0};t='🧑 New character: '+esc(c.n)}else t=gems(8)}else{const o=PETS.filter(c=>!S.pets[c.id]&&c.r<=2);if(o.length){const c=pick(o);S.pets[c.id]={lvl:1,color:0,acc:[0],cur:0};t='🐾 New companion: '+esc(c.n)}else t=coins(2000)}}
 return t}
