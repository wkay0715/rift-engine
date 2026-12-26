// Exercise the packaged game offline in a disposable browser profile. The V6
// harness pauses RAF. Advance exactly one fixed simulation step per tick().
const {assert,offline,load,run}=require('./v6.cjs')

// Run against the actual playable page. Block only old canvas-to-canvas
// sprite copies on a single frame, with the ice backdrop still available.
async function checkFrostSprites(page,collect=async()=>{}){
 const key=k=>page.keyboard.press(k)
 await key('a');await key('2')
 for(let i=0;i<2;i++){
  await page.evaluate(()=>{for(let j=0;j<60;j++)tick(STEP)})
  await key('1')
 }
 assert.deepEqual(await page.evaluate(()=>[S.level,S.rig,S.mods]),[2,0,[2,0,0]])
 await page.evaluate(()=>{
  for(let i=0;i<5100&&!incomingLance();i++)tick(STEP)
  if(!incomingLance())throw Error('No incoming ice lance')
  draw()
 })
 await key('Space')
 const result=await page.evaluate(()=>{
  const record=[]
  for(let n=1;n<=340;n++){
   tick(STEP)
   if([1,9,24,48,120,240,340].includes(n)){
    draw()
    if(!Number.isFinite(p.x+p.y+p.angle))throw Error('Invalid pilot pose')
    record.push([n,S.reflected,S.returned])
   }
  }
  return record
 })
 assert.equal(result[0][1],1)
 assert.equal(result.at(-1)[2],1)
 // Wait for another lance after all previous dash effects have disappeared.
 await page.evaluate(()=>{
  for(let j=0;j<2800&&S.mode==='play';j++){
   tick(STEP)
   if(S.lances.some(q=>q.live&&!q.back&&dist(q,p)<345))break
  }
  if(!S.lances.some(q=>q.live&&!q.back)||p.hp<=0)throw Error('No second lance')
  draw()
 })
 await collect('normal')
 const diff=await page.evaluate(()=>{
  const pixels=()=>c.getImageData(0,0,W,H).data
  const original=pixels(),blit=c.drawImage
  try{
   c.drawImage=function(image,...args){
    if(!(image instanceof HTMLCanvasElement))blit.call(this,image,...args)
   }
   draw()
  }finally{delete c.drawImage}
  const blocked=pixels()
  function changed(x,y,w,h){
   let n=0
   for(let j=max(0,round(y-h));j<min(H,y+h);j++)
    for(let i=max(0,round(x-w));i<min(W,x+w);i++){
     const k=(j*W+i)*4
     if(abs(original[k]-blocked[k])+abs(original[k+1]-blocked[k+1])+abs(original[k+2]-blocked[k+2])>18)n++
    }
   return n
  }
  return [changed(p.x,p.y,68,55),changed(b.x,b.y,340,220)]
 })
 await collect('blocked')
 assert.deepEqual(diff,[0,0],'Falcon or Frost armour disappeared after parry')
 return result
}

