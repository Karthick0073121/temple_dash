/* ============ MODELS: characters, pets, monsters ============ */
const GEO={};
function initGeo(){GEO.box=new THREE.BoxGeometry(1,1,1);GEO.sph=new THREE.SphereGeometry(1,12,9);GEO.cyl=new THREE.CylinderGeometry(1,1,1,10);GEO.cone=new THREE.ConeGeometry(1,1,8)}
const _lm={},_bm={};
const lamb=c=>_lm[c]||(_lm[c]=new THREE.MeshLambertMaterial({color:c}));
const bas=c=>_bm[c]||(_bm[c]=new THREE.MeshBasicMaterial({color:c}));
function mk(g,mat,sx,sy,sz,x,y,z,rx=0,ry=0,rz=0){const m=new THREE.Mesh(GEO[g],typeof mat==='number'?lamb(mat):mat);m.scale.set(sx,sy,sz);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=true;return m}
const E=(g,c,sx,sy,sz,x,y,z,rx,ry,rz)=>{const m=mk(g,bas(c),sx,sy,sz,x,y,z,rx,ry,rz);m.castShadow=false;return m};
function tintCol(c,mode){const k=new THREE.Color(c),h={};k.getHSL(h);
 if(mode===1){k.setHSL(h.h,h.s*.3,h.l*.45)}else if(mode===2){k.setHSL((h.h+.38)%1,1,Math.max(.5,h.l))}else if(mode===3){k.lerp(new THREE.Color(0xffc83a),.6).multiplyScalar(1.1)}return k.getHex()}

