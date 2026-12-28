const {assert,offline,load,connect,shot,run,current,lastLevel}=require('./v6.cjs')
const wait=(p,fn)=>p.waitForFunction(fn,null,{polling:25,timeout:12500})
async function menu(browser){
 const ctx=await browser.newContext(offline)
 try{
  const page=await load(ctx),key=k=>page.keyboard.press(k)
  await connect(page)
  await page.evaluate(()=>draw())
  const music=async id=>{
   await page.evaluate(()=>syncScore())
   await page.waitForFunction(n=>score.id===n&&score.node?.buffer&&score.bus&&score.node.loop===true&&!score.failed,id,{polling:35,timeout:7000})
  }
  await music(0)
  assert.equal(await page.evaluate(()=>!musicOff&&!muted&&score.level>0),true)
  await page.mouse.click(161,853)
  assert.equal(await page.evaluate(()=>musicOff&&!muted&&score.level===0),true)
  await key('l');assert.equal(await page.evaluate(()=>score.level>0),true)
  await wait(page,()=>audioContext.state==='running')
  const cards=await page.evaluate(()=>launchButtons.filter(([,x,y])=>y>600).sort((a,b)=>a[1]-b[1]))
  assert.equal(cards.length,6,'Expected one campaign button plus five independent level buttons')
  const [,left,top,width,height]=cards[0]
  for(const [i,[,x,y,w,h]] of cards.entries()){
   assert.deepEqual([y,w,h],[top,width,height])
   assert(x>=0&&x+w+14<=1600&&y+h<=900)
   if(i)assert(x>=cards[i-1][1]+width+14,'Buttons overlap')
  }
  for(const [k,rig] of [['ArrowRight',1],['ArrowLeft',0],['d',1],['a',0]]){
   await key(k)
   assert.deepEqual(await page.evaluate(()=>[S.mode,S.rig]),['title',rig])
  }
  await key('g');assert.equal(await page.evaluate(()=>S.mode),'garage')
  await music(0)
  await key('Escape');await shot(page,'launch-buttons')
  await page.mouse.click(left+width/2+7,top+height/2)
  assert.deepEqual(await page.evaluate(()=>[S.mode,S.level,S.shortRun]),['play',1,false])
  await key('Escape');await shot(page,'campaign-pause')
  await key('q')
  assert.equal(await page.evaluate(()=>S.mode),'title')
  for(let level=1;level<=5;level++){
   const [,x,y,w,h]=cards[level]
   for(const way of (level===2?['mouse','2','b']:['mouse',String(level)])){
    await page.evaluate(()=>draw())
    if(way==='mouse')await page.mouse.click(x+w/2+7,y+h/2)
    else await key(way)
    assert.deepEqual(await page.evaluate(()=>[S.mode,S.level,S.shortRun,S.rig]),[level===1?'play':'draft',level,true,0],way+' level '+level)
    if(way==='mouse')await music(level)
    await key('Escape')
    assert.equal(await page.evaluate(()=>S.mode),'pause')
    await key('q')
    assert.deepEqual(await page.evaluate(()=>[S.mode,S.picks.length,S.records.length]),['title',0,0])
   }
  }
  console.log('V7 campaign button, five equal stage buttons, 1-5, B, rig selection, G and Q passed')
 }finally{await ctx.close()}
}
async function live(ctx){
 const page=await load(ctx,undefined,false),key=k=>page.keyboard.press(k)
 await page.mouse.click(1405,95);await wait(page,()=>S.mode==='garage')
 await page.mouse.click(892,286);assert.equal(await page.evaluate(()=>profile.rigs[0].fire),1)
 await key('Escape');await page.mouse.click(1180,382);await page.mouse.click(current===6?1029:919,725)
 await wait(page,()=>S.mode==='draft'&&S.draftTime>.38);await key('3')
 await wait(page,()=>S.picks.length===1&&S.draftTime>.38);await page.mouse.click(356,440)
 await wait(page,()=>S.level===3&&S.mode==='play')
 await page.keyboard.down('d');await wait(page,()=>p.x>370);await page.keyboard.up('d')
 await key('Space');await wait(page,()=>p.cap<1.9)
 await wait(page,()=>S.fired>=1)
 await key('Escape');await wait(page,()=>S.mode==='pause')
 const paused=await page.evaluate(()=>S.elapsed)
 await page.waitForTimeout(165);assert.equal(await page.evaluate(()=>S.elapsed),paused)
 await key('Enter');await wait(page,()=>S.elapsed>1&&S.mode==='play')
 await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
 await wait(page,()=>S.mode==='pause'&&!keys.size)
 await key('t');await wait(page,()=>S.mode==='play'&&S.level===3)
 assert.deepEqual(await page.evaluate(()=>[S.rig,S.picks,profile.credits]),[1,[2,0],140])
 console.log('Live RAF canvas, click, move, weapon, dash, pause, focus loss & retry passed. Audio decoded',await page.evaluate(()=>!!samplePack))
 await page.close()
}
async function direct(ctx,level){
 const page=await load(ctx),key=k=>page.keyboard.press(k)
 await connect(page)
 await key(current===6?'2':'d')
 if(current===6&&level===4)await page.mouse.click(1333,713)
 else if(level===5)await page.mouse.click(1429,725)
 else await key(level===2?'b':String(level))
 assert.deepEqual(await page.evaluate(()=>[S.mode,S.level,S.rig,S.shortRun]),['draft',level,1,true])
 await key('Escape');await key('Enter');await key('1')
 assert.equal(await page.evaluate(()=>S.picks.length),0)
 for(let n of ['2','3']){
  await page.evaluate(()=>step(52));await key(n)
 }
 const before=await page.evaluate(()=>[S.runId,profile.credits,S.picks,S.rig,S.level])
 // Idle until defeat. Do not change HP or damage. Trigger the manual Shadow aim path.
 await page.evaluate(()=>{for(let i=0;i<4200&&S.scene!=='duel';i++)tick(STEP);draw()})
 assert.equal(await page.evaluate(()=>S.scene),'duel')
 if(level===5)assert.deepEqual(await page.evaluate(()=>[b.kind,b.phase,b.nodes.filter(q=>q.alive).length]),['nullwarden',1,4])
 await page.mouse.move(1045,360);await page.mouse.down();await page.evaluate(()=>{step(140);draw()});await page.mouse.up()
 await page.evaluate(()=>{for(let i=0;i<35000&&S.mode==='play';i++)tick(STEP);draw()})
 assert.equal(await page.evaluate(()=>S.mode),'lost')
 await shot(page,'lost'+level)
 await page.mouse.click(806,670)
 assert.deepEqual(await page.evaluate(()=>[S.runId,profile.credits,S.picks,S.rig,S.level]),before)
 assert.deepEqual(await page.evaluate(()=>[S.elapsed,p.hp,p.cap,S.hazards.length,S.perfects,!!b,S.records.length]),[0,10,2,0,0,false,0])
 await page.evaluate(()=>step(155));await key('Escape');await key('t')
 assert.deepEqual(await page.evaluate(()=>[S.runId,profile.credits,S.picks,S.rig,S.level]),before)
 await page.reload();await page.waitForSelector('#loading',{state:'detached'})
 await key('v')
 assert.deepEqual(await page.evaluate(()=>[S.runId,profile.credits,S.picks,S.rig,S.level]),before)
 await key('Escape');await key('r')
 assert.deepEqual(await page.evaluate(()=>[S.level,S.picks,S.records.length,S.shortRun,profile.credits]),[1,[],0,false,before[1]])
 console.log('Direct',level,'draft lock, manual aim, loss, mouse & keyboard retries and reload passed')
 await page.close()
}
run(async browser=>{
 if(current!==6)await menu(browser)
 const ctx=await browser.newContext(offline)
 try{
  await live(ctx)
  for(let level=2;level<=lastLevel;level++)await direct(ctx,level)
 }finally{await ctx.close()}
}).catch(e=>{console.error(e);process.exitCode=1})
