// All ice and lance distances are in the same world coordinates as the player.
const FROST_HP=14600,ICE_WARN=1.28,ICE_LIFE=4.2
function freezeAt(x,y,r=126){
 const q=deckPoint(x,y)
 S.ice.push({x:q.x,y:q.y,r,age:0,t:ICE_WARN+ICE_LIFE,active:false})
}
function inIce(spot,includeWarning=false){
 return S.ice.some(q=>(q.active||includeWarning)&&sq(spot.x-q.x)+sq((spot.y-q.y)/.76)<q.r*q.r)
}
function tickIce(dt){
 for(const q of S.ice){
  q.age+=dt;q.t-=dt
  if(q.age>ICE_WARN&&!q.active){
   q.active=true
   burst(q.x,q.y,23,'ice',271);wave(q.x,q.y,q.r,'ice',.38,2);sound('pickup',.61,.64)
  }
 }
 purge(S.ice)
}
function icePatrol(dt){
 for(let d of S.drones){
  d.age+=dt
  if(d.age<0)continue
  d.hit=max(0,d.hit-dt)
  d.x=d.sx+cos(d.age*1.2+d.i)*82+(1-ease(d.age/.95))*852
  d.y=d.sy+sin(d.age*1.7)*47;d.rot=face(d,p);d.fire-=dt
  if(!d.cold&&d.age>1.12){
   d.cold=true
   if(d.i===1)freezeAt(p.x,p.y,132)
  }
  if(d.fire<=0){
   d.fire=2.44
   for(let i=-2;i<=2;i++)red(d.x,d.y,d.rot+i*.116,217)
   pop(d.x,d.y,60,'ice');sound('shot',1.2,.8)
  }
 }
 if(S.drones.length)return
 S.wait+=dt
 if(S.wait>.74){
  clearHostiles();S.adv=0;changeScene('entry')
  b=makeBoss(p.x<810?1106:480,320)
  Object.assign(b,{frost:true,entry:0,y:-340,life:FROST_HP,mark:FROST_HP,plates:[],cycle:0,stun:0,expose:0,cast:0,launches:0})
  sound('charge',.91,.55)
 }
}
function hurtFrost(damage){
 b.hit=.083;b.life=max(0,b.life-damage*(b.expose>0?1.3:1))
 if(b.phase===1&&b.life<=FROST_HP*.5){
  b.phase=2;b.life=FROST_HP*.5;b.expose=0;b.stun=0;b.seq=0;b.charge=0
  clearHostiles();changeScene('open');S.adv=0;p.hp=min(playerMaxHP(),p.hp+2);p.cap=2
  S.flash=.17;shake(8);glacierBurst(b.x,b.y,109);sound('crush',.83,.65)
 }else if(!b.life)finishBattle()
}
function glacierBurst(x,y,r){
 wave(x,y,r*2.15,'ice',.64,8);pop(x,y,r*2.4,'ice',.38);pop(x,y,r*1.2,'cyan',.23)
 burst(x,y,min(135,round(r)),'ice',r*5.6);burst(x,y,33,'cyan',643)
}
function aimLance(side){
 const x=b.x+side*115,y=b.y-32
 const a=atan2(p.y-y,p.x-x)
 S.lances.push({x,y,a,vx:cos(a),vy:sin(a),t:6,warning:b.phase===1?1.05:.88,live:false,back:false})
 b.launches++;sound('charge',.82,1.13)
}
function incomingLance(){
 for(const q of S.lances){
  if(q.back||!q.live||q.t<=0)continue
  const x=q.x-p.x,y=q.y-p.y,u=q.vx-p.vx,v=q.vy-p.vy
  const speed=sq(u)+sq(v),dot=-x*u-y*v
  if(dot<=0||!speed)continue
  const t=min(.16,dot/speed)
  if(sq(x+u*t)+sq(y+v*t)<=sq(23))return q
 }
 return null
}
function parry(q){
 const facing=-(q.vx*p.dx+q.vy*p.dy)/hypot(q.vx,q.vy)
 if(facing<.25)return
 q.back=true;q.t=2.2;S.reflected++
 pop(q.x,q.y,110,'cyan');burst(q.x,q.y,46,'gold',406)
 sound('ready',1.83,1.42);shake(4);notice('冰矛反弹    /    命中后霜核易伤 +30%',2.5)
}
function moveLances(dt,world){
 for(const q of S.lances){
  if(S.scene!=='duel')break
  if(!q.live){
   q.warning-=world
   if(q.warning<=0){
    q.live=true
    const v=b.phase===1?498:573
    q.vx*=v;q.vy*=v;sound('dash',.79,1.68)
    burst(q.x,q.y,23,'ice',233)
   }
   continue
  }
  q.t-=q.back?dt:world
  if(q.back){
   q.a=face(q,b);q.x+=cos(q.a)*dt*1190;q.y+=sin(q.a)*dt*1190
   if(dist(q,b)<72){
    q.t=0;S.returned++;b.stun=1.03
    glacierBurst(q.x,q.y,78);shake(7);sound('crush',.82,1.12)
    label(b.x,b.y-101,'反射命中   破防 4 秒','#b5fff0',1.18)
    hurtFrost(820);if(S.scene==='duel')b.expose=4
   }
  }else{
   q.x+=world*q.vx;q.y+=world*q.vy
   if(dist(q,p)<23){
    q.t=0
    if(p.immune<=0)takeHit(q.x,q.y)
    burst(q.x,q.y,16,'ice',300)
   }
  }
  if(q.x< -130||q.x>1730||q.y< -80||q.y>980)q.t=0
 }
 purge(S.lances)
}
// Stationary lock-on attacks alternate with ice patches and rotating red volleys.
function frostBoss(dt){
 b.hit=max(0,b.hit-dt);b.kick=max(0,b.kick-dt*4)
 b.mark=max(b.life,b.mark-dt*609);b.expose=max(0,b.expose-dt)
 if(b.stun>0){b.stun-=dt;return}
 b.clock+=dt;b.next-=dt
 const hard=b.phase===2
 const tracking=S.lances.some(q=>!q.live)
 if(!tracking){
  b.x=lerp(b.x,b.ax+sin(.57*b.clock)*121,dt*1.7)
  b.y=lerp(b.y,385+cos(.72*b.clock)*120,dt*1.85)
 }
 b.charge=tracking?1:clamp(1-b.next/.44)
 if(b.next>0)return
 const i=b.seq,angle=face(b,p)
 const gap=[1.42,3.25,1.2,.59,.59,1.52,1.12,hard?1.51:3.02,2.48,.65,.65,1.49]
 b.next=gap[i];b.seq=(i+1)%gap.length
 if(i===0||i===6){
  if(i===0)b.cycle++
  if(i===6||b.cycle>1){
   freezeAt(p.x,p.y,128)
   if(hard)freezeAt(p.x+(p.x>810?-290:290),p.y+(p.y>425?-160:160),135)
  }else notice('金色冰矛来袭    /    快命中时按空格反弹',3)
  return
 }
 if(i===1||i===7||i===8){
  if(i===8&&!hard){b.next=.2;return}
  aimLance(i===8?1:-1);return
 }
 b.kick=1;wave(b.x,b.y,158,'ice',.4);sound('shot',1.26,.67)
 if(i>=3&&i<=5){
  const steps=hard?36:30
  for(let j=0;j<steps;j++){
   if(j%(steps/3)<2)continue
   const a=j*TAU/steps+b.cycle*.43+(i-3)*.095
   red(b.x+76*cos(a),b.y+66*sin(a),a,hard?237:202,.89)
  }
 }else{
  const wings=hard?4:3
  for(let z of [-1,1]){
   const x=b.x+z*142,y=b.y+4
   const a=atan2(p.y-y,p.x-x)
   for(let j=-wings;j<=wings;j++)red(x,y,a+j*.168+(i-10)*.026,hard?264:227)
  }
 }
}
