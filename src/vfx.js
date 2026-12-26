function lockMarker(part){
 const k=part.hp/(part.max||PLATE_HP)
 under(part.x,part.y,0,()=>{
  const turn=S.t*.54
  for(let i=0;i<4;i++){
   let angle=turn+i*PI/2
   circle(0,0,43,'#120d11af',5,angle,angle+.55)
   circle(0,0,43,'#ffe5a3',2,angle,angle+.55)
  }
  line(-27,49,27,49,'#080911',7)
  line(-26,49,-26+52*k,49,k>.3?'#ffe9b3':'#ff7841',4)
  circle(0,0,5,'#2b1814');circle(0,0,2.7,'#ffc460')
 })
}
function drawShards(){
 for(let q of S.fragments){
  let z=q.max-q.t,x=q.x+q.vx*z,y=q.y+q.vy*z,h=z*(q.lift-z*290)
  c.save();c.globalAlpha=clamp(q.t*4)
  shade(x,y+28,q.r*1.22,q.r*.5,.6)
  under(x,y-max(-20,h),q.a+q.spin*z,()=>{
   poly('M-1 -.35 L-.2 -.78 1 .03 .12 .67 -.9 .49Z','#41343c','#231820',.1)
   poly('M-1 -.35 L-.2 -.78 1 .03 .12 .41 -.85 .23Z','#e8d4c9','#aa8d82',.065)
   line(-.86,.2,.08,.46,'#ffac54',.12)
  },q.r,q.r*(.22+.73*abs(cos(z*7))))
  c.restore()
 }
}
function drawMissiles(){
 for(let m of S.missiles){
  c.save();c.globalCompositeOperation='lighter'
  for(let i=1;i<m.trail.length;i++){
   const [x,y]=m.trail[i-1],[X,Y]=m.trail[i]
   c.globalAlpha=i/10
   line(x,y,X,Y,'#ff77296f',6);line(x,y,X,Y,'#ffcf6b',2.5)
  }
  c.restore()
  under(m.x,m.y,m.a,()=>{
   light(-12,0,19,'#ff8825')
   poly('M-14 -6L-7 -4 5 -4 14 0 5 4 -7 4 -14 6 -10 0Z','#f9e4c9')
   line(6,-2,6,2,'#ff6234',3);line(-7,-3,-7,3,'#5e4b45',2);line(-12,0,-21,0,'#fff4ba',3)
  })
 }
}
function ghostTrails(){
 let g=S.ghost,k=S.focus/FOCUS_TIME
 c.save();c.globalCompositeOperation='lighter'
 // jetTrail already draws the afterimages. Only trace the perfect-dodge lane.
 c.globalAlpha=k*.6
 light(g.x,g.y,62,'#a242ff')
 c.globalAlpha=k
 for(let side of [-1,1]){
  const x=g.dy*side*32,y=-g.dx*side*32
  line(g.x+x,g.y+y,p.x+x,p.y+y,'#c086ff',2)
  line(g.x+x*1.3,g.y+y*1.3,p.x+x*1.3,p.y+y*1.3,'#ffeb9f',1)
 }
 c.restore()
}
function focusHUD(){
 const f=S.focus/FOCUS_TIME
 c.save();c.globalAlpha=clamp(f*4)
 const g=c.createRadialGradient(800,450,220,800,450,895)
 g.addColorStop(0,'#181f4900');g.addColorStop(.7,'#26155f22');g.addColorStop(1,'#9e64f86a')
 c.fillStyle=g;c.fillRect(0,0,W,H)
 const anchor=S.ghost.badgeY
 under(800,anchor-8*(1-f),0,()=>{
  slant(-153,-32,290,69,'#100d24da','#cc96ff',16)
  for(let z of [-1,1]){
   line(z*170,0,z*233,0,'#e3bcff',2);line(z*178,5,z*207,5,'#ac7cfe',2)
  }
  txt(S.ghost.rift?'穿 环 反 制':'完 美 闪 避',0,-3,25,S.ghost.rift?'#83ffff':'#fffbe7')
  txt((S.ghost.rift?'能量 +50':'能量 +20')+'     冲刺 +½ 格',0,23,17,'#e4c5ff')
 })
 c.restore()
}
// The camera transforms the entire arena, never a pre-rendered screenshot.
function focusCamera(f){
 let z=f.zoom
 const x=clamp(W/2-f.x*z,W*(1-z),0),y=clamp(H/2-f.y*z,H*(1-z),0)
 c.translate(x,y);c.scale(z,z)
}
function drawFinale(){
 const f=S.finale
 if(!f||f.time>=CORE_BURST){
  shade(b.x,b.y,292,187,.98)
  under(b.x,b.y,0,()=>{
   c.globalAlpha=.53;stamp('body',0,0,.84)
   circle(0,0,108,'#0c090c');light(0,0,112,'#b03c12')
   for(let i=0;i<11;i++)under(0,0,i*2.19,()=>{stamp('claw',135+i*12,0,.83);light(110+i*5,9,20,'#e95414')})
  },1,.84)
  return
 }
 boss()
 let t=f.time,k=ease(t/CORE_BURST)
 c.save();c.globalCompositeOperation='lighter'
 if(f.ray&&t<.63){c.globalAlpha=1-ease(t/.63);fireBeam({x:b.x,y:b.y,angle:face(p,b),t:.76})}
 c.globalAlpha=.38+k*.57
 under(b.x,b.y,0,()=>{
  light(0,0,90+65*k,'#ff7520')
  for(let i=0;i<13;i++){
   let a=i*2.4+t*.16,n=30+(80+sin(i*53)*65)*k
   under(0,0,a,()=>{
    poly('M0 -6L'+n+' 0 0 6Z','#ffb04d9c',null)
    line(0,0,n*.86,1,'#ffe796',1.34)
   })
  }
  line(-335,0,335,0,grad(-335,0,335,0,'#ff6e1400','#ff6e1455','#fffde9','#ff6e1455','#ff6e1400'),3+k*4)
  circle(0,0,23+16*k,'#fff4cd');light(0,0,51,'#fffef0')
 })
 c.restore()
}
function finishHUD(){
 let f=S.finale,n=clamp((f.zoom-1)/.8),h=65*n
 c.fillStyle='#02060a';c.fillRect(0,0,W,h);c.fillRect(0,H-h,W,h)
 c.save();c.globalAlpha=n
 for(let i=0;i<3;i++)slant(59+14*i,H-42,7,19,'#ff7443',null,7)
 if(b.kind==='nullwarden'){
  txt('零 界 看 守     /     王 座 崩 塌',127,H-24,21,'#ffe6ac','left')
  txt('断锚   '+b.anchorBreaks+' / 4      破镜   '+b.mirrorBreaks+'      完美闪避   '+S.perfects,1536,H-24,18,'#f1e5ff','right')
  c.restore();return
 }
 if(b.kind){
  txt(b.segments?'百 足     /     脊 椎 殉 爆':'天 罚     /     星 门 坍 缩',127,H-24,21,'#fff0cc','left')
  txt((b.segments?'断节  '+b.broken+' / 7':'轨道炮   '+b.pulses+' 发')+'      完美闪避   '+S.perfects,1536,H-24,18,'#dae5ee','right')
  c.restore();return
 }
 txt(b.frost?'霜 核     /     冰 晶 碎 裂':'蚀 日     /     核 心 崩 解',127,H-24,21,'#ffdec8','left')
 txt((b.frost?'冰矛反弹   '+S.returned:'月甲击破   '+b.broken+' / 6')+'       完美闪避   '+S.perfects,1536,H-24,18,'#dae5ee','right')
 c.restore()
}
