function startWave(n){
 S.wave=n;S.wait=0;S.stageTime=0
 const spots=n===1?[[960,308],[1280,504],[738,186]]:[[1160,274],[627,235],[1275,585],[851,668]]
 spots.forEach(([x,y],i)=>{
  let hp=n===1?202:228,ang=atan2(y-450,x-800)
  S.drones.push({x:x+cos(ang)*630,y:y+sin(ang)*610,sx:x,sy:y,a:ang,i,age:-i*.25,hp,max:hp,hit:0,fire:1.95+i*.7,rot:ang})
 })
 notice(n===1?(S.rig?'幽影    近距自动挥斩，远距投出飞刃    空格吸弹':'双炮自动锁敌     WASD 移动  ·  空格冲刺吸收红弹'):'冲刺穿过红弹蓄能     满能量按 E '+(S.rig?'锁敌突进斩':'释放光炮'),5.3)
}
function red(x,y,a,s,flat=1,size=1){
 if(dist({x,y},p)<62)return
 S.red.push({x,y,vx:cos(a)*s,vy:sin(a)*s*flat,t:8,size,age:0})
}
function updateDrones(dt){
 for(let d of S.drones){
  d.age+=dt;if(d.age<0)continue
  let f=1-ease(d.age/1.13),a=d.age*.81+2*d.i
  d.x=d.sx+cos(d.a)*630*f+cos(a)*94;d.y=d.sy+sin(d.a)*610*f+sin(a*1.4)*61
  d.rot=face(d,p);d.hit=max(0,d.hit-dt)
  d.fire-=dt
  if(d.fire<=0){
   let amount=S.wave===1?2:3
   for(let i=-amount;i<=amount;i++)red(d.x,d.y,d.rot+i*.179,S.wave===1?165:188)
   pop(d.x,d.y,70,'red');d.fire=3.3+d.i*.19;sound('shot',1.3,.62)
  }
 }
 if(!S.drones.length){
  S.wait+=dt
  if(S.wait>.72)showDraft()
 }
}
function clearHostiles(){
 for(let r of S.red)burst(r.x,r.y,3,'red',120)
 S.red=[];S.missiles=[];S.shots=[];S.beam=null;S.rush=null;S.lances=[];S.ice=[];S.hazards=[]
}
function harm(v,amount){
 amount*=permanentFire()
 if(b?.kind&&(v===b||v.segment||v.anchor||v.mirror)){if(S.scene==='duel')hurtNewBoss(v,amount);return}
 if(v===b||v.plate){
  if(S.scene!=='duel'||(v.plate&&v.hp<=0))return
  if(b.frost){hurtFrost(amount);return}
  let multiplier=1+.05*b.broken
  if(v.plate)damagePlate(v,amount)
  else if(S.beam){
   const part=b.priority
   if(part&&S.sim%5===0)burst(part.x,part.y,4,'gold',206)
   damagePlate(part,amount*.85)
  }
  b.hit=.068;b.life=max(0,b.life-amount*multiplier)
  if(b.phase===1&&b.life<=MAXB*.5){
   b.life=MAXB*.5;b.phase=2;b.seq=0;b.lock=null;b.charge=0;S.adv=0;clearHostiles()
   changeScene('open');p.hp=min(playerMaxHP(),p.hp+2);p.cap=2;S.flash=.17
   wave(b.x,b.y,795,'red',1.14,10);burst(b.x,b.y,122,'gold',640);shake(11);sound('crush',1,.5)
  }else if(b.life<=0){
   finishBattle()
  }
 }else if(v.hp>0){
  v.hit=.09;v.hp-=amount
  if(v.hp<=0){
   S.kills++;charge(5);S.drones.splice(S.drones.indexOf(v),1);shake(4);explosion(v.x,v.y,48);sound('crush',.9,1.15)
   if(!S.drones.length)clearHostiles()
  }
 }
}
function closest(origin=p){
 if(S.scene==='duel')return b.segments||b.kind==='nullwarden'?b.priority||b:b
 if(S.scene!=='warm')return null
 let best=null,score=Infinity
 for(let d of S.drones){
  if(d.age<.68)continue
  let l=dist(d,origin)
  if(l<score){score=l;best=d}
 }
 return best
}
function drive(dt){
 let dx=+held('KeyD','ArrowRight')-held('KeyA','ArrowLeft'),dy=+held('KeyS','ArrowDown')-held('KeyW','ArrowUp')
 let l=hypot(dx,dy)
 if(stick.x||stick.y){
  dx=stick.x;dy=stick.y;l=hypot(dx,dy)
  p.fx=dx/l;p.fy=dy/l
 }else if(l){dx/=l;dy/=l;p.fx=dx;p.fy=dy}
 // A dragged attack key aims relative to the pilot, even while moving.
 const aiming=touchAim.x!==0||touchAim.y!==0
 const cursor=aiming?{x:p.x+W*touchAim.x,y:p.y+W*touchAim.y}:mouse
 let aim=closest(),manual=(aiming||mouse.down)&&!S.beam
 if(!manual&&!S.beam&&b?.priority&&aim===b&&dist(p,b.priority)>105)aim=b.priority
 let angle=manual?face(p,cursor):aim?face(p,aim):b?face(p,b):p.angle
 p.angle+=diff(angle,p.angle)*(1-Math.exp(-31*dt))
 p.angle=atan2(sin(p.angle),cos(p.angle))
 p.legs+=diff(l?atan2(dy,dx):angle,p.legs)*dt*9
 for(let k of ['immune','dash','absorb','hurt','kick','snag'])p[k]=max(0,p[k]-dt)
 p.mark=max(p.hp,p.mark-dt*2.2)
 p.cap=min(2,p.cap+dt/rechargeTime(S.mods[1]))
 if(S.rush){advanceCut(dt);return}
 if(S.dashBuf>0&&p.dash<=0&&p.cap>=1)dashNow()
 S.dashBuf-=dt
 const speed=(S.rig?372:342)*permanentMobility()*(inIce(p)?.67:1)
 if(speed<300&&!p.dash)S.frostTime+=dt
 p.vx=lerp(p.vx,dx*speed,dt*18);p.vy=lerp(p.vy,dy*speed,dt*18)
 let dashing=p.dash>0
 if(dashing){
  const v=830+440*(p.dash/.186)
  p.x+=p.dx*v*dt;p.y+=p.dy*v*dt
 }else{p.x+=p.vx*dt;p.y+=p.vy*dt}
 p.step+=dt*(4+hypot(p.vx,p.vy)*.043)
 if(b&&b.entry>=1&&S.scene!=='finish'){
  let x=p.x-b.x,y=(p.y-b.y)/.79,h=hypot(x,y)||1,r=b.segments?100:b.kind?155:b.frost?152:162+b.open*19
  if(h<r){p.x=b.x+x/h*r;p.y=b.y+y/h*r*.79}
 }
 confine()
 if(dashing&&S.sim%5===0){
  const prev=S.echoes.at(-1)
  if(!prev||dist(prev,p)>24)S.echoes.push({x:p.x,y:p.y,a:p.angle,t:.17,max:.17})
 }
 for(let i of [0,1]){
  let a=p.angle,off=i?15:-15
  let x=p.x-25*cos(a)-off*sin(a),y=p.y-25*sin(a)+off*cos(a)+3
  p.recoil[i]=max(0,p.recoil[i]-dt*13)
  let line=p.trail[i]
  for(let q of line){q.t-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt}
  purge(line)
  if(S.sim%2===0){
   let v=dashing?425:193
   line.push({x,y,vx:-v*cos(a),vy:-v*sin(a),t:dashing?.38:.28,max:dashing?.38:.28,s:dashing?1.6:1})
   if(l||dashing)spark(x,y,a+PI+rnd(-.21,.21),rnd(118,302),pilotFX(),rnd(.08,.29),.65,.95)
  }
 }
 if(p.absorb<=0&&p.harvest&&S.focus<=0){
  label(p.x,p.y-49,'吸收 × '+p.harvest);p.harvest=0
 }
 if(S.beamBuf>0&&p.energy>=100&&aim&&!S.beam){
  if(S.rig){initiateCut();return}
  if(aim.plate)aim=b
  p.energy=0;S.ready=0;S.adv=0;if(p.hp<playerMaxHP())label(p.x,p.y-58,'装甲 +1');p.hp=min(playerMaxHP(),p.hp+1);S.beams++;p.immune=max(p.immune,1.22)
  S.beam={t:1.05,angle:face(p,aim),x:aim.x,y:aim.y};S.beamBuf=0;S.flash=.113
  sound('fire');wave(p.x,p.y,235,'cyan',.51,5);shake(10)
 }
 S.beamBuf-=dt
 if(S.beam){
  let beam=S.beam;beam.t-=dt
  if(aim){
   beam.angle=p.angle=face(p,aim);beam.x=aim.x;beam.y=aim.y
   if(S.sim%2===0){burst(beam.x,beam.y,5,'gold',660,beam.angle+PI,1.9);burst(beam.x,beam.y,2,'cyan',545)}
   shake(2.8)
   harm(aim,dt*535*beamBoost(S.mods[0]))
  }
  if(beam.t<0||!aim)S.beam=null
 }
 if(S.scene==='finish')return
 p.fire-=dt
 if((aim||manual)&&inFight()&&p.fire<=0&&!S.beam){
  if(S.rig){shadowAttack(aim,manual,cursor);return}
  p.fire=.0875
  let i=p.gun;p.gun=1-i;p.recoil[i]=1
  let a=p.angle,off=i?15:-15
  let x=p.x+cos(a)*56-sin(a)*off,y=p.y+sin(a)*56+cos(a)*off
  let dir=manual?face({x,y},cursor):face({x,y},aim)
  if(manual&&dist(p,cursor)<60)dir=angle
  if(!manual&&abs(diff(a,angle))>.55){p.fire=.02;return}
  S.shots.push({x,y,a:dir,t:.94,target:manual?null:aim})
  pop(x,y,32,'cyan',.089);S.fired++;if(!i)sound('shot',.82,rnd(.91,1.1))
 }
}
function bullets(dt,worldDt){
 for(let s of S.shots){
  if((s.target?.plate||s.target?.segment||s.target?.anchor||s.target?.mirror)&&s.target.hp<=0)s.target=b.priority||b
  if(s.target&&(s.target===b||s.target.hp>0))s.a=face(s,s.target)
  let step=dt*(s.blade?1170:1940)
  s.x+=cos(s.a)*step;s.y+=sin(s.a)*step;s.t-=dt
  let found
  if(S.scene==='duel'){
   if(b.kind==='nullwarden'){
    if(s.target){
     if(dist(s,s.target)<(s.target===b?58:38))found=s.target
    }else{
     found=b.mirrors.find(q=>q.hp>0&&dist(q,s)<43)||b.nodes.find(q=>q.alive&&dist(q,s)<40)
     if(!found&&dist(s,b)<58)found=b
    }
   }else if(s.target?.segment){
    if(dist(s,s.target)<38)found=s.target
   }else if(b.segments&&!s.target){
    found=b.segments.find(q=>q.hp>0&&dist(s,q)<49)||(dist(s,b)<62?b:null)
   }else if(s.target?.plate){
    if(dist(s,s.target)<34)found=s.target
   }else if(dist(s,b)<47)found=b
   else if(!s.target)found=b.plates?.find(q=>q.hp>0&&dist(q,s)<50)
  }else found=S.drones.find(d=>d.age>.45&&dist(d,s)<30)
  if(found){
   s.t=0;burst(s.x,s.y,6,'gold',328,s.a+PI,1.48);pop(s.x,s.y,35,'gold',.082)
   if(s.blade){charge(.42);pop(s.x,s.y,60,'violet',.14);burst(s.x,s.y,9,'violet',386);harm(found,29)}
   else{charge(.125);harm(found,8)}
  }
 }
 purge(S.shots)
 for(let r of S.red){
  r.age+=worldDt;r.t-=worldDt;r.x+=worldDt*r.vx;r.y+=worldDt*r.vy
  if(r.x< -50||r.x>1650||r.y< -50||r.y>950){r.t=0;continue}
  let d=dist(r,p),beam=S.beam
  if(r.t<=0)continue
  if(p.absorb&&d<107){
   r.t=0;p.harvest++;S.absorbed++
   charge(absorbGain(S.mods[1]));S.tethers.push({x:r.x,y:r.y,t:.255,max:.255,o:r.vx>0?1:-1})
   if(p.snag<=0){sound('pickup',.94,rnd(.89,1.19));p.snag=.11}
   burst(r.x,r.y,6,'cyan',146);continue
  }
  if(beam&&(d<120||abs(sin(face(p,r)-beam.angle))*d<44&&cos(face(p,r)-beam.angle)>0&&d<dist(p,beam)+48)){
   r.t=0;burst(r.x,r.y,4,'cyan',200);continue
  }
  if(d<8+r.size*6.35&&r.t>0){r.t=0;takeHit(r.x,r.y)}
 }
 purge(S.red)
}
