'use strict';
/* ============ UTIL ============ */
const TAU=Math.PI*2, PI=Math.PI;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
let rnd=Math.random;
const rr=(a,b)=>a+rnd()*(b-a), ri=(a,b)=>Math.floor(a+rnd()*(b-a+1)), pick=a=>a[Math.floor(rnd()*a.length)];
function seeded(s){return function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Math.floor(n).toLocaleString('en-US');
const dayKey=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function weekKey(d=new Date()){const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));const n=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-n);const y=new Date(Date.UTC(t.getUTCFullYear(),0,1));return t.getUTCFullYear()+'-W'+String(Math.ceil(((t-y)/864e5+1)/7)).padStart(2,'0')}
function hashStr(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}

/* ============ DATA ============ */
const RAR=[{n:'Common',c:'#b8c2cc'},{n:'Rare',c:'#4da3ff'},{n:'Epic',c:'#c46bff'},{n:'Legendary',c:'#ffb52e'}];
const LANES=[-2.4,0,2.4];

const WORLDS=[
{id:'jungle',side:0.5,n:'Emerald Jungle',ic:'🌴',lvl:1,cost:0,monster:'gorilla',weather:'rain',
 sky:[0x3fa7e0,0xbfe8a8,0x06122a,0x12281c],fog:[0x9fd49a,0x0b1a12],ground:0x2e7a30,track:0x8a6a45,line:0xe3d6a8,accent:0x9bff6a,
 liq:{a:0x1d6d56,b:0x58d0a5,glow:0,y:-1.8,wave:.3},tod:[.4,1],mods:{movers:.3,slip:14,grav:1,strike:0,speed:1,fog:1},steps:'grass',
 mus:{bpm:108,root:50,sc:[0,2,4,7,9],prog:[0,3,4,2],lead:'triangle',bass:'sine',drum:'tribal',amb:'breeze'},
 relics:['Jade Idol','Monkey Totem','Golden Orchid','Serpent Mask','Sun Feather'],
 ch:'Swinging vine blades and slippery rain-soaked paths.'},
{id:'desert',side:1,n:'Scorched Desert',ic:'🏜️',lvl:2,cost:2500,monster:'worm',weather:'sand',
 sky:[0x4aa9ee,0xf6dca0,0x0a0f25,0x3a2a2a],fog:[0xe8c98e,0x1a1420],ground:0xd9b26a,track:0xb98a50,line:0xf2e0b0,accent:0xffc04a,
 liq:{a:0xc8a060,b:0xf0d28c,glow:0,y:-1.5,wave:.12},tod:[.5,1],mods:{movers:.15,slip:14,grav:1,strike:0,speed:1.03,fog:.8},steps:'sand',
 mus:{bpm:100,root:45,sc:[0,1,4,5,7,8,11],prog:[0,1,0,4],lead:'sawtooth',bass:'triangle',drum:'desert',amb:'wind'},
 relics:['Scarab Amulet','Sun Disc','Oasis Gem','Sandglass','Nomad Compass'],
 ch:'Blinding sandstorms shrink your view. Watch for quicksand pits.'},
{id:'volcano',side:0.22,n:'Magma Caldera',ic:'🌋',lvl:4,cost:6000,monster:'golem',weather:'ash',
 sky:[0x4a2a3a,0xff8a3a,0x120408,0x3a0e08],fog:[0x7a2d1c,0x240805],ground:0x2a1a1c,track:0x4a3a3e,line:0xff8a2a,accent:0xff5a1a,
 liq:{a:0xb82a08,b:0xffc040,glow:1,y:-1.9,wave:.35},tod:[.2,.55],mods:{movers:.1,slip:14,grav:1,strike:6.5,speed:1.06,fog:.9},steps:'stone',
 mus:{bpm:128,root:40,sc:[0,1,3,5,7,8,10],prog:[0,0,5,4],lead:'sawtooth',bass:'sawtooth',drum:'heavy',amb:'rumble'},
 relics:['Ember Crown','Obsidian Eye','Magma Heart','Dragon Scale','Ash Totem'],
 ch:'Lava bombs rain from above - watch the red markers!'},
{id:'ice',side:1,n:'Frost Kingdom',ic:'❄️',lvl:6,cost:10000,monster:'yeti',weather:'snow',
 sky:[0x7ec8ff,0xe8f6ff,0x08142e,0x1a3050],fog:[0xcfe8f7,0x0e1c34],ground:0xe6f2fa,track:0x9ccbe6,line:0xffffff,accent:0x7fe8ff,
 liq:{a:0x2a6aa0,b:0x9adcff,glow:0,y:-1.7,wave:.1},tod:[.55,1],mods:{movers:.12,slip:5.5,grav:1,strike:0,speed:1.04,fog:.85},steps:'ice',
 mus:{bpm:92,root:57,sc:[0,2,3,7,8],prog:[0,5,3,4],lead:'sine',bass:'triangle',drum:'soft',amb:'wind'},
 relics:['Frozen Crown','Aurora Shard','Snowflake Gem','Yeti Fang','Ice Lantern'],
 ch:'Slippery ice: lane changes slide. Blizzards cut visibility.'},
{id:'haunted',side:0.45,n:'Haunted Forest',ic:'🌲',lvl:9,cost:16000,monster:'wraith',weather:'wisp',
 sky:[0x1c1a3a,0x4a4a6a,0x030308,0x0e0e1c],fog:[0x2a2a44,0x07070f],ground:0x1c2a22,track:0x3b3a4a,line:0x8a7aff,accent:0xb28cff,
 liq:{a:0x1a2a2a,b:0x4a8a6a,glow:0,y:-1.7,wave:.2},tod:[0,.2],mods:{movers:.2,slip:14,grav:1,strike:7,speed:1.05,fog:.55},steps:'grass',
 mus:{bpm:84,root:43,sc:[0,2,3,5,7,8,11],prog:[0,5,2,4],lead:'triangle',bass:'sine',drum:'spooky',amb:'crickets'},
 relics:['Cursed Lantern','Witch Hat','Spirit Bottle','Raven Skull','Moon Locket'],
 ch:'Perpetual darkness, thick fog and shrieking wraith strikes.'},
{id:'sea',side:0.3,n:'Sunken Temple',ic:'🔱',lvl:13,cost:24000,monster:'kraken',weather:'bubble',
 sky:[0x1a7ab0,0x6adfe0,0x021a30,0x06344a],fog:[0x2a9ab8,0x05324a],ground:0x1e6a7a,track:0x6a9a9a,line:0xbff6ff,accent:0x5affd8,
 liq:{a:0x0a5a78,b:0x58e8e0,glow:0,y:-2.4,wave:.15},tod:[.5,.85],mods:{movers:.2,slip:12,grav:.62,strike:7.5,speed:1.03,fog:.7},steps:'water',
 mus:{bpm:76,root:48,sc:[0,2,4,7,9],prog:[0,2,4,2],lead:'sine',bass:'sine',drum:'soft',amb:'water'},
 relics:['Pearl Crown','Trident Tip','Kraken Eye','Siren Shell','Atlantean Coin'],
 ch:'Low gravity swimming jumps and tentacle strikes from the deep.'},
{id:'ancient',side:0.4,n:'Ancient City',ic:'🏛️',lvl:17,cost:34000,monster:'colossus',weather:'dust',
 sky:[0xff9a5a,0xffe6a8,0x14091f,0x3a1a30],fog:[0xe0b080,0x1c0f24],ground:0xb89a6a,track:0x9a8a70,line:0xffd66a,accent:0xffd24a,
 liq:{a:0x2a6a7a,b:0x7ad0d0,glow:0,y:-1.8,wave:.18},tod:[.3,.9],mods:{movers:.2,slip:14,grav:1,strike:5.5,speed:1.08,fog:.9},steps:'stone',
 mus:{bpm:116,root:46,sc:[0,2,3,5,7,8,10],prog:[0,3,5,4],lead:'square',bass:'triangle',drum:'tribal',amb:'wind'},
 relics:['Golden Scarab','Oracle Tablet','Emperor Seal','Marble Lion','Sun Chalice'],
 ch:'Falling pillars crash down on marked lanes. Boulders roll through.'},
{id:'future',side:0.25,n:'Neon Ruins',ic:'🤖',lvl:22,cost:50000,monster:'drone',weather:'data',
 sky:[0x120a3a,0x5a2a9a,0x02010a,0x180a3a],fog:[0x2a1a5a,0x06031a],ground:0x120e24,track:0x2a2a48,line:0x00f0ff,accent:0xff2ad4,
 liq:{a:0x1a0a5a,b:0x00e0ff,glow:1,y:-2.2,wave:.2},tod:[0,.4],mods:{movers:.35,slip:14,grav:1,strike:5,speed:1.12,fog:.8,pads:1},steps:'metal',
 mus:{bpm:138,root:44,sc:[0,3,5,7,10],prog:[0,0,3,4],lead:'square',bass:'sawtooth',drum:'techno',amb:'hum'},
 relics:['Quantum Core','Neon Halo','Data Crystal','Plasma Cell','AI Memory'],
 ch:'Laser strikes, speed pads and swinging plasma blades.'}
];

