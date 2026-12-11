/* ============ GRAPHICS ============ */
// part DSL -> merged vertex-coloured geometry (one draw call per prop)
const bx=(w,h,d,x,y,z,c,rx=0,ry=0,rz=0)=>({t:0,a:[w,h,d],x,y,z,c,rx,ry,rz});
const cy=(rt,rb,h,x,y,z,c,rx=0,ry=0,rz=0,sg=8)=>({t:1,a:[rt,rb,h,sg],x,y,z,c,rx,ry,rz});
const cn=(r,h,x,y,z,c,sg=6,rx=0,ry=0,rz=0)=>cy(0,r,h,x,y,z,c,rx,ry,rz,sg);
const sp=(r,x,y,z,c,sx=1,sy=1,sz=1)=>({t:2,a:[r],x,y,z,c,sx,sy,sz});
const gl=p=>(p.g=1,p);
function buildGeo(parts){
 const pos=[],nor=[],col=[],idx=[];let off=0;const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),s=new THREE.Vector3(),p=new THREE.Vector3(),nm=new THREE.Matrix3(),v=new THREE.Vector3(),c=new THREE.Color();
 parts.forEach((pt,k)=>{let g;if(pt.t===0)g=new THREE.BoxGeometry(pt.a[0],pt.a[1],pt.a[2]);else if(pt.t===1)g=new THREE.CylinderGeometry(pt.a[0],pt.a[1],pt.a[2],pt.a[3],1);else g=new THREE.SphereGeometry(pt.a[0],8,6);
  e.set(pt.rx||0,pt.ry||0,pt.rz||0);q.setFromEuler(e);p.set(pt.x,pt.y,pt.z);s.set(pt.sx||1,pt.sy||1,pt.sz||1);m.compose(p,q,s);nm.getNormalMatrix(m);
  c.set(pt.c);const j=pt.g?1:.92+.14*(((k*37)%11)/10);const P=g.attributes.position,N=g.attributes.normal;
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m);pos.push(v.x,v.y,v.z);v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();nor.push(v.x,v.y,v.z);col.push(c.r*j,c.g*j,c.b*j)}
  const ix=g.index.array;for(let i=0;i<ix.length;i++)idx.push(ix[i]+off);off+=P.count;g.dispose()});
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));G.setAttribute('color',new THREE.Float32BufferAttribute(col,3));G.setIndex(idx);G.computeBoundingSphere();return G}
const PROPS={}, propCache={};
function propGeo(n){if(!propCache[n]){const parts=PROPS[n]();const l=parts.filter(p=>!p.g),g=parts.filter(p=>p.g);propCache[n]={lit:l.length?buildGeo(l):null,glow:g.length?buildGeo(g):null}}return propCache[n]}
let MAT={};
function makeProp(n){const pg=propGeo(n),grp=new THREE.Group();if(pg.lit){const m=new THREE.Mesh(pg.lit,MAT.lit);m.castShadow=true;grp.add(m)}if(pg.glow)grp.add(new THREE.Mesh(pg.glow,MAT.glow));return grp}

const QUAL={low:{pr:1,shadow:false,decor:4,weather:.3,tiles:6,far:.7,aa:false,fx:.5},medium:{pr:1.5,shadow:false,decor:8,weather:.6,tiles:8,far:.9,aa:true,fx:.8},high:{pr:2,shadow:true,decor:13,weather:1,tiles:10,far:1,aa:true,fx:1}};
const IS_MOBILE=/Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent)||('ontouchstart' in window&&innerWidth<900);
function qualityKey(){const q=S.set.quality;if(q&&q!=='auto')return q;if(IS_MOBILE)return(navigator.hardwareConcurrency||4)<=4?'low':'medium';return(navigator.hardwareConcurrency||4)<=4?'medium':'high'}

