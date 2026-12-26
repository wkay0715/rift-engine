// Offline desktop replay. Pause RAF only. Advance actual 120 Hz game steps,
// using Playwright key and mouse events, with no edits to health or enemies.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
let pw
try{pw=require('playwright')}catch{pw=require(path.join(process.execPath,'../../node_modules/playwright'))}
// Default to the build under review. Use --v6 explicitly for an archived V6 HTML.
const current=process.argv.includes('--v6')?6:require('../src/game.json').version
const lastLevel=current===6?4:5
const root=path.resolve(__dirname,'..'),work=path.join(root,'work','v'+current,process.env.CHANNEL||'chrome')
fs.mkdirSync(work,{recursive:true})
const url=v=>pathToFileURL(path.join(root,'outputs','Rift-Engine-V'+v+'.html')).href
const errors=[],offline={viewport:{width:1600,height:900},offline:true,acceptDownloads:true}
function listen(page){
 page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 page.on('request',r=>{if(/^http/.test(r.url()))errors.push(r.url())})
}
async function load(ctx,version=current,manual=true){
 const page=await ctx.newPage();listen(page)
 if(manual)await page.addInitScript(()=>{window.requestAnimationFrame=fn=>{window.nextFrame=fn;return 1}})
 await page.goto(url(version));await page.waitForSelector('#loading',{state:'detached',timeout:10000})
 return page
}
async function shot(page,name){
 if(!name||process.env.NO_SHOTS)return
 const data=await page.evaluate(()=>{draw();return canvas.toDataURL().split(',')[1]})
 fs.writeFileSync(path.join(work,name+'.png'),Buffer.from(data,'base64'))
}
async function connect(page){
 await page.evaluate(()=>{
  window.step=n=>{for(let i=0;i<n;i++)tick(STEP)}
  window.state=()=>({rig:S.rig,level:S.level,mode:S.mode,scene:S.scene,life:b?.life,hp:p.hp,t:S.elapsed})
  window.seen=new Set()
  window.nextAction=()=>{
   const photo=name=>{seen.add(name);return 'snap:'+name}
   for(let i=0;i<42000;i++){
    tick(STEP)
    if(S.mode!=='play')return S.mode
    if(S.scene==='finish'){
     if(S.finale.time>1.25&&!seen.has('fin'+S.level))return photo('fin'+S.level)
     continue
    }
    if(!inFight()||S.rush)continue
    if(b){
     if(S.level===5){
      const phase='warden'+b.phase
      if(!seen.has(phase)){
       if(b.phase===1&&b.nodes.filter(q=>q.alive).length!==4)throw Error('Missing Warden anchors on entry')
       return photo(phase)
      }
      if(b.riftPulse>0&&b.riftWarn===0&&b.riftRadius>278&&!seen.has('pulse'))return photo('pulse')
      if(b.mirrors.length>=2&&!seen.has('mirrors'))return photo('mirrors')
     }
     if(S.level===1&&b.broken&&S.red.length>38&&!seen.has('sun'))return photo('sun')
     if(S.level===2&&S.lances.some(q=>q.back)&&!seen.has('parry'))return photo('parry')
     if(S.level===3&&b.broken<=3&&S.red.length>=4&&(S.beam?.t<.66||S.slashes.some(q=>q.big&&q.t<.38))&&!seen.has('strike'))return photo('strike')
     if(S.level===4&&b.phase===2&&S.red.length>=6&&(S.beam?.t<.66||S.slashes.some(q=>q.big&&q.t<.38))&&!seen.has('nova'))return photo('nova')
     if(S.level===3&&S.hazards?.[0]?.age>.72&&!seen.has('centipede'))return photo('centipede')
     if(S.level===3&&b.broken>=2&&S.red.length>=11&&!seen.has('break'))return photo('break')
     if(S.level===4&&b.shield>0&&S.hazards?.[0]?.age>.58&&!seen.has('shield'))return photo('shield')
     if(S.level===4&&b.phase===2&&S.hazards?.length===2&&S.hazards[0].age>.55&&!seen.has('judgment'))return photo('judgment')
     if(S.level===4&&b.escorts?.length>=3&&b.escorts[2].age>.92&&S.red.length>=6&&!seen.has('fleet'))return photo('fleet')
    }
    if(p.cap>=1&&!p.immune&&incomingLance()&&!S.dodgeCD)return 'parry'
    if(p.energy>=100&&!S.beam&&!S.lances.some(q=>!q.back)&&closest()&&(!b||b.life<MAXB*.95||S.level>=3))return 'e'
    if(p.cap>=1&&p.immune<=0&&!S.beam&&
       (isPerfectWindow()||S.red.some(r=>dist(r,p)<59&&(r.x-p.x)*r.vx+(r.y-p.y)*r.vy<0&&
       abs((r.x-p.x)*r.vy-(r.y-p.y)*r.vx)>hypot(r.vx,r.vy)*17)))return p.y<565?'s':'w'
   }
   throw Error('Combat timeout '+JSON.stringify(state()))
  }
 })
}
async function fight(page,prefix=''){
 const tap=k=>page.keyboard.press(k)
 for(let i=0;i<500;i++){
  const action=await page.evaluate(()=>nextAction())
  if(action.startsWith('snap:'))await shot(page,prefix+action.slice(5))
  else if(action==='e')await tap('e')
  else if(action==='parry')await tap('Space')
  else if(action==='w'||action==='s'){
   await page.keyboard.down(action);await tap('Space');await page.evaluate(()=>step(1));await page.keyboard.up(action)
  }else return action
 }
 throw Error('Action budget exceeded '+JSON.stringify(await page.evaluate(()=>state())))
}
async function campaign(browser,rig){
 const ctx=await browser.newContext(offline),page=await load(ctx),tap=k=>page.keyboard.press(k)
 try{
  await connect(page)
  const who=rig?'shadow-':'falcon-'
  assert.match(await page.title(),new RegExp('V'+current+'\\b'))
  assert.equal(await page.evaluate(()=>STAGES.length-1),lastLevel)
  await tap(current===6?(rig?'2':'1'):(rig?'d':'a'))
  assert.deepEqual(await page.evaluate(()=>[S.mode,S.rig]),['title',rig])
  await shot(page,who+'title');await tap('Enter')
  const runId=await page.evaluate(()=>S.runId)
  assert(runId)
  for(const k of ['3','1']){
   assert.equal(await fight(page,who),'draft')
   await tap('1');await page.evaluate(()=>step(54));await tap(k)
   assert.equal(await page.evaluate(()=>S.mode),'play')
  }
  let balance=220
  for(let l=1;l<=lastLevel;l++){
   const final=l===lastLevel
   const start=await page.evaluate(()=>[S.rig,S.level,S.mods,S.picks,S.records.length,S.shortRun,p.hp])
   assert.deepEqual(start,[rig,l,[1,0,1],[2,0],l-1,false,10])
   const end=await fight(page,who)
   const result=await page.evaluate(()=>({...state(),credits:profile.credits,record:S.records.at(-1),phase:b?.phase,broken:b?.broken,cuts:b?.cuts,ref:S.returned,shots:b?.volleys,strikes:b?.pulses,launched:b?.sorties,shield:b?.shield,visits:profile.clears,saved:profile.campaign?.level}))
   console.log(who+l,end,JSON.stringify(result))
   assert.equal(end,final?'won':'clear')
   assert.equal(result.phase,l===5?3:2)
   assert.equal(result.record.level,l)
   assert.deepEqual(result.visits,Array.from({length:lastLevel},(_,i)=>Number(i<l)))
   assert.deepEqual(await page.evaluate(()=>[S.runId,profile.stats.wins,profile.claimedRuns[S.runId]?.[STAGES[S.level].key]]),[runId,Number(final),true])
   assert(result.record.beams>0&&result.record.absorbed>0&&result.record.perfects>0)
   if(l===1)assert(result.broken>=1&&result.cuts>0)
   if(l===2)assert(result.ref>=1)
   if(l===3)assert(result.broken===7&&result.shots>=1&&result.strikes>=1)
   if(l===4)assert(result.shield===0&&result.launched>=1&&result.strikes>=3)
   if(l===5){
    const observation=await page.evaluate(()=>({
     kind:b.kind,anchors:b.anchorBreaks,mirrors:b.mirrorBreaks,skipped:S.epilogue?.skipped,
     scenes:['warden1','warden2','warden3','pulse','mirrors','fin5'].filter(name=>seen.has(name))
    }))
    assert.equal(observation.kind,'nullwarden')
    assert.deepEqual(observation.scenes,['warden1','warden2','warden3','pulse','mirrors','fin5'])
    assert(observation.anchors>0&&observation.anchors<=4&&observation.mirrors>0)
    assert.equal(observation.skipped,false)
    await page.evaluate(()=>advanceEnding(3.6));await shot(page,who+'epilogue')
    await tap('Enter')
    assert.deepEqual(await page.evaluate(()=>[S.mode,S.epilogue?.skipped,S.records.length]),['won',true,5])
   }
   balance+=[0,120,200,220,260,320][l]
   assert.equal(result.credits,balance);assert.equal(result.saved,final?undefined:l+1)
   if(!final)assert.deepEqual(await page.evaluate(()=>[profile.campaign.runId,profile.campaign.records.length]),[runId,l])
   await page.evaluate(()=>{step(90);draw();draw()});assert.equal(await page.evaluate(()=>profile.credits),balance)
   await shot(page,who+'result'+l)
   if(!final)await tap('Enter')
  }
  assert.deepEqual(await page.evaluate(()=>[profile.stats.wins,wonCount(),profile.campaign,S.records.length,rigData().wins,rigData().best>0]),[1,lastLevel,null,lastLevel,1,true])
  await tap('g');await shot(page,who+'garage')
  await tap('Enter');assert.deepEqual(await page.evaluate(()=>[S.level,S.mode,S.records.length,S.picks.length]),[1,'play',0,0])
 }finally{await ctx.close()}
}
async function run(fn){
 const browser=await pw.chromium.launch({channel:process.env.CHANNEL||'chrome',headless:true})
 try{await fn(browser);assert.deepEqual(errors,[]);console.log('Passed offline, no page errors or network requests.')}
 finally{await browser.close()}
}
module.exports={assert,fs,path,work,current,lastLevel,offline,load,shot,connect,fight,run,listen,url}
if(require.main===module)run(async browser=>{for(let rig of [0,1])await campaign(browser,rig)}).catch(e=>{console.error(e);process.exitCode=1})