const ABIL={
 coin:{t:v=>`+${Math.round(v*100)}% coins collected`},xp:{t:v=>`+${Math.round(v*100)}% XP earned`},
 magnet:{t:v=>`Passive coin magnet (${v.toFixed(1)}m)`},jump:{t:v=>`+${Math.round(v*100)}% jump height`},
 luck:{t:v=>`+${Math.round(v*100)}% power-up spawns`},shield:{t:v=>`Start each run with a ${v.toFixed(1)}s shield`},
 speedstart:{t:v=>`Start each run with a ${v.toFixed(1)}s speed boost`},powdur:{t:v=>`+${Math.round(v*100)}% power-up duration`},
 score:{t:v=>`+${Math.round(v*100)}% score`},stumble:{t:v=>`Monsters fall back ${Math.round(v*100)}% faster after a stumble`},
 life:{t:v=>`Second wind: survive 1 fatal hit (${v.toFixed(1)}s protection)`},dbl:{t:v=>`Double jump (${Math.round(v*100)}% power)`},
 time:{t:v=>`+${v.toFixed(0)}s in timed modes`},gem:{t:v=>`+${Math.round(v*100)}% gem drops`},
 near:{t:v=>`Near-miss bonus x${(1+v).toFixed(1)}`},float:{t:v=>`${Math.round(v*100)}% floatier jumps (more air time)`},
 collect:{t:v=>`Auto-collects coins within ${v.toFixed(1)}m`},coinP:{t:v=>`+${Math.round(v*100)}% coins`},scoreP:{t:v=>`+${Math.round(v*100)}% score`},
 xpP:{t:v=>`+${Math.round(v*100)}% XP`},powdurP:{t:v=>`+${Math.round(v*100)}% power-up time`},
 regen:{t:v=>`Free shield every ${v.toFixed(0)}s`},lifeP:{t:v=>`Rescues you once per run (${v.toFixed(1)}s protection)`},magnetP:{t:v=>`Magnet pull ${v.toFixed(1)}m`}
};
const abilVal=(ab,lvl)=>ab[1]+ab[2]*(lvl-1);
const abilText=(ab,lvl)=>ABIL[ab[0]].t(abilVal(ab,lvl));

