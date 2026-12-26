// Stage-specific actors. Input, bullets, missiles and hit tests are shared across the campaign.
function v6NewBoss(level){
 const crawler=level===3,rift=level===5,life=crawler?13020:rift?19000:16200
 const actor={...makeBoss(crawler?1120:1110,-330),entry:0,plates:[],life,mark:life,maxLife:life,
  kind:crawler?'centipede':rift?'nullwarden':'judgment',nodes:rift?Array.from({length:3},(_,i)=>({i,x:420+i*360,y:220+(i%2)*360,hp:900,max:900,alive:true})):[],mirrors:[],riftPulse:0,travel:0,pulses:0,volleys:0,volleysByPod:0,escorts:[],sorties:0,cracked:false}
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
 const spots=level===3?[[1000,260],[1260,474],[850,668]]:[[1080,244],[1335,398],[1010,618],[690,430]]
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
   pop(d.x,d.y,64,S.level===3?'orange':'ice');sound('shot',1.15,.66)
  }
 }
 if(S.drones.length)return
 S.wait+=dt;if(S.wait<=.82)return
 clearHostiles();b=v6NewBoss(S.level);changeScene('entry')
 sound('charge',.93,S.level===3?.62:.54)
 notice(S.level===3?'百足接近    /    击破尾节可削弱扫尾，断节可消除侧炮':'天罚锁定    /    先击穿蓝色护盾，避开橙色炮线',4)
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
function nullwardenAttack(){
 const hard=b.phase>=2,i=b.seq++%4
 if(i===0){b.riftPulse=1.15;notice('虚空环收缩    /    紫色环：冲刺穿过或离开中心',2.2);sound('charge',.9,.42);b.next=2.1;return}
 if(i===1){for(const n of b.nodes)if(n.alive)warnLane('rift',n.x,n.y,(i%2)*PI/2,1.0,22);notice('裂隙切线    /    锚点周围是安全空隙',2.2);b.next=2.3;return}
 if(i===2){b.mirrors=[{x:b.x-180,y:b.y-80,life:3.2},{x:b.x+180,y:b.y+80,life:3.2}];notice('镜像分身    /    反击清除虚影    /    注意本体核心',2.2);b.next=3.1;return}
 for(let j=0;j<(hard?10:7);j++)red(b.x,b.y,j*TAU/(hard?10:7)+b.travel*.3,220,.8)
 b.next=1.5;pop(b.x,b.y,72,'violet')
}
function tickNullwarden(dt){
 b.riftPulse=max(0,b.riftPulse-dt);for(const m of b.mirrors)m.life-=dt;b.mirrors=b.mirrors.filter(m=>m.life>0)
 for(const n of b.nodes)if(n.alive)n.y+=sin(b.clock*1.8+n.i)*dt*20
}function tickNewBoss(dt){
 b.hit=max(0,b.hit-dt);b.kick=max(0,b.kick-dt*4);b.mark=max(b.life,b.mark-dt*630)
 b.clock+=dt;b.next-=dt;b.travel+=dt*(b.tailSpeed||1)
 tickLanes(dt)
 if(S.scene!=='duel')return
 tickWing(dt)
 if(b.segments){
  b.x=b.ax+sin(b.travel*.82)*215
  b.y=397+sin(b.travel*1.29)*114
 }else if(!S.hazards.length){
  b.x=lerp(b.x,b.ax+sin(b.clock*.47)*151,dt*1.9)
  b.y=lerp(b.y,395+cos(b.clock*.73)*126,dt*1.7)
 }
 b.charge=clamp(1-b.next/.56)
 if(b.next<=0){if(b.segments)centipedeAttack();else if(b.kind==='nullwarden')nullwardenAttack();else judgmentAttack()}
}
function hurtNewBoss(v,amount){
 b.hit=.085
 if(b.kind==='nullwarden'&&v.node){
  if(!v.node.alive)return
  v.node.hp=max(0,v.node.hp-amount)
  if(v.node.hp<=0){v.node.alive=false;explosion(v.node.x,v.node.y,70);b.life=max(0,b.life-420);label(v.node.x,v.node.y-50,'裂隙节点崩溃','#d58cff',1)}
  return
 }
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
  notice(b.segments?'百足狂暴    /    破坏尾节可将扫尾减为单带':b.kind==='nullwarden'?'零界展开    /    节点与镜像进入狂暴循环':'天罚展开炮列    /    斜向避开交叉炮线',3.5)
 }else if(b.life<.00001){b.life=0;b.escorts=[];finishBattle()}
}

function endFinale(){
 campaignCompleteLeg()
 S.mode=S.level<5&&!S.shortRun?'clear':'won';S.finale=null;S.shakeX=S.shakeY=S.kick=S.flash=0
 stopControls()
}
function rollNewFinale(dt){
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