async function exercise(browser){
 const ctx=await browser.newContext(offline)
 try{
  const ice=await load(ctx,7)
  await checkFrostSprites(ice)
  await ice.close()
  console.log('Frost lance return and sprite-loss regression passed')
  const page=await load(ctx,7)
  assert.match(await page.title(),/V7.*五境远征/)
  await page.evaluate(()=>draw())
  // Fixed logical viewport. Exercise the visible rightmost card, not a shortcut.
  await page.mouse.click(1425,723)
  assert.deepEqual(await page.evaluate(()=>[S.level,S.mode,STAGES[S.level].name]),[5,'draft','裂隙坟场'])
  for(const key of ['1','2']){
   await page.evaluate(()=>{for(let i=0;i<49;i++)tick(STEP);draw()})
   await page.keyboard.press(key)
  }
  assert.deepEqual(await page.evaluate(()=>[S.mode,S.shortRun,S.picks]),['play',true,[0,1]])
  // Use the actual warm-up and introduction. Don't guess a fixed number of
  // frames at which all four anchors happen to still be alive.
  const spawn=await page.evaluate(()=>{
   for(let i=0;i<4200&&S.mode==='play'&&S.scene!=='duel';i++)tick(STEP)
   draw()
   return [S.scene,b?.kind,b?.phase,b?.nodes?.filter(q=>q.alive).length,STAGES[S.level].boss]
  })
  assert.deepEqual(spawn,['duel','nullwarden',1,4,'零界看守'])
  await page.evaluate(ringChecks)
  await page.evaluate(phaseChecks)
  await page.keyboard.press('Escape')
  const paused=await page.evaluate(()=>[S.mode,S.finale.time])
  assert.equal(paused[0],'pause')
  await page.evaluate(()=>{for(let i=0;i<90;i++)tick(STEP);draw()})
  assert.equal(await page.evaluate(()=>S.finale.time),paused[1])
  await page.keyboard.press('Enter')
  const finish=await page.evaluate(()=>{
   const before=profile.credits
   for(let i=0;i<380&&S.mode==='play';i++)tick(STEP)
   draw()
   const reward=profile.credits-before
   campaignCompleteLeg()
   draw()
   return [S.mode,S.finale,S.records.length,profile.practice,reward,profile.credits-before,
    profile.clears[4],profile.claimedRuns[S.runId]?.fifth,S.shakeX,S.shakeY]
  })
  assert.deepEqual(finish,['won',null,1,null,320,320,1,true,0,0])
  await page.evaluate(()=>syncScore())
  await page.waitForFunction(()=>score.id===6&&score.node?.loop===false&&!score.failed,null,{polling:35,timeout:7000})
  await page.keyboard.press('r')
  assert.deepEqual(await page.evaluate(()=>[endScreen(),S.epilogue.skipped]),[true,false])
  await page.keyboard.press('Enter')
  assert.deepEqual(await page.evaluate(()=>[endScreen(),S.epilogue.skipped]),[true,true])
  const file=page.waitForEvent('download',{timeout:6000})
  await page.mouse.click(945,800)
  const download=await file
  assert.match(download.suggestedFilename(),/零界看守.*\.png$/)
  assert.equal(await download.failure(),null)
  await page.keyboard.press('q')
  await page.keyboard.press('5')
  assert.deepEqual(await page.evaluate(()=>[S.mode,S.level,b,S.finale,S.hazards.length,S.picks.length]),['draft',5,null,null,0,0])
  console.log('V7 card, Warden phases, rings, anchors, mirrors, finale, one-time reward and re-entry passed')
 }finally{await ctx.close()}
}

// Replay the same cast at three positions. Isolating hostile updates here
// prevents automatic weapons from changing the boss between comparisons.
function ringChecks(){
 function check(ok,msg){if(!ok)throw Error(msg)}
 function cast(angleOffset){
  b.seq=0;b.riftCount=0
  nullwardenAttack()
  check(b.riftPulse>b.riftWarn&&b.riftWarn>=.7&&b.riftSpeed>0,'expansion telegraph')
  const angle=b.riftGap+angleOffset
  p.x=b.riftX+cos(angle)*240;p.y=b.riftY+sin(angle)*240*.79
  p.vx=p.vy=p.immune=0
  draw()
 }
 const hp=p.hp
 for(const offset of [0,PI]){
  cast(offset)
  check(!riftContains(p.x,p.y,240),'missing safe sector')
  for(let i=0;i<540&&b.riftPulse>0;i++)tickNewBoss(STEP)
  check(!b.riftPulse&&p.hp===hp,'gap must protect for the full pulse')
 }
 cast(PI/2)
 check(riftContains(p.x,p.y,240),'live arc geometry')
 const start=b.riftRadius
 for(let i=0;i<70;i++)tickNewBoss(STEP)
 check(b.riftRadius===start&&p.hp===hp&&!riftIncoming(),'warning must not hit')
 for(let i=0;i<115&&p.hp===hp;i++)tickNewBoss(STEP)
 check(p.hp===hp-1,'live arc must hit exactly once')
 cast(PI/2)
 for(let i=0;i<190&&!riftIncoming();i++)tickNewBoss(STEP)
 check(isPerfectWindow(),'incoming ring must allow a perfect dash')
 const count=S.perfects
 dashNow()
 check(S.perfects===count+1&&!b.riftPulse&&b.exposed>0&&!riftIncoming(),'perfect dash cancels the pulse once')
}