// pal: skin, shirt, pants, acc, hair   (hat/back: accessories) b: [height,width,head]
const CHARS=[
{id:'kai',n:'Kai the Explorer',r:0,price:0,ab:[['coin',.05,.03]],pal:[0xf1c27d,0xe0a030,0x3a5a8a,0xc0392b,0x3b2a1a],hat:'cap',back:'',b:[1,1,1]},
{id:'maya',n:'Maya Scout',r:0,price:1500,ab:[['xp',.08,.04]],pal:[0xc68642,0x2e9e6a,0x6b4f2a,0xf2d15c,0x1a1010],hat:'hair',back:'',b:[.97,.95,1.05]},
{id:'rex',n:'Rex the Digger',r:0,price:1800,ab:[['magnet',1.2,.6]],pal:[0xe0ac69,0x9a9a9a,0x5a4a3a,0xffd23a,0x553a22],hat:'helmet',back:'',b:[1.03,1.1,1]},
{id:'zara',n:'Zara Nomad',r:0,price:2000,ab:[['jump',.07,.03]],pal:[0xa0663a,0xd9b26a,0x8a5a2a,0xc0392b,0x111111],hat:'hood',back:'',b:[1,.9,1]},
{id:'finn',n:'Finn Angler',r:0,price:2200,ab:[['luck',.12,.05]],pal:[0xf1c27d,0x3a78c0,0x3a4a5a,0xffd23a,0xa0522d],hat:'brim',back:'',b:[1,1,1]},
{id:'pip',n:'Pip Tinker',r:1,price:6000,ab:[['shield',4,1.5]],pal:[0xf1c27d,0xc07a2a,0x4a4a6a,0x55ddff,0xd2691e],hat:'goggles',back:'',b:[.82,.9,1.2]},
{id:'ember',n:'Ember Fox',r:1,price:7000,ab:[['speedstart',3,1]],pal:[0xf08a3a,0xd9531e,0x5a2a1a,0xffffff,0xf08a3a],hat:'ears',back:'tail',b:[.95,.95,1.1]},
{id:'frost',n:'Frost Mage',r:1,price:7500,ab:[['stumble',.2,.1]],pal:[0xdbeeff,0x6fb6f0,0x3a5a8a,0xffffff,0xeaf6ff],hat:'hood',back:'cape',b:[1,.95,1]},
{id:'bones',n:'Sir Bones',r:1,price:8000,ab:[['life',2,.5]],pal:[0xeeeeee,0x6a6a7a,0x3a3a4a,0xc0c0d0,0xeeeeee],hat:'helmet',back:'cape',b:[1.05,.8,1.1]},
{id:'nyx',n:'Nyx Shade',r:1,price:9000,ab:[['powdur',.15,.07]],pal:[0xb7a0d0,0x3a2a5a,0x1a1a2a,0xb28cff,0x2a1a3a],hat:'hood',back:'cape',b:[1,.9,1]},
{id:'coral',n:'Coral Siren',r:2,price:70,gem:1,ab:[['dbl',.7,.05]],pal:[0x9ae0d0,0x1aa0a0,0x2a6a8a,0xff8aa0,0x2affd0],hat:'fin',back:'tail',b:[1,.9,1]},
{id:'ra',n:'Pharaoh Ra',r:2,price:80,gem:1,ab:[['coin',.15,.05]],pal:[0xc68642,0xf5e6b0,0xd9b26a,0xffd23a,0x111111],hat:'crown',back:'cape',b:[1.05,1,1]},
{id:'zero',n:'Cyber Zero',r:2,price:90,gem:1,ab:[['time',5,1],['score',.1,.05]],pal:[0x9aa8b8,0x2a3a5a,0x1a2236,0x00f0ff,0x00f0ff],hat:'visor',back:'',b:[1.06,.95,.95]},
{id:'titan',n:'Lava Titan',r:2,price:100,gem:1,ab:[['shield',6,1.5],['stumble',.15,.05]],pal:[0x8a3a2a,0x3a2a2a,0x2a1a1a,0xff6a1a,0x2a1a1a],hat:'horns',back:'',b:[1.12,1.3,1.05]},
{id:'val',n:'Valkyrie',r:2,price:110,gem:1,ab:[['float',.25,.08]],pal:[0xf1c27d,0xd0d8e8,0x7a8aa8,0xffd23a,0xf5d76e],hat:'helmet',back:'wings',b:[1.02,.95,1]},
{id:'hex',n:'Dr. Hex',r:2,price:120,gem:1,ab:[['gem',.3,.12]],pal:[0x9ad07a,0x5a2a8a,0x2a1a3a,0xff7a1a,0x2a1a3a],hat:'witch',back:'',b:[.98,.9,1.05]},
{id:'kage',n:'Ninja Kage',r:3,price:200,gem:1,ab:[['near',.5,.25],['jump',.05,.03]],pal:[0xf1c27d,0x1a1a22,0x1a1a22,0xc0392b,0x111111],hat:'mask',back:'',b:[1,.85,1]},
{id:'draco',n:'Dragon Lord',r:3,price:230,gem:1,ab:[['life',3,.5],['speedstart',2,.7]],pal:[0x3a8a4a,0xa02a2a,0x3a1a1a,0xffc04a,0x2a2a2a],hat:'horns',back:'wings',b:[1.15,1.2,1.1]},
{id:'cosmo',n:'Cosmo Astro',r:3,price:260,gem:1,ab:[['magnet',3,1],['float',.3,.1]],pal:[0xf1c27d,0xf0f0f0,0xd8d8e0,0x4aa0ff,0xdddddd],hat:'bubble',back:'jet',b:[1.03,1.15,1.1]},
{id:'phoenix',n:'Phoenix Queen',r:3,price:300,gem:1,ab:[['life',3,.6],['score',.2,.08]],pal:[0xf5c08a,0xff6a2a,0xffb02a,0xffe060,0xff4a1a],hat:'flame',back:'wings',b:[1.03,.95,1]}
];
const COSTUMES=[{n:'Classic',price:0},{n:'Shadow',price:2000},{n:'Neon',price:4000},{n:'Golden',price:8000}];
const TRAILS=[{id:'',n:'None',price:0,c:[]},{id:'fire',n:'Fire Trail',price:2500,c:[0xff5a1a,0xffc040]},{id:'ice',n:'Frost Trail',price:2500,c:[0x7fe8ff,0xffffff]},
 {id:'star',n:'Stardust',price:5000,c:[0xffe060,0xffffff]},{id:'rainbow',n:'Rainbow',price:9000,c:[0xff4a4a,0x4aff6a,0x4a8aff,0xffe04a]},{id:'shadow',n:'Shadow Mist',price:6000,c:[0x6a2aa0,0x1a0a30]}];

