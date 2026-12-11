import glob,os
here=os.path.dirname(os.path.abspath(__file__))
src=sorted(glob.glob(os.path.join(here,'src','0*.js')))
js='\n'.join(open(f,encoding='utf-8').read() for f in src)
css=open(os.path.join(here,'src','style.css'),encoding='utf-8').read()
three='<script>'+open(os.path.join(here,'vendor','three.min.js'),encoding='utf-8').read()+'</script>'
html = f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Temple Dash Premium</title>
<meta name="description" content="Temple Dash Premium - a 3D endless runner with 8 worlds, anime-style runners, monsters, portals and more.">
<meta name="theme-color" content="#0a1030"><link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icons/icon-192.png"><link rel="apple-touch-icon" href="icons/icon-192.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<style>{css}
@media (prefers-reduced-motion:reduce){{*,*::before,*::after{{animation:none!important;transition:none!important}}}}</style></head>
<body>
<canvas id="gl"></canvas>
<div id="fx"></div>
<div id="hud" class="hide">
 <div class="tl"><div id="h-score">0</div><span id="h-coins"></span><span id="h-gems"></span></div>
 <div class="tc"><div id="h-dist">0 m</div><div id="h-world"></div><div id="h-sub"></div></div>
 <button id="h-pause" data-a="pause" aria-label="Pause">❚❚</button>
 <div id="h-pw"></div><div id="h-combo"></div><div id="h-race"></div>
 <div id="h-boss" class="hide">👹 ESCAPE THE BOSS<div class="bb"><i id="h-bossf"></i></div></div>
</div>
<div id="screen"></div><div id="popups"></div><div id="toasts"></div><div id="banner"></div><div id="caption"></div><div id="cd"></div><div id="tut"></div><div id="modal"></div>
<div id="trans"></div>
<div id="loader"><div class="lrun"></div><h1>TEMPLE DASH</h1><small class="lsub">PREMIUM 3D ENDLESS RUNNER</small><div class="sp" id="lspin"></div><div class="lbarw"><div class="lbar"><i id="lfill"></i></div></div><div id="lstat">Loading…</div><div id="ltip"></div></div>
{three}
<script>
ACT_PAUSE_PLACEHOLDER
{js}
</script>
<script>if('serviceWorker' in navigator&&location.protocol.startsWith('http'))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{{}}))</script></body></html>'''
html=html.replace('ACT_PAUSE_PLACEHOLDER','')
gc=''
try:
    import json
    code=json.load(open(os.path.join(here,'analytics.json'))).get('goatcounter','').strip()
    if code: gc='<script data-goatcounter="https://%s.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>'%code
except Exception: pass
html=html.replace('</head>',gc+'</head>',1)
os.makedirs(os.path.join(here,'play'),exist_ok=True)
open(os.path.join(here,'play','index.html'),'w',encoding='utf-8').write(html)
print('play/index.html',len(html)//1024,'KB')
land=open(os.path.join(here,'landing.html'),encoding='utf-8').read().replace('<!--ANALYTICS-->',gc)
open(os.path.join(here,'index.html'),'w',encoding='utf-8').write(land)
print('index.html (landing)',len(land)//1024,'KB')
