const purple='#c88aff'
function shadowAttack(aim,manual,cursor=mouse){
 const a=manual?face(p,cursor):face(p,aim)
 let target=aim
 if(manual){
  const options=b?.kind==='nullwarden'?[b,...b.nodes,...b.mirrors]:b?.segments?[...b.segments.filter(q=>q.hp>0),b]:b?[b,...(b.plates||[])]:S.drones
  target=options.filter(v=>(v===b||v.hp>0)&&abs(diff(face(p,v),a))<.74).sort((u,v)=>dist(u,p)-dist(v,p))[0]
 }else if(b&&b.kind!=='nullwarden'&&dist(p,b)<239&&dist(p,aim)>246)target=b
 const reach=target?dist(p,target):9999
 p.gun=1-p.gun;p.recoil[p.gun]=1;p.angle=a;S.fired++
 if(reach<=246){
  p.fire=.34;S.closeHits++
  const dir=face(p,target)
  S.slashes.push({x:p.x,y:p.y,a:dir,side:p.gun?1:-1,r:max(82,reach),max:.24,t:.24})
  pop(target.x,target.y,76,'violet',.167);burst(target.x,target.y,16,'violet',395)
  burst(target.x,target.y,10,'gold',302,dir+PI,1.7)
  sound('dash',.39,1.61);sound('hit',.18,1.8);shake(2.8);charge(1.25)
  harm(target,51)
 }else{
  p.fire=.305;S.throws++
  S.shots.push({blade:true,x:p.x+cos(a)*46,y:p.y+sin(a)*46,a,t:1.68,target:manual?null:aim})
  sound('shot',1.13,1.48);pop(p.x+43*cos(a),p.y+43*sin(a),41,'violet',.09)
 }
}
function cutLanding(target){
 const facing=face(target,p)+(dist(target,p)<314?(p.gun?1.21:-1.21):0)
 let best=null,weight=Infinity
 // Search both sides of the approach vector. Avoid rims, ice and active rails.
 for(let k=0;k<24;k++){
  const a=facing+PI/12*(k%2===0?-k/2:(k+1)/2)
  const reach=target===b?205:108
  const spot=fitPoint(target.x+cos(a)*reach,target.y+sin(a)*reach)
  let cost=k*.42+max(0,reach-dist(spot,target))*1.5+max(0,99-dist(p,spot))*.13
  if(inIce(spot,true)||S.hazards.some(h=>hazardContains(h,spot)))cost+=15
  if(b?.kind==='nullwarden'){
   if(dist(spot,b)<172)cost+=40
   if(b.riftPulse>1&&b.riftWarn<1&&riftContains(spot.x,spot.y,b.riftRadius+b.riftSpeed*(1-b.riftWarn)))cost+=15
  }
  if(b?.lock){
   const h=b.lock,n=(spot.y-h.y)*cos(h.a)-(spot.x-h.x)*sin(h.a)
   if(CUT.lanes.some(l=>abs(l-n)<51))cost+=18
  }
  if(cost<weight){best=spot;weight=cost}
 }
 return best
}
function initiateCut(){
 const target=closest()
 if(!target)return
 p.energy=S.ready=S.adv=S.beamBuf=S.dashBuf=0;S.beams++;S.jumps++
 p.hp=min(playerMaxHP(),p.hp+1);p.immune=max(p.immune,1.14);p.dash=0
 S.rush={from:{x:p.x,y:p.y},target,end:cutLanding(target),age:0}
 p.vx=p.vy=0;p.trail=[[],[]];sound('charge',.67,1.72);sound('dash',1.18,.92)
 wave(p.x,p.y,180,'violet',.36,6)
}
function advanceCut(dt){
 const q=S.rush
 if(!q)return
 const target=q.target
 q.age+=dt
 const v=ease(q.age/.225)
 p.x=lerp(q.from.x,q.end.x,v);p.y=lerp(q.from.y,q.end.y,v)
 p.angle=face(p,target);p.step+=dt*18
 if(S.sim%2===0)S.echoes.push({x:p.x,y:p.y,a:p.angle,t:.3,max:.3})
 for(let r of S.red)if(dist(p,r)<82)r.t=0
 if(v<1)return
 S.rush=null
 const hit=target===b||target.hp>0?target:closest()
 if(!hit||!inFight())return
 p.angle=face(p,hit)
 const cut={x:hit.x,y:hit.y,a:face(p,hit),max:.55,t:.55,r:214,big:true,side:1}
 S.slashes.push(cut);S.flash=.132;shake(10);sound('crush',.93,1.56)
 wave(hit.x,hit.y,242,'violet',.5,6);burst(hit.x,hit.y,85,'violet',644);burst(hit.x,hit.y,42,'gold',570)
 const power=627*beamBoost(S.mods[0])
 if(hit===b&&b.priority?.plate)damagePlate(b.priority,power*.85)
 if(!b)for(let d of [...S.drones])if(d!==hit&&dist(hit,d)<310)harm(d,power*.55)
 harm(hit,power)
 if(inFight())S.hitstop=.047
 p.fire=.18
}
function shadowModel(x,y,a,size=1,ghost=false){
 if(!ghost)shade(x,y+25,81*size,42*size)
 under(x,y,a,()=>{
  const steel=grad(0,-20,0,18,'#ac96e2','#584393','#1b1638','#584baa')
  for(let i of [0,1]){
   let z=i?1:-1
   under(0,0,0,()=>{
    poly('M2 2L-29 9 -63 35 -31 23 -21 29 4 19Z',steel,'#100e2c',2)
    line(-56,31,-26,16,'#ddadff',2)
    poly('M-1 10L-23 13 -55 26 -33 7 -16 2Z','#443179','#090c21')
    line(-11,7,-29,10,'#e09aff',2)
    if(!ghost){light(-32,13,23,'#a243ff');line(-31,13,-47,16,'#f3c9ff',3)}
    const swing=p.recoil[i]||0
    poly('M7 3L25 14 16 23 -9 18 -21 12Z',grad(3,1,4,24,'#dec6ff','#7c4cc1','#271a44'))
    poly('M-26 10L-14 28 6 21 12 11 -3 6Z',grad(-19,6,4,22,'#342454','#a586f0','#4b3284'))
    bolt(-4,15,2)
    under(18,19,.39-.79*swing,()=>{
     poly('M-14 -4L9 -5 13 -10 10 8 1 4 -14 5Z','#887590','#10081e')
     light(14,1,14,'#bc52ff')
     poly('M8 -3Q41 -5 61 -17 Q47 -1 9 5Z','#d691ff','#a83af4',2.2)
     poly('M9 -1Q38 -2 59 -15 Q39 0 8 2Z','#fff6ff',null)
    })
   },1,z)
  }
  poly('M-29 0L-9 -13 13 -9 31 0 13 9 -9 13Z',steel)
  poly('M-15 0L1 -9 26 0 1 9Z','#271740')
  poly('M-4 -8L12 -7 24 0 12 7 -4 8 5 0Z','#c9b0ff','#362356')
  line(15,-4,18,0,'#fd4aff',2.4);line(15,4,18,0,'#ff69ff',2.4)
  line(-21,0,-5,0,'#fbbfff',2)
 },size,size)
}
function flyingBlade(x,y,a,k=1){
 under(x,y,a,()=>{
  light(0,0,43,'#b032fd')
  poly('M-21 -39 Q33 0 -21 39 Q14 0 -21 -39Z','#fbdaff','#cb5bff',3)
  poly('M-21 -39Q34 0 -21 39Q27 0 -21 -39Z','#fff',null)
  line(-6,0,-63,0,grad(-6,0,-63,0,'#eeaeff','#7c16ff00'),5)
 },k,k)
}
function slashFX(){
 c.save();c.globalCompositeOperation='lighter'
 if(S.rush){
  const q=S.rush
  line(q.from.x,q.from.y,p.x,p.y,'#9722ff88',37);line(q.from.x,q.from.y,p.x,p.y,'#e1b4ff',5)
  circle(q.end.x,q.end.y,35,'#ffbafa',1.6)
 }
 for(let q of S.slashes)under(q.x,q.y,q.a,()=>{
  const t=q.t/q.max
  c.globalAlpha=clamp(t*1.5)
  if(q.big){
   light(0,0,180*t,'#9715f6')
   for(let k of [-1,1])under(0,0,k*(.62+.12*t),()=>{
    for(let [r,f] of [[30,'#7f14ff88'],[13,'#bd43ff'],[5,'#ffddff']])
     poly('M-265 0L0 '+(-r*t)+' 245 0 0 '+r*t+'Z',f,null)
   })
  }
  const reach=q.r*(1.09-.09*t)
  for(let [w,f] of [[33,'#5918a277'],[14,'#a820ff'],[6,'#ffd0ff']]){
   circle(0,0,reach,f,w*t,-1.23,1.23)
  }
  circle(0,0,reach*.86,'#f2afff',1.7,-.82,.88)
 },1,q.side)
 c.restore()
}
