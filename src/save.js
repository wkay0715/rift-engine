const SAVE_KEY='rift-engine-V7-profile-v2'
const SAVE_VERSION=2
const PERM_UPGRADES=[
 {key:'fire',name:'武器核心',tag:'FIRE',max:3,cost:[80,140,220],desc:rig=>rig?'能量刃与飞刃伤害':'双炮与光炮伤害',step:'+12% 全部伤害'},
 {key:'armor',name:'装甲骨架',tag:'ARMOR',max:3,cost:[65,120,190],desc:()=> '战斗装甲上限',step:'+2 装甲上限'},
 {key:'mobility',name:'矢量推进',tag:'VECTOR',max:3,cost:[55,95,160],desc:()=> '移动速度',step:'+8% 移动速度'},
 {key:'reactor',name:'反应炉',tag:'REACTOR',max:3,cost:[70,125,180],desc:()=> '出击初始能量',step:'+10 初始能量'}
]
const profileDefaults=()=>({
 version:SAVE_VERSION,credits:220,selectedRig:0,
 rigs:Array.from({length:2},()=>({fire:0,armor:0,mobility:0,reactor:0,best:0,wins:0})),
 stats:{runs:0,wins:0,rewards:0,legacyWins:0},clears:[0,0,0,0,0],best:[0,0,0,0,0],
 claimedRuns:{},campaign:null,practice:null,updated:0
})
let profile=profileDefaults(),saveStore=null,storageOK=false,saveNoticeText='',preserveBadSave=false
const wonCount=()=>profile.clears.filter(n=>n>0).length
function checksum(data){
 let h=2166136261
 for(const ch of JSON.stringify(data)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)>>>0}
 return h.toString(16).padStart(8,'0')
}
function valid(ok){if(!ok)throw Error('invalid save')}
function count(n,cap=Number.MAX_SAFE_INTEGER){valid(Number.isSafeInteger(n)&&n>=0&&n<=cap);return n}
function seconds(n){valid(Number.isFinite(n)&&n>=0&&n<1e8);return n}
function runKey(id){valid(typeof id==='string'&&/^[a-zA-Z0-9-]{1,96}$/.test(id)&&!(id in Object.prototype));return id}
function readCheckpoint(q,old,practice,claims){
 if(!q)return null
 const level=count(q.level,STAGES.length-1),rig=count(q.rig,1),runId=runKey(q.runId)
 valid(level>=2&&Array.isArray(q.picks)&&q.picks.length===2&&Array.isArray(q.mods)&&q.mods.length===3)
 const mods=[0,0,0],picks=q.picks.map(i=>count(i,2))
 for(const i of picks)mods[i]++
 valid(mods.every((n,i)=>q.mods[i]===n))
 if(claims[runId]?.[STAGES[level].key])return null
 // V5 saved a null first record immediately after the first win. Preserve
 // that win without inventing a time, and exclude it from campaign records.
 const rows=old?(practice?[]:[q.first||{}]):q.records
 valid(Array.isArray(rows)&&rows.length===(practice?0:level-1))
 const records=rows.map((r,i)=>{
  if(!old)valid(r.level===i+1)
  const rec={level:i+1,elapsed:seconds(r.elapsed??0)}
  for(const k of ['absorbed','beams','perfects','broken','returned'])rec[k]=count(r[k]??0)
  rec.reward=STAGES[i+1].reward
  return rec
 })
 return {level,rig,runId,picks,mods,records,shortRun:practice}
}
function decodeSave(raw){
 valid(typeof raw==='string'&&raw.length<4000000)
 const pack=JSON.parse(raw),q=pack.data,old=pack.version===1
 valid((old||pack.version===SAVE_VERSION)&&q?.version===pack.version&&pack.checksum===checksum(q))
 const o=profileDefaults()
 o.credits=count(q.credits);o.selectedRig=count(q.selectedRig,1);o.updated=count(q.updated)
 valid(Array.isArray(q.rigs)&&q.rigs.length===2)
 o.rigs.forEach((r,i)=>{
  for(const u of PERM_UPGRADES)r[u.key]=count(q.rigs[i][u.key],u.max)
  r.best=seconds(q.rigs[i].best);r.wins=count(q.rigs[i].wins)
 })
 o.stats.runs=count(q.stats.runs);o.stats.rewards=count(q.stats.rewards)
 if(old){
  o.clears=[count(q.stats.firstClears),count(q.stats.secondClears),0,0,0]
  o.stats.legacyWins=count(q.stats.wins)
 }else{
  o.stats.wins=count(q.stats.wins);o.stats.legacyWins=count(q.stats.legacyWins)
  valid(Array.isArray(q.clears)&&Array.isArray(q.best)&&[4,5].includes(q.clears.length)&&q.clears.length===q.best.length)
  // The old four-slot writer serialized its first fifth-stage increment as
  // null. Recover only that exact case, after verifying the original receipt.
  for(let i=0;i<q.best.length;i++){
   o.best[i]=seconds(q.best[i])
   if(i!==4||q.clears[i]!==null)o.clears[i]=count(q.clears[i])
  }
 }
 valid(q.claimedRuns&&typeof q.claimedRuns==='object'&&!Array.isArray(q.claimedRuns))
 for(const [id,marks] of Object.entries(q.claimedRuns)){
  valid(marks&&typeof marks==='object'&&!Array.isArray(marks))
  const row=o.claimedRuns[runKey(id)]={}
  for(const stage of STAGES.slice(1))if(marks[stage.key]===true)row[stage.key]=true
 }
 if(!old&&q.clears[4]===null){
  const receipts=Object.values(o.claimedRuns).filter(row=>row.fifth).length
  valid(receipts>0&&o.best[4]>0)
  o.clears[4]=receipts
 }
 // Earlier editions finished after two or four stages. Keep their wins
 // and times distinct from those made in the five-stage campaign.
 if(!old&&q.best.length===4){
  o.stats.legacyWins=count(o.stats.legacyWins+o.stats.wins)
  o.stats.wins=0
 }
 o.rigs.forEach((r,i)=>{
  if(old||q.best.length===4){r.legacyBest=r.best;r.best=0;r.legacyWins=r.wins;r.wins=0}
  else{
   if(q.rigs[i].legacyBest!==undefined)r.legacyBest=seconds(q.rigs[i].legacyBest)
   if(q.rigs[i].legacyWins!==undefined)r.legacyWins=count(q.rigs[i].legacyWins)
  }
 })
 if(old&&q.campaign?.shortRun)o.practice=readCheckpoint(q.campaign,true,true,o.claimedRuns)
 else o.campaign=readCheckpoint(q.campaign,old,false,o.claimedRuns)
 if(!old)o.practice=readCheckpoint(q.practice,false,true,o.claimedRuns)
 return o
}
function loadProfile(){
 let current
 try{
  saveStore=window.localStorage
  current=saveStore.getItem(SAVE_KEY)
  if(current!==null){profile=decodeSave(current);saveNoticeText='已读取 V7 存档';storageOK=true;return}
  const previous=saveStore.getItem('rift-engine-v5-profile-v1')
  if(previous!==null)profile=decodeSave(previous)
  persistProfile(previous!==null?'已复制可见的 V5 存档':'本地自动保存已开启')
 }catch{
  preserveBadSave=current!=null;storageOK=false
  saveNoticeText=preserveBadSave?'原存档校验异常，保留原文件，仅本页运行':'存储受限或旧档异常，可导入备份'
 }
}
function persistProfile(message='已自动保存'){
 profile.updated=Date.now()
 if(preserveBadSave){saveNoticeText='原档已保留，当前进度请按 X 导出';return}
 try{
  saveStore.setItem(SAVE_KEY,saveExportText())
  storageOK=true;saveNoticeText=message
 }catch{storageOK=false;saveNoticeText='存储不可用，仅本页有效，请按 X 导出'}
}
function newRunId(){return 'run-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8)}
function rigData(rig=S.rig){return profile.rigs[clamp(rig,0,1)]}
function playerMaxHP(){return HP+rigData().armor*2}
function permanentFire(){return 1+rigData().fire*.12}
function permanentMobility(){return 1+rigData().mobility*.08}
function permanentEnergy(){return rigData().reactor*10}
function upgradeCost(key,rig=S.rig){const u=PERM_UPGRADES.find(q=>q.key===key),lv=rigData(rig)[key];return u&&lv<u.max?u.cost[lv]:0}
function buyUpgrade(key){
 if(S.mode!=='garage')return false
 const u=PERM_UPGRADES.find(q=>q.key===key),r=rigData();if(!u)return false
 const lv=r[key],cost=upgradeCost(key)
 if(lv>=u.max){saveNoticeText=u.name+' 已达上限';sound('click',.4);return false}
 if(profile.credits<cost){saveNoticeText='资源不足，还需要 '+(cost-profile.credits)+' 资源';sound('hit',.35);return false}
 profile.credits-=cost;r[key]++;profile.selectedRig=S.rig;persistProfile(u.name+' 已升级至 '+(r[key]===3?'MAX':'Lv.'+r[key]));sound('pickup',.8);wave(390,255,90,S.rig?'violet':'cyan',.38,3);return true
}
function saveExportText(){return JSON.stringify({version:SAVE_VERSION,data:profile,checksum:checksum(profile)})}
function exportSave(){
 try{
  const url=URL.createObjectURL(new Blob([saveExportText()],{type:'application/json'}))
  const a=document.createElement('a');a.href=url;a.download='rift-engine-V7-save.json';a.click()
  setTimeout(()=>URL.revokeObjectURL(url),1500);saveNoticeText='已请求下载 V7 存档'
 }catch{saveNoticeText='下载失败，请检查浏览器下载权限'}
}
function importSave(){
 const input=document.createElement('input')
 input.type='file';input.accept='.json,application/json';input.hidden=true
 document.body.appendChild(input);input.oncancel=()=>input.remove()
 input.onchange=async()=>{
  const file=input.files?.[0];input.remove();if(!file)return
  try{
   valid(file.size<=4000000)
   const copy=decodeSave(await file.text())
   if(S.mode!=='garage')return
   if(!confirm('备份中有 '+copy.credits+' 资源，已击败 '+copy.clears.filter(Boolean).length+' 位首领。确认覆盖当前 V7 进度？'))return
   profile=copy;S.rig=copy.selectedRig;preserveBadSave=false
   persistProfile('已导入并保存至 V7')
  }catch{saveNoticeText='备份格式或校验错误，原档未改动'}
 }
 input.click()
}