function phaseChecks(){
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 const step=n=>{for(let i=0;i<n;i++)tick(STEP)}
 // Preserve the run ID and equipment but reset the combat fixture after the
 // deliberate hits above. No phase value is assigned by the test.
 clearHostiles()
 b=v6NewBoss(5);b.y=431;b.entry=1
 p.x=340;p.y=556;p.energy=0;p.dash=p.absorb=p.immune=0
 S.hitstop=S.dodgeCD=S.focus=0
 trackAnchors(0)
 const fleet=v6NewBoss(4)
 check(fleet.kind==='judgment'&&fleet.shield>0&&fleet.turrets===4,'fourth boss arsenal')
 check(!b.turrets&&!b.shield&&closest().anchor,'the Warden must target anchors instead of using fleet shields')
 b.seq=1;nullwardenAttack();draw()
 check(S.hazards.length===4&&S.hazards.every(h=>h.type==='rift'&&h.warning>=1&&h.anchor),'anchor cut warnings')
 const hp=p.hp
 tickNewBoss(.65)
 check(S.hazards.every(h=>h.x===h.anchor.x&&h.y===h.anchor.y),'anchor must stay on its telegraph')
 check(p.hp===hp&&!S.hazards.some(h=>h.fired),'early cut damage')
 for(let i=1;i<=4;i++){
  const node=closest()
  check(node.anchor&&node.alive,'auto-lock must follow remaining anchors')
  harm(node,node.hp)
  check(!node.alive&&b.anchorBreaks===i&&S.hazards.length===4-i,'one cut removed per anchor')
  const life=b.life
  harm(node,500)
  check(b.life===life&&!S.hazards.some(h=>h.anchor===node),'broken anchor still active')
 }
 check(closest()===b&&b.exposed>0&&p.energy===48,'all anchors down')
 const exposedHP=b.life
 harm(b,100)
 check(b.life===exposedHP-150,'core exposure multiplier')
 const crossGate=(phase,fraction)=>{
  harm(b,1e6)
  check(b.phase===phase&&S.scene==='open'&&b.life===b.maxLife*fraction,'phase gate '+phase)
  check(!b.mirrors.length&&!S.red.length&&!S.hazards.length&&!b.riftPulse,'stale threats at phase gate')
  harm(b,1e6)
  check(b.life===b.maxLife*fraction,'damage during transition')
  for(let i=0;i<260&&S.scene==='open';i++)tick(STEP)
  check(S.scene==='duel','transition did not resume')
  draw()
 }
 crossGate(2,.66)
 b.seq=2;nullwardenAttack();draw()
 check(b.mirrors.length===2&&closest().mirror,'phase two mirrors')
 for(let i=0;i<77;i++)tickNewBoss(STEP)
 check(!S.red.length,'mirror fired without warning')
 const aim=b.mirrors[0].aim
 p.y-=90
 for(let i=0;i<43&&!S.red.length;i++){
  tickNewBoss(STEP)
  check(b.mirrors[0].aim===aim,'mirror changed aim before firing')
 }
 // Once fired the next salvo may track again. Check the five actual shots.
 check(S.red.length===5&&S.red.every((r,i)=>abs(diff(atan2(r.vy,r.vx),aim+(i-2)*.18))<1e-6),'locked mirror volley')
 for(const m of [...b.mirrors])harm(m,m.hp)
 check(!b.mirrors.length&&b.mirrorBreaks===2&&b.exposed>0&&closest()===b,'shattering the last mirror exposes the core')
 crossGate(3,.3)
 check(b.coreOpen,'final core')
 b.seq=0;nullwardenAttack()
 check(b.riftSpeed>0,'first pulse must expand')
 for(let i=0;i<510&&b.riftPulse>0;i++)tickNewBoss(STEP)
 nullwardenAttack()
 check(b.riftSpeed<0&&b.riftWarn>=1,'reverse pulse warning')
 const radius=b.riftRadius
 for(let i=0;i<170;i++)tickNewBoss(STEP)
 check(b.riftRadius<radius,'pulse did not contract')
 draw()
 for(let i=0;i<410&&b.riftPulse>0;i++)tickNewBoss(STEP)
 b.seq=2;nullwardenAttack()
 check(b.mirrors.length===3,'phase three mirrors')
 draw();harm(b,1e6)
 check(S.scene==='finish'&&b.life===0&&!b.mirrors.length&&!S.hazards.length,'finale cleanup')
 step(144);draw()
 check(S.finale.step===4&&S.finale.zoom>1.7,'four-plate break sequence')
 step(80);draw()
 check(S.finale.step===5&&S.mode==='play','core detonation')
}

module.exports={checkFrostSprites}
if(require.main===module)run(exercise).catch(e=>{console.error(e);process.exitCode=1})




