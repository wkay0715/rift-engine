const W=1600,H=900,HALF=800,PI=Math.PI,TAU=2*PI,{sin,cos,atan2,hypot,abs,sqrt,min,max,floor,round,pow}=Math
const clamp=(x,a=0,b=1)=>min(b,max(a,x)), lerp=(a,b,t)=>a+(b-a)*t, sq=n=>n*n
const ease=x=>{x=clamp(x);return x*x*(3-2*x)}
const diff=(a,b)=>atan2(sin(a-b),cos(a-b))
const dist=(v,u)=>hypot(v.x-u.x,v.y-u.y)
const face=(v,u)=>atan2(u.y-v.y,u.x-v.x)
const rnd=(a=0,b=1)=>a+(b-a)*Math.random()
function prng(seed){return (a=0,b=1)=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return lerp(a,b,seed/4294967296)}}
const canvas=document.querySelector('#game')
let c=canvas.getContext('2d',{alpha:false}),scale=1
let S,p,b,keys=new Set(),mouse={x:-100,y:-100,down:false,seen:false},buttons=[],hover='',muted=false,shaking=true
// Input lives in game space, regardless of the screen's scale and orientation.
const stick={id:null,x:0,y:0}
const touchAim={id:null,x:0,y:0}
function releaseStick(){stick.id=null;stick.x=stick.y=0}
function releaseAim(){touchAim.id=null;touchAim.x=touchAim.y=0}
let audioContext,samplePack
// Only decode and play regions of the embedded Sound effects recording.
function unlock(){
 if(muted||document.hidden)return
 try{
  if(!audioContext){
   audioContext=new AudioContext()
   const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(trackData):Uint8Array.from(atob(trackData),v=>v.charCodeAt(0))
   audioContext.decodeAudioData(bytes.buffer).then(buf=>samplePack=buf).catch(()=>{})
  }
  // Request resume inside a user gesture, even during a queued suspend.
  audioContext.resume().catch(()=>{})
 }catch{}
}
const cues={
 shot:[.132,.32,.085,1.12], dash:[1.1,.65,.46,1.14], ready:[2.578,.9,2.85,1.06],
 hit:[.127,.48,.66,.48], charge:[5.28,.39,.33,.82], fire:[5.279,2.56,.54,1.69],
 detonate:[5.66,2.88,.61,.94], crush:[5.63,.71,.31,1.32], thud:[7.6,1.1,.44,.77],
 click:[.131,.3,.18,1.93], pickup:[2.59,.32,1.0,1.7]
}
function sound(name,factor=1,rate=1){
 if(!audioContext||!samplePack||muted||audioContext.state!=='running')return
 let [off,len,amp,pitch]=cues[name],t=audioContext.currentTime,src=audioContext.createBufferSource(),gain=audioContext.createGain()
 src.buffer=samplePack;src.playbackRate.value=pitch*rate
 let end=t+len/(pitch*rate)
 gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(amp*factor,t+.006)
 gain.gain.setValueAtTime(amp*factor,end-min(.12,(end-t)*.32));gain.gain.linearRampToValueAtTime(0,end)
 src.connect(gain).connect(audioContext.destination);src.start(t,off,len);src.onended=()=>{gain.disconnect();src.disconnect()}
}
function quitAudio(){
 if(audioContext)audioContext.suspend().catch(()=>{})
}
const HP=10,MAXB=13800,RECHARGE=1.08,STEP=1/120
function makeBoss(x=1160,y=306){
 return {x,y,ax:x,life:MAXB,mark:MAXB,phase:1,open:0,clock:0,rot:.1,fan:0,charge:0,kick:0,hit:0,seq:0,next:0,entry:1,lock:null,cuts:0,heading:0,broken:0,priority:null,plates:Array.from({length:6},(_,i)=>({i,plate:true,x,y,hp:PLATE_HP,hit:0}))}
}
function reset(mode,rig=0){
 releaseStick();releaseAim()
 S={mode,rig,runId:'',rewardEarned:0,records:[],hazards:[],settled:false,level:1,first:null,shortRun:false,ice:[],lances:[],reflected:0,returned:0,frostTime:0,
  slashes:[],rush:null,jumps:0,closeHits:0,throws:0,scene:'warm',t:0,sim:0,stageTime:0,elapsed:0,wave:1,wait:0,mods:[0,0,0],picks:[],draftTime:0,returnMode:null,clickLock:0,kills:0,absorbed:0,beams:0,damage:0,
  drones:[],shots:[],red:[],missiles:[],salvos:0,missileHits:0,fragments:[],sparks:[],circles:[],ribbons:[],flecks:[],tethers:[],scars:[],echoes:[],labels:[],
  focus:0,dodgeCD:0,perfects:0,ghost:null,finale:null,flash:0,kick:0,hitstop:0,quake:0,injury:0,beam:null,advice:'',adv:0,dashBuf:0,beamBuf:0,guide:0,initial:true,
  phaseTime:0,elapsedBoss:0,thud:0,shakeX:0,shakeY:0,finalTime:0,fired:0,streak:0,ready:0}
 p={x:383,y:628,vx:0,vy:0,angle:-.44,legs:-.44,hp:playerMaxHP(),mark:playerMaxHP(),energy:permanentEnergy(),cap:2,dash:0,absorb:0,immune:0,dx:0,dy:0,fx:.9,fy:-.42,fire:0,recoil:[0,0],kick:0,
   launcher:.65,hurt:0,step:0,gun:0,trail:[[],[]],harvest:0,snag:0}
 b=mode==='title'?makeBoss(1155,395):null
 mouse.down=false;mouse.seen=false;keys.clear();hover='';buttons=[]
 if(mode==='play'){S.runId=newRunId();profile.selectedRig=rig;profile.stats.runs++;persistProfile('新出击已保存');startWave(1);spawnPilot()}
}
function changeScene(scene){S.scene=scene;S.stageTime=0}
function inFight(){return S.scene==='warm'||S.scene==='duel'}
function spark(x,y,angle,speed,color,life=.3,len=1,wide=1){
 if(S.sparks.length>580)return
 S.sparks.push({x,y,vx:cos(angle)*speed,vy:sin(angle)*speed,color,t:life,max:life,len,wide})
}
function burst(x,y,n,color='gold',speed=360,angle=0,scatter=PI){
 for(let i=0;i<n;i++)spark(x+rnd(-4,4),y+rnd(-4,4),angle+rnd(-scatter,scatter),rnd(.13,1.12)*speed,color,rnd(.09,.52),rnd(.5,1.7),rnd(.55,2))
}
function wave(x,y,r,color='cyan',life=.42,w=3){
 S.circles.push({x,y,r,color,t:life,max:life,w})
}
function pop(x,y,r=80,color='orange',time=.22){
 S.flecks.push({x,y,r,color,t:time,max:time})
}
function shake(value){
 if(shaking)S.kick=max(value,S.kick)
}
function notice(str,t=2.2){S.advice=str;S.adv=t}
function label(x,y,text,color='#aaffff',life=.66){
 S.labels.push({x,y,text,color,t:life,max:life})
}
function purge(arr){let n=0;for(let item of arr)if(item.t>0)arr[n++]=item;arr.length=n}
function updateEffects(dt){
 for(let a of S.sparks){
  a.t-=dt;a.x+=a.vx*dt;a.y+=a.vy*dt;a.vx*=1-2.6*dt;a.vy*=1-2.6*dt
 }
 purge(S.sparks)
 for(let pool of [S.labels,S.circles,S.flecks,S.tethers,S.echoes,S.scars,S.fragments,S.slashes]){
  for(let obj of pool)obj.t-=dt;purge(pool)
 }
 for(let k of ['kick','injury','flash','adv','ready','thud']){
  S[k]=max(0,S[k]-dt*(k==='kick'?32:1))
 }
 S.shakeX=rnd(-1,1)*S.kick;S.shakeY=rnd(-1,1)*S.kick
}
function explosion(x,y,size){
 pop(x,y,size*3,'orange',.37);pop(x,y,size*1.2,'gold',.19)
 wave(x,y,size*2.8,'gold',.48,5);burst(x,y,round(size*.83),'gold',size*6.4)
 burst(x,y,round(size*.38),'red',size*4.2)
 for(let i=0;i<12;i++)S.scars.push({x,y,a:rnd(0,TAU),v:rnd(53,280),r:rnd(3,9),t:.68,max:.68})
}
function confine(){
 if(S.level>=2){
  const v=fitPoint(p.x,p.y);p.x=v.x;p.y=v.y;return
 }
 // Edge of the foreshortened arena. Slide along it without losing control of the tangent.
 const nx=(p.x-802)/722,ny=(p.y-464)/365,k=hypot(nx,ny)
 if(k>1){p.x=802+nx*722/k;p.y=464+ny*365/k}
}
function dashNow(){
 let x=stick.x||stick.y?stick.x:+held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')
 let y=stick.x||stick.y?stick.y:+held('KeyS','ArrowDown')-held('KeyW','ArrowUp')
 const threat=incomingLance()
 if(x===0&&y===0){
  if(threat){x=-threat.vx;y=-threat.vy}
  else if(mouse.seen&&hypot(mouse.x-p.x,mouse.y-p.y)>26){x=mouse.x-p.x;y=mouse.y-p.y}
  else{x=p.fx;y=p.fy}
 }
 const perfect=isPerfectWindow()
 let l=hypot(x,y)||1
 p.dx=x/l;p.dy=y/l;p.cap-=1;p.dash=.186;p.absorb=.34;p.immune=max(.36,p.immune)
 p.harvest=0;S.dashBuf=0;S.initial=false
 if(perfect){perfectDodge();if(threat)parry(threat)}
 wave(p.x,p.y,93,pilotFX(),.33);pop(p.x,p.y,135,pilotFX(),.2);shake(3.3);sound('dash')
 burst(p.x,p.y,26,pilotFX(),395,atan2(-p.dy,-p.dx),.72)
}
const held=(...ids)=>ids.some(key=>keys.has(key))
function charge(n){
 if(p.energy>=100||S.beam)return
 p.energy=min(100,p.energy+n)
 if(p.energy>=100){
  S.ready=1.7;wave(p.x,p.y,114,'cyan',.53);sound('ready')
  if(!S.beams)notice((S.rig?'突进斩':'光炮')+'就绪    按 E 或鼠标右键反击',3.3)
 }
}
function takeHit(x,y){
 if(p.immune>0||p.dash>0||!inFight())return
 p.hp--;p.hurt=.38;p.immune=1.48;S.injury=.46;S.hitstop=.055;S.damage++;shake(11);sound('hit');sound('thud',.7)
 burst(p.x,p.y,32,'gold',385);pop(p.x,p.y,145,'red',.28);wave(p.x,p.y,92,'red',.35)
 for(let a of S.red)if(dist(a,p)<82)a.t=0
 if(p.hp<=0){
  S.beam=null;S.focus=0;if(b)b.lock=null;S.finalTime=S.elapsed
  changeScene('wreck');explosion(p.x,p.y,117);shake(17);sound('detonate',.85,1.2)
 }
}
