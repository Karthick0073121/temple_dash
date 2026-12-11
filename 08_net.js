/* ============ NET: optional global leaderboard (db) + live race presence (room) ============ */
const Net={db:null,room:null,uid:null,peers:[],lb:{},pt:0,
async init(){if(!window.claude||!claude.use)return;
 const t=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r(null),ms))]);
 try{const u=await t(claude.use('user'),15000);if(u)this.uid=await u.id()}catch(e){}
 try{this.db=await t(claude.use('db'),15000)}catch(e){}
 try{this.room=await t(claude.use('room'),15000);if(this.room)this.room.onPeers(ch=>this.onPeers(ch),()=>{this.room=null})}catch(e){}
 if(UI.cur==='leaderboard')this.fetch(UI.lbMode);if(UI.cur==='login')UI.render()},
onPeers(ch){const out=[];for(const p of ch.peers){if(p.isMe||p.kind!=='viewer')continue;const q=p.presence;if(!q||q.g!=='tdash'||q.m!=='race')continue;
  const d=+q.d,l=+q.l;if(!isFinite(d)||!isFinite(l))continue;out.push({id:p.peer,name:String(q.n||'Player').replace(/[^\w \-]/g,'').slice(0,16)||'Player',d:clamp(d,0,3e5),l:clamp(Math.round(l),0,2),c:CHARS.some(c=>c.id===q.c)?q.c:'kai'})}
 this.peers=out},
sendPresence(){if(!this.room||!R||R.mode!=='multi')return;const n=performance.now();if(n-this.pt<200)return;this.pt=n;try{this.room.presence({g:'tdash',m:'race',n:S.name,d:Math.floor(R.dist),l:GM.PL.lane,c:S.selChar}).catch(()=>{})}catch(e){}},
clearPresence(){if(this.room)try{this.room.presence({m:null,d:null}).catch(()=>{})}catch(e){}},
cloudDoc(){return this.db.collection('data/users/'+this.uid).doc('save')},
async cloudLoad(){if(!this.db||!this.uid)return null;try{const snap=await Promise.race([this.cloudDoc().get(),new Promise((_,j)=>setTimeout(()=>j(0),8000))]);if(snap.exists){const d=snap.data();if(d&&typeof d.json==='string')return{json:d.json,ts:+d.ts||0}}}catch(e){}return null},
cloudPushSoon(){if(!this.db||!this.uid)return;clearTimeout(this.cpt);this.cpt=setTimeout(()=>{try{this.cloudDoc().set({json:JSON.stringify(S),ts:S.ts||Date.now()}).then(()=>{this.cloudOk=Date.now()}).catch(()=>{})}catch(e){}},4000)},
async submit(mode,score){if(!this.db||!this.uid||!(score>0))return;S.netBest=S.netBest||{};if(score<=(S.netBest[mode]||0))return;
 try{await this.db.collection('lb_'+mode).doc(this.uid).set({name:S.name.slice(0,16),score:Math.floor(score),world:R.world,char:S.selChar,ts:Date.now()});S.netBest[mode]=score;saveSoon()}catch(e){}},
async fetch(mode){if(!this.db){this.lb[mode]=null;if(UI.cur==='leaderboard')UI.render();return}
 try{const snap=await Promise.race([this.db.collection('lb_'+mode).orderBy('score','desc').limit(15).get(),new Promise((_,j)=>setTimeout(()=>j(0),10000))]);
  this.lb[mode]=snap.docs.map(d=>({id:d.id,...d.data()}))}catch(e){this.lb[mode]=null}
 if(UI.cur==='leaderboard')UI.render()}};
