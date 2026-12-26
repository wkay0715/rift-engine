// Stage-specific actors. Input, bullets, missiles and hit tests are shared across the campaign.
function v6NewBoss(level){
 const crawler=level===3,rift=level===5,life=crawler?13020:rift?19000:16200
 const actor={...makeBoss(crawler?1120:rift?950:1110,-330),entry:0,plates:[],life,mark:life,maxLife:life,
  kind:crawler?'centipede':rift?'nullwarden':'judgment',nodes:[],mirrors:[],riftPulse:0,
  travel:0,pulses:0,volleys:0,volleysByPod:0,escorts:[],sorties:0,cracked:false}
 if(rift){
  // Only the Warden has a tethered crown. These are separate targets, not turrets.
  Object.assign(actor,{anchorBreaks:0,anchorClock:0,mirrorBreaks:0,exposed:0,riftWarn:0,riftRadius:0,
   riftGap:0,riftArc:0,riftX:actor.x,riftY:actor.y,riftSpeed:0,riftCount:0,coreOpen:false})
  actor.nodes=Array.from({length:4},(_,i)=>({
   i,anchor:true,alive:true,hp:570,max:570,hit:0,x:actor.x,y:actor.y,a:i*PI/2
  }))
  return actor
 }
 if(crawler){
  actor.segments=Array.from({length:7},(_,i)=>({segment:true,i,hp:1460,max:1460,x:0,y:0,a:0,hit:0,broken:false}))
  actor.tailSpeed=1
 }else{actor.shield=actor.shieldMax=2800;actor.turrets=4}
 return actor
}
function v6StartLevel(level){
 S.mode='play';S.clickLock=.3;S.wave=3;S.wait=0;changeScene('warm')
 p.x=level===3?315:340;p.y=level===3?632:556;p.angle=-.24;p.hp=p.mark=playerMaxHP()
 p.cap=2;p.energy=min(100,60+permanentEnergy());p.immune=1
 const spots=level===3?[[1000,260],[1260,474],[850,668]]:
  level===5?[[894,231],[1250,453],[911,666],[610,422]]:[[1080,244],[1335,398],[1010,618],[690,430]]
 spots.forEach(([sx,sy],i)=>{
  const hp=level===3?215:235
  S.drones.push({v6:true,i,sx,sy,x:1820,y:sy,rot:PI,hp,max:hp,age:-i*.24,fire:1.32+i*.46,hit:0})
 })
 notice(STAGES[level].name+'    /    装甲与冲刺补满    能量 '+p.energy+'%',3.7);spawnPilot()
}
function v6UpdateWarm(dt){
 for(const d of S.drones){
  d.age+=dt;if(d.age<0)continue
  d.hit=max(0,d.hit-dt);d.x=d.sx+cos(d.age*1.1+d.i)*78+(1-ease(d.age/.9))*820
  d.y=d.sy+sin(d.age*1.7+d.i)*55;d.rot=face(d,p);d.fire-=dt
  if(d.fire<=0){
   d.fire=2.2+d.i*.18;const n=S.level===3?2:3
   for(let j=-n;j<=n;j++)red(d.x,d.y,d.rot+j*.15,S.level===3?176:204)
   pop(d.x,d.y,64,S.level===3?'orange':S.level===5?'violet':'ice');sound('shot',1.15,.66)
  }
 }
 if(S.drones.length)return
 S.wait+=dt;if(S.wait<=.82)return
 clearHostiles();b=v6NewBoss(S.level);changeScene('entry')
 sound('charge',.93,S.level===3?.62:.54)
 if(S.level===5)notice('零界看守降临    /    击破四枚相位锚，逐一解除切线',4)
 else notice(S.level===3?'百足接近    /    击破尾节可削弱扫尾，断节可消除侧炮':'天罚锁定    /    先击穿蓝色护盾，避开橙色炮线',4)
}
// A joint is placed once per simulation step. Querying a target cannot move the boss.
function trackSegments(dt){
 const u=b.travel
 let x=b.x,y=b.y
 for(const q of b.segments){
  const i=q.i
  q.a=.83*sin(u*1.43-i*.6)+.29*cos(u*.77+i*.35)
  const length=i===0?112:90
  x-=length*cos(q.a);y-=length*.77*sin(q.a)
  q.x=x;q.y=y;q.hit=max(0,q.hit-dt)
 }
 // Translate the whole chain together when its curve approaches the HUD.
 if(b.entry>=1){
  let top=b.y,bottom=b.y
  for(const q of b.segments){top=min(top,q.y);bottom=max(bottom,q.y)}
  const offset=max(0,173-top)-max(0,bottom-712)
  if(offset){b.y+=offset;for(const q of b.segments)q.y+=offset}
 }
 if(!b.priority||b.priority.broken){
  b.priority=null
  for(const q of b.segments)if(!q.broken&&(!b.priority||dist(q,p)<dist(b.priority,p)))b.priority=q
 }
}
function hazardContains(h,point){
 const normal=(point.y-h.y)*cos(h.a)-(point.x-h.x)*sin(h.a)
 return abs(normal)<=h.half+7
}
function warnLane(type,x,y,a,warning,half){
 S.hazards.push({type,x,y,a,warning,half,age:0,live:.21,fade:.32,fired:false})
}
function tickLanes(dt){
 for(const h of S.hazards){
  h.age+=dt
  const t=h.age-h.warning
  if(t>=0&&t<h.live){
   if(!h.fired){
    h.fired=true;b.pulses++;sound('crush',.79,h.type==='sweep'?.72:1.31);shake(6)
    for(let k=-900;k<920;k+=62)burst(h.x+k*cos(h.a),h.y+k*sin(h.a),3,'gold',218)
   }
   if(hazardContains(h,p))takeHit(h.x,h.y)
  }
  h.t=h.live+h.fade-t
 }
 purge(S.hazards)
}
function warnSweep(){
 const hard=b.phase===2,tail=b.segments[6].hp>0
 const a=.14*sin(b.travel),y=p.y,x=p.x
 warnLane('sweep',x,y,a,hard?1.02:1.27,tail?35:21)
 if(tail)warnLane('sweep',x,y+(y>455?-187:187),a,hard?1.02:1.27,32)
 sound('charge',.83,.7);notice('横向扫尾    /    离开黄黑警戒带',1.5)
}
function centipedeAttack(){
 const hard=b.phase===2,i=b.seq++%6
 const aim=face(b,p)
 if(i===0||i===4){
  warnSweep();b.next=hard?1.82:2.08;return
 }
 if(i===1||i===2){
  // Every destroyed pod removes its own volley for the remainder of the fight.
  for(const q of b.segments){
   if(q.broken||q.i%2!==i%2)continue
   b.volleysByPod++
   for(let j=-1;j<=1;j++)red(q.x,q.y,face(q,p)+j*.175,hard?249:206)
   pop(q.x,q.y,61,'gold')
  }
  for(let j=-2;j<=2;j++)red(b.x,b.y,aim+j*.16,219)
  b.next=i===1?.68:1.27
 }else if(i===3){
  const n=hard?44:32
  for(let j=0;j<n;j++)if(j%(n/4)>=2)red(b.x,b.y,j*TAU/n+b.travel*.2,hard?244:208,.86)
  b.next=1.5
 }else{
  const spread=b.segments[0].hp>0?5:3
  for(let j=-spread;j<=spread;j++)red(b.x,b.y,aim+j*.138,hard?284:239)
  if(hard&&b.segments[3].hp>0)launchWing(2)
  b.next=1.4
 }
 b.kick=1;b.volleys++;wave(b.x,b.y,165,'orange',.42);sound('shot',1.45,.58)
}
function turretPos(i){
 const a=b.fan*.33+i*PI/2
 return {x:b.x+cos(a)*(161+31*b.open),y:b.y+sin(a)*(106+34*b.open),a}
}
function launchWing(n){
 b.sorties++
 for(let i=0;i<n;i++){
  const z=i%2?1:-1
  b.escorts.push({x:b.x,y:b.y,i,z,age:-.17*i,t:4,fire:1.18,rot:PI,shots:0})
 }
 sound('dash',.72,1.13)
}
function tickWing(dt){
 for(const d of b.escorts){
  d.age+=dt;if(d.age<0)continue
  const k=ease(d.age/.83),a=d.age*.92+d.i*.74
  d.x=lerp(b.x,665+cos(a)*312,k)-880*ease((d.age-2.68)/1.26)
  d.y=lerp(b.y,445+d.z*(192+sin(a)*88),k)
  d.rot=face(d,p);d.t-=dt;d.fire-=dt
  if(d.fire<=0&&d.shots<2){
   d.shots++;d.fire=1
   for(let i=-1;i<=1;i++)red(d.x,d.y,d.rot+i*.2,209)
   pop(d.x,d.y,54,'orange');sound('shot',.62,.66)
  }
 }
 purge(b.escorts)
}
function orbitalSalvo(){
 const a=face(b,p),hard=b.phase===2
 warnLane('orbital',b.x,b.y,a,hard?1.13:1.36,25)
 if(hard){
  // The crossing salvo is offset in time. Its lock point never tracks after warning.
  warnLane('orbital',p.x,p.y,a+PI/2,1.52,26)
 }
 sound('charge',.82,.54);notice(hard?'交叉轨道炮    /    斜向离开锁定点':'轨道炮锁定    /    横移离开橙线',1.8)
}
function judgmentAttack(){
 const hard=b.phase===2,i=b.seq++%7
 if(i===0||i===4){
  orbitalSalvo();b.next=hard?2.16:2;return
 }
 if(i===2){launchWing(hard?4:3);b.next=2.65;return}
 for(let k=0;k<b.turrets;k++){
  const gun=turretPos(k)
  if(i===1||i===6){
   const a=face(gun,p)
   for(let j=-1;j<=1;j++)red(gun.x,gun.y,a+j*.195,hard?266:226)
  }else{
   const n=hard?8:6
   for(let j=0;j<n;j++)red(gun.x,gun.y,gun.a+(j-(n-1)/2)*.143,hard?226:196,.88)
  }
  pop(gun.x,gun.y,65,'violet')
 }
 b.kick=1;b.volleys++;b.next=i===5?.74:1.36;sound('shot',1.54,.57)
}
// Phase I unbinds the anchors, II projects attack mirrors, III reverses the pulse.
// Targets have independent health. Lock hysteresis keeps moving parts from fighting
// over the reticle while the player flies along the middle of the arena.
const WARDEN_GATE=[1,.66,.30,0]
function lockWarden(){
 const group=b.mirrors.length?b.mirrors:b.nodes
 let chosen=null,best=Infinity
 for(const q of group){
  if(q.hp<=0)continue
  const score=dist(p,q)-(b.priority===q?118:0)
  if(score<best){best=score;chosen=q}
 }
 b.priority=chosen
}
function trackAnchors(dt){
 // Keep each anchor on its telegraphed line until the cut resolves.
 if(S.scene==='duel'&&!S.hazards.some(h=>h.anchor))b.anchorClock+=dt
 const r=258+11*sin(b.anchorClock*1.9)
 for(const q of b.nodes){
  if(!q.alive)continue
  q.hit=max(0,q.hit-dt)
  q.a=b.anchorClock*.33+q.i*PI/2+.72
  q.x=b.x+cos(q.a)*r;q.y=b.y+sin(q.a)*r*.72
 }
 lockWarden()
}
function beginRift(){
 const final=b.phase===3,reverse=final&&b.riftCount%2===1
 b.riftX=b.x;b.riftY=b.y
 const angle=atan2((p.y-b.y)/.79,p.x-b.x)
 b.riftGap=angle+(b.riftCount%2?-.54:.54)
 b.riftArc=final?.31:.38
 b.riftCount++
 b.riftWarn=reverse?1.1:.78
 b.riftRadius=reverse?1170:92
 b.riftSpeed=(reverse?-1:1)*(final?553:b.phase===2?486:430)
 b.riftPulse=b.riftWarn+1078/abs(b.riftSpeed)
 b.next=b.riftPulse+.36
 b.kick=1
 sound('charge',1,.52)
}
// Ring collision, dash prediction and the safe landing search use the same ellipse.
// A pulse has two diametrically opposite safe sectors. Their positions lock on cast.
function riftContains(x,y,radius){
 const dx=x-b.riftX,dy=(y-b.riftY)/.79
 return abs(hypot(dx,dy)-radius)<=19&&abs(sin(atan2(dy,dx)-b.riftGap))>=sin(b.riftArc)
}
function riftIncoming(){
 if(b?.kind!=='nullwarden'||b.riftPulse<=0||b.riftWarn>.145)return false
 for(let i=0;i<=8;i++){
  const t=.145*i/8
  if(t<b.riftWarn||t>b.riftPulse)continue
  if(riftContains(p.x+p.vx*t,p.y+p.vy*t,b.riftRadius+b.riftSpeed*(t-b.riftWarn)))return true
 }
 return false
}
function castRiftLines(){
 // Phase I cuts are pinned to rotating anchors. Destroying a telegraph's source
 // interrupts that cut. Later phases carve parallel alleys across the arena.
 const a=face(b,p)+(b.riftCount%2?.64:-.64)
 const alive=b.nodes.filter(q=>q.alive)
 if(alive.length){
  for(const q of alive){
   const dir=face(q,p)+(q===b.priority?0:(q.i%2?1:-1)*.39)
   warnLane('rift',q.x,q.y,dir,1.28,18)
   S.hazards[S.hazards.length-1].anchor=q
  }
 }else if(b.phase===1){
  wardenSalvo();return
 }else{
  const count=b.phase===3?2:1
  for(let i=-count;i<=count;i++){
   const d=i*164
   warnLane('rift',p.x-sin(a)*d,p.y+cos(a)*d,a,1.22+abs(i)*.09,21)
  }
 }
 sound('charge',.8,.8);b.next=2.02
}
function summonMirrors(){
 const count=b.phase===3?3:2,life=count===3?6:5.3
 b.mirrors=[]
 for(let i=0;i<count;i++){
  const side=i===0?-1:i===1?1:0
  const x=side?b.x+side*347:b.x-72
  const y=side?b.y+side*132:b.y+(b.y>423?-260:260)
  const q={x:clamp(x,196,1404),y:clamp(y,163,735),mirror:true,
   hp:145,max:145,life,fire:.9+i*.28,hit:0,side}
  q.aim=face(q,p)
  b.mirrors.push(q)
  wave(q.x,q.y,109,'violet',.55,3)
 }
 lockWarden();sound('ready',.74,.64);b.next=life+.46
}
function wardenSalvo(){
 const n=b.phase===3?44:32,aim=face(b,p)
 for(let i=0;i<n;i++){
  const a=aim+TAU*i/n
  if(i%(n/4)>=n/4-2)continue
  red(b.x+84*cos(a),b.y+67*sin(a),a,b.phase===3?255:211,.8)
 }
 for(const q of b.nodes)if(q.alive)red(q.x,q.y,face(q,p),190)
 b.kick=1;b.volleys++;b.next=b.phase===3?1.18:1.54
 pop(b.x,b.y,110,'violet');sound('shot',1.28,.65)
}
function nullwardenAttack(){
 const i=b.seq++%(b.phase===3?6:4)
 // Open the last phase with an expanding and a returning wave so even
 // a high-damage build sees the reversal before the three echoes appear.
 if(b.phase===3){
  if(i===0||i===1||i===4){beginRift();return}
  if(i===5){castRiftLines();return}
 }
 if(i===0||i===4){beginRift();return}
 if(i===1){castRiftLines();return}
 if(i===2&&b.phase>=2){summonMirrors();return}
 wardenSalvo()
}
function tickNullwarden(dt){
 b.exposed=max(0,b.exposed-dt)
 if(b.riftPulse>0){
  const active=max(0,dt-b.riftWarn)
  if(b.riftWarn>0&&b.riftWarn<=dt){
   b.pulses++;sound('fire',.45,1.3);shake(4);wave(b.riftX,b.riftY,163,'violet',.46)
  }
  b.riftWarn=max(0,b.riftWarn-dt);b.riftPulse=max(0,b.riftPulse-dt)
  b.riftRadius+=active*b.riftSpeed
  if(active&&riftContains(p.x,p.y,b.riftRadius))takeHit(b.riftX,b.riftY)
  if(S.scene!=='duel')return
 }else if(!S.hazards.length&&!b.mirrors.length){
  const t=b.clock
  b.x=lerp(b.x,b.ax+sin(t*.65)*126,dt*1.7)
  b.y=lerp(b.y,435+cos(t*.82)*84,dt*1.85)
 }
 for(const m of b.mirrors){
  m.life-=dt;m.fire-=dt;m.hit=max(0,m.hit-dt)
  if(m.life<=0){m.hp=0;pop(m.x,m.y,71,'violet');continue}
  if(m.fire>.52)m.aim=face(m,p)
  if(m.fire<=0){
   m.fire=b.phase===3?1.25:1.55
   for(let j=-2;j<=2;j++)red(m.x,m.y,m.aim+j*.18,b.phase===3?248:216)
   b.volleys++;pop(m.x,m.y,52,'violet');sound('shot',.53,.84)
  }
 }
 if(b.mirrors.some(m=>m.life<=0))b.mirrors=b.mirrors.filter(m=>m.life>0)
 trackAnchors(dt)
 b.charge=clamp(1-b.next/.75)
 if(b.next<=0)nullwardenAttack()
}