function buildChar(def,cos=0){
 const pal=def.pal.map((c,i)=>i===0||i===4?c:tintCol(c,cos)),[skin,shirt,pants,acc,hair]=pal,[bh,bw,bhd]=def.b;
 const root=new THREE.Group(),body=new THREE.Group();root.add(body);root.scale.set(bw,bh,bw);
 const R={root,body};
 const mkLeg=x=>{const p=new THREE.Group();p.position.set(x,.95,0);p.add(mk('box',pants,.24,.9,.28,0,-.42,0),mk('box',0x2a2a2a,.27,.16,.4,0,-.88,-.06));body.add(p);return p};
 R.legL=mkLeg(-.17);R.legR=mkLeg(.17);
 body.add(mk('box',shirt,.64,.74,.38,0,1.33,0),mk('box',acc,.66,.1,.4,0,.98,0));
 const mkArm=x=>{const p=new THREE.Group();p.position.set(x,1.62,0);p.add(mk('box',shirt,.18,.62,.2,0,-.3,0),mk('sph',skin,.11,.11,.11,0,-.66,0));body.add(p);return p};
 R.armL=mkArm(-.42);R.armR=mkArm(.42);
 const head=new THREE.Group();head.position.set(0,2.06,0);head.scale.setScalar(bhd*1.3);body.add(head);R.head=head;
 head.add(mk('sph',skin,.28,.3,.28,0,0,0));
 animeFace(head,def,hair);
 const hd=def.hat;
 if(hd==='cap'){head.add(mk('sph',acc,.3,.2,.3,0,.12,.0),mk('box',acc,.3,.04,.22,0,.1,-.3))}
 else if(hd==='hair'){head.add(mk('sph',hair,.3,.24,.3,0,.12,.03),mk('sph',hair,.12,.2,.12,0,-.05,.3))}
 else if(hd==='helmet'){head.add(mk('sph',acc,.33,.26,.33,0,.1,0),E('sph',0xfff2a0,.07,.07,.07,0,.2,-.32))}
 else if(hd==='hood'){head.add(mk('sph',shirt,.34,.34,.34,0,.03,.05),mk('cone',shirt,.2,.4,.2,0,.0,.36,PI/2.5))}
 else if(hd==='brim'){head.add(mk('cyl',hair,.52,.03,.52,0,.18,0),mk('cyl',hair,.26,.2,.26,0,.28,0),mk('cyl',acc,.27,.04,.27,0,.2,0))}
 else if(hd==='goggles'){head.add(mk('cyl',acc,.11,.06,.11,-.13,.17,-.24,PI/2),mk('cyl',acc,.11,.06,.11,.13,.17,-.24,PI/2),mk('box',0x333333,.6,.04,.5,0,.15,0),mk('sph',hair,.3,.22,.3,0,.12,.06))}
 else if(hd==='ears'){head.add(mk('cone',hair,.1,.3,.1,-.17,.38,0),mk('cone',hair,.1,.3,.1,.17,.38,0),mk('sph',hair,.3,.2,.3,0,.12,.04))}
 else if(hd==='fin'){head.add(mk('cone',acc,.06,.5,.2,0,.4,.05),mk('cone',acc,.06,.3,.16,-.28,.1,0,0,0,.8),mk('cone',acc,.06,.3,.16,.28,.1,0,0,0,-.8))}
 else if(hd==='crown'){head.add(mk('cyl',0xffd23a,.28,.14,.28,0,.3,0));for(let i=0;i<5;i++){const a=i/5*TAU;head.add(mk('cone',0xffd23a,.05,.16,.05,Math.cos(a)*.24,.46,Math.sin(a)*.24))}head.add(E('sph',0x4af0ff,.05,.05,.05,0,.3,-.28))}
 else if(hd==='visor'){head.add(E('box',acc,.5,.12,.1,0,.05,-.26),mk('cyl',0x555555,.02,.3,.02,.2,.42,0),E('sph',acc,.06,.06,.06,.2,.6,0),mk('sph',0x2a3a5a,.3,.18,.3,0,.15,.04))}
 else if(hd==='horns'){head.add(mk('cone',acc,.08,.4,.08,-.22,.35,0,0,0,.5),mk('cone',acc,.08,.4,.08,.22,.35,0,0,0,-.5),mk('sph',hair,.3,.18,.3,0,.13,.05))}
 else if(hd==='witch'){head.add(mk('cyl',shirt,.5,.03,.5,0,.2,0),mk('cone',shirt,.28,.6,.28,0,.5,0,-.15),mk('cyl',acc,.29,.06,.29,0,.27,0))}
 else if(hd==='mask'){head.add(mk('box',0x111111,.52,.2,.52,0,-.07,0),mk('box',acc,.56,.07,.56,0,.17,0),mk('box',acc,.06,.06,.5,0,.17,.4),mk('sph',hair,.29,.16,.29,0,.17,.03))}
 else if(hd==='bubble'){const gm=new THREE.MeshLambertMaterial({color:0xcfe8ff,transparent:true,opacity:.3});head.add(new THREE.Mesh(GEO.sph,gm).translateY(.02).translateZ(-.02));head.children[head.children.length-1].scale.setScalar(.42)}
 else if(hd==='flame'){head.add(E('cone',0xff6a1a,.12,.5,.12,0,.42,0),E('cone',0xffc040,.09,.4,.09,-.14,.36,0,0,0,.4),E('cone',0xffc040,.09,.4,.09,.14,.36,0,0,0,-.4),mk('sph',hair,.3,.2,.3,0,.12,.04))}
 // back
 const bk=def.back;
 if(bk==='cape'){const c=new THREE.Group();c.position.set(0,1.64,.22);c.add(mk('box',acc,.62,1.0,.05,0,-.5,0));body.add(c);R.cape=c}
 else if(bk==='wings'){R.wings=[];[-1,1].forEach(s=>{const w=new THREE.Group();w.position.set(s*.2,1.55,.22);w.add(mk('box',tintCol(0xf0f0ff,cos),.9,.06,.5,s*.45,.2,.0,0,0,s*.3),mk('box',acc,.6,.05,.4,s*.35,.45,0,0,0,s*.4));body.add(w);R.wings.push(w)})}
 else if(bk==='tail'){const t=new THREE.Group();t.position.set(0,1.0,.2);t.add(mk('sph',hair,.12,.12,.45,0,0,.4),mk('sph',acc,.1,.1,.2,0,0,.85));body.add(t);R.tail=t}
 else if(bk==='jet'){body.add(mk('cyl',0x888899,.12,.5,.12,-.2,1.4,.3),mk('cyl',0x888899,.12,.5,.12,.2,1.4,.3));R.flame=[E('cone',0xffa02a,.1,.4,.1,-.2,1.0,.3,PI),E('cone',0xffa02a,.1,.4,.1,.2,1.0,.3,PI)];R.flame.forEach(f=>body.add(f))}
 // flying wings (power-up)
 const fw=new THREE.Group();R.fw=[];[-1,1].forEach(s=>{const w=new THREE.Group();w.position.set(s*.25,1.6,.25);w.add(E('box',0xffffff,1.5,.05,.7,s*.8,0,.1,0,0,s*.15),E('box',0xcfe8ff,1.1,.04,.5,s*.7,0,.55,0,0,s*.2));fw.add(w);R.fw.push(w)});fw.visible=false;body.add(fw);R.fwG=fw;
 animeFinish(R,def,hair,hd);return R}


