const $=s=>document.querySelector(s)
const ambient=$('#ambient'),sound=$('#sound'),modal=$('dialog'),inside=$('#inside')
const shots=[
 ['Combat','combat','Hizuki targets a wolf with Ash Strike.','The wolf is about to deal 7 damage. With 3 Energy left, do you block or commit to an attack?'],
 ['Deck','deck','A collection of attack, defence and skill cards.','Each reward changes the odds of drawing a key card. Players can skip a reward to keep the deck small.'],
 ['World map','741','Branching routes between encounters on a parchment map.','The map connects encounters in layers. In co-op, both players vote on which route to take.'],
 ['Ash Soul','ash-soul','The choice between absorbing and purifying a soul.','Absorb adds 40 Chaos and offers a Corrupted Card. Purify removes up to 20 Chaos and offers a free upgrade.'],
 ['Co-op','co-op','Two views of an online battle with separate hands.','The host validates each play. Enemies act after both active players finish their turns.']
]
let current=0,mode='',playing=false
function choose(k){
 current=k
 const [,file,alt,caption]=shots[k]
 for(const img of document.querySelectorAll('#shot,.large')){img.src=file+'.webp';img.alt=alt}
 for(const t of document.querySelectorAll('.tabs')){
  t.replaceChildren(...shots.map(([name],i)=>{
   const b=document.createElement('button')
   b.textContent=name;b.setAttribute('aria-pressed',k===i)
   if(k===i)b.className='active'
   b.onclick=()=>{choose(i);t.children[i].focus({preventScroll:true})}
   return b
  }))
  t.nextElementSibling.textContent=caption
 }
}
choose(0)
const preview=paint(generate({seed:200,h:7,d:.48,branch:true,limits:[5,3,2]}),true)
$('#map').append(preview)
const nav=[...document.querySelectorAll('nav a')]
function track(){
 $('header').classList.toggle('stuck',scrollY>50)
 const bottom=innerHeight+scrollY>=document.documentElement.scrollHeight-3
 let index=0
 nav.forEach((a,i)=>{if($(a.hash).getBoundingClientRect().top<=Math.max(90,innerHeight*.28))index=i})
 if(bottom)index=nav.length-1
 nav.forEach((a,i)=>i===index?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
}
addEventListener('scroll',track,{passive:true});addEventListener('pageshow',track);addEventListener('resize',track);track()
for(let i=0;i<64;i++){
 const dot=document.createElement('i')
 dot.style.cssText='left:'+Math.random()*100+'%;animation-duration:'+(7+Math.random()*11)+'s;animation-delay:-'+Math.random()*20+'s;scale:'+(Math.random()*.8+.3)
 $('.ash').append(dot)
}
ambient.volume=.3
async function music(on){
 try{if(on)await ambient.play();else ambient.pause()}catch{on=false}
 sound.setAttribute('aria-pressed',String(on));sound.querySelector('span').textContent=on?'Sound on':'Sound off'
}
sound.onclick=()=>music(ambient.paused)
const content={
 showcase:['Soul of Ash · Showcase','<video autoplay controls playsinline src="showcase.mp4" poster="combat.webp"></video><p class="caption">A walkthrough in game screenshots · 2 min 48 sec</p>'],
 gallery:['Soul of Ash','<img class="large" alt=""><div class="tabs"></div><p class="caption"></p>'],
 forge:['Dungeon Forge · Web remake','<iframe title="Interactive JavaScript dungeon generator" src="forge/index.html"></iframe>'],
 systems:['Building Soul of Ash',`<div class="notes">
 <h5>Two hands, one enemy turn</h5>
 <p>I used Unity Netcode for GameObjects to keep a two-player run in sync. Each player has their own cards, Energy and relics. The host checks card plays and updates shared state, including enemy health and Chaos. It waits for both active players to finish before resolving the enemy turn.</p>
 <h5>How enemies choose an action</h5>
 <p>I used fuzzy logic to score actions from both characters’ health ratios, the player’s Block and the enemy’s Strength. In one test, the attack score rose from 0.07 to 0.74 as the player’s health fell from full to 15%. The enemy attacked in both cases, so I checked the scores alongside the final action.</p>
 <h5>One point changes the ending</h5>
 <p>Purifying at least two boss souls unlocks the Purify ending only if final Chaos stays below 90. A run that finishes at 89 and one that finishes at 90 can tell different stories, even with the same number of purified souls.</p>
 <a class="textlink" href="https://github.com/Jeffu0314/Soul-of-Ash" target="_blank" rel="noopener">Game information on GitHub</a></div>`],
 prototype:['The open doorway problem',`<div class="notes">
 <video controls autoplay muted playsinline src="forge/unity.mp4"></video>
 <p class="caption">Unity prototype · Seed 200 · Difficulty 0.17, 0.62 and 1.00</p>
 <h5>What I built</h5>
 <p>I led the coursework project with Go Jun Yang and implemented the C# generator. It lays out the main path and branches first. A Wave Function Collapse solver considers only unresolved branch cells, so it can have little work left once those paths are in place.</p>
 <h5>Why a connected map can still have holes</h5>
 <p>As I increased difficulty, I noticed doors opening into empty space. A branch tile could satisfy the required exits and still have an extra opening. My breadth-first search checked whether the boss was reachable. It never checked every wall, and the generator could accept partial results after a failed check.</p>
 <h5>What I would change in Unity</h5>
 <p>Check every shared edge in both directions. A doorway must face a doorway, and a wall must face a wall. Reject openings at the map boundary, then check that every occupied room is reachable.</p>
 <p>The separate AI-assisted JavaScript remake demonstrates these checks with its own map layout. Its seeds produce different maps from Unity.</p></div>`]
}
document.querySelectorAll('[data-show]').forEach(b=>b.onclick=()=>{
 mode=b.dataset.show
 playing=!ambient.paused
 if(playing)ambient.pause()
 const [title,html]=content[mode]
 $('#modal-title').textContent=title
 modal.className=mode==='forge'?'wide':mode==='systems'||mode==='prototype'?'reading':''
 inside.innerHTML=html
 if(mode==='gallery')choose(current)
 modal.showModal();modal.scrollTop=0
})
$('#close').onclick=()=>modal.close()
modal.onclose=()=>{inside.replaceChildren();if(playing)music(true);mode=''}
modal.onclick=e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}}
document.addEventListener('keydown',e=>{if(mode==='gallery'&&['ArrowLeft','ArrowRight'].includes(e.key))choose((current+shots.length+(e.key==='ArrowRight'?1:-1))%shots.length)})

const menu=$('.menubtn')
function toggleMenu(open){
 menu.setAttribute('aria-expanded',open)
 $('header').classList.toggle('menu-open',open)
}
menu.onclick=()=>toggleMenu(menu.getAttribute('aria-expanded')!=='true')
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){toggleMenu(false);menu.focus()}})
document.addEventListener('focusin',e=>{if(!$('header').contains(e.target))toggleMenu(false)})