const PETS=[
{id:'frog',n:'Mossy Frog',ic:'🐸',r:0,price:0,ab:['coinP',.08,.04],body:0x5ab04a,shape:'frog'},
{id:'bat',n:'Sparky Bat',ic:'🦇',r:0,price:1200,ab:['magnetP',2,.6],body:0x5a4a7a,shape:'bat'},
{id:'gecko',n:'Ember Gecko',ic:'🦎',r:1,price:4500,ab:['scoreP',.1,.05],body:0xff7a2a,shape:'frog'},
{id:'penguin',n:'Frosty Penguin',ic:'🐧',r:1,price:5000,ab:['xpP',.15,.07],body:0x3a4a6a,shape:'bird'},
{id:'ghost',n:'Ghosty',ic:'👻',r:1,price:5500,ab:['powdurP',.12,.06],body:0xe8e8ff,shape:'ghost'},
{id:'drone',n:'Cyber Drone',ic:'🤖',r:2,price:70,gem:1,ab:['collect',3.2,.6],body:0x6a7a9a,shape:'drone'},
{id:'dragon',n:'Mini Dragon',ic:'🐲',r:2,price:90,gem:1,ab:['regen',32,-3],body:0xc03a3a,shape:'bat'},
{id:'phoenix',n:'Phoenix Chick',ic:'🐤',r:3,price:180,gem:1,ab:['lifeP',2,.5],body:0xffb02a,shape:'bird'}
];
const PET_COLORS=[null,0xff5a8a,0x4aa8ff,0x6aff8a,0xffd23a,0xc46bff,0xffffff,0x222222];
const PET_ACCS=[{n:'None',price:0},{n:'Bow',price:400},{n:'Party Hat',price:600},{n:'Crown',price:1000}];