/* ---- anime styling: big expressive eyes, hair styles, cel shading + ink outlines ---- */
const ANIME={kai:[0x2a7aff,'spike'],maya:[0x2ecc71,'twin'],rex:[0xd08a2a,'short'],zara:[0xe0a030,'long'],finn:[0x2aa0ff,'spike'],pip:[0x55ddff,'bob'],ember:[0xffb02a,'twin'],frost:[0x9ae8ff,'long'],bones:[0xff4a4a,'short'],nyx:[0xc060ff,'long'],coral:[0xff6aa0,'twin'],ra:[0xffd23a,'short'],zero:[0x00f0ff,'spike'],titan:[0xff6a1a,'spike'],val:[0x4aa0ff,'long'],hex:[0xff7a1a,'bob'],kage:[0xc0392b,'spike'],draco:[0xffc04a,'spike'],cosmo:[0x4aa0ff,'short'],phoenix:[0xff8a2a,'long']};
function animeFace(head,def,hair){const a=ANIME[def.id]||[0x3a8aff,'short'],ec=a[0],K=0x120a1a;
 [-1,1].forEach(s=>{const x=s*.105;head.add(E('sph',0xffffff,.092,.112,.03,x,.0,-.255),E('sph',ec,.066,.092,.03,x,-.006,-.268),E('sph',K,.034,.056,.03,x,-.006,-.277),E('sph',0xffffff,.024,.024,.02,x+s*-.018,.034,-.284),E('sph',0xffffff,.012,.012,.02,x+s*.02,-.03,-.284),E('box',K,.13,.018,.03,x,.088,-.262,0,0,s*.05),E('box',tintCol(hair,1),.1,.014,.02,x,.15,-.25,0,0,s*.06),E('sph',0xff8a9a,.05,.026,.02,s*.165,-.095,-.232))});
 head.add(E('box',0xb04a4a,.05,.014,.02,0,-.125,-.262))}