function tickNewBoss(dt){
 b.hit=max(0,b.hit-dt);b.kick=max(0,b.kick-dt*4);b.mark=max(b.life,b.mark-dt*630)
 b.clock+=dt;b.next-=dt;b.travel+=dt*(b.tailSpeed||1)
 tickLanes(dt)
 if(S.scene!=='duel')return
 if(b.kind==='nullwarden'){tickNullwarden(dt);return}
 tickWing(dt)
 if(b.segments){
  b.x=b.ax+sin(b.travel*.82)*215
  b.y=397+sin(b.travel*1.29)*114
 }else if(!S.hazards.length){
  b.x=lerp(b.x,b.ax+sin(b.clock*.47)*151,dt*1.9)
  b.y=lerp(b.y,395+cos(b.clock*.73)*126,dt*1.7)
 }
 b.charge=clamp(1-b.next/.56)
 if(b.next<=0){if(b.segments)centipedeAttack();else judgmentAttack()}
}
function hurtWarden(target,amount){
 if(S.scene!=='duel')return
 // Exposed damage applies to the whole tether network so automatic targeting
 // during a perfect ring dodge grants the same benefit as aiming at the core.
 if(b.exposed>0)amount*=1.5
 if(target===b){
  // Direct manual hits remain viable, but unbinding the crown is faster.
  if(b.exposed<=0&&b.phase===1&&b.anchorBreaks<4)amount*=.65
  b.hit=.085
 }else{
  if(target.hp<=0||!(b.nodes.includes(target)||b.mirrors.includes(target)))return
  // A tether transfers real damage including excess shot damage to the heart.
  target.hit=.09;target.hp=max(0,target.hp-amount)
  if(target.hp<=0){
   const q=target
   if(q.anchor){
    q.alive=false;b.anchorBreaks++;b.broken++;amount+=845
    S.hazards=S.hazards.filter(h=>h.anchor!==q)
    charge(12);shardBurst(q)
    if(b.anchorBreaks===4){b.exposed=3.2;b.cracked=true}
   }else{
    q.life=0;b.mirrorBreaks++;amount+=180
    b.mirrors=b.mirrors.filter(m=>m!==q)
    if(!b.mirrors.length){b.exposed=3.5;b.next=min(b.next,2.2)}
   }
   lockWarden()
   const message=q.anchor&&b.anchorBreaks<4?'断锚   '+b.anchorBreaks+' / 4':b.mirrors.length?'镜像击碎':'核心暴露   伤害 +50%'
   label(clamp(q.x,145,1455),clamp(q.y-56,152,740),message,'#ffe0a4',1.1)
   sound('crush',.86,q.anchor?.78:1.34);shake(6);S.hitstop=.032
   wave(q.x,q.y,168,'violet',.5,5);pop(q.x,q.y,102,'violet')
   burst(q.x,q.y,38,'gold',366);burst(q.x,q.y,32,'violet',411)
  }
 }
 const gate=WARDEN_GATE[b.phase]*b.maxLife
 b.life=max(gate,b.life-amount)
 if(b.life>gate)return
 // Cut all live connections on phase changes, including shots already in flight.
 for(const q of b.nodes)if(q.alive){
  q.alive=false;q.hp=0;wave(q.x,q.y,100,'violet');shardBurst(q)
 }
 b.mirrors=[];b.priority=null;b.exposed=b.riftPulse=b.riftWarn=b.charge=0
 if(b.phase===3){finishBattle();return}
 b.phase++;b.open=0;b.seq=b.riftCount=0;b.coreOpen=b.phase===3
 clearHostiles();changeScene('open')
 p.cap=2;p.hp=min(playerMaxHP(),p.hp+1)
 S.flash=.17;shake(10);wave(b.x,b.y,664,'violet',.9,7)
 burst(b.x,b.y,95,b.coreOpen?'gold':'violet',574);sound('crush',1,b.coreOpen?.49:.68)
 notice(b.coreOpen?'终焉逆流    /    虚空环将交替扩散与收缩':'镜界展开    /    击碎镜像使核心暴露',3.6)
}
function hurtNewBoss(v,amount){
 if(b.kind==='nullwarden'){
  hurtWarden(v.node||v,amount)
  return
 }
 b.hit=.085
 if(b.segments){
  const q=v.segment?v:b.priority
  if(q){
   if(q.broken)return
   // Life is the sum of seven pods plus a separate 2,800 HP head. Only
   // actual damage is deducted, including at the phase threshold.
   amount=min(amount,q.hp,b.life-(b.phase===1?b.maxLife/2:0))
   q.hit=.087;q.hp=max(0,q.hp-amount)
   if(q.hp<.00001){
    q.hp=0;q.broken=true;b.broken++
    b.tailSpeed=1-.055*b.broken
    explosion(q.x,q.y,58);shardBurst(q);shake(6);sound('crush',.93,.9);S.hitstop=.033
    label(q.x,q.y-67,b.broken===7?'头部暴露   伤害 +45%':q.i===6?'断尾   扫尾减为单带':q.i===3?'增援舱损毁':'侧炮损毁   机动下降','#ffe6b7',1.15)
    trackSegments(0)
   }
  }else amount*=1.45
 }else if(b.shield>0){
  const use=min(b.shield,amount)
  b.shield-=use;amount-=use
  if(!b.shield){
   b.cracked=true;wave(b.x,b.y,324,'cyan',.7,7);glacierBurst(b.x,b.y,81)
   label(b.x,b.y-125,'护盾崩解   核心暴露','#b5f6ff',1.3);shake(7);sound('crush',1.1,.8)
  }
 }
 b.life=max(0,b.life-amount)
 if(b.phase===1&&b.life<=b.maxLife/2+.00001){
  b.phase=2;b.life=b.maxLife/2;b.charge=b.seq=0;b.escorts=[]
  clearHostiles();changeScene('open');p.hp=min(playerMaxHP(),p.hp+2);p.cap=2
  S.flash=.18;shake(9);wave(b.x,b.y,500,b.segments?'orange':'violet',.8,8)
  sound('crush',.9,.61);burst(b.x,b.y,85,'gold',552)
  notice(b.segments?'百足狂暴    /    破坏尾节可将扫尾减为单带':'天罚展开炮列    /    斜向避开交叉炮线',3.5)
 }else if(b.life<.00001){b.life=0;b.escorts=[];finishBattle()}
}