const POWERS=[
{id:'magnet',n:'Coin Magnet',ic:'🧲',dur:8,col:0xff4a4a,w:3,d:'Pulls in every coin nearby.'},
{id:'shield',n:'Shield',ic:'🛡️',dur:12,col:0x4aa8ff,w:3,d:'Absorbs the next hit.'},
{id:'boost',n:'Speed Boost',ic:'⚡',dur:5,col:0xffe04a,w:2,d:'Blast ahead, smashing obstacles.'},
{id:'double',n:'Double Coins',ic:'💰',dur:10,col:0xffc02a,w:3,d:'All coins are worth twice as much.'},
{id:'wings',n:'Flying Wings',ic:'🕊️',dur:7,col:0xeaf6ff,w:1.4,d:'Soar above danger collecting sky coins.'},
{id:'teleport',n:'Teleport',ic:'🌀',dur:0,col:0xb04aff,w:1,d:'Warp forward, skipping everything.'},
{id:'ghost',n:'Invisibility',ic:'👻',dur:6,col:0xc8d0ff,w:1.4,d:'Phase through obstacles unseen.'},
{id:'freeze',n:'Time Freeze',ic:'⏳',dur:6,col:0x6af0ff,w:1.5,d:'Slows the world and freezes monsters.'}
];
const powerDur=(p,lvl)=>p.id==='teleport'?0:p.dur*(1+.2*lvl);
const upCost=lvl=>Math.round(400*Math.pow(lvl+1,1.5)/50)*50;
const charUpCost=lvl=>Math.round(600*Math.pow(lvl,1.7)/50)*50;

