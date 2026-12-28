function drawRails(h){
 const t=h.age-CUT.warning,half=CUT.half
 under(h.x,h.y,h.a,()=>{
  for(let off of CUT.lanes){
   if(t<0){
    let k=h.age/CUT.warning,wide=half+(1-k)*21
    c.fillStyle='rgba(253,46,13,'+(.088+.2*k)+')'
    c.fillRect(-1900,off-half,3800,half*2)
    for(let side of [-1,1])line(-1900,off+side*wide,1900,off+side*wide,k>.8?'#ffbe82':'#ff4526',2.2)
    c.setLineDash([13,11]);line(-1900,off,1900,off,'#ff9d69',1.8);c.setLineDash([])
    for(let x=-1500+h.age*110%96;x<1700;x+=96){
     line(x,off-10,x+10,off,'#ffb067',2);line(x+10,off,x,off+10,'#ffb067',2)
    }
   }else{
    let f=1-clamp((t-CUT.live)/CUT.fade)
    c.globalCompositeOperation='lighter';c.globalAlpha=f
    for(let [w,color] of [[82,'#ff2c1226'],[48,'#ff2c1277'],[43,'#ef2715'],[24,'#ff833e'],[10,'#fff2a5']])
     line(-1900,off,1900,off,color,w*f)
   }
  }
 })
}
function fireBeam(beam){
 let reach=dist(beam,p),t=1.05-beam.t
 let k=(.94+.05*sin(126*t))*min(1,beam.t*8)*(1+.19*S.mods[0])
 c.save();c.globalCompositeOperation='lighter'
 under(p.x,p.y,beam.angle,()=>{
  for(let z of [-1,1]){line(46,z*15,89,0,'#00ddff',5);line(48,z*15,87,0,'white',2)}
  for(let [w,f] of [[90,'#008cfc0c'],[54,'#00acfa17'],[34,'#00c9ff42'],[21,'#00dfff90'],[12,'#19ecff'],[7,'#ffffff']])line(73,0,reach,0,f,w*k)
  for(let i=0;i<3;i++){
   c.beginPath()
   for(let j=0;j<=50;j++){
    let u=j/50,v=sin(PI*u)*sin(i*2.094+u*22-t*19)*19
    c.lineTo(80+(reach-80)*u,v*k)
   }
   c.strokeStyle='#57f6ffb0';c.lineWidth=1.25;c.stroke()
  }
  for(let i=0;i<4;i++)under(72+(reach-72)*((t*1.8+i*.25)%1),0,0,()=>circle(0,0,27*k,'#75edff9d',2),.33,1)
  light(79,0,66*k,'#05bfff');circle(78,0,13*k,'#eeffff')
  light(reach,0,95*k,'#ff8434');line(reach-76,0,reach+76,0,'#fff8ee',2)
 })
 c.restore()
}
function motes(){
 c.save();c.globalCompositeOperation='lighter'
 c.globalAlpha=.59+.18*sin(S.t*3)
 light(205,109,176,'#fb4a0a')
 for(let i=0;i<47;i++){
  let f=(S.t*(.17+.018*(i%9))+i*.62)%1
  let x=(i*47%337)+sin(f*7+i)*19,y=272-x*.67-f*137
  c.globalAlpha=(1-f)*.9;line(x,y,x+1,y-2-i%6,'#ff833a',1.1+i%2)
 }
 c.restore()
}
function jetTrail(){
 c.save();c.globalCompositeOperation='lighter'
 for(let rail of p.trail){
  for(let [w,f] of (S.rig?[[22,'#893aff39'],[9,'#a65aff89'],[4,'#eac4ff']]:[[22,'#009ce623'],[9,'#00cbff67'],[4,'#56efff']])){
   c.lineCap='round'
   for(let i=1;i<rail.length;i++){
    let r=rail[i],q=rail[i-1],power=r.t/r.max
    if(r.s!==q.s||sq(r.x-q.x)+sq(r.y-q.y)>sq(36))continue
    c.globalAlpha=power
    line(q.x,q.y,r.x,r.y,f,w*power*r.s)
   }
  }
 }
 c.globalCompositeOperation='source-over'
 for(const q of S.echoes){
  if(dist(q,p)<38)continue
  c.globalAlpha=.24*q.t/q.max
  under(q.x,q.y,q.a,()=>{
   const color=S.rig?'#cfa2ff':'#89f6ff'
   poly(S.rig?'M-47 -25L27 -14 42 0 27 14 -47 25 -19 0Z':
    'M-38 -26L-3 -15 46 -14 31 -8 20 0 31 8 46 14 -3 15 -38 26 -18 0Z',
    S.rig?'#995ffc':'#16bdeb',color,2)
  })
 }
 c.restore()
}
function effects(){
 for(let item of S.scars){
  let {x,y,a,t,max:m,v,r}=item,z=m-t
  under(x+cos(a)*v*z,y+sin(a)*v*z+180*z*z-100*z,a+z*7,()=>poly('M-1 -1L1 0 .3 1 -.7 .6Z','#473945','#ff854e',.19),r*t/m,r*t/m)
 }
 c.save();c.globalCompositeOperation='lighter'
 for(let q of S.flecks){c.globalAlpha=q.t/q.max;light(q.x,q.y,q.r*q.t/q.max,col[q.color])}
 for(let q of S.circles){c.globalAlpha=q.t/q.max;circle(q.x,q.y,q.r*(1-sq(q.t/q.max)),col[q.color],q.w*q.t/q.max)}
 for(let q of S.sparks){
  let f=q.t/q.max,x=q.x-q.vx*.043*q.len,y=q.y-q.vy*.043*q.len
  c.globalAlpha=min(1,f*1.7);line(q.x,q.y,x,y,col[q.color],q.wide)
  if(q.wide>1.48)line(q.x,q.y,x,y,'#fff4d7',q.wide*.44)
 }
 for(let q of S.tethers){
  let k=1-q.t/q.max
  let ax=lerp(q.x,p.x,.53)+q.o*57,ay=lerp(q.y,p.y,.53)-50
  c.globalAlpha=(1-k)*.9
  c.beginPath();c.moveTo(q.x,q.y);c.quadraticCurveTo(ax,ay,p.x,p.y);c.strokeStyle='#22efff';c.lineWidth=2.7;c.stroke()
  let x=sq(1-k)*q.x+2*k*(1-k)*ax+k*k*p.x,y=sq(1-k)*q.y+2*k*(1-k)*ay+k*k*p.y
  light(x,y,16,'#00eaff');circle(x,y,5,'#edffff')
 }
 c.restore()
}
function drawRiftScout(d){
 under(d.x,d.y,d.rot,()=>{
  const ready=clamp(1-d.fire/.62)
  for(const z of [-1,1])under(-4,0,-.08-.2*ready+.06*sin(d.age*5),()=>{
   line(-10,-17,-62,-17,grad(-62,0,-10,0,'#7e48ff00','#ce79ff'),4)
   poly('M-33 -29L-9 -34 26 -16 32 -6 -9 -9 -27 -18 -13 -21Z',wardenSteel(0,-34,0,-6),'#100c1c',2)
   poly('M-33 -29L-9 -34 26 -16 32 -6 19 -13 -9 -29Z',wardenGold(-22,-34,22,-9),'#462035',1)
   line(-11,-22,10,-16,'#f7afff',2)
   bolt(-6,-14,3)
  },1,z)
  poly('M-33 0L-1 -17 34 0 -1 17Z',wardenGold(-6,-17,9,17),'#160e26',2)
  poly('M-21 0L-1 -13 28 0 -1 13Z','#1b0c2e')
  const hue=d.hit>0||ready>0?'#ff5829':'#cb5fff'
  light(5,0,24+ready*23,hue)
  poly('M-7 0L2 -7 18 0 2 7Z','#fff1db',hue,2)
  if(ready>0)line(28,0,41+72*ready,0,'#ff775eaf',1.8)
 })
}
// Do not hold the first interactive frame hostage to a slow backdrop request.
function paintPlate(img,...coords){
 if(img.complete&&img.naturalWidth){c.drawImage(img,...coords);return}
 const ice=img===iceImg
 c.fillStyle=grad(0,0,W,H,ice?'#152944':'#2c2228','#081224',ice?'#1e3f5e':'#40271b')
 c.fillRect(0,0,W,H)
 for(let x=0;x<W;x+=100)line(x,0,x,H,'#91bbff12',2)
 for(let y=0;y<H;y+=100)line(0,y,W,y,'#91bbff12',2)
}
function draw(){
 if(endScreen()){drawEnding();return}
 c.save()
 // Keep the full arena visible under the phone controls through the explosion.
 if(S.finale&&!touchMode)focusCamera(S.finale)
 if(S.level>=3)v6Backdrop(S.level)
 else if(S.level===2){station();frostFields()}
 else{paintPlate(floorImg,-8,-5,W+16,H+10);motes()}
 if(S.mode==='title'){hangar();c.restore();return}
 if(S.mode==='garage'){drawGarage();c.restore();return}
 c.save();c.translate(S.shakeX,S.shakeY)
 if(b&&S.scene!=='finish'){if(b.kind)drawNewBoss();else if(b.frost)frostModel();else boss();if(S.scene==='duel'&&b.priority)lockMarker(b.priority)}
 if(S.scene==='finish'){if(b.kind)drawNewFinale();else if(b.frost)iceFinale();else drawFinale()}
 for(let d of S.drones){
  if(d.age<0)continue
  shade(d.x,d.y+21,65,30)
  if(d.v6&&S.level===5)drawRiftScout(d)
  else if(d.v6)drawEscort(d);else if(d.ice)iceScout(d)
  else under(d.x,d.y,d.rot,()=>{
   stamp('scout')
   if(d.hit>0)light(2,0,33,'#ff832a')
   if(d.fire<.5){light(23,0,35-43*d.fire,'#ff3006');line(32,0,105,0,'#ff451e8f',1.6)}
  })
  line(d.x-24,d.y-39,d.x+24,d.y-39,ink,6)
  line(d.x-24,d.y-39,d.x-24+48*d.hp/d.max,d.y-39,'#ff5339',3)
 }
 if(S.hazards.length)v6HazardsArt()
 if(b?.lock)drawRails(b.lock)
 if(S.lances.length)lanceArt()
 if(p.hp>0){
  jetTrail()
  if(S.focus)ghostTrails()
  if(p.absorb>0)light(p.x,p.y,115,S.rig?'#9760fa':'#03b6e7')
  // A moving cyan chevron picks out the pilot against the Warden's gold armour.
  if(b?.kind==='nullwarden'&&S.scene==='duel'&&dist(p,b)<345){
   shade(p.x,p.y,92,77,.9)
   under(p.x,p.y-58+3*sin(S.t*5),0,()=>{
    poly('M-13 -8L0 -3 13 -8 0 6Z','#8fffff','#031123',2.5)
   })
  }
  if(p.absorb>0){
   for(let i=0;i<4;i++){
    let a=TAU*i/4+S.t*11
    circle(p.x,p.y,90,S.rig?purple:cyan,2.7,a,a+1.18)
    circle(p.x,p.y,99,'#a3fcff',1,a+.1,a+.62)
   }
  }else if(p.immune>0&&!S.beam)circle(p.x,p.y,46,'#9be8f6ab',2)
  if(p.energy>=100){
   for(let i=0;i<3;i++){let z=TAU*i/3-S.t*2;circle(p.x,p.y,56,cyan,2,z,z+.65)}
  }
 }
 c.save();c.globalCompositeOperation='lighter'
 for(let q of S.shots){
  if(q.blade){flyingBlade(q.x,q.y,q.a);continue}
  for(let [w,f] of [[13,'#00b6ff27'],[6,'#00c6ff80'],[2,'#c0fdff']])line(q.x,q.y,q.x-64*cos(q.a),q.y-64*sin(q.a),f,w)
  light(q.x,q.y,15,'#33cdff')
 }
 c.restore()
 drawMissiles()
 // Bloom, homing trails and the lance's deflection flash stay behind the
 // armour. The pilot and the incoming hostile rounds keep their silhouettes.
 drawShards();effects()
 if(p.hp>0)hero(p.x,p.y,p.angle)
 if(S.rig)slashFX()
 if(S.beam)fireBeam(S.beam)
 for(let q of S.red)under(q.x,q.y,atan2(q.vy,q.vx),()=>stamp('orb'))
 if(p.hp>0){
  circle(p.x,p.y,5.2,'#002b37');circle(p.x,p.y,3.5,'#19f8ff');circle(p.x,p.y,1.7,'#fff')
 }
 for(let q of S.labels){
  c.globalAlpha=clamp(q.t*6);txt(q.text,q.x,q.y-24*(1-q.t/q.max),18,q.color)
 }
 c.restore();c.restore()
 if(S.injury>0){c.globalAlpha=S.injury;c.fillStyle=grad(0,0,0,H,'#df170f','#ff0e0000','#ff0e0000','#ff0e0000','#df170f');c.fillRect(0,0,W,H);c.globalAlpha=1}
 if(S.flash>0){c.globalAlpha=S.flash;c.fillStyle='#dcfaff';c.fillRect(0,0,W,H);c.globalAlpha=1}
 ui()
}