const GFX={r:null,scene:null,cam:null,hemi:null,sun:null,accent:null,sky:null,stars:null,sunS:null,moonS:null,liquid:null,q:null,prScale:1,qk:'medium',tod:.2,flash:0,lightning:0,
 init(){const cv=$('gl');const qk=this.qk=qualityKey(),q=this.q=QUAL[qk];
  const r=this.r=new THREE.WebGLRenderer({canvas:cv,antialias:q.aa,powerPreference:'high-performance'});r.setClearColor(0x8ab8d8);
  r.shadowMap.enabled=q.shadow;r.shadowMap.type=THREE.PCFShadowMap;
  const sc=this.scene=new THREE.Scene();sc.fog=new THREE.Fog(0x8ab8d8,30,170);
  this.cam=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.3,800);
  MAT.lit=new THREE.MeshLambertMaterial({vertexColors:true});MAT.glow=new THREE.MeshBasicMaterial({vertexColors:true});
  this.hemi=new THREE.HemisphereLight(0xcfe8ff,0x446644,.8);sc.add(this.hemi);
  this.sun=new THREE.DirectionalLight(0xffffff,.9);this.sun.position.set(20,40,10);sc.add(this.sun,this.sun.target);
  this.sun.castShadow=true;const sh=this.sun.shadow;sh.mapSize.set(1024,1024);sh.camera.left=-16;sh.camera.right=16;sh.camera.top=22;sh.camera.bottom=-22;sh.camera.near=1;sh.camera.far=120;sh.bias=-.0008;
  this.accent=new THREE.PointLight(0xffffff,.6,34);sc.add(this.accent);
  // sky dome
  this.skyMat=new THREE.ShaderMaterial({uniforms:{top:{value:new THREE.Color()},bot:{value:new THREE.Color()}},side:THREE.BackSide,depthWrite:false,fog:false,
   vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'uniform vec3 top,bot;varying vec3 vP;void main(){float h=clamp(normalize(vP).y*1.5+.12,0.,1.);gl_FragColor=vec4(mix(bot,top,pow(h,.65)),1.);}'});
  this.sky=new THREE.Mesh(new THREE.SphereGeometry(500,16,10),this.skyMat);this.sky.renderOrder=-10;this.sky.frustumCulled=false;sc.add(this.sky);
  // stars
  const sp2=[];for(let i=0;i<260;i++){const a=Math.random()*TAU,b=Math.acos(Math.random()*.95+.02);sp2.push(Math.sin(b)*Math.cos(a)*470,Math.cos(b)*470,Math.sin(b)*Math.sin(a)*470)}
  const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(sp2,3));
  this.stars=new THREE.Points(sg,new THREE.PointsMaterial({color:0xffffff,size:2.2,sizeAttenuation:false,transparent:true,opacity:0,fog:false,depthWrite:false}));this.stars.frustumCulled=false;sc.add(this.stars);
  const glowTex=(c1,c2)=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,c1);g.addColorStop(.35,c1);g.addColorStop(1,c2);x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)};
  this.sunS=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex('rgba(255,244,200,1)','rgba(255,200,100,0)'),fog:false,depthWrite:false,transparent:true}));this.sunS.scale.set(110,110,1);sc.add(this.sunS);
  this.moonS=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex('rgba(220,230,255,1)','rgba(150,170,255,0)'),fog:false,depthWrite:false,transparent:true}));this.moonS.scale.set(70,70,1);sc.add(this.moonS);
  // liquid
  const lg=new THREE.PlaneGeometry(220,420,44,84);lg.rotateX(-PI/2);
  this.liqMat=new THREE.ShaderMaterial({uniforms:{t:{value:0},wave:{value:.2},ca:{value:new THREE.Color()},cb:{value:new THREE.Color()},fogC:{value:new THREE.Color()},glow:{value:0},fogN:{value:30},fogF:{value:170}},
   vertexShader:'uniform float t,wave;varying vec3 vW;varying float vD;void main(){vec4 w=modelMatrix*vec4(position,1.);w.y+=(sin(w.x*.6+t*1.3)+sin(w.z*.45+t))*wave*.5;vW=w.xyz;vec4 mv=viewMatrix*w;vD=-mv.z;gl_Position=projectionMatrix*mv;}',
   fragmentShader:'uniform vec3 ca,cb,fogC;uniform float t,glow,fogN,fogF;varying vec3 vW;varying float vD;float h(vec2 p){return sin(p.x*1.3+t*.9)*sin(p.y*1.1-t*.7)+sin(p.x*2.7-t*1.2+p.y*1.7)*.5;}void main(){vec2 p=vW.xz*.3;float n=h(p)+h(p*2.3+7.)*.5;n=n*.33+.5;vec3 c=mix(ca,cb,smoothstep(.2,.85,n));if(glow>.5){c=mix(c,vec3(1.,.9,.35),smoothstep(.68,.95,n));c*=1.+.25*sin(t*2.+vW.z*.2);}else{c+=vec3(.14)*smoothstep(.78,.95,n);}float f=smoothstep(fogN,fogF,vD);gl_FragColor=vec4(mix(c,fogC,f),1.);}'});
  this.liquid=new THREE.Mesh(lg,this.liqMat);this.liquid.frustumCulled=false;sc.add(this.liquid);
  this.resize();
  this.initWeather();this.initFX();
  addEventListener('resize',()=>this.resize());},
