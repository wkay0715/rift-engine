// Single-run equipment. The preview text and the simulation use the same numbers.
const PLATE_HP=1760, SALVO_TIME=2.4, MISSILE_DAMAGE=24, FOCUS_TIME=.4
const beamBoost=level=>1+level*.35
const rechargeTime=level=>RECHARGE*(1-level*.25)
const absorbGain=level=>13+level*4
const loadout=[
 {get name(){return S.rig?'刃能过载':'光炮过载'},type:'反击',color:'#47eeff',brief:l=>(S.rig?'突进斩伤害 +':'光炮伤害 +')+35*l+'%',
  detail:l=>'满能量释放，仍可修复 1 格装甲'},
 {name:'冲刺回充',type:'机动',color:'#b9a0ff',brief:l=>'冲刺冷却 −'+25*l+'%',
  detail:l=>'每吸收 1 发红弹，获得 '+absorbGain(l)+' 能量'},
 {name:'追踪导弹',type:'火力',color:'#ffba68',brief:l=>'每 2.4 秒发射 '+l*2+' 枚',
  detail:l=>'每枚 '+MISSILE_DAMAGE+' 伤害，自动追击目标'}
]
function stopControls(){
 releaseStick();releaseAim()
 keys.clear();mouse.down=false;S.dashBuf=S.beamBuf=0
}
function showDraft(){
 clearHostiles();stopControls()
 S.mode='draft';S.draftTime=0;S.focus=S.dodgeCD=S.kick=S.injury=S.shakeX=S.shakeY=0
 S.adv=0;S.labels=[];S.echoes=[];S.tethers=[];p.vx=p.vy=p.dash=p.absorb=p.harvest=0
 p.trail=[[],[]];sound('ready',.82,.92)
}
function equip(i){
 if(S.mode!=='draft'||S.draftTime<.32||!loadout[i]||S.picks.length>=2)return
 unlock();stopControls();mouse.seen=false
 S.mods[i]++;S.picks.push(i);S.mode='play';S.clickLock=.26
 p.immune=.82;p.cap=2;p.launcher=.54
 sound('pickup',1.26);wave(p.x,p.y,195,'cyan',.55,4)
 if(S.level>1){if(S.picks.length<2){S.wave=2;showDraft()}else deployStage()}
 else if(S.wave===1)startWave(2)
 else{
  S.adv=0;changeScene('entry');p.hp=p.mark=playerMaxHP()
  b=makeBoss(p.x<825?1128:472,315);b.entry=0;b.y=-300
  sound('charge',.94,.59)
 }
}
// Only test at the start of a dash. Count a bullet if its relative trajectory
// intersects the pilot's actual hit disc within the next 145 ms.
function isPerfectWindow(){
 if(p.immune>0||S.dodgeCD>0||!inFight()||S.beam||S.rush)return false
 if(b?.kind==='nullwarden'&&riftIncoming())return true
 if(incomingLance()||S.hazards.some(h=>h.age<h.warning&&h.warning-h.age<=.145&&hazardContains(h,p)))return true
 const h=b?.lock
 if(h&&h.age>=CUT.warning-.145&&h.age<CUT.warning){
  const y=(p.y-h.y)*cos(h.a)-(p.x-h.x)*sin(h.a)
  if(CUT.lanes.some(l=>abs(y-l)<CUT.half+7))return true
 }
 return S.red.some(r=>{
  const x=r.x-p.x,y=r.y-p.y
  if(r.t<=0||x*x+y*y>72*72)return false
  const vx=r.vx-p.vx,vy=r.vy-p.vy,approach=-x*vx-y*vy
  if(approach<=0)return false
  const t=min(.145,approach/(vx*vx+vy*vy))
  return sq(x+t*vx)+sq(y+t*vy)<sq(8+6.35*r.size)
 })
}
function perfectDodge(){
 S.perfects++;S.focus=FOCUS_TIME;S.dodgeCD=1.1
 S.ghost={x:p.x,y:p.y,a:p.angle,dx:p.dx,dy:p.dy,badgeY:p.y>450&&abs(p.x-800)<422?174:713}
 p.cap=min(2,p.cap+.5);charge(20)
 if(b?.kind==='nullwarden'&&riftIncoming()){
  // Cancel just this ring so slow motion cannot turn it into a second hit.
  S.ghost.rift=true
  b.riftPulse=b.riftWarn=0;b.exposed=max(b.exposed,2.5)
  charge(30)
  wave(b.x,b.y,314,'cyan',.56,6)
  label(clamp(b.x,135,1465),clamp(b.y+97,155,744),'核心暴露   伤害 +50%','#95ffff',1.1)
 }
 wave(p.x,p.y,165,'gold',.48,4);burst(p.x,p.y,42,'gold',502)
 sound('ready',1.5,1.37)
}
function launchMissiles(dt){
 if(!S.mods[2]||!inFight())return
 const aim=closest()
 if(!aim)return
 p.launcher-=dt
 if(p.launcher>0)return
 p.launcher=SALVO_TIME;S.salvos++
 for(let i=0;i<S.mods[2]*2;i++){
  const side=i%2?1:-1,a=p.angle+side*(1.18+floor(i/2)*.65)
  S.missiles.push({x:p.x+24*cos(a),y:p.y+24*sin(a),a,side,age:0,t:3.4,trail:[]})
 }
 sound('dash',.3,1.65)
}
function moveMissiles(dt){
 for(const m of S.missiles){
  const target=b?b.priority||b:closest(m)
  if(!target||!inFight()){m.t=0;continue}
  m.age+=dt;m.t-=dt
  if(m.age>.105)m.a+=clamp(diff(face(m,target),m.a),-dt*13.2,dt*13.2)
  if(S.sim%2===0){
   m.trail.push([m.x,m.y]);if(m.trail.length>10)m.trail.shift()
  }
  const speed=dt*lerp(340,970,ease(m.age*1.8))
  m.x+=cos(m.a)*speed;m.y+=sin(m.a)*speed
  if(dist(m,target)<(target===b?52:35)){
   m.t=0;S.missileHits++
   explosion(m.x,m.y,22);harm(target,MISSILE_DAMAGE)
  }
 }
 purge(S.missiles)
}
// A blade occupies a moving world-space target. Its pivot and tilt match
// the drawing transform so automatic fire follows the selected weak point.
function plateOffset(){return 41*b.open+7*b.kick+(b.lock?1:b.charge)*4}
function trackPlates(dt){
 let lean=.28*b.open,u=35*cos(lean)+64*sin(lean),v=35*sin(lean)-64*cos(lean)-112-plateOffset()
 for(const part of b.plates){
  let a=part.i*PI/3+b.rot
  part.x=b.x+u*cos(a)-v*sin(a);part.y=b.y+.84*(u*sin(a)+v*cos(a))
  part.hit=max(0,part.hit-dt)
 }
 if(!b.priority||b.priority.hp<=0){
  b.priority=null
  for(let q of b.plates)if(q.hp>0&&(!b.priority||dist(q,p)<dist(b.priority,p)))b.priority=q
 }
}
function shardBurst(part){
 const a=face(b,part)
 for(let j=0;j<12;j++){
  let dir=a+rnd(-1.8,1.8),v=rnd(145,380)
  S.fragments.push({x:part.x+rnd(-28,28),y:part.y+rnd(-24,24),a:dir,vx:cos(dir)*v,vy:sin(dir)*v,
   spin:rnd(-7,7),lift:rnd(100,265),r:rnd(6,23),t:.82,max:.82})
 }
}
function damagePlate(part,n){
 if(!part||part.hp<=0)return
 part.hit=.085
 part.hp=max(0,part.hp-n)
 if(part.hp>0)return
 b.broken++;shardBurst(part);explosion(part.x,part.y,65)
 label(clamp(part.x,160,1440),clamp(part.y-55,170,774),'月甲击破   核心易伤 +'+5*b.broken+'%','#ffe1a0',1.02)
 sound('crush',.92,.91);shake(6);S.hitstop=.038
 trackPlates(0)
}
const FINISH_TIME=2.58,CORE_BURST=1.64
function finishBattle(){
 S.finale={time:0,step:0,x:b.x,y:b.y,ray:!!S.beam,zoom:1}
 S.finalTime=S.elapsed;S.adv=S.injury=S.dodgeCD=S.focus=S.hitstop=0
 S.echoes=[];S.tethers=[];S.labels=[];p.dash=p.absorb=p.immune=0;p.trail=[[],[]]
 b.lock=null;b.charge=0;clearHostiles();stopControls();changeScene('finish')
 S.flash=.15;shake(6);sound('charge',.86,.59)
 wave(b.x,b.y,192,S.level===2?'cyan':'gold',.62,5);burst(b.x,b.y,68,S.level===2?'cyan':'gold',475)
}
// No browser timers. Pausing a finisher suspends the entire timeline.
function rollFinale(dt){
 if(b.kind){rollNewFinale(dt);return}
 const f=S.finale,t=f.time+=dt
 const slow=dt*(.25+.75*ease((t-1.4)/.66))
 S.t+=slow;S.stageTime=t;S.sim++;updateEffects(slow)
 b.fan+=slow*(4+11*t);b.rot+=slow*.39
 f.zoom=1+.87*ease(t/.76)*(1-ease((t-1.82)/.74))
 while(f.step<6&&t>=.38+f.step*.203){
  const i=(f.step*5+1)%6,a=b.rot+i*PI/3-PI/2
  const q={x:b.x+cos(a)*172,y:b.y+sin(a)*145}
  if(b.frost)glacierBurst(q.x,q.y,54+f.step*3)
  else{explosion(q.x,q.y,52+4*f.step);b.plates[i].hp=0}
  shardBurst(q)
  if(f.step%2===0)sound('crush',.41,1.54-f.step*.091)
  f.step++;shake(3)
 }
 if(f.step===6&&t>=CORE_BURST){
  f.step++;shake(13);S.flash=.32;sound('detonate',.97,1.05)
  if(b.frost)glacierBurst(b.x,b.y,216)
  else{explosion(b.x,b.y,187);wave(b.x,b.y,686,'gold',.81,9)}
  for(let i=0;i<6;i++)shardBurst({x:b.x+70*cos(i*PI/3),y:b.y+70*sin(i*PI/3)})
 }
 if(t>=FINISH_TIME){
  endFinale()
 }
}