const MODES=[
{id:'classic',n:'Classic',ic:'🏃',d:'The endless run. Two stumbles and the monster gets you.'},
{id:'survival',n:'Survival',ic:'❤️',d:'3 hearts, rising speed and relentless hazards. Hearts are rare.'},
{id:'time',n:'Time Trial',ic:'⏱️',d:'90 seconds on the clock. Grab clocks to add time. Hits cost time.'},
{id:'treasure',n:'Treasure Hunt',ic:'💎',d:'75 seconds of coin-rich routes, chests, gems and relics.'},
{id:'boss',n:'Boss Escape',ic:'👹',d:'Escape giant bosses one after another. Reach each gate alive.'},
{id:'mission',n:'Mission Mode',ic:'🎯',d:'Complete 5 chained objectives in a single run for big rewards.'},
{id:'hardcore',n:'Hardcore',ic:'💀',d:'One life. Faster. Deadlier. Double rewards.'},
{id:'multi',n:'Multiplayer Race',ic:'🏁',d:'Race live players (or AI rivals) over 2,000m on the same track.'}
];

const MONSTERS={
gorilla:{n:'Jungle Titan',sc:1.5,lunge:9,strike:{t:'pound',every:9,lanes:1},roar:.8,col:0x3a3a40,eye:0xff3a2a},
worm:{n:'Dune Wyrm',sc:1.7,lunge:11,strike:{t:'burst',every:8,lanes:1},roar:.6,col:0xb8864a,eye:0xffe04a},
golem:{n:'Magma Golem',sc:1.8,lunge:10,strike:{t:'lava',every:7,lanes:1},roar:.5,col:0x3a2a2a,eye:0xff8a1a},
yeti:{n:'Frost Yeti',sc:1.6,lunge:8,strike:{t:'ice',every:8,lanes:1},roar:.9,col:0xe8f2ff,eye:0x4aa8ff},
wraith:{n:'Forest Wraith',sc:1.5,lunge:12,strike:{t:'scream',every:6.5,lanes:1},roar:1.2,col:0xc8c8ff,eye:0xff2a6a},
kraken:{n:'Abyss Kraken',sc:1.8,lunge:10,strike:{t:'tentacle',every:7,lanes:1},roar:.5,col:0x6a2a8a,eye:0xffe04a},
colossus:{n:'Stone Colossus',sc:2,lunge:12,strike:{t:'stomp',every:8,lanes:1},roar:.45,col:0x9a8a6a,eye:0xffd24a},
drone:{n:'Sentinel Mech',sc:1.5,lunge:10,strike:{t:'laser',every:6,lanes:2},roar:1.1,col:0x4a5a7a,eye:0xff2a2a}
};

