const $=s=>document.querySelector(s),el=id=>$('#'+id)
const icons={settings:'M3 7h4m4 0h10M3 17h10m4 0h4M7 4h4v6H7zM13 14h4v6h-4z',info:'M12 11v6m0-10v.2M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',play:'M6 3l14 9-14 9z',map:'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15M15 6v15',reset:'M3 4v6h6M3 10a9 9 0 1 1 1 7',path:'M5 16a3 3 0 1 0 .1 0M19 2a3 3 0 1 0 .1 0M19 8a4 4 0 0 1-4 4H9a4 4 0 0 0-4 4',save:'M4 15v5h16v-5M12 3v12m-5-5 5 5 5-5',expand:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',dice:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2M7 7h.5M17 7h.5M12 12h.5M7 17h.5M17 17h.5',spark:'M11 3l2.5 7 6.5 2-6.5 2.5L11 22l-2.5-7.5L2 12l6.5-2zM19 2v5m-2.5-2.5h5',minus:'M5 12h14',plus:'M5 12h14M12 5v14',fit:'M4 8V4h4m8 0h4v4M4 16v4h4m8 0h4v-4M9 9h6v6H9z',x:'M5 5l14 14M5 19L19 5',check:'M7 12l3 3 7-7M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0'}
const icon=s=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[s]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)))
sprite(el('brand').getContext('2d'),'Logo',8,8)
const names=['Combat','Treasure','Trap'],limits=[5,3,2]
function key(name){
 const d=document.createElement('span');d.className='key';d.innerHTML='<canvas width="16" height="16"></canvas>'+name
 sprite(d.firstChild.getContext('2d'),name,8,8);return d
}
for(let name of ['Start',...names,'Boss'])$('.legend').append(key(name))
names.forEach((name,k)=>{
 let d=document.createElement('div');d.className='row';d.append(key(name))
 let step=document.createElement('div');step.className='step'
 for(let v of [-1,1]){
  let btn=document.createElement('button');btn.textContent=v===1?'+':'−'
  btn.setAttribute('aria-label',(v===1?'Increase ':'Decrease ')+name)
  btn.onclick=()=>{limits[k]=Math.max(0,Math.min(30,limits[k]+v));sync()}
  step.append(btn);if(v<0)step.append(document.createElement('output'))
 }
 d.append(step);el('limits').append(d)
})
const art=el('art'),ctx=art.getContext('2d'),size=el('size'),diff=el('difficulty'),seed=el('seed')
let grid,pic,zoom=1,dx=0,dy=0,path=true,timer,drag=null
function sync(){
 el('dims').textContent=Math.round(size.value*1.5)+' × '+size.value
 el('diff').textContent=(diff.value/100).toFixed(2)
 for(let b of [size,diff])b.style.setProperty('--pct',(b.value-b.min)*100/(b.max-b.min)+'%')
 document.querySelectorAll('.step').forEach((s,k)=>{s.children[1].textContent=limits[k];s.firstChild.disabled=limits[k]===0;s.lastChild.disabled=limits[k]===30})
 if(grid)el('toast').textContent=JSON.stringify(params())===last?'':'Press Generate to apply changes'
}
const params=()=>({seed:+seed.value,h:+size.value,d:diff.value/100,branch:el('branch').checked,limits:limits.slice()})
let last=''
function draw(){
 const ratio=devicePixelRatio||1,w=art.clientWidth,h=art.clientHeight
 art.width=w*ratio;art.height=h*ratio
 ctx.scale(ratio,ratio);ctx.imageSmoothingEnabled=false
 const s=Math.min(w/pic.width,h/pic.height)*zoom,W=pic.width*s,H=pic.height*s
 const clamp=(x,a)=>Math.min(a,Math.max(-a,x))
 dx=clamp(dx,Math.max(0,(W-w)/2));dy=clamp(dy,Math.max(0,(H-h)/2))
 ctx.drawImage(pic,(w-W)/2+dx,(h-H)/2+dy,W,H)
}
function fit(){zoom=1;dx=dy=0;draw()}
function change(factor){zoom=Math.min(5,Math.max(1,zoom*factor));draw()}
function run(){
 if(!/^\d{1,9}$/.test(seed.value)){el('toast').textContent='Enter 1–9 digits for the seed.';seed.focus();return}
 const p=params();last=JSON.stringify(p)
 grid=generate(p);pic=paint(grid,path);fit()
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)art.animate([{opacity:.38},{opacity:1}],{duration:340})
 el('stats').innerHTML='<b>'+icon('check')+'Connected</b> Seed '+grid.seed+' · '+grid.queue.length+' rooms · '+(grid.route.length-1)+' steps'
 art.setAttribute('aria-label','Dungeon with '+grid.queue.length+' rooms. '+names.map((n,i)=>n+' '+grid.counts[i]).join(', '))
 el('toast').textContent=limits.some((v,k)=>grid.counts[k]<v)?'Room capacity reached. '+names.map((n,k)=>n+' '+grid.counts[k]).join(' · '):''
}
el('path').onclick=function(){path=!path;this.setAttribute('aria-pressed',path);pic=paint(grid,path);draw()}
el('go').onclick=()=>{run();if(innerWidth<=860&&seed!==document.activeElement)$('.map').scrollIntoView({block:'start'})}
el('dice').onclick=()=>{seed.value=Math.floor(Math.random()*999999);run()}
el('reset').onclick=()=>{size.value=7;seed.value=200;diff.value=48;limits.splice(0,3,5,3,2);el('branch').checked=true;path=true;el('path').setAttribute('aria-pressed',true);sync();run()}
for(let b of [size,diff,seed,el('branch')])b.oninput=sync
seed.onkeydown=e=>{if(e.key==='Enter')run()}
el('expand').onclick=()=>{let big=$('.map').classList.toggle('big');document.body.style.overflow=big?'hidden':'';el('expand').innerHTML=icon(big?'x':'expand');el('expand').setAttribute('aria-label',big?'Close expanded map':'Expand map');fit()}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('.big'))el('expand').click()})
el('fit').onclick=fit;el('in').onclick=()=>change(1.35);el('out').onclick=()=>change(1/1.35)
art.onpointerdown=e=>{drag=[e.clientX-dx,e.clientY-dy];art.setPointerCapture(e.pointerId)}
art.onpointermove=e=>{if(drag){dx=e.clientX-drag[0];dy=e.clientY-drag[1];draw()}}
art.onlostpointercapture=()=>drag=null
el('save').onclick=()=>{
 const c=document.createElement('canvas');c.width=pic.width*4;c.height=pic.height*4
 const a=c.getContext('2d');a.imageSmoothingEnabled=false;a.drawImage(pic,0,0,c.width,c.height)
 let link=document.createElement('a');link.download='dungeon-'+grid.seed+'.png';link.href=c.toDataURL();link.click()
}
const dialog=$('dialog')
function modal(t,html){el('title').textContent=t;el('copy').innerHTML=html;dialog.showModal()}
el('close').onclick=()=>dialog.close();dialog.onclose=()=>el('copy').replaceChildren()
el('film').onclick=()=>modal('Original Unity prototype','<video controls autoplay muted playsinline src="unity.mp4"></video><p>Seed 200 on a 6 × 6 grid. Watch the layout change as difficulty rises from 0.17 to 0.62 to 1.00.</p>')
el('help').onclick=()=>modal('How it works','<p><strong>Start with a seed.</strong> Generate with the same settings to reproduce a map. The dice generate a fresh seed immediately. Zoom in and drag to explore.</p><p><strong>Plan the route.</strong> The gold dots trace a guaranteed route from the green gate to the red skull. Higher difficulty encourages longer detours. Steps count moves on this route, even when shortcuts exist.</p><p><strong>Resolve the branches.</strong> With branches on, Wave Function Collapse picks a low-entropy cell, chooses a door pattern and constrains its neighbors. A conflict rolls back the choice. A flood fill removes disconnected rooms.</p><p><strong>Place encounters.</strong> Combat favors the main path, treasure favors dead ends and traps favor passages. Limits are caps. When space runs out, remaining encounters are skipped.</p><hr><p>Jeff Lim · Computer Games Technology<br>Original team project with Go Jun Yang. Jeff led the project and implemented the generator. This AI-assisted JavaScript reconstruction uses new artwork and rectangular grids. Seeds reproduce layouts within this version only.</p>')
sync();run();new ResizeObserver(draw).observe(el('view'))
