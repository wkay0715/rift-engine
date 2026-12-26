const pilotName=()=>S.rig?'幽影':'白隼'
const pilotFX=()=>S.rig?'violet':'cyan'
function spawnPilot(){
 sound('dash',.72,S.rig?1.25:.86)
 if(S.rig){wave(p.x,p.y,164,'violet',.56);burst(p.x,p.y,37,'violet',485)}
}
function setPilot(i){
 if(S.mode!=='title'||i===S.rig)return
 S.rig=i;profile.selectedRig=i;persistProfile('已选择'+(i?'幽影':'白隼'));sound('click',.92)
}
const STAGES=[
 null,
 {name:'轨道铸造场',boss:'蚀日',key:'first',reward:120,color:'#ff9563'},
 {name:'冰封空间站',boss:'霜核',key:'second',reward:200,color:'#73ddff'},
 {name:'废土机械城',boss:'百足',key:'third',reward:220,color:'#ffc166'},
 {name:'深空舰队',boss:'天罚',key:'fourth',reward:260,color:'#bc9aff'},
 {name:'裂隙坟场',boss:'零界看守',key:'fifth',reward:320,color:'#d58cff'}
]
function flightRecord(){
 return {level:S.level,elapsed:S.finalTime,absorbed:S.absorbed,beams:S.beams,perfects:S.perfects,broken:b?.anchorBreaks??b?.broken??0,returned:S.returned,reward:S.rewardEarned}
}
function startChallenge(level){
 if(level===1){
  reset('play',S.rig)
  S.shortRun=true
 }else nextStation(true,false,level)
}
// A checkpoint is a stage boundary. Timers, enemies, HP and input are never serialized.
function checkpoint(level){
 return {level,rig:S.rig,mods:[...S.mods],picks:[...S.picks],shortRun:S.shortRun,runId:S.runId,records:S.records.slice()}
}
function campaignSlot(){return S.shortRun?'practice':'campaign'}
function nextStation(direct=false,retry=false,target=2){
 const old=S,level=direct?target:retry?old.level:old.level+1
 if(level<2||level>5||(!direct&&old.picks.length!==2))return
 if(!retry&&!direct&&!old.records.some(r=>r.level===old.level))old.records.push(flightRecord())
 reset('deploy',old.rig)
 S.level=level;S.runId=direct?newRunId():old.runId;S.shortRun=direct||old.shortRun
 if(direct){
  S.mode='draft';S.draftTime=0;sound('ready',.73)
 }else{
  S.records=old.records.slice();S.first=S.records.find(r=>r.level===1)||null
  S.picks=old.picks.slice();S.mods=old.mods.slice()
  deployStage()
 }
}
function deployStage(){
 if(S.level===2)startIce()
 else v6StartLevel(S.level)
 const slot=campaignSlot()
 if(S.shortRun&&profile[slot]?.runId!==S.runId)profile.stats.runs++
 profile[slot]=checkpoint(S.level);profile.selectedRig=S.rig
 persistProfile('已保存第 '+S.level+' 关起点')
}
function continueSaved(practice=false){
 const q=practice?profile.practice:profile.campaign||profile.practice
 if(!q)return
 unlock();reset('deploy',q.rig)
 Object.assign(S,{level:q.level,runId:q.runId,shortRun:q.shortRun,mods:q.mods.slice(),picks:q.picks.slice(),records:q.records.slice(),first:q.records[0]||null})
 deployStage()
}
function continueGame(){
 unlock()
 if(S.mode==='pause'){
  S.mode=S.returnMode||'play';S.returnMode=null
  if(S.mode==='draft')S.draftTime=0
 }else if(S.mode==='clear')nextStation()
 else if(S.mode==='lost'&&S.level>1)nextStation(false,true)
 else if(['won','lost'].includes(S.mode)&&S.shortRun)startChallenge(S.level)
 else if(['lost','title','won'].includes(S.mode))reset('play',S.rig)
}
function campaignCompleteLeg(){
 if(S.settled||!S.runId||S.scene!=='finish')return
 S.settled=true
 const level=S.level,{key,reward}=STAGES[level],slot=campaignSlot()
 const claims=profile.claimedRuns[S.runId]??={}
 if(claims[key])return
 claims[key]=true;S.rewardEarned=reward;profile.credits+=reward;profile.stats.rewards+=reward
 profile.clears[level-1]++
 const elapsed=S.finalTime
 profile.best[level-1]=min(profile.best[level-1]||Infinity,elapsed)
 S.records.push(flightRecord())
 // Commit the receipt, payout and next checkpoint in the same storage write.
 const more=level<5&&!S.shortRun
 if(more)profile[slot]=checkpoint(level+1)
 else if(profile[slot]?.runId===S.runId)profile[slot]=null
 if(level===5)S.epilogue={time:0,skipped:false}
 if(!S.shortRun&&level===5){
  profile.stats.wins++;rigData().wins++
  if(S.records.every((r,i)=>r.elapsed>0&&r.level===i+1)&&S.records.length===STAGES.length-1){
   const full=S.records.reduce((s,r)=>s+r.elapsed,0)
   S.newBest=!rigData().best||full<rigData().best
   rigData().best=min(rigData().best||Infinity,full)
  }
 }
 persistProfile(more?'战果与下一关已保存':'战果已保存')
}
function menuAction(key){
 if(key==='KeyQ'){reset('title',S.rig);unlock();return}
 if(key==='KeyC'){reset('title',S.rig);unlock();return}
 if(key==='KeyG'&&S.mode!=='pause'){openGarage();unlock();return}
 if(key==='KeyR'){unlock();reset('play',S.rig);return}
 if(key==='KeyT'&&['lost','pause'].includes(S.mode)&&S.level>1&&S.picks.length===2&&!S.finale){
  unlock();nextStation(false,true);return
 }
 if(['Space','Enter','NumpadEnter'].includes(key)||(key==='Escape'&&S.mode==='pause'))continueGame()
}
function startIce(){
 S.mode='play';S.clickLock=.3;S.wave=3;S.wait=0;changeScene('warm')
 p.x=330;p.y=552;p.angle=-.24;p.hp=p.mark=playerMaxHP();p.cap=2;p.energy=min(100,50+permanentEnergy());p.immune=1
 spawnPilot()
 for(let i=0;i<3;i++){
  const sx=[903,1250,979][i],sy=[250,432,653][i]
  S.drones.push({ice:true,i,sx,sy,x:1820,y:sy,rot:Math.PI,hp:180,max:180,age:-.2*i,fire:1.76+i*.52,hit:0})
 }
 notice('冰封空间站    /    补满装甲与冲刺，能量补至 '+floor(p.energy),3.8)
}
function deckPoint(x,y){
 const v=clamp(y,112,788),dx=675-max(0,abs(v-450)-137)*1.15
 return {x:clamp(x,800-dx,800+dx),y:v}
}
function fitPoint(x,y){
 if(S.level===3)return {x:clamp(x,102,1498),y:clamp(y,138,774)}
 if(S.level>=2)return deckPoint(x,y)
 let k=max(1,hypot((x-802)/715,(y-464)/355))
 return {x:802+(x-802)/k,y:464+(y-464)/k}
}

