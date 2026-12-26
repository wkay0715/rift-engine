// Deterministic boundary cases complement the unmodified browser campaigns.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const src=['engine','save','systems','campaign','shadow','battle','frost','encounter','v6'].map(f=>fs.readFileSync(path.join(__dirname,'../src',f+'.js'),'utf8')).join('\n')
const sandbox={assert,document:{querySelector(){return {getContext(){return {}}}}}}
vm.runInNewContext(src+'\n('+fixtures.toString()+')()',sandbox)
console.log('Boss thresholds, segment effects, telegraph geometry, finishers, reclaims and upgrade caps passed')
function fixtures(){
 const near=(a,b)=>assert(abs(a-b)<.00001,String(a)+' vs '+b)
 const step=n=>{for(let i=0;i<n;i++)tick(STEP)}
 function setup(level=3,rig=0){
  reset('deploy',rig);S.level=level;S.runId=newRunId();S.mods=[1,0,1];S.picks=[0,2];S.shortRun=true
  S.mode='play';b=v6NewBoss(level);b.y=381;b.entry=1;b.next=5;changeScene('duel')
  if(b.segments)trackSegments(0)
 }
 setup()
 const start=JSON.stringify(b.segments)
 for(let i=0;i<500;i++)closest()
 assert.equal(JSON.stringify(b.segments),start,'target lookup moves the boss')
 warnSweep();assert.equal(S.hazards.length,2)
 harm(b.segments[6],50000);assert.equal(b.broken,1);near(b.life,13020-1460)
 S.hazards=[];warnSweep();assert.equal(S.hazards.length,1);assert(b.tailSpeed<1)
 const old=b.life;harm(b.segments[6],50000);near(b.life,old)
 setup();b.seq=1;centipedeAttack();const burstCount=S.red.length
 S.red=[];b.seq=1;harm(b.segments[3],5000);centipedeAttack()
 assert(S.red.length<burstCount)
 for(const index of [0,1,2,4,5,6]){
  const part=b.segments[index]
  harm(part,99999)
  if(S.scene==='open'){
   near(b.life,b.maxLife/2);assert.equal(b.phase,2)
   harm(part,99999);near(b.life,b.maxLife/2)
   step(235);assert.equal(S.scene,'duel')
   if(part.hp)harm(part,99999)
  }
 }
 assert.equal(b.broken,7);near(b.life,2800);assert.equal(closest(),b)
 harm(b,100);near(b.life,2655);harm(b,99999);assert.equal(S.scene,'finish')
 step(72);const t=S.finale.time;S.returnMode='play';S.mode='pause';step(60);near(S.finale.time,t)
 continueGame();step(390);assert.equal(S.mode,'won')
 const balance=profile.credits;campaignCompleteLeg();near(profile.credits,balance)
 const id=S.runId;setup();S.runId=id;changeScene('finish');campaignCompleteLeg();near(profile.credits,balance)
 setup(4);harm(b,3100);near(b.shield,0);near(b.life,b.maxLife-300)
 harm(b,9000);assert.equal(b.phase,2);near(b.life,8100);step(205)
 assert.equal(S.scene,'duel');orbitalSalvo();assert.equal(S.hazards.length,2)
 for(const h of S.hazards){h.age=h.warning-.11}
 assert(isPerfectWindow());assert(isPerfectWindow());assert.equal(S.perfects,0)
 dashNow();near(p.cap,1.5);near(p.energy,20);assert.equal(S.perfects,1)
 assert(!isPerfectWindow());step(90);assert.equal(S.focus,0)
 setup(4)
 warnLane('orbital',p.x,p.y+70,0,1,23)
 let h=S.hazards[0];h.age=.9;assert(!isPerfectWindow());tickLanes(.12);assert.equal(p.hp,10)
 setup();warnLane('sweep',p.x,p.y,0,1,23)
 h=S.hazards[0];h.age=.6;assert(!isPerfectWindow());h.age=.91;p.immune=.2
 assert(!isPerfectWindow());p.immune=0;assert(isPerfectWindow())
 tickLanes(.1);assert.equal(p.hp,9);tickLanes(.05);assert.equal(p.hp,9)
 reset('garage',1);profile.credits=9000
 for(const u of PERM_UPGRADES){
  for(let i=0;i<3;i++)assert(buyUpgrade(u.key))
  const cap=profile.credits;assert(!buyUpgrade(u.key));near(profile.credits,cap)
 }
 assert.equal(playerMaxHP(),16);near(permanentMobility(),1.24);near(permanentFire(),1.36)
 setup(4,1);near(p.hp,16);near(p.energy,30);p.hp=15;p.energy=100;initiateCut();near(p.hp,16)
 advanceCut(.25);near(b.shield,2800-627*1.35*1.36)
 setup(3,0);near(p.hp,10);near(permanentFire(),1)
 const pack=JSON.parse(saveExportText());pack.data.credits=-1;pack.checksum=checksum(pack.data)
 assert.throws(()=>decodeSave(JSON.stringify(pack)))
}