resize(){const w=innerWidth,h=innerHeight;this.r.setPixelRatio(Math.min(devicePixelRatio||1,this.q.pr)*this.prScale);this.r.setSize(w,h,false);this.cam.aspect=w/h;this.cam.fov=w/h<.8?74:62;this.cam.updateProjectionMatrix()},
setQuality(){const qk=this.qk=qualityKey(),q=this.q=QUAL[qk];this.r.shadowMap.enabled=q.shadow;this.sun.castShadow=q.shadow;this.prScale=1;this.resize();this.scene.traverse(o=>{if(o.material&&o.material.needsUpdate!==undefined)o.material.needsUpdate=true});this.initWeather(true)},
/* weather */
initWeather(re){if(re&&this.wp){this.scene.remove(this.wp,this.wl)}const N=Math.floor(700*this.q.weather);this.WN=N;
  const mk=()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(N*3*2),3));return g};
  const pg=new THREE.BufferGeometry();this.wpos=new Float32Array(N*3);this.wvar=new Float32Array(N);for(let i=0;i<N;i++)this.wvar[i]=.6+Math.random()*.8;pg.setAttribute('position',new THREE.BufferAttribute(this.wpos,3));
  const tex=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),g=x.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'#fff');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,32,32);return new THREE.CanvasTexture(c)})();
  this.wp=new THREE.Points(pg,new THREE.PointsMaterial({size:.2,map:tex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.9}));this.wp.frustumCulled=false;
  const lg=new THREE.BufferGeometry();this.lpos=new Float32Array(N*6);lg.setAttribute('position',new THREE.BufferAttribute(this.lpos,3));
  this.wl=new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:0xaac8ff,transparent:true,opacity:.4,depthWrite:false}));this.wl.frustumCulled=false;this.scene.add(this.wp,this.wl);
  if(this.wtype)this.setWeather(this.wtype)},
setWeather(t){this.wtype=t;const P={rain:{l:1,c:0xaac8ff,v:[-2,-34,8],n:1},sand:{c:0xe8c98e,s:.28,v:[-18,-1,-5],n:.9},ash:{c:0xff7a2a,s:.2,v:[1,3.5,1],n:.6},snow:{c:0xffffff,s:.22,v:[-2,-4,2],n:.9},
  wisp:{c:0x9affc8,s:.5,v:[.5,.4,.5],n:.2},bubble:{c:0xbff6ff,s:.3,v:[0,2.6,0],n:.45},dust:{c:0xffd88a,s:.16,v:[2,.4,0],n:.45},data:{l:1,c:0x00f0ff,v:[0,-26,0],n:.5}}[t]||{n:0,c:0xffffff,v:[0,0,0]};
  this.wcfg=P;this.wn=Math.floor(this.WN*P.n);this.wl.visible=!!P.l;this.wp.visible=!P.l;if(P.l)this.wl.material.color.setHex(P.c);else{this.wp.material.color.setHex(P.c);this.wp.material.size=P.s}
  for(let i=0;i<this.WN;i++){this.wpos[i*3]=rr(-24,24);this.wpos[i*3+1]=rr(0,20);this.wpos[i*3+2]=rr(-60,25)}},
updWeather(dt,px,pz,reduce){const P=this.wcfg;if(!P)return;const n=reduce?Math.floor(this.wn*.4):this.wn,v=P.v,w=this.wvar;const wob=this.wtype==='wisp'?1:0;
  const bx=px,bz=pz-18;
  for(let i=0;i<n;i++){const k=i*3,vv=w[i];let x=this.wpos[k]+v[0]*vv*dt,y=this.wpos[k+1]+v[1]*vv*dt,z=this.wpos[k+2]+v[2]*vv*dt;
   if(wob){x+=Math.sin(performance.now()*.001+i)*dt*1.2;y+=Math.cos(performance.now()*.0013+i*1.7)*dt*.6}
   if(x<bx-25)x+=50;else if(x>bx+25)x-=50;if(z<bz-45)z+=90;else if(z>bz+45)z-=90;
   if(y<-1){y+=21}else if(y>21){y-=22}
   this.wpos[k]=x;this.wpos[k+1]=y;this.wpos[k+2]=z}
  if(P.l){for(let i=0;i<n;i++){const k=i*3,j=i*6,vv=w[i];this.lpos[j]=this.wpos[k];this.lpos[j+1]=this.wpos[k+1];this.lpos[j+2]=this.wpos[k+2];this.lpos[j+3]=this.wpos[k]-v[0]*vv*.02;this.lpos[j+4]=this.wpos[k+1]-v[1]*vv*.02;this.lpos[j+5]=this.wpos[k+2]-v[2]*vv*.02}
   this.wl.geometry.setDrawRange(0,n*2);this.wl.geometry.attributes.position.needsUpdate=true}
  else{this.wp.geometry.setDrawRange(0,n);this.wp.geometry.attributes.position.needsUpdate=true}},
