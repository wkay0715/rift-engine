// Phase II. The three rails lock once and do not follow the pilot.
// Rendering and collision use the same perpendicular projection and widths.
const CUT={warning:1.60,live:.23,fade:.43,half:23,lanes:[-192,0,192]}
function lockRails(){
 b.lock={x:b.x,y:b.y,a:face(b,p),range:dist(b,p),age:0,salvo:0,fired:false}
 b.cuts++
 sound('charge',.82,.63)
}
function tickRails(dt){
 const h=b.lock
 h.age+=dt
 const dx=cos(h.a),dy=sin(h.a)
 // Two discrete rows come down the gaps. The first reaches the locked point
 // a fraction before the cut, so one well-timed dash can cover both threats.
 if(h.salvo<2&&h.age>.14+h.salvo*.54){
  const reach=max(56,h.range*.18),speed=(h.range-reach)/1.26
  for(let side of [-1,1])for(let j=-1;j<=1;j++){
   const offset=side*(96+j*38)+(h.salvo?side*9:0)
   red(h.x+dx*reach-dy*offset,h.y+dy*reach+dx*offset,h.a,speed)
  }
  h.salvo++
 }
 const t=h.age-CUT.warning
 if(t>=0&&t<CUT.live){
  if(!h.fired){
   h.fired=true;shake(7);sound('crush',.9,1.23)
   for(let off of CUT.lanes)for(let i=0;i<17;i++){
    let reach=rnd(-580,1300)
    burst(h.x+dx*reach-dy*off,h.y+dy*reach+dx*off,3,'gold',164)
   }
  }
  const normal=(p.y-h.y)*dx-(p.x-h.x)*dy
  if(CUT.lanes.some(off=>abs(normal-off)<CUT.half+7))takeHit(h.x,h.y)
 }
 if(t>CUT.live+CUT.fade){b.lock=null;b.next=.92}
}
function runBoss(dt){
 b.clock+=dt;b.hit=max(0,b.hit-dt);b.kick=max(0,b.kick-dt*4)
 b.mark=max(b.life,b.mark-dt*460)
 if(b.lock){tickRails(dt);return}
 b.x=lerp(b.x,b.ax+sin(b.clock*.51)*108,dt*2)
 b.y=lerp(b.y,371+sin(b.clock*.93)*95,dt*2)
 const phase=b.phase,idx=b.seq%(phase===1?6:7),ring=phase===1?idx<3:idx>0&&idx<4
 b.next-=dt
 if(phase===2&&idx===0){
  if(b.next<=0){b.seq++;lockRails()}
  return
 }
 b.charge=clamp(1-b.next/.48)
 if(b.next>.42)b.heading=face(b,p)
 if(b.next>0)return
 if(ring){
  let n=phase===1?40:48
  for(let i=0;i<n;i++){
   if(i%(n/4)>=n/4-2)continue
   let a=i*TAU/n+b.seq*.054
   red(b.x+cos(a)*108,b.y+sin(a)*85,a,phase===1?209:248,.79)
  }
 }else{
  for(let i=-5;i<=5;i++)red(b.x,b.y,b.heading+i*.134,269+phase*23)
  if(phase===2)for(let i=0;i<10;i++)red(b.x,b.y,b.clock+TAU*i/10,149)
 }
 b.seq++;b.next=idx===(phase===1?2:3)||idx===(phase===1?5:6)?2.04:.57
 b.kick=1;b.charge=0
 wave(b.x,b.y,220,'red',.41);sound('shot',1.78,.52)
}
function tick(dt){
 if(S.mode==='garage'){S.t+=dt;updateEffects(dt);return}
 if(S.mode==='title'){S.t+=dt;b.fan+=dt*.68;b.rot+=dt*.087;return}
 if(S.mode==='draft'){S.draftTime+=dt;return}
 if(S.mode!=='play')return
 if(S.scene==='finish'){rollFinale(dt);return}
 if(S.hitstop>0){S.hitstop-=dt;return}
 S.t+=dt;S.stageTime+=dt;S.elapsed+=dt;S.sim++
 updateEffects(dt)
 if(S.scene==='wreck'){
  if(S.stageTime>1.12){S.mode='lost';stopControls()}
  return
 }
 S.focus=max(0,S.focus-dt);S.dodgeCD=max(0,S.dodgeCD-dt);S.clickLock=max(0,S.clickLock-dt)
 // Only the hostile clock slows. Pilot, controls and cooldowns run in real time.
 const worldDt=dt*(1-.78*ease(S.focus/.18))
 if(S.level===2)tickIce(worldDt)
 if(S.scene==='warm'){if(S.level===2)icePatrol(worldDt);else if(S.level>=3)v6UpdateWarm(worldDt);else updateDrones(worldDt)}
 else if(S.scene==='entry'||S.scene==='open'){
  if(S.scene==='entry'){
   b.y=lerp(-302,b.segments?397:b.kind==='nullwarden'?431:320,ease(S.stageTime))
   if(S.stageTime>=1&&b.entry===0){b.entry=1;shake(8);sound('thud');wave(b.x,b.y,445,'gold',.56)}
  }else b.open=ease(S.stageTime/1.18)
  if(S.stageTime>1.62){b.entry=1;changeScene('duel');b.next=b.phase===2?.48:.85}
  if(b.kind==='nullwarden')trackAnchors(dt)
 }else if(b.kind)tickNewBoss(worldDt)
 else if(b.frost)frostBoss(worldDt)
 else runBoss(worldDt)
 if(b){
  b.fan+=worldDt*(1.57+b.open*1.6+b.charge*2+(b.lock?3.1:0))
  b.rot+=worldDt*(.132+b.open*.164+b.kick*.32);if(b.segments)trackSegments(dt);else if(!b.frost&&!b.kind)trackPlates(dt)
 }
 if(S.scene==='wreck'||S.mode!=='play')return
 drive(dt)
 if(S.scene==='finish')return
 if(S.level===2)moveLances(dt,worldDt)
 if(!inFight())return
 launchMissiles(dt);moveMissiles(dt);bullets(dt,worldDt)
}
