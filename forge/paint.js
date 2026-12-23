const sprites={
Start:['#48ffcb','#156b68','#bcfff3',[
'    ggggg    ','  gglllllgg  ',' gllgggggllg ',' glg     glg ','glg  lll  glg','glg lgggl glg','glg lg g lglg','glg lg g lglg','glg lg g lglg','glg lg g lglg','ggg lllll ggg',' glllllllllg ','ggggggggggggg']],
Combat:['#ff936b','#af3839','#ffebe1',[
'll         ll','lll       lll',' gll     llg ','  gll   llg  ','   gll llg   ','    glllg    ','     lll     ',' g  llgll  g ',' ghllg gllhg ','  ghg   ghg  ',' hg gg gg gh ','gh  g   g  hg','g           g']],
Treasure:['#ffca48','#aa5421','#fff7ae',[
'             ','             ','  ggggggggg  ',' glggggggglg ',' gghhhhhhhgg ',' ggggggggggg ',' g   lll   g ',' ggggg ggggg ',' ghhhggghhhg ',' ghhhhhhhhhg ',' ggggggggggg ']],
Trap:['#cf95ff','#8144c1','#f4dfff',[
'             ','      l      ','      l      ','  l  lgg  l  ','  l  lgg  l  ',' lg  lgg  lg ',' lgg lgg lgg ',' lgg glg lgg ','lggghggghgggg','ghhhhggghhhhg','ggggggggggggg','hhhhhhhhhhhhh']],
Boss:['#ff5367','#a31e43','#ffb8b6',[
'l           l','g   ggggg   g','gg glllllg gg',' ggggggggggg ','  ggggggggg  ',' ggggggggggg ',' gg   g   gg ',' gg   g   gg ',' ggggggggggg ','  ggg h ggg  ','   ggggggg   ','   g g g g   ']],
Logo:['#ffc474','#bc713c','#ffe4a4',[
'     lll     ','   llgggll   ','  ggg   ggg  ',' gg  ggg  gg ',' lg gl ll gl ','gg gl   lg gg','gg g  l  g gg','   g  g  g   ','gg g  g  g gg','gg g hgh g gg','   g  h  g   ','gg g     g gg','ggggggggggggg']]
}
function sprite(c,name,x,y){
const [g,h,l,rows]=sprites[name],colors={g,h,l}
for(let border of [1,0])rows.forEach((r,j)=>[...r].forEach((a,i)=>{
 if(!colors[a])return
 c.fillStyle=border?'#0b0916':colors[a]
 c.fillRect(x+i-6-border,y+j-6-border,1+2*border,1+2*border)
}))
}
function paint(g,path){
const unit=38,W=g.w*unit+12,H=g.h*unit+12,canvas=document.createElement('canvas')
canvas.width=W;canvas.height=H
const c=canvas.getContext('2d'),r=rng(g.seed+817),choice=a=>a[Math.floor(r()*a.length)]
const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
const glow=(x,y,size,col)=>{let grd=c.createRadialGradient(x,y,0,x,y,size);grd.addColorStop(0,col);grd.addColorStop(1,col.slice(0,7)+'00');box(x-size,y-size,2*size,2*size,grd)}
const X=i=>25+i%g.w*unit,Y=i=>25+Math.floor(i/g.w)*unit
box(0,0,W,H,'#0e0e17')
const rocks=['#191927','#151523','#222130','#131322']
for(let i=0;i<g.w*g.h*10;i++){
 let x=Math.floor(r()*W),y=Math.floor(r()*H),s=Math.floor(r()*4)+1
 box(x,y,s+1,s,choice(rocks));box(x,y,s,1,'#252536')
 if(r()<.1){box(x+4,y-2,1,2,'#394055');box(x+6,y,1,1,'#323049')}
}
const floor=new Uint8Array(W*H)
function fill(x,y,w,h){for(let j=0;j<h;j++)floor.fill(1,(y+j)*W+x,(y+j)*W+x+w)}
for(let i of g.queue){
 let x=X(i),y=Y(i),s=g.type[i]?12:9
 fill(x-s,y-s,2*s+1,2*s+1)
 if(g.tiles[i]&1)fill(x,y-4,unit,9)
 if(g.tiles[i]&2)fill(x-4,y,9,unit)
}
const has=(x,y)=>floor[x+y*W]
const bricks=['#535371','#626384','#484d6a','#656685','#474966'],faces=['#282a44','#33334e','#31304a','#292840']
for(let y=4;y<H-4;y++)for(let x=4;x<W-4;x++){
 if(!has(x,y))continue
 if(!has(x,y-1)||!has(x,y+1)||!has(x-1,y)||!has(x+1,y)){
 box(x-4,y-4,9,14,'#070812');box(x-3,y-3,7,11,'#232138')
 }
}
for(let y=4;y<H-4;y++)for(let x=4;x<W-4;x++){
 if(!has(x,y))continue
 if(!has(x,y+1)){
 box(x-2,y+1,5,5,choice(faces));box(x,y+2,1,4,x%6?'#27263c':'#171627')
 }
}
for(let y=4;y<H-4;y++)for(let x=4;x<W-4;x++){
 if(!has(x,y))continue
 for(let k of [-1,1]){
 if(!has(x+k,y)){
 box(x+(k<0?-3:1),y,3,1,y%6?choice(bricks):'#202139')
 box(x+2*k,y,1,1,y%6===1?'#9390af':'#46455e')
 }
 if(!has(x,y+k)){
 let t=k<0?y-4:y+1
 box(x,t,1,4,x%7?bricks[(Math.floor(x/7)+y)%5]:'#1b1b30')
 box(x,t,1,1,x%7?'#9090ac':'#28283e')
 if(k<0)box(x,y-1,1,2,x%6?'#24253d':'#191829')
 }
 }
}
for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(has(x,y)){
 const shade=(Math.floor(x/5)*761+Math.floor(y/5)*857)%17
 box(x,y,1,1,x%5===0||y%5===0?'#26263b':['#30314b','#383851','#30324b','#34344e'][shade%4])
 if(!has(x,y-2)||!has(x-1,y))box(x,y,1,1,'#0c0c1c88')
 else if(r()<.04)box(x,y,1,1,'#494960')
}
if(path){
 for(let j=1;j<g.route.length;j++){
 let a=g.route[j-1],b=g.route[j]
 for(let t=0;t<unit;t+=5){
 const x=X(a)+Math.sign(X(b)-X(a))*t,y=Y(a)+Math.sign(Y(b)-Y(a))*t
 glow(x,y,6,'#ffab3236');box(x-1,y-1,2,2,'#ffcf76')
 }
 }
}
for(let i of g.queue){
 let x=X(i),y=Y(i),name=g.type[i],s=name?12:9
 if(name||r()<.47){
 let tx=x+(r()<.5?1:-1)*(s-2),ty=y-s
 box(tx-1,ty-1,3,5,'#1c121e');glow(tx,ty,16,'#ff752695');box(tx,ty-3,1,3,'#fe8131');box(tx-1,ty-1,3,3,'#ffb643');box(tx,ty,1,2,'#fff7b0')
 }
 if(name){glow(x,y,19,sprites[name][0]+'64');sprite(c,name,x,y)}
}
return canvas
}