function endFinale(){
 campaignCompleteLeg()
 S.mode=S.level<5&&!S.shortRun?'clear':'won';S.finale=null;S.shakeX=S.shakeY=S.kick=S.flash=0
 stopControls()
}
// The four crown plates come off clockwise. The iris then compresses before
// discharging. All timing is local to the finisher, including pause and restart.
function rollWardenFinale(dt){
 const f=S.finale,t=f.time+=dt
 const slow=dt*(.2+.8*ease((t-1.4)/.61))
 S.stageTime=t;S.t+=slow;S.sim++;updateEffects(slow)
 b.fan+=slow*(4+8*t);b.clock+=slow;b.hit=max(0,b.hit-dt)
 f.zoom=1+.82*ease(t/.92)*(1-ease((t-1.86)/.94))
 while(f.step<4&&t>=.22+f.step*.26){
  const i=f.step++,q={x:b.x+(i===0||i===3?150:-150),y:b.y+(i<2?105:-105)}
  pop(q.x,q.y,148,'violet',.47);wave(q.x,q.y,139,'gold',.5,4)
  burst(q.x,q.y,54,'violet',415);burst(q.x,q.y,31,'gold',364)
  shardBurst(q);shake(5);sound('crush',.68,1.32-i*.14)
 }
 if(f.step===4&&t>=CORE_BURST){
  f.step++;shake(16);S.flash=.36;sound('detonate',.97,.66)
  pop(b.x,b.y,550,'violet',.69);wave(b.x,b.y,946,'cyan',1,12)
  wave(b.x,b.y,712,'violet',1.1,18);burst(b.x,b.y,152,'violet',952)
  burst(b.x,b.y,83,'gold',724)
  for(let i=0;i<6;i++)shardBurst({x:b.x+77*cos(i*PI/3),y:b.y+77*sin(i*PI/3)})
 }
 if(t>=2.95)endFinale()
}
function rollNewFinale(dt){
 if(b.kind==='nullwarden'){rollWardenFinale(dt);return}
 const f=S.finale,t=f.time+=dt,crawler=!!b.segments
 const slow=dt*(.21+.79*ease((t-1.38)/.52)),n=crawler?7:4
 S.stageTime=t;S.t+=slow;S.sim++;updateEffects(slow)
 b.fan+=slow*3
 const tail=crawler?b.segments[6]:null
 f.zoom=1+(crawler?.74:.63)*ease(t/.81)*(1-ease((t-1.82)/.71))
 if(tail){const k=ease((t-.25)/1.27);f.x=lerp(tail.x,b.x,k);f.y=lerp(tail.y,b.y,k)}
 while(f.step<n&&t>=.24+f.step*(crawler?.174:.285)){
  const q=crawler?b.segments[6-f.step]:turretPos(f.step)
  if(crawler)explosion(q.x,q.y,49+f.step*4)
  else{pop(q.x,q.y,144,'violet',.55);burst(q.x,q.y,75,'cyan',415);wave(q.x,q.y,108,'violet')}
  shardBurst(q);shake(4);sound('crush',.5,1.35-f.step*.075);f.step++
 }
 if(f.step===n&&t>=CORE_BURST){
  f.step++;shake(14);S.flash=.32;sound('detonate',.93,crawler?.92:.72)
  if(crawler)explosion(b.x,b.y,195)
  else{wave(b.x,b.y,812,'violet',1,14);pop(b.x,b.y,486,'violet',.56);burst(b.x,b.y,160,'cyan',898)}
  for(let i=0;i<5;i++)shardBurst({x:b.x+65*cos(i*1.26),y:b.y+65*sin(i*1.26)})
 }
 if(t>=2.64)endFinale()
}
function newHint(){
 const next=S.hazards.find(h=>h.age<h.warning+h.live)
 if(b?.kind==='nullwarden'){
  if(b.riftPulse>0)return (b.riftSpeed<0?'虚空环收缩':'虚空环扩散')+'    /    从缺口穿过，或迎环冲刺反制'
  if(next)return '裂隙切线    /    横移离开警戒带    '+(next.warning>next.age?(next.warning-next.age).toFixed(1)+' 秒':'切割')
  if(b.mirrors.length)return '镜像齐射    /    冲刺吸收红弹，反击击碎分身'
  if(b.exposed>0)return '核心暴露    /    伤害 +50%    满能量按 E 反击'
  if(S.adv>0)return S.advice
  if(b.phase===1&&b.anchorBreaks<4)return '相位锚    /    靠近自动锁定，断锚可中断切线'
  return '空格  冲刺吸弹      E  反击      完美穿环可使核心暴露'
 }
 if(next){
  const left=next.warning-next.age,what=b.segments?'扫尾    纵向离开警戒带':b.phase===2?'交叉轨道炮    斜向脱离':'轨道炮    离开橙线'
  return what+'    /    '+(left>0?left.toFixed(1)+' 秒':'放电')
 }
 if(S.adv>0)return S.advice
 if(!b)return STAGES[S.level].name+'    /    消灭先遣队'
 if(b.segments)return b.broken===7?'头部已暴露    /    伤害 +45%':'锁定发光节段    /    断尾减少扫尾，断中节阻止增援'
 return b.shield>0?'击穿护盾    /    红弹可吸收，橙线需避开':'护盾已碎    /    空格  冲刺吸弹      E  反击'
}
function newBossHUD(){
 if(b.kind==='nullwarden'){
  const phase=['','束缚','镜界','终焉'][b.phase]
  const msg=b.exposed>0?'核心暴露   '+b.exposed.toFixed(1)+' 秒':b.mirrors.length?'镜像   × '+b.mirrors.length:
   b.phase===1?'断锚   '+b.anchorBreaks+' / 4':'破镜   × '+b.mirrorBreaks
  slant(625,69,340,29,'#100821df',b.exposed>0?'#ffe39a':'#ab88ee',10)
  txt('0'+b.phase+'   '+phase+'      /      '+msg,800,90,17,b.exposed>0?'#ffe39a':'#efe3ff')
  return
 }
 if(b.segments){
  for(const q of b.segments){
   const x=645+q.i*45
   slant(x,73,38,7,'#1c1412',null,4)
   if(q.hp>0)slant(x,73,38*q.hp/q.max,7,q===b.priority?'#fff5c3':'#ffac53',null,4)
  }
  txt(b.broken===7?'头部暴露  +45%':'断节  '+b.broken+' / 7',981,84,16,'#ffe4a8','left')
 }else if(b.shield>0){
  slant(596,73,408,7,'#09162e',null,4);slant(596,73,408*b.shield/b.shieldMax,7,cyan,null,4)
  txt('护盾  '+Math.ceil(b.shield),1025,84,16,'#b1faff','left')
 }else txt('护盾已碎     /     '+(b.phase===2?'交叉炮列':'巡航炮列'),800,87,16,'#ece2ff')
}





