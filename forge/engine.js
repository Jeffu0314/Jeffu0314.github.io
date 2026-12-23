function rng(s){return ()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
function generate({seed,h,d,branch,limits}){
const w=Math.round(h*1.5),n=w*h,rand=rng(seed),pick=a=>a[Math.floor(rand()*a.length)],seq=n=>Array.from({length:n},(_,i)=>i),dirs=[1,w,-1,-w],deg=m=>(m&1)+(m>>1&1)+(m>>2&1)+(m>>3&1)
const adjacent=i=>dirs.map((v,k)=>k===0&&i%w===w-1||k===2&&i%w===0||i+v<0||i+v>=n?-1:i+v)
const adj=seq(n).map(adjacent),must=seq(n).fill(0)
function join(a,b){const k=adj[a].indexOf(b);must[a]|=1<<k;must[b]|=1<<(k^2)}
let y=h-1-Math.floor(rand()*h*.35),start=y*w,route=[start]
function add(i){join(route.at(-1),i);route.push(i)}
for(let x=1;x<w;x++){
 add(x+y*w)
 if(x===w-1)break
 const target=x===w-2?Math.floor(rand()*h*.35):Math.floor(rand()*h)
 const steps=x===w-2?Math.abs(y-target):Math.min(Math.abs(y-target),Math.floor((.48+d*2.7)*rand()+.58))
 for(let l=0;l<steps;l++){y+=Math.sign(target-y);add(x+y*w)}
}
const boss=route.at(-1)
if(branch){
 const possible=route.slice(1,-1).flatMap(i=>adj[i].filter(j=>j>=0&&!must[j]).map(j=>[i,j]))
 if(possible.length)join(...pick(possible))
}
// Four door bits per tile. Constrain both sides of every opening.
let domains=seq(n).map(i=>!branch||i===start||i===boss?[must[i]]:seq(16).filter(m=>(m&must[i])===must[i]&&adj[i].every((j,k)=>j>=0||!(m&1<<k))))
function propagate(q){
 while(q.length){
  const i=q.pop()
  for(let k=0;k<4;k++){
   const j=adj[i][k];if(j<0)continue
   const possibles=domains[i].reduce((a,m)=>a|1<<((m>>k)&1),0)
   if(possibles===3)continue
   const next=domains[j].filter(m=>possibles&1<<((m>>(k^2))&1))
   if(!next.length)return false
   if(next.length<domains[j].length){domains[j]=next;q.push(j)}
  }
 }
 return true
}
const weights=[7-4*d,1,1.3+d,.45+d*.9,.08+d*.15]
function weighted(a,f){let vals=a.map(f),u=rand()*vals.reduce((x,y)=>x+y,0);return a.find((_,k)=>(u-=vals[k])<0)??a.at(-1)}
function collapse(){
 let best=Infinity,chosen=-1
 for(let i=0;i<n;i++){
  const a=domains[i];if(a.length<=1)continue
  let sum=0,log=0
  for(const m of a){const v=weights[deg(m)];sum+=v;log+=v*Math.log(v)}
  const entropy=Math.log(sum)-log/sum+rand()*1e-6
  if(entropy<best){best=entropy;chosen=i}
 }
 if(chosen<0)return true
 const prev=domains.slice(),opts=[...prev[chosen]]
 while(opts.length){
  const m=weighted(opts,m=>weights[deg(m)])
  domains[chosen]=[m]
  if(propagate([chosen])&&collapse())return true
  domains=prev.slice();opts.splice(opts.indexOf(m),1)
 }
 return false
}
if(!propagate(seq(n))||!collapse())throw Error('No compatible layout')
const tiles=domains.map(a=>a[0]),dist=seq(n).fill(-1),queue=[start];dist[start]=0
for(const i of queue)adj[i].forEach((j,k)=>{if((tiles[i]&1<<k)&&dist[j]<0){dist[j]=dist[i]+1;queue.push(j)}})
tiles.forEach((m,i)=>{if(dist[i]<0)tiles[i]=0})
if(dist[boss]<0||tiles.some((m,i)=>adj[i].some((j,k)=>!!(m&1<<k)!==!!(tiles[j]&1<<(k^2)))))throw Error('Connectivity check failed')
const type={[start]:'Start',[boss]:'Boss'},pool=queue.filter(i=>i!==start&&i!==boss),main=new Set(route),counts=[0,0,0]
const names=['Combat','Treasure','Trap']
while(pool.length&&counts.some((c,k)=>c<limits[k])){
 for(let k=0;k<3&&pool.length;k++)if(counts[k]<limits[k]){
 const id=weighted(pool,i=>(k===1?(deg(tiles[i])===1?10:1):k===0?(main.has(i)?4:1):(deg(tiles[i])===2?3:1))*(.5+dist[i]/route.length))
 pool.splice(pool.indexOf(id),1);type[id]=names[k];counts[k]++
 }
}
return {seed,h,w,start,boss,type,route,tiles,queue,counts,adj,limits}
}