/* particles (burst FX) */
initFX(){const N=this.FN=360;this.fpos=new Float32Array(N*3);this.fcol=new Float32Array(N*3);this.fvel=new Float32Array(N*3);this.flife=new Float32Array(N);this.fmax=new Float32Array(N);this.fc0=new Float32Array(N*3);this.fgrav=new Float32Array(N);this.fi=0;
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(this.fpos,3));g.setAttribute('color',new THREE.BufferAttribute(this.fcol,3));
  this.fx=new THREE.Points(g,new THREE.PointsMaterial({size:.34,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,map:this.wp.material.map}));this.fx.frustumCulled=false;this.scene.add(this.fx);
  for(let i=0;i<N;i++)this.fpos[i*3+1]=-999},
burst(x,y,z,col,n=12,sp=5,life=.6,grav=-6,up=1){if(S.set.reduce)n=Math.ceil(n*.4);n=Math.ceil(n*this.q.fx);const c=new THREE.Color(col);const cols=Array.isArray(col)?col.map(k=>new THREE.Color(k)):null;
  for(let j=0;j<n;j++){const i=this.fi=(this.fi+1)%this.FN,k=i*3,a=rnd()*TAU,b=rnd()*PI-PI/2,s=sp*(.3+rnd()*.7);
   this.fpos[k]=x;this.fpos[k+1]=y;this.fpos[k+2]=z;this.fvel[k]=Math.cos(a)*Math.cos(b)*s;this.fvel[k+1]=Math.abs(Math.sin(b))*s*up+rnd()*2;this.fvel[k+2]=Math.sin(a)*Math.cos(b)*s;
   const cc=cols?pick(cols):c;this.fc0[k]=cc.r;this.fc0[k+1]=cc.g;this.fc0[k+2]=cc.b;this.flife[i]=this.fmax[i]=life*(.6+rnd()*.6);this.fgrav[i]=grav}},
spawnTrail(x,y,z,cols){const i=this.fi=(this.fi+1)%this.FN,k=i*3,c=new THREE.Color(pick(cols));this.fpos[k]=x+rr(-.25,.25);this.fpos[k+1]=y+rr(0,1.4);this.fpos[k+2]=z+rr(0,.5);this.fvel[k]=rr(-.4,.4);this.fvel[k+1]=rr(-.2,.6);this.fvel[k+2]=rr(1,3);this.fc0[k]=c.r;this.fc0[k+1]=c.g;this.fc0[k+2]=c.b;this.flife[i]=this.fmax[i]=.55;this.fgrav[i]=0},
updFX(dt){for(let i=0;i<this.FN;i++){const l=this.flife[i];const k=i*3;if(l<=0){this.fcol[k]=this.fcol[k+1]=this.fcol[k+2]=0;continue}this.flife[i]=l-dt;const f=Math.max(0,l/this.fmax[i]);
   this.fvel[k+1]+=this.fgrav[i]*dt;this.fpos[k]+=this.fvel[k]*dt;this.fpos[k+1]+=this.fvel[k+1]*dt;this.fpos[k+2]+=this.fvel[k+2]*dt;this.fcol[k]=this.fc0[k]*f;this.fcol[k+1]=this.fc0[k+1]*f;this.fcol[k+2]=this.fc0[k+2]*f}
  this.fx.geometry.attributes.position.needsUpdate=true;this.fx.geometry.attributes.color.needsUpdate=true},