const MISSION_TPL=[
{k:'coins',t:n=>`Collect ${fmt(n)} coins`,n:[150,300,600,1000],rw:[120,250,500,900]},
{k:'dist',t:n=>`Run ${fmt(n)}m`,n:[1000,2000,4000,7000],rw:[150,300,600,1000]},
{k:'jumps',t:n=>`Jump ${fmt(n)} times`,n:[30,60,120,200],rw:[100,200,400,700]},
{k:'slides',t:n=>`Slide ${fmt(n)} times`,n:[20,40,80,150],rw:[100,200,400,700]},
{k:'powerups',t:n=>`Grab ${fmt(n)} power-ups`,n:[5,10,20,35],rw:[150,300,600,1000]},
{k:'nearMiss',t:n=>`Make ${fmt(n)} near-misses`,n:[8,15,30,50],rw:[150,300,600,1000]},
{k:'gems',t:n=>`Collect ${fmt(n)} gems`,n:[2,4,8,12],rw:[200,400,800,1200]}
];
const WEEKLY_POOL=[
{k:'dist',t:n=>`Run ${fmt(n)}m this week`,n:15000,g:12},{k:'coins',t:n=>`Collect ${fmt(n)} coins this week`,n:4000,g:10},
{k:'bosses',t:n=>`Escape ${n} bosses this week`,n:3,g:15},{k:'powerups',t:n=>`Use ${n} power-ups this week`,n:50,g:8},
{k:'runs',t:n=>`Play ${n} runs this week`,n:20,g:8},{k:'relics',t:n=>`Find ${n} relics this week`,n:3,g:14}
];
const DAILY=[{c:150},{c:300},{g:4},{chest:'wood'},{c:700},{g:10},{chest:'gold',g:15}];

const ACH_LINES=[
['dist','Marathoner',[1000,10000,50000,250000],n=>`Run ${fmt(n)}m in total`],
['coins','Coin Hoarder',[500,5000,25000,100000],n=>`Collect ${fmt(n)} coins`],
['runs','Dedicated Runner',[5,25,100,400],n=>`Finish ${n} runs`],
['jumps','Hop Champion',[100,1000,5000],n=>`Jump ${fmt(n)} times`],
['slides','Slide Master',[100,1000,5000],n=>`Slide ${fmt(n)} times`],
['powerups','Power Player',[10,50,200],n=>`Collect ${n} power-ups`],
['gems','Gem Hunter',[5,30,100],n=>`Collect ${n} gems`],
['bosses','Boss Slayer',[1,5,20],n=>`Escape ${n} bosses`],
['bestScore','High Roller',[5000,25000,100000],n=>`Score ${fmt(n)} in one run`],
['nearMiss','Daredevil',[20,150,600],n=>`Make ${n} near-misses`],
['chests','Treasure Opener',[3,15,50],n=>`Open ${n} chests`],
['relics','Relic Collector',[3,15,40],n=>`Find ${n} relics`],
['level','Rising Star',[5,15,30],n=>`Reach player level ${n}`],
['chars','Collector',[3,8,16],n=>`Own ${n} characters`],
['pets','Animal Friend',[2,4,8],n=>`Own ${n} companions`],
['worlds','Globetrotter',[3,6,8],n=>`Unlock ${n} worlds`]
];
const ACHS=[];ACH_LINES.forEach(([k,name,tiers,txt])=>tiers.forEach((n,i)=>ACHS.push({id:k+i,k,n:name+' '+['I','II','III','IV'][i],tgt:n,t:txt(n),rw:i<2?{c:200*(i+1)*(i+1)}:{g:5*(i)}})));

/* ============ SAVE ============ */
let SAVE_KEY='tdash_premium_v1';const memSaves={};
const PROF_KEY='tdash_profiles_v1';let PROF={list:[],last:null,cur:null};
const GUEST={id:'guest',name:'Guest',key:'tdash_premium_v1',pin:null};
function loadProfiles(){try{const j=JSON.parse(localStorage.getItem(PROF_KEY));if(j&&Array.isArray(j.list)){PROF.list=j.list.filter(p=>p&&p.id&&p.name&&p.key);PROF.last=j.last||null}}catch(e){}}
function saveProfiles(){try{localStorage.setItem(PROF_KEY,JSON.stringify({list:PROF.list,last:PROF.last}))}catch(e){}}
async function pinHash(id,pin){try{const b=new TextEncoder().encode('tdash|'+id+'|'+pin),h=await crypto.subtle.digest('SHA-256',b);return Array.from(new Uint8Array(h)).map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){return'h'+hashStr(id+'|'+pin)}}
function profInfo(p){try{const j=JSON.parse(localStorage.getItem(p.key)||memSaves[p.key]||'null');if(j)return{lvl:j.level||1,coins:j.coins||0,ts:j.ts||0}}catch(e){}return{lvl:1,coins:0,ts:0}}
function defSave(){return{v:1,name:'Runner'+ri(100,999),coins:300,gems:10,xp:0,level:1,
 best:{},bestDist:0,chars:{kai:{lvl:1,cos:[0],cur:0}},selChar:'kai',pets:{frog:{lvl:1,color:0,acc:[0],cur:0}},selPet:'frog',trails:[''],trail:'',
 up:{},worlds:['jungle'],selWorld:'jungle',selMode:'classic',chests:{wood:1,gold:0},relics:{},
 missions:[],ach:{},daily:{last:'',streak:0},weekly:{wk:'',goals:[]},
 stats:{dist:0,coins:0,runs:0,jumps:0,slides:0,powerups:0,gems:0,bosses:0,chests:0,relics:0,nearMiss:0,bestScore:0},
 ts:0,lb:[],tutorial:false,autoWorld:true,
 set:{quality:'auto',music:.7,sfx:.9,shake:true,haptics:true,reduce:false,markers:false,ui:1,sub:true,pause:true,assist:false,left:false,swipe:.5,cam:1}};}
