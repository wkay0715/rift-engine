// Isolate storage in a fresh context. Only the combat-to-settlement boundary is
// staged here. The full key-driven battle replay lives in v6.cjs.
const {assert,offline,load,run,current,lastLevel}=require('./v6.cjs')

// A V6-format campaign with a previous win and a second run at stage four.
// This fixture must also work from a public checkout without the archived HTML.
function v6Fixture(){
 const rig={fire:0,armor:0,mobility:0,reactor:0,best:0,wins:0}
 const records=[10,20,30].map((elapsed,i)=>({
  level:i+1,elapsed,absorbed:10,beams:2,perfects:3,broken:0,returned:0,reward:[120,200,220][i]
 }))
 const data={
  version:2,credits:1480,selectedRig:1,rigs:[rig,{...rig,fire:1,best:90,wins:1}],
  stats:{runs:2,wins:1,rewards:1340,legacyWins:0},clears:[2,2,2,1],best:[10,20,30,30],
  claimedRuns:{old:{first:true,second:true,third:true,fourth:true},active:{first:true,second:true,third:true}},
  campaign:{level:4,rig:1,mods:[1,0,1],picks:[2,0],shortRun:false,runId:'active',records},
  practice:null,updated:123456789
 }
 let h=2166136261
 for(const ch of JSON.stringify(data))h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0
 return JSON.stringify({version:2,data,checksum:h.toString(16).padStart(8,'0')})
}
async function importFixture(page,text){
 const [chooser]=await Promise.all([
  page.waitForEvent('filechooser',{timeout:6000}),page.keyboard.press('i')
 ])
 const dialogs=[]
 const confirm=async d=>{dialogs.push(d.type());await d.accept()}
 page.on('dialog',confirm)
 try{
  await chooser.setFiles({name:'fixture.json',mimeType:'application/json',buffer:Buffer.from(text)})
  // RAF is deliberately parked by load(). Poll the actual File.text() result.
  await page.waitForFunction(()=>/^已导入|^备份格式/.test(saveNoticeText),null,{polling:30,timeout:6000})
  assert.deepEqual(dialogs,['confirm'])
  assert.match(await page.evaluate(()=>saveNoticeText),/^已导入/)
 }finally{page.off('dialog',confirm)}
}

async function check(browser){
 const ctx=await browser.newContext(offline)
 try{
  const page=await load(ctx)
  // Enable interception well before the first I keypress. Registering the
  // first listener and pressing I concurrently can race the browser command.
  let chooserCount=0
  page.on('filechooser',()=>{chooserCount++})
  const key=k=>page.keyboard.press(k)
  const reload=async()=>{
   await page.reload()
   await page.waitForSelector('#loading',{state:'detached'})
   assert.equal(await page.evaluate(()=>storageOK),true)
  }
  await key('g')
  assert.equal(await page.evaluate(()=>S.mode),'garage')
  assert.deepEqual(await page.evaluate(()=>{
   const text=saveExportText(),q=decodeSave(text)
   return [JSON.parse(text).version,q.credits,q.clears.length,q.rigs.length]
  }),[2,220,lastLevel,2])
  await importFixture(page,v6Fixture())
  assert.equal(chooserCount,1)
  const imported=await page.evaluate(()=>({
   clears:profile.clears,best:profile.best,rig:S.rig,fire:rigData().fire,
   wins:[profile.stats.wins,profile.stats.legacyWins],rigWins:[rigData().wins,rigData().legacyWins||0],
   bestTime:rigData().best,oldTime:rigData().legacyBest||0
  }))
  const v6=current===6
  assert.deepEqual(imported,{
   clears:v6?[2,2,2,1]:[2,2,2,1,0],best:v6?[10,20,30,30]:[10,20,30,30,0],
   rig:1,fire:1,wins:v6?[1,0]:[0,1],rigWins:v6?[1,0]:[0,1],bestTime:v6?90:0,oldTime:v6?0:90
  })
  await reload()
  await key('v')
  const state=()=>page.evaluate(()=>[S.mode,S.level,S.runId,S.rig,S.picks,S.mods,S.records.length,profile.credits])
  assert.deepEqual(await state(),['play',4,'active',1,[2,0],[1,0,1],3,1480])
  const settle=()=>page.evaluate(()=>{
   S.scene='finish';S.finalTime=10*S.level
   endFinale()
   campaignCompleteLeg()
   return [S.mode,profile.campaign?.level??null,profile.credits,profile.stats.rewards,S.records.length]
  })
  const fourth=await settle()
  if(v6){
   assert.deepEqual(fourth,['won',null,1740,1600,4])
   await reload()
   assert.deepEqual(await page.evaluate(()=>[profile.clears,profile.stats.wins]),[[2,2,2,2],2])
   console.log('V6 four-stage save, import, settlement and reload passed')
   return
  }
  assert.deepEqual(fourth,['clear',5,1740,1600,4])
  const exported=await page.evaluate(()=>saveExportText())
  await reload()
  await key('v')
  assert.deepEqual(await state(),['play',5,'active',1,[2,0],[1,0,1],4,1740])
  assert.deepEqual(await page.evaluate(()=>S.records.map(r=>r.elapsed)),[10,20,30,40])
  await key('Escape');await key('t')
  assert.deepEqual(await state(),['play',5,'active',1,[2,0],[1,0,1],4,1740])
  assert.deepEqual(await settle(),['won',null,2060,1920,5])
  assert.deepEqual(await page.evaluate(()=>[endScreen(),S.epilogue.skipped,S.newBest]),[true,false,true])
  await key('q')
  assert.equal(await page.evaluate(()=>endScreen()),true)
  await key('Enter')
  assert.deepEqual(await page.evaluate(()=>[S.epilogue.skipped,profile.credits]),[true,2060])
  await reload()
  assert.deepEqual(await page.evaluate(()=>{
   const q=decodeSave(saveExportText())
   return [q.clears,q.best,q.rigs[1].best,q.rigs[1].legacyBest,q.campaign,q.claimedRuns.active.fifth,
    q.credits,q.stats.wins,q.stats.legacyWins,q.rigs[1].wins,q.rigs[1].legacyWins,wonCount()]
  }),[[2,2,2,2,1],[10,20,30,30,50],150,90,null,true,2060,1,1,1,1,5])

  // Recover the old null fifth clear only with matching receipts. Reject
  // corrupted or structurally invalid files even if one field is re-signed.
  const safety=await page.evaluate(()=>{
   const data=JSON.parse(saveExportText()).data
   const seal=q=>JSON.stringify({version:q.version,data:q,checksum:checksum(q)})
   function bad(text){try{decodeSave(text);return false}catch{return true}}
   const old={...data,clears:[2,2,2,2,null]}
   return [decodeSave(seal(old)).clears[4],bad(seal({...old,claimedRuns:{}})),bad('{'),
    bad(seal({...data,version:99})),bad(seal(data).replace('"credits":2060','"credits":9060')),
    bad(seal({...data,clears:[null,2,2,2,1]})),profile.credits]
  })
  assert.deepEqual(safety,[1,true,true,true,true,true,2060])
  await key('g')
  await importFixture(page,exported)
  assert.equal(chooserCount,2)
  await reload()
  await key('v')
  assert.deepEqual(await state(),['play',5,'active',1,[2,0],[1,0,1],4,1740])
  console.log('V6 migration, V7 fifth checkpoint, retry, settlement, restore, repair and invalid-file rejection passed')
 }finally{await ctx.close()}
}
run(check).catch(e=>{console.error(e);process.exitCode=1})