/* environment: day-night, fog, lights */
setWorld(w){this.w=w;const L=this.liqMat.uniforms;L.ca.value.setHex(w.liq.a);L.cb.value.setHex(w.liq.b);L.glow.value=w.liq.glow;L.wave.value=w.liq.wave;this.liquid.position.y=w.liq.y;this.setWeather(w.weather);this.storm=0;this.stormT=rr(8,16);this.tod=w.id==='haunted'?.8:w.id==='future'?.75:.15;
  this.tmpA=new THREE.Color();},
updEnv(dt,px,pz,speed){const w=this.w;if(!w)return;const cam=this.cam;this.tod=(this.tod+dt/170)%1;const raw=Math.sin(this.tod*TAU);let day=clamp((raw+.15)/.4,0,1);day=day*day*(3-2*day);const dF=lerp(w.tod[0],w.tod[1],day);
  const C=(h)=>new THREE.Color(h);const sd=this._c||(this._c={});
  const mix=(a,b,t,k)=>{const o=sd[k]||(sd[k]=new THREE.Color());o.setHex(a);return o.lerp(this.tmpA.setHex(b),t)};
  const top=mix(w.sky[2],w.sky[0],dF,'t'),bot=mix(w.sky[3],w.sky[1],dF,'b'),fogC=mix(w.fog[1],w.fog[0],dF,'f');
  // weather: storms (sand/snow) tighten fog
  this.stormT-=dt;if(this.stormT<=0){this.storm=this.storm>.5?0:1;this.stormT=this.storm?rr(7,12):rr(14,26);if(this.storm&&w.weather==='sand'&&this.onStorm)this.onStorm()}
  this.stormV=lerp(this.stormV||0,(w.weather==='sand'||w.weather==='snow')?this.storm:0,dt*.6);
  if(w.id==='haunted'||w.id==='future'||w.id==='sea'){/* constant mood */}
  this.skyMat.uniforms.top.value.copy(top);this.skyMat.uniforms.bot.value.copy(bot);
  // lightning
  if(w.id==='haunted'){this.lightning-=dt;if(this.lightning<-rr(6,14)){this.lightning=.25;if(this.cbThunder)setTimeout(()=>this.cbThunder(),rr(200,700))}}
  const fl=Math.max(0,this.lightning>0?this.lightning*3:0)*(S.set.reduce?.2:1)+this.flash;this.flash=Math.max(0,this.flash-dt*2.2);
  const fogMul=w.mods.fog*this.q.far*(1-.5*this.stormV);
  const sc=this.scene;sc.fog.color.copy(fogC);sc.fog.near=18*fogMul;sc.fog.far=(w.mods.fog<.7?120:175)*fogMul;this.r.setClearColor(fogC);
  const L=this.liqMat.uniforms;L.t.value+=dt;L.fogC.value.copy(fogC);L.fogN.value=sc.fog.near;L.fogF.value=sc.fog.far;
  this.hemi.color.copy(top).lerp(this.tmpA.setHex(0xffffff),.35);this.hemi.groundColor.setHex(w.ground).multiplyScalar(.6);this.hemi.intensity=.58+.4*dF+fl*1.5;
  const dir=new THREE.Vector3(Math.cos(this.tod*TAU)*.5+.3,Math.max(.25,raw*.9+.35),-.55);this.sun.position.set(px+dir.x*40,dir.y*45,pz+30+dir.z*20);this.sun.target.position.set(px,0,pz-6);
  this.sun.intensity=.18+.9*dF+fl;this.sun.color.setHex(0xffffff).lerp(this.tmpA.setHex(0xffb070),clamp(1-Math.abs(raw)*2.5,0,1)*.7);
  this.accent.color.setHex(w.accent);this.accent.intensity=.35+.9*(1-dF);this.accent.position.set(px,3,pz-3);
  this.sky.position.copy(cam.position);this.stars.position.copy(cam.position);const nf=Math.pow(1-dF,1.6);this.stars.material.opacity=nf;
  this.sunS.position.set(cam.position.x+Math.cos(this.tod*TAU)*180,raw*260+30,cam.position.z-380);this.sunS.material.opacity=clamp(raw*3+.4,0,1);
  this.moonS.position.set(cam.position.x-Math.cos(this.tod*TAU)*160,-raw*240+30,cam.position.z-380);this.moonS.material.opacity=clamp(-raw*3+.4,0,1)*(w.id==='ice'||w.id==='jungle'?.5:1);
  this.liquid.position.x=px;this.liquid.position.z=pz-100;
  this.dayF=dF;},
render(){this.r.render(this.scene,this.cam)}};