function animeFinish(R,def,hair,hd){const a=ANIME[def.id]||[0,'short'],st=a[1],head=R.head,acc=def.pal[3];
 const covers=['helmet','hood','witch','bubble','visor','mask'].includes(hd),open=['hair','goggles','ears','horns','flame','crown','fin','brim','cap'].includes(hd);
 // fringe + side locks frame the face
 if(!covers||hd==='mask'||hd==='visor'){[-.12,0,.12].forEach((x,i)=>head.add(mk('cone',hair,.1,.2,.07,x,.2-(i===1?.015:0),-.205,PI+.25)))}
 [-1,1].forEach(s=>head.add(mk('box',hair,.05,.3,.09,s*.275,-.06,-.07)));
 if(st==='spike'&&!covers){for(let i=-2;i<=2;i++)head.add(mk('cone',hair,.1,.4,.1,i*.1,.3,.07+Math.abs(i)*.02,.85,0,-i*.3))}
 if(st==='long'){head.add(mk('box',hair,.56,.7,.12,0,-.28,.2))}
 if(st==='twin'){[-1,1].forEach(s=>head.add(mk('sph',acc,.06,.06,.06,s*.33,.04,.1),mk('cone',hair,.1,.5,.1,s*.36,-.22,.1,PI,0,s*.12)))}
 if(st==='bob'){head.add(mk('sph',hair,.31,.28,.24,0,-.04,.12))}
 // cel shading (3 tones) + ink outline
 if(!ANIME._g){const d=new Uint8Array([95,175,255]);const t=new THREE.DataTexture(d,3,1,THREE.LuminanceFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;ANIME._g=t;ANIME._tm={};ANIME._om=new THREE.MeshBasicMaterial({color:0x1a1226,side:THREE.BackSide})}
 const list=[];R.root.traverse(o=>{if(o.isMesh)list.push(o)});
 list.forEach(o=>{const m=o.material;if(m.isMeshLambertMaterial&&!m.transparent){const c=m.color.getHex();o.material=ANIME._tm[c]||(ANIME._tm[c]=new THREE.MeshToonMaterial({color:c,gradientMap:ANIME._g,emissive:new THREE.Color(c).multiplyScalar(.38)}));
  const ol=new THREE.Mesh(o.geometry,ANIME._om);ol.scale.setScalar(1.09);o.add(ol)}});
}

function poseChar(R,st,t,ph,vy){const b=R.body;b.position.set(0,0,0);b.rotation.set(0,0,0);R.armL.rotation.set(0,0,0);R.armR.rotation.set(0,0,0);R.legL.rotation.set(0,0,0);R.legR.rotation.set(0,0,0);R.head.rotation.set(0,0,0);
 if(R.cape)R.cape.rotation.x=0;
 const fl=Math.sin(t*14)*.35;
 if(R.wings)R.wings.forEach((w,i)=>{w.rotation.z=(i?1:-1)*(.3+Math.sin(t*8)*.15)});
 if(R.tail)R.tail.rotation.y=Math.sin(t*6)*.5;
 if(R.flame)R.flame.forEach(f=>f.scale.y=.7+Math.random()*.5);
 switch(st){
 case'run':{const s=Math.sin(ph),c=Math.cos(ph);R.legL.rotation.x=s*1.0;R.legR.rotation.x=-s*1.0;R.armL.rotation.x=-s*.9-.3;R.armR.rotation.x=s*.9-.3;R.armL.rotation.z=.12;R.armR.rotation.z=-.12;b.position.y=Math.abs(c)*.09;b.rotation.x=-.14;R.head.rotation.x=.1;if(R.cape)R.cape.rotation.x=.5+Math.abs(s)*.2;break}
 case'jump':{const a=clamp(vy*.04,-.5,.5);R.legL.rotation.x=.9-a;R.legR.rotation.x=-.35+a;R.armL.rotation.x=-2.5;R.armR.rotation.x=-2.3;b.rotation.x=-.1-a*.4;if(R.cape)R.cape.rotation.x=.9;break}
 case'slide':b.rotation.x=1.25;b.position.y=.18;b.position.z=.15;R.armL.rotation.x=-2.5;R.armR.rotation.x=-2.5;R.legL.rotation.x=0;R.legR.rotation.x=.1;R.head.rotation.x=-.9;break;
 case'fly':b.rotation.x=-1.35;b.position.y=.7;R.armL.rotation.x=-3;R.armR.rotation.x=-3;R.legL.rotation.x=.25;R.legR.rotation.x=.1;if(R.cape)R.cape.rotation.x=.4;break;
 case'stumble':b.rotation.x=-.45+Math.sin(t*18)*.12;b.position.y=.04;R.armL.rotation.x=Math.sin(t*22)*1.4;R.armR.rotation.x=-Math.sin(t*22)*1.4;R.legL.rotation.x=Math.sin(t*16)*.6;R.legR.rotation.x=-Math.sin(t*16)*.6;break;
 case'dead':b.rotation.x=1.5;b.position.y=.05;R.armL.rotation.x=-1.2;R.armR.rotation.x=-.8;break;
 case'win':R.armL.rotation.x=-3+Math.sin(t*10)*.4;R.armR.rotation.x=-3-Math.sin(t*10)*.4;b.position.y=Math.abs(Math.sin(t*6))*.25;break;
 default:{const s=Math.sin(t*2);R.armL.rotation.x=s*.08;R.armR.rotation.x=-s*.08;R.armL.rotation.z=.1;R.armR.rotation.z=-.1;b.position.y=Math.abs(s)*.02;R.head.rotation.y=Math.sin(t*.8)*.25}}
 R.fwG.visible=st==='fly';if(st==='fly'){R.fw.forEach((w,i)=>w.rotation.z=(i?1:-1)*Math.sin(t*14)*.6)}}

function buildPet(def,colorIdx=0,acc=0){
 const g=new THREE.Group(),body=new THREE.Group();g.add(body);const c=PET_COLORS[colorIdx]||def.body,dk=tintCol(c,1);const R={g,body};
 switch(def.shape){
 case'frog':body.add(mk('sph',c,.35,.28,.4,0,.3,0),mk('sph',0xffffff,.1,.1,.1,-.18,.55,-.2),mk('sph',0xffffff,.1,.1,.1,.18,.55,-.2),E('sph',0x111111,.05,.05,.05,-.18,.56,-.28),E('sph',0x111111,.05,.05,.05,.18,.56,-.28));R.l=mk('box',dk,.1,.18,.2,-.28,.1,.15);R.r=mk('box',dk,.1,.18,.2,.28,.1,.15);body.add(R.l,R.r);break;
 case'bat':body.add(mk('sph',c,.25,.25,.28,0,.4,0),mk('cone',dk,.07,.2,.07,-.12,.7,0),mk('cone',dk,.07,.2,.07,.12,.7,0),E('sph',0xffe04a,.05,.05,.05,-.09,.45,-.24),E('sph',0xffe04a,.05,.05,.05,.09,.45,-.24));R.w=[-1,1].map(s=>{const w=new THREE.Group();w.position.set(s*.2,.45,0);w.add(mk('box',dk,.55,.04,.3,s*.28,0,0));body.add(w);return w});break;
 case'bird':body.add(mk('sph',c,.3,.32,.3,0,.35,0),mk('cone',0xffa02a,.07,.18,.07,0,.38,-.32,-PI/2),E('sph',0x111111,.05,.05,.05,-.12,.46,-.24),E('sph',0x111111,.05,.05,.05,.12,.46,-.24),mk('sph',0xffffff,.2,.2,.1,0,.3,-.18));R.w=[-1,1].map(s=>{const w=new THREE.Group();w.position.set(s*.28,.38,0);w.add(mk('box',dk,.3,.05,.22,s*.14,0,0));body.add(w);return w});break;
 case'ghost':{const gm=new THREE.MeshLambertMaterial({color:c,transparent:true,opacity:.75,emissive:c,emissiveIntensity:.35});const m=new THREE.Mesh(GEO.sph,gm);m.scale.set(.3,.38,.3);m.position.y=.4;body.add(m);body.add(mk('cone',gm,.3,.3,.3,0,.12,0,PI),E('sph',0x111111,.05,.07,.05,-.1,.5,-.27),E('sph',0x111111,.05,.07,.05,.1,.5,-.27));break}
 case'drone':body.add(mk('sph',c,.28,.22,.28,0,.45,0),E('sph',0xff3a3a,.1,.1,.05,0,.47,-.26),mk('cyl',dk,.45,.03,.45,0,.62,0));R.rot=mk('box',0xcccccc,.5,.02,.06,0,.66,0);body.add(R.rot);break}
 if(acc===1){body.add(mk('cone',0xff3a6a,.12,.1,.1,-.1,.82,-.05,0,0,PI/2),mk('cone',0xff3a6a,.12,.1,.1,.1,.82,-.05,0,0,-PI/2))}
 else if(acc===2){body.add(mk('cone',0x4aa8ff,.12,.3,.12,0,.9,0),E('sph',0xffe04a,.04,.04,.04,0,1.06,0))}
 else if(acc===3){body.add(mk('cyl',0xffd23a,.14,.08,.14,0,.84,0))}
 g.scale.setScalar(.8);return R}
function animPet(R,t,fly){const b=R.body;b.position.y=Math.sin(t*5)*.06;if(R.w)R.w.forEach((w,i)=>w.rotation.z=(i?1:-1)*Math.sin(t*16)*.7);if(R.rot)R.rot.rotation.y=t*30;if(R.l){R.l.rotation.x=Math.sin(t*10)*.5;R.r.rotation.x=-Math.sin(t*10)*.5}}

/* ---- monsters (face -z) ---- */
function buildMonster(type){
 const d=MONSTERS[type],c=d.col,e=d.eye,g=new THREE.Group(),R={g,type,eyes:[],t:0};const dk=tintCol(c,1);
 const eye=(x,y,z,s=.1)=>{const m=E('sph',e,s,s,s,x,y,z);R.eyes.push(m);g.add(m)};
 const limb=(x,y,len,col,th=.2)=>{const p=new THREE.Group();p.position.set(x,y,0);p.add(mk('cyl',col,th,len/2,th,0,-len/2,0));g.add(p);return p};
 switch(type){
 case'gorilla':g.add(mk('sph',c,.9,1,.75,0,1.5,0),mk('sph',dk,.45,.4,.4,0,2.3,-.35),mk('sph',0xd0b090,.3,.25,.1,0,2.2,-.7),mk('box',0xffffff,.3,.06,.04,0,2.05,-.75));eye(-.17,2.4,-.7,.07);eye(.17,2.4,-.7,.07);
  R.aL=limb(-1,2,1.6,c,.28);R.aR=limb(1,2,1.6,c,.28);R.lL=limb(-.4,.9,.9,dk,.3);R.lR=limb(.4,.9,.9,dk,.3);break;
 case'worm':{R.seg=[];for(let i=0;i<7;i++){const s=mk('sph',i%2?dk:c,1-i*.09,1-i*.09,1.1,0,1,i*1.1);g.add(s);R.seg.push(s)}g.add(mk('sph',c,1.1,1.1,1.1,0,1.1,-.2));const m=mk('sph',0x401010,.7,.6,.4,0,1,-1);g.add(m);for(let i=0;i<6;i++){const a=i/6*TAU;g.add(mk('cone',0xffffff,.08,.35,.08,Math.cos(a)*.55,1+Math.sin(a)*.5,-1.1,-PI/2))}eye(-.45,1.7,-.7,.12);eye(.45,1.7,-.7,.12);break}
 case'golem':g.add(mk('box',c,1.3,1.4,.9,0,1.7,0),mk('box',dk,.6,.55,.55,0,2.8,-.1),gl2(0,1.8,-.46,.7,.5),mk('box',c,.5,.5,.5,-1.2,2.5,0),mk('box',c,.5,.5,.5,1.2,2.5,0));eye(-.2,2.85,-.4,.09);eye(.2,2.85,-.4,.09);
  R.aL=limb(-1.0,2.2,1.6,c,.4);R.aR=limb(1.0,2.2,1.6,c,.4);R.lL=limb(-.5,1,1,dk,.4);R.lR=limb(.5,1,1,dk,.4);break;
 case'yeti':g.add(mk('sph',c,1,1.1,.85,0,1.6,0),mk('sph',0xffffff,.55,.5,.5,0,2.55,-.2),mk('sph',0x9ad0ff,.3,.25,.15,0,2.45,-.65),mk('cone',0xcfe8ff,.1,.4,.1,-.4,3.1,0,0,0,.4),mk('cone',0xcfe8ff,.1,.4,.1,.4,3.1,0,0,0,-.4));eye(-.2,2.65,-.65,.08);eye(.2,2.65,-.65,.08);
  R.aL=limb(-1.1,2.1,1.7,c,.3);R.aR=limb(1.1,2.1,1.7,c,.3);R.lL=limb(-.45,.9,.9,0xdbe8f5,.3);R.lR=limb(.45,.9,.9,0xdbe8f5,.3);break;
 case'wraith':{const gm=new THREE.MeshLambertMaterial({color:c,transparent:true,opacity:.7,emissive:0x6a6aff,emissiveIntensity:.3});R.gm=gm;const body=new THREE.Mesh(GEO.cone,gm);body.scale.set(1.2,3.4,1.2);body.position.y=2;body.rotation.x=PI;g.add(body);const hd=new THREE.Mesh(GEO.sph,gm);hd.scale.set(.6,.65,.6);hd.position.y=3.4;g.add(hd);eye(-.2,3.5,-.5,.12);eye(.2,3.5,-.5,.12);
  R.aL=limb(-.9,2.9,1.8,c,.12);R.aR=limb(.9,2.9,1.8,c,.12);R.aL.children[0].material=gm;R.aR.children[0].material=gm;break}
 case'kraken':g.add(mk('sph',c,1.2,1.3,1.1,0,2.4,0),mk('sph',dk,.9,.5,.9,0,3.3,0));eye(-.45,2.6,-.95,.28);eye(.45,2.6,-.95,.28);g.add(E('sph',0x111111,.1,.18,.05,-.45,2.6,-1.2),E('sph',0x111111,.1,.18,.05,.45,2.6,-1.2));R.tent=[];for(let i=0;i<6;i++){const a=i/6*TAU,p=new THREE.Group();p.position.set(Math.cos(a)*.7,1.6,Math.sin(a)*.6);p.add(mk('cyl',dk,.18,1.4,.18,0,-1.4,0));p.rotation.z=Math.cos(a)*.4;g.add(p);R.tent.push(p)}break;
 case'colossus':g.add(mk('box',c,1.6,1.7,1,0,2.3,0),mk('box',dk,.8,.7,.7,0,3.6,-.1),E('sph',e,.35,.35,.1,0,2.5,-.55),mk('box',c,.8,.7,.8,-1.7,3.1,0),mk('box',c,.8,.7,.8,1.7,3.1,0));eye(-.25,3.7,-.5,.1);eye(.25,3.7,-.5,.1);
  R.aL=limb(-1.7,2.9,2,c,.5);R.aR=limb(1.7,2.9,2,c,.5);R.lL=limb(-.6,1.5,1.5,dk,.5);R.lR=limb(.6,1.5,1.5,dk,.5);break;
 case'drone':g.add(mk('sph',c,1,.8,1,0,2.6,0),mk('cyl',dk,1.5,.1,1.5,0,2.6,0),E('sph',e,.35,.35,.2,0,2.6,-.9),mk('box',dk,.2,.2,1,-.9,2.2,-.4),mk('box',dk,.2,.2,1,.9,2.2,-.4));R.eyes.push(g.children[2]);R.ring=g.children[1];break}
 g.traverse(o=>{if(o.isMesh){o.castShadow=false}});R.mats=[];g.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.transparent=true;R.mats.push(o.material)}});
 R.anim=(t,sp)=>{const k=Math.sin(t*sp);if(R.aL){R.aL.rotation.x=k*.9;R.aR.rotation.x=-k*.9}if(R.lL){R.lL.rotation.x=-k*.8;R.lL.parent&&0;R.lR.rotation.x=k*.8}
  if(R.seg)R.seg.forEach((s,i)=>{s.position.x=Math.sin(t*3-i*.8)*.5;s.position.y=1+Math.abs(Math.sin(t*5-i*.9))*.35});
  if(R.tent)R.tent.forEach((p,i)=>{p.rotation.x=Math.sin(t*3+i)*.5;});
  if(type==='wraith'||type==='kraken'||type==='drone')g.children[0].position.y+=0;
  if(R.ring)R.ring.rotation.y=t*4};
 return R}
function gl2(x,y,z,w,h){return E('box',0xff8a1a,w,h,.1,x,y,z)}
