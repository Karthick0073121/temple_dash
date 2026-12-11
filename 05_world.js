/* ============ WORLD: tiles, procedural rows, obstacles, coins, pickups, strikes ============ */
const TILE=30;
const OB={low:{hd:.6,y0:0,y1:1.0},high:{hd:.55,y0:1.0,y1:3.4},full:{hd:.7,y0:0,y1:3.6},pit:{hd:2.0,y0:0,y1:.35},blade:{hd:.35,y0:0,y1:1.9},fake:{hd:0,y0:0,y1:0}};
const texCache={},emojiTex={};
function trackTex(w){if(texCache[w.id])return texCache[w.id];const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');
 const css=(k,f=1)=>'#'+new THREE.Color(k).multiplyScalar(f).getHexString(),r=seeded(hashStr(w.id));x.fillStyle=css(w.track);x.fillRect(0,0,128,128);
 switch(w.steps){
  case'grass':for(let i=0;i<8;i++){x.fillStyle=css(w.track,.85+r()*.3);x.fillRect(i*16+1,0,14,128)}for(let j=0;j<14;j++){x.fillStyle=css(w.track,.65);x.fillRect(Math.floor(r()*8)*16,Math.floor(r()*128),16,2)}break;
  case'sand':for(let j=0;j<40;j++){x.strokeStyle=css(w.track,.9+r()*.25);x.lineWidth=1.5;x.beginPath();const y=r()*128;x.moveTo(0,y);x.bezierCurveTo(40,y+8,80,y-8,128,y);x.stroke()}break;
  case'ice':x.fillStyle=css(w.track,1.1);x.fillRect(0,0,128,128);x.strokeStyle='rgba(255,255,255,.6)';for(let j=0;j<10;j++){x.beginPath();let px=r()*128,py=r()*128;x.moveTo(px,py);for(let k=0;k<4;k++){px+=r()*30-15;py+=r()*30-15;x.lineTo(px,py)}x.stroke()}break;
  case'metal':x.strokeStyle=css(w.line);x.globalAlpha=.7;x.lineWidth=2;x.strokeRect(4,4,120,56);x.strokeRect(4,68,120,56);x.globalAlpha=.25;for(let k=0;k<5;k++)x.strokeRect(10+k*4,10+k*3,108-k*8,44-k*6);break;
  default:for(let row=0;row<8;row++)for(let col=0;col<4;col++){const off=row%2?16:0;x.fillStyle=css(w.track,.82+r()*.3);x.fillRect(col*32+off+1,row*16+1,30,14)}}
 x.globalAlpha=.45;x.fillStyle=css(w.line);x.fillRect(128*.35-1,0,2,128);x.fillRect(128*.65-1,0,2,128);x.fillRect(0,0,3,128);x.fillRect(125,0,3,128);
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,6);t.anisotropy=4;return texCache[w.id]=t}
function iconTex(ch){if(emojiTex[ch])return emojiTex[ch];const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');x.font='64px serif';x.textAlign='center';x.textBaseline='middle';x.fillText(ch,48,52);return emojiTex[ch]=new THREE.CanvasTexture(c)}

const WLD={tiles:[],pool:{},obs:[],picks:[],strikes:[],specials:[],tileTypes:{},nextTile:0,rowZ:0,safe:1,chunk:0,chunkType:'n',w:null,gFloor:null,gSide:null,coinList:[],imCoin:null,lastPower:0,rows:0,
 init(){const sc=GFX.scene;this.gFloor=new THREE.BoxGeometry(8,.6,TILE);this.gSide=new THREE.PlaneGeometry(60,TILE).rotateX(-PI/2);
  this.floorMat=new THREE.MeshLambertMaterial({color:0xffffff});this.sideMat=new THREE.MeshLambertMaterial({color:0x336633});
  // coins
  const cg=new THREE.CylinderGeometry(.34,.34,.09,14).rotateX(PI/2);this.imCoin=new THREE.InstancedMesh(cg,new THREE.MeshLambertMaterial({color:0xffcc22,emissive:0x8a5a00}),520);this.imCoin.frustumCulled=false;this.imCoin.count=0;sc.add(this.imCoin);
  // strike & decal assets
  this.warnMat=new THREE.MeshBasicMaterial({color:0xff2a2a,transparent:true,opacity:.35,depthWrite:false});this.warnGeo=new THREE.PlaneGeometry(2.4,6).rotateX(-PI/2);
  this.mkDecals();this.dm=new THREE.Object3D();
  this.shadow=new THREE.Mesh(new THREE.CircleGeometry(.55,14).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.35,depthWrite:false}));this.shadow.position.y=.03;sc.add(this.shadow)},
 mkDecals(){const mk=(ch,col)=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle=col;x.font='bold 50px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(ch,32,36);const t=new THREE.CanvasTexture(c);return new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,opacity:.9})};
  this.decalMat={low:mk('▲','#ffe04a'),high:mk('▼','#4af0ff'),full:mk('✖','#ff5a5a'),pit:mk('▲','#ffe04a'),blade:mk('✖','#ff5a5a')};this.decalGeo=new THREE.PlaneGeometry(1.4,1.4).rotateX(-PI/2)},
 get(n){const p=this.pool[n]||(this.pool[n]=[]);let o=p.pop();if(!o){o=n.startsWith('orb:')?this.makeOrb(n.slice(4)):n.startsWith('portal:')?this.makePortal(n.slice(7)):makeProp(n);o.userData.pn=n;GFX.scene.add(o)}o.visible=true;o.scale.set(1,1,1);o.rotation.set(0,0,0);return o},
 free(o){if(!o)return;o.visible=false;(this.pool[o.userData.pn]||(this.pool[o.userData.pn]=[])).push(o)},
 makeOrb(pid){const pw=POWERS.find(p=>p.id===pid),g=new THREE.Group(),pg=propGeo('orb');g.add(new THREE.Mesh(pg.glow,new THREE.MeshBasicMaterial({vertexColors:true,color:pw.col,transparent:true,opacity:.75})));
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:iconTex(pw.ic),depthWrite:false}));s.scale.set(1.1,1.1,1);s.position.y=.05;g.add(s);return g},
 makePortal(id){const w=WORLDS.find(x=>x.id===id),g=new THREE.Group(),m=new THREE.Mesh(propGeo('portal').glow,new THREE.MeshBasicMaterial({vertexColors:true,color:w.accent,transparent:true,opacity:.85,depthWrite:false}));m.scale.set(.3,.55,.3);g.add(m);
  const c=document.createElement('canvas');c.width=320;c.height=96;const x=c.getContext('2d');x.fillStyle='rgba(0,0,0,.6)';x.beginPath();x.roundRect?x.roundRect(4,4,312,88,20):x.rect(4,4,312,88);x.fill();x.fillStyle='#fff';x.font='bold 34px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(w.ic+' '+w.n,160,50,296);
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthWrite:false,fog:false}));sp.scale.set(3.4,1.02,1);sp.position.y=4.2;g.add(sp);return g},
 /* world switch */
 setWorld(w,pz){this.w=w;this.clearAll();this.floorMat.map=trackTex(w);this.floorMat.needsUpdate=true;this.sideMat.color.setHex(w.ground);
  this.nextTile=Math.floor(-pz/TILE)-2;this.tileTypes={};this.chunk=0;this.chunkType='n';this.startTile=this.nextTile;this.rowZ=pz-(R.tut?80:50);this.safe=1;this.rows=0;GFX.setWorld(w)},
 clearAll(){this.tiles.forEach(t=>this.freeTile(t));this.tiles=[];this.obs.forEach(o=>this.freeObs(o));this.obs=[];this.picks.forEach(p=>this.free(p.mesh));this.picks=[];this.strikes.forEach(s=>this.freeStrike(s));this.strikes=[];this.specials.forEach(s=>{this.free(s.mesh);s.door&&this.free(s.door)});this.specials=[];this.coinList=[];this.imCoin.count=0;this.tilePool=this.tilePool||[]},
 freeObs(o){this.free(o.mesh);if(o.decal)o.decal.visible=false;if(o.decal){this.decals.push(o.decal);o.decal=null}},
 decals:[],
 freeStrike(s){s.warn.visible=false;this.warnPool.push(s.warn);if(s.fall){this.free(s.fall)}},
 warnPool:[],
 /* tiles */
 tileType(i){if(this.tileTypes[i])return this.tileTypes[i];if(i-this.startTile<4)return this.tileTypes[i]='n';
  if(this.chunk<=0){const r=rnd();this.chunkType=r<.64?'n':r<.82?'b':'t';this.chunk=this.chunkType==='n'?ri(3,7):ri(2,4)}this.chunk--;return this.tileTypes[i]=this.chunkType},
 addTile(){const i=this.nextTile++,type=this.tileType(i);let t=(this.tilePool||(this.tilePool=[])).pop();
  if(!t){const g=new THREE.Group(),f=new THREE.Mesh(this.gFloor,this.floorMat);f.position.y=-.3;f.receiveShadow=true;const sl=new THREE.Mesh(this.gSide,this.sideMat),sr=new THREE.Mesh(this.gSide,this.sideMat);sl.position.set(-34,-.5,0);sr.position.set(34,-.5,0);sl.receiveShadow=sr.receiveShadow=true;g.add(f,sl,sr);GFX.scene.add(g);t={g,sl,sr,decor:[]}}
  t.i=i;t.type=type;t.g.visible=true;t.g.position.set(0,0,-(i*TILE+TILE/2));t.sl.visible=t.sr.visible=type!=='b';const sd=this.w.side;t.sl.scale.x=t.sr.scale.x=sd;t.sl.position.x=-(4+30*sd);t.sr.position.x=4+30*sd;
  const zc=t.g.position.z;t.ex=[];if(type==='b'){const m=this.get(this.w.id+'.bridge');m.position.set(0,0,zc);t.ex.push(m)}else if(type==='t'){const m=this.get(this.w.id+'.tunnel');m.position.set(0,0,zc);t.ex.push(m)}
  // decor
  const w=this.w,q=GFX.q,n=type==='b'?0:q.decor,xr=Math.max(2,Math.min(16*q.far,60*w.side-5-6.5));
  for(let s=-1;s<=1;s+=2){for(let k=0;k<n;k++){const r=rnd(),nm=w.id+(r<.3?'.d1':r<.62?'.d2':'.d3'),o=this.get(nm),sc=.8+rnd()*.6;o.position.set(s*(6.5+rnd()*rnd()*xr),0,zc+rr(-14,14));o.rotation.y=rnd()*TAU;o.scale.setScalar(sc);t.decor.push(o)}
   if(type!=='t'){for(let k=0;k<2;k++){const o=this.get(w.id+'.lamp');o.position.set(s*4.9,type==='b'?.8:0,zc-7+k*14);o.rotation.y=s>0?PI:0;t.decor.push(o)}}}
  this.tiles.push(t);return t},
 freeTile(t){t.g.visible=false;t.decor.forEach(o=>this.free(o));t.decor=[];(t.ex||[]).forEach(o=>this.free(o));t.ex=[];(this.tilePool||(this.tilePool=[])).push(t)},
 /* helpers */
 tileTypeAt(z){return this.tileTypes[Math.floor(-z/TILE)]||'n'},
 addObs(k,lane,z){const w=this.w;let m;if(k==='pit'){m=this.get('pit');m.scale.z=.8}else if(k==='fake'){m=this.get('secret')}else m=this.get(w.id+'.'+k);
  m.position.set(LANES[lane],0,z);const d=OB[k],o={k,lane,x:LANES[lane],bx:LANES[lane],z,hw:1.0,hd:d.hd,y0:d.y0,y1:d.y1,mesh:m,near:false,ph:rnd()*TAU,amp:.8};
  if(S.set.markers&&d.hd>0){const dc=this.decals.pop()||new THREE.Mesh(this.decalGeo,this.decalMat.low);dc.material=this.decalMat[k]||this.decalMat.full;dc.position.set(LANES[lane],.07,z+6);dc.visible=true;if(!dc.parent)GFX.scene.add(dc);o.decal=dc}
  this.obs.push(o);return o},
 addCoin(x,y,z,v=1){if(this.coinList.length>=520)return;this.coinList.push({x,y,z,v,ph:rnd()*TAU,mag:false})},
 addPick(kind,x,y,z,data){let nm;switch(kind){case'power':nm='orb:'+data;break;case'chest':nm=data==='gold'?'gchest':'chest';break;case'pad':nm='padFx';break;default:nm=kind}
  const m=this.get(nm);m.position.set(x,y,z);const p={kind,x,y,z,data,mesh:m,ph:rnd()*TAU};this.picks.push(p);return p},
 /* strikes: telegraphed hazards (monster attacks & world hazards) */
 laneFree(z,lane){return!this.obs.some(o=>o.hd>0&&o.k!=='pit'&&o.lane===lane&&Math.abs(o.z-z)<9)},
 addStrike(type,lane,z,warn=1.15){const V={lava:['sph',[1,1,1],0xff6a1a,1,1],pound:['box',[2.2,2.2,2.2],0x555560,0,1],burst:['cone',[1.3,3,1.3],0xc9a35f,0,-1],ice:['cone',[1.1,3,1.1],0xaaf0ff,0,1],scream:['cyl',[1,6,1],0xc8c8ff,1,-1],tentacle:['cyl',[.55,5,.55],0x7a3aa0,0,-1],stomp:['box',[2,3,2],0x9a8a6a,0,1],laser:['cyl',[.35,18,.35],0xff2a2a,1,0],pillar:['cyl',[.9,5,.9],0xb0a58a,0,1]}[type]||['sph',[1,1,1],0xff6a1a,1,1];
  const w=this.warnPool.pop()||new THREE.Mesh(this.warnGeo,this.warnMat);w.position.set(LANES[lane],.08,z);w.visible=true;if(!w.parent)GFX.scene.add(w);
  const key='st:'+type,s={type,lane,x:LANES[lane],z,t:warn,T:warn,warn:w,V,hit:false,done:false,life:.5};
  const p=this.pool[key]||(this.pool[key]=[]);let f=p.pop();if(!f){const m=new THREE.Mesh(GEO[V[0]],V[3]?bas(V[2]):lamb(V[2]));m.scale.set(...V[1]);f=new THREE.Group();f.add(m);f.userData.pn=key;GFX.scene.add(f)}f.visible=false;s.fall=f;this.strikes.push(s);AU.sfx('warn');return s},
 /* generation */
 ensure(pz){const far=Math.max(110,150*GFX.q.far);while(-(this.nextTile*TILE)>pz-far-TILE)this.addTile();
  while(this.rowZ>pz-far+10)this.addRow();
  // recycle behind
  for(let i=this.tiles.length-1;i>=0;i--){const t=this.tiles[i];if(t.g.position.z>pz+TILE+26){this.freeTile(t);this.tiles.splice(i,1)}}},
 diff(){let d=clamp(R.dist/3800,0,1);if(R.mode==='hardcore')d=clamp(d+.25,0,1);if(R.mode==='survival')d=clamp(d+.12,0,1);if(R.mode==='treasure')d*=.35;if(S.set.assist)d*=.7;if(R.mode==='multi')d=clamp(.25+R.dist/6000,0,.7);return d},
 addRow(){if(R.menu){this.rowZ-=40;return}const z=this.rowZ,w=this.w,mods=w.mods;let sp=Math.max(16,R.speed*.95)+rr(0,6);if(R.boss&&R.boss.state==='chase')sp+=3;
  const d=this.diff(),tt=this.tileTypeAt(z);this.rows++;const prevSafe=this.safe;let s=prevSafe;if(rnd()<.55){s=clamp(s+(rnd()<.5?-1:1),0,2)}this.safe=s;
  // keep clear around special gates
  const gate=this.specials.find(g=>Math.abs(g.z-z)<26);
  const tut=R.tut&&R.tut.step<3;
  let kind='mixed';
  if(tut||gate||(R.bossIntermission&&rnd()<.6))kind='empty';
  else{const W2=[['empty',1.2-d],['mixed',4],['lowwall',d>.12?1.1:0],['highwall',d>.12?1:0],['pits',tt==='b'||d<.08?0:1.3],['blades',mods.movers*5*(d>.05?1:.3)],['secret',tt==='t'||R.mode==='time'?0:.55],['pad',mods.pads&&tt!=='t'?.9:0]];
   let tot=0;W2.forEach(a=>tot+=Math.max(0,a[1]));let r=rnd()*tot;for(const a of W2){r-=Math.max(0,a[1]);if(r<=0){kind=a[0];break}}}
  const pObs=clamp(.4+.45*d,0,.92)*(R.mode==='treasure'?.5:1);
  const pick3=()=>{const r=rnd();return r<.46?'full':r<.74?'low':'high'};
  let safeObst=null;
  if(kind==='mixed'){for(let l=0;l<3;l++){if(l===s)continue;if(rnd()<pObs)this.addObs(tt==='b'&&rnd()<.4?'low':pick3(),l,z)}
   if(rnd()<.22*(.4+d)){safeObst=rnd()<.6?'low':'high';this.addObs(safeObst,s,z)}}
  else if(kind==='lowwall'){for(let l=0;l<3;l++)this.addObs('low',l,z);safeObst='low'}
  else if(kind==='highwall'){for(let l=0;l<3;l++)this.addObs('high',l,z);safeObst='high'}
  else if(kind==='pits'){for(let l=0;l<3;l++)if(l!==s||rnd()<.3)this.addObs('pit',l,z);safeObst='pit';if(rnd()<.4){const l2=(s+1+ri(0,1))%3;/*already pit*/}}
  else if(kind==='blades'){for(let l=0;l<3;l++)if(l!==s&&(rnd()<.8))this.addObs('blade',l,z)}
  else if(kind==='secret'){let l=(s+1+ri(0,1))%3;this.addObs('fake',l,z);
   for(let k=0;k<4;k++)for(let c=-1;c<=1;c+=2)this.addCoin(LANES[l]+c*.5,.9,z-3-k*1.6);this.addPick(rnd()<.5?'gem':'chest',LANES[l],.9,z-10,rnd()<.2?'gold':'wood');const l3=3-l-s;if(rnd()<.6)this.addObs(pick3(),l3,z)}
  else if(kind==='pad'){this.addPick('pad',LANES[s],.05,z)}
  // ----- coin guides between previous row and this one
  const zp=z+sp,xa=LANES[prevSafe],xb=LANES[s];
  if(R.mode==='treasure'){for(let l=0;l<3;l++)for(let k=0;k<9;k++)if(l===s||rnd()<.6)this.addCoin(LANES[l],.9,zp-2-k*(sp-4)/9)}
  else if(R.mode!=='survival'||rnd()<.6){const n=Math.max(5,Math.floor((sp-4)/2)),pat=rnd();
   for(let k=0;k<n;k++){const u=k/(n-1),zz=zp-2-u*(sp-5);let x=lerp(xa,xb,clamp((u-.25)/.5,0,1)),y=.9;
    if(pat<.18){x=lerp(xa,xb,clamp((u-.25)/.5,0,1))+Math.sin(u*TAU*2)*.9}
    else if(pat<.34&&u>.3&&u<.7){y=.9+Math.sin((u-.3)/.4*PI)*1.6}
    if(u>.78&&safeObst==='low'){y=.9+Math.sin((u-.78)/.22*PI)*1.2}
    this.addCoin(x,y,zz)}}
  // ----- pickups
  const free=[0,1,2].filter(l=>l!==s&&!this.obs.some(o=>o.lane===l&&Math.abs(o.z-z)<2&&o.hd>0));
  const luck=R.luck||0;
  if(!tut&&this.rows>3){
   if(rnd()<(.055+(this.rows-this.lastPower>16?.08:0))*(1+luck)&&(R.mode!=='time'||true)){this.lastPower=this.rows;this.addPick('power',LANES[s],1.3,z+sp*.5,this.pickPower())}
   if(rnd()<.05*(1+(R.gemB||0))+(R.mode==='treasure'?.12:0))this.addPick('gem',LANES[s],1,z+sp*.35);
   if(free.length&&rnd()<(R.mode==='treasure'?.16:.03))this.addPick('chest',LANES[pick(free)],.3,z+rr(-4,4),rnd()<.12?'gold':'wood');
   if(R.dist>250&&rnd()<.016)this.addPick('relic',LANES[s],1.1,z+sp*.6);
   if(R.mode==='survival'&&rnd()<.08)this.addPick('heart',LANES[s],1,z+sp*.55);
   if((R.mode==='time'||R.mode==='treasure')&&rnd()<.12)this.addPick('clock',LANES[s],1,z+sp*.55)}
  this.rowZ-=sp},
 pickPower(){const w=POWERS.map(p=>p.w);let t=w.reduce((a,b)=>a+b,0),r=rnd()*t;for(let i=0;i<POWERS.length;i++){r-=w[i];if(r<=0)return POWERS[i].id}return'magnet'},
 /* per-frame */
 update(dt,pz,t){
  // obstacles
  for(let i=this.obs.length-1;i>=0;i--){const o=this.obs[i];if(o.z>pz+14){this.freeObs(o);this.obs.splice(i,1);continue}
   if(o.k==='blade'){o.x=o.bx+Math.sin(t*2.2+o.ph)*o.amp;o.mesh.position.x=o.x;o.mesh.rotation.z=Math.sin(t*4.4+o.ph)*.12}
   if(o.decal){o.decal.material=this.decalMat[o.k]||this.decalMat.full;o.decal.position.z=o.z+5.5;o.decal.scale.setScalar(.9+.15*Math.sin(t*8));if(o.z>pz+6)o.decal.visible=false}}
  // coins
  const L=this.coinList,dm=this.dm;let n=0;for(let i=L.length-1;i>=0;i--){const c=L[i];if(c.z>pz+12){L[i]=L[L.length-1];L.pop()}}
  for(let i=0;i<L.length;i++){const c=L[i];dm.position.set(c.x,c.y+Math.sin(t*3+c.ph)*.08,c.z);dm.rotation.set(0,t*3+c.ph,0);dm.scale.setScalar(c.v>1?1.25:1);dm.updateMatrix();this.imCoin.setMatrixAt(n++,dm.matrix)}
  this.imCoin.count=n;this.imCoin.instanceMatrix.needsUpdate=true;
  // pickups
  for(let i=this.picks.length-1;i>=0;i--){const p=this.picks[i];if(p.z>pz+12){this.free(p.mesh);this.picks.splice(i,1);continue}
   if(p.kind!=='pad'){p.mesh.position.y=p.y+Math.sin(t*3+p.ph)*.18;p.mesh.rotation.y=t*2}}
  // specials (gates/portals)
  for(let i=this.specials.length-1;i>=0;i--){const s=this.specials[i];if(s.kind==='portal'){const m=s.mesh.children[0];m.scale.y=.55*(1+.05*Math.sin(t*4));m.rotation.z=Math.sin(t*1.5)*.05}if(s.door&&s.closing){s.dt=Math.min(1,(s.dt||0)+dt*1.5);s.door.position.y=lerp(9,0,s.dt)}if(s.z>pz+30&&!s.closing){this.free(s.mesh);s.door&&this.free(s.door);this.specials.splice(i,1)}else if(s.z>pz+60){this.free(s.mesh);s.door&&this.free(s.door);this.specials.splice(i,1)}}
  // strikes
  for(let i=this.strikes.length-1;i>=0;i--){const s=this.strikes[i];s.t-=dt;const V=s.V;
   if(!s.done){s.warn.material===this.warnMat&&0;s.warn.scale.set(1,1,1);const f=clamp(s.t/s.T,0,1);this.warnMat.opacity=.25+.3*Math.abs(Math.sin(t*12));
    const e=1-clamp(s.t/.5,0,1);const f2=s.fall;f2.visible=s.t<.55;if(f2.visible){const h=V[1][1]*(V[0]==='cone'?.5:V[0]==='cyl'?.5:.5);const y=V[4]===1?lerp(16,h,e*e):V[4]===-1?lerp(-h*1.3,h,e):h;f2.position.set(s.x,y,s.z);}
    if(s.t<=0){s.done=true;s.life=.45;GFX.burst(s.x,.6,s.z,V[2],14,6,.6);if(s.onImpact)s.onImpact(s)}}
   else{s.life-=dt;s.warn.visible=false;if(s.life<=0){this.freeStrike(s);this.strikes.splice(i,1)}}}
 },
 pickLaneSafe(targetLane,z){// choose lane for a strike so there is still a free lane elsewhere
  const order=[targetLane,...[0,1,2].filter(l=>l!==targetLane).sort(()=>rnd()-.5)];
  for(const l of order){const others=[0,1,2].filter(k=>k!==l&&this.laneFree(z,k));if(others.length)return l}return -1}};