let S=defSave();
function mergeDeep(d,s){for(const k in s){if(s[k]&&typeof s[k]==='object'&&!Array.isArray(s[k])&&d[k]&&typeof d[k]==='object')mergeDeep(d[k],s[k]);else d[k]=s[k]}return d}
function load(){try{const raw=localStorage.getItem(SAVE_KEY);if(raw){S=mergeDeep(defSave(),JSON.parse(raw));return}}catch(e){}
 if(memSaves[SAVE_KEY]){try{S=mergeDeep(defSave(),JSON.parse(memSaves[SAVE_KEY]))}catch(e){}}}
let saveT=0;
function save(){S.ts=Date.now();const j=JSON.stringify(S);memSaves[SAVE_KEY]=j;try{localStorage.setItem(SAVE_KEY,j)}catch(e){}if(PROF.cur&&PROF.cur.cloud&&typeof Net!=='undefined')Net.cloudPushSoon()}
function saveSoon(){clearTimeout(saveT);saveT=setTimeout(save,400)}
const needXp=l=>100+55*l;
const worldUnlocked=id=>S.worlds.includes(id);
// world unlock prices: first locked world 150💎 or 3000🪙, each next one costs 50% more
const worldCost=id=>{const i=Math.max(0,WORLDS.findIndex(w=>w.id===id)-1),f=Math.pow(1.5,i);return{gem:Math.round(150*f/5)*5,coin:Math.round(3000*f/50)*50}};
const upLvl=id=>S.up[id]||0;
const charDef=id=>CHARS.find(c=>c.id===id);
const petDef=id=>PETS.find(c=>c.id===id);
function addXp(n){S.xp+=n;const up=[];while(S.xp>=needXp(S.level)){S.xp-=needXp(S.level);S.level++;const g=S.level%5===0?3:0;S.coins+=150+S.level*20;S.gems+=g;up.push({lvl:S.level,c:150+S.level*20,g})}return up}
function achProgress(k){switch(k){case'level':return S.level;case'chars':return Object.keys(S.chars).length;case'pets':return Object.keys(S.pets).length;case'worlds':return S.worlds.length;default:return S.stats[k]||0}}
function initMissions(){while(S.missions.length<3){const used=S.missions.map(m=>m.k);const t=pick(MISSION_TPL.filter(m=>!used.includes(m.k))||MISSION_TPL);const tier=Math.min(3,Math.floor(S.level/6)+ri(0,1));S.missions.push({k:t.k,n:t.n[tier],rw:t.rw[tier],p:0,done:false})}
 const wk=weekKey();if(S.weekly.wk!==wk){const r=seeded(hashStr(wk));const pool=WEEKLY_POOL.slice();const g=[];for(let i=0;i<3;i++){g.push({i:WEEKLY_POOL.indexOf(pool.splice(Math.floor(r()*pool.length),1)[0]),p:0,claimed:false})}S.weekly={wk,goals:g}}}

/* optional analytics (GoatCounter) - no-op when not configured */
const TRK=(name)=>{try{if(window.goatcounter&&window.goatcounter.count)window.goatcounter.count({path:name,title:name,event:true})}catch(e){}};
