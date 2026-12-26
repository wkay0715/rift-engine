// Small deterministic fixtures supplement the unmodified full browser replay.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const src=['engine','save','systems','campaign','shadow','battle','frost','encounter','v6'].map(f=>fs.readFileSync(path.join(__dirname,'../src',f+'.js'),'utf8')).join('\n')
const sandbox={assert,document:{querySelector(){return {getContext(){return {}}}}}}
vm.runInNewContext(src+'\n('+check.toString()+')()',sandbox)
console.log('Perfect timing, recharge, damage ratios, healing, ice, spear, retry and landing passed.')
function check(){
 const near=(x,y)=>assert(Math.abs(x-y)<.00001,x+' != '+y)
 function setup(){
  reset('play');S.drones=[];b=makeBoss(1100,350);changeScene('duel')
  b.next=1;trackPlates(0);p.vx=p.vy=0
 }
 for(let level of [0,1,2]){
  setup();S.mods[0]=level;p.energy=100;p.hp=6;S.beamBuf=1
  drive(STEP)
  near(MAXB-b.life,535*(1+.35*level)*STEP)
  assert.equal(p.hp,7);assert.equal(S.beams,1)
  setup();S.mods[1]=level;p.absorb=.1
  red(p.x+80,p.y,Math.PI,120);bullets(STEP,STEP)
  assert.equal(p.energy,13+level*4)
  p.cap=0;drive(.01);near(p.cap,.01/(1.08-.27*level))
  setup();S.mods[2]=level;launchMissiles(.8)
  assert.equal(S.missiles.length,level*2)
 }
 setup()
 for(let i=0;i<6;i++){
  const q=b.priority,before=b.life
  q.hp=12;harm(q,12);near(before-b.life,12*(1+.05*i))
  assert.equal(q.hp,0);assert.equal(b.broken,i+1);assert.notEqual(b.priority,q)
  harm(q,12);assert.equal(b.broken,i+1)
 }
 assert.equal(b.priority,null)
 let before=b.life;harm(b,20);near(before-b.life,26)
 setup()
 S.red=[{x:p.x+67,y:p.y,vx:-225,vy:0,t:2,size:1,age:0}]
 assert.equal(isPerfectWindow(),false)
 S.red[0].x=p.x+35;S.red[0].vx=225;assert.equal(isPerfectWindow(),false)
 S.red[0].vx=-225;S.red[0].y+=26;assert.equal(isPerfectWindow(),false)
 S.red[0].y=p.y;S.red.push({...S.red[0]})
 dashNow();near(p.cap,1.5);near(p.energy,20)
 bullets(STEP,STEP);assert.equal(S.absorbed,2);assert.equal(S.perfects,1);near(p.energy,46)
 for(let i=0;i<64;i++)tick(STEP)
 assert.equal(S.focus,0);assert(S.dodgeCD>0)
 S.red=[{x:p.x+29,y:p.y,vx:-200,vy:0,t:1,size:1,age:0}]
 dashNow();assert.equal(S.perfects,1)
 setup();lockRails();b.lock.age=CUT.warning-.12
 assert(isPerfectWindow())
 p.x-=sin(b.lock.a)*96;p.y+=cos(b.lock.a)*96
 assert(!isPerfectWindow());tickRails(.13);assert.equal(p.hp,HP)
 // Retry preserves only the first victory and installed modules.
 setup();S.rig=1;S.picks=[0,2];S.mods=[1,0,1];S.finalTime=72;S.beams=3
 nextStation()
 assert.equal(S.first.elapsed,72);assert.equal(S.level,2)
 S.beams=9;S.perfects=10;p.hp=0
 nextStation(false,true)
 assert.equal(S.first.beams,3);assert.equal(S.beams,0);assert.equal(p.hp,10)
 assert.equal(S.rig,1);assert.equal(S.mods[0],1);assert.equal(S.mods[2],1)
 freezeAt(p.x,p.y)
 assert(!inIce(p));tickIce(1.3);assert(inIce(p))
 keys.add('KeyD');for(let i=0;i<8;i++)drive(STEP)
 assert(p.vx<372*.67);assert(S.frostTime>0)
 const start=p.x;dashNow();drive(STEP);assert(p.x-start>8)
 tickIce(5);assert.equal(S.ice.length,0)
 // Facing away is safe with invulnerability but does not reflect a spear.
 setup();S.level=2;b.frost=true;b.plates=[];b.life=FROST_HP
 function spear(){return {x:p.x+62,y:p.y,vx:-490,vy:0,t:2,live:true,back:false}}
 S.lances=[spear()];keys.add('KeyA');dashNow();assert(!S.lances[0].back)
 setup();S.level=2;b.frost=true;b.plates=[];b.life=FROST_HP
 S.lances=[spear()];dashNow();assert(S.lances[0].back)
 for(let i=0;i<145;i++)moveLances(STEP,STEP)
 assert.equal(S.returned,1);near(FROST_HP-b.life,820);near(b.expose,4)
 hurtFrost(100);near(FROST_HP-b.life,950)
 // Repeated charge placement along all edges remains on the octagonal deck.
 for(let i=0;i<36;i++){
  const a=i*PI/18
  b.x=800+420*cos(a);b.y=390+128*sin(a)
  p.x=800-220*cos(a);p.y=430-200*sin(a)
  const end=cutLanding(b),point=deckPoint(end.x,end.y)
  near(dist(end,point),0);assert(dist(b,end)>148)
 }
}
