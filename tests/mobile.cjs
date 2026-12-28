// Chrome touch input, including simultaneous joystick + skill contacts.
// Only static public files are served, entirely within this browser context.
const {assert,fs,path,current,run}=require('./v6.cjs')
const html=fs.readFileSync(path.join(__dirname,'..','outputs',`Rift-Engine-V${current}-web.html`))
const origin='https://play.test/'
const portrait={width:390,height:844},wide={width:844,height:390}
async function check(browser){
 assert(html.length<500000,'Keep music and arena images out of the initial document')
 const errors=[],requests=[]
 const ctx=await browser.newContext({isMobile:true,hasTouch:true,viewport:portrait,deviceScaleFactor:2})
 const files=Object.values(require('../src/game.json').assets)
 await ctx.route('**/*',async route=>{
  const url=route.request().url()
  if(url===origin)return route.fulfill({contentType:'text/html; charset=utf-8',body:html})
  const file=files.find(f=>url===origin+'src/'+f)
  if(!file){errors.push(url);return route.abort()}
  requests.push(file)
  return route.fulfill({path:path.join(__dirname,'..','src',file)})
 })
 const page=await ctx.newPage(),cdp=await ctx.newCDPSession(page)
 page.setDefaultTimeout(6000)
 page.on('pageerror',e=>errors.push(String(e)))
 const tap=s=>page.locator('[data-do="'+s+'"]:visible').tap()
 const wait=fn=>page.waitForFunction(fn)
 const point=async (selector,id)=>{
  await page.locator(selector).waitFor({state:'visible'})
  const r=await page.locator(selector).boundingBox()
  assert(r&&r.width>=44&&r.height>=44,selector+' touch target')
  return {id,x:r.x+r.width/2,y:r.y+r.height/2}
 }
 const send=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
 const checkStages=async()=>{
  await wait(()=>S.mode==='title'&&!phoneMenu.hidden&&phoneMenu.querySelector('.challenges'))
  const list=page.locator('.challenges button')
  assert.equal(await list.count(),5)
  assert.match(await list.last().textContent(),/裂隙坟场/)
  assert(await list.evaluateAll(buttons=>buttons.every(btn=>{
   const r=btn.getBoundingClientRect()
   return r.right<=innerWidth+1&&r.left>=-1&&r.top>=-1&&r.bottom<=innerHeight+1
  })),'A stage button is out of view')
 }
 await page.goto(origin)
 await checkStages()
 await wait(()=>score.id===0&&score.node&&score.level>0&&!musicOff&&!muted)
 assert.deepEqual(requests,['menu.mp3'],'Only the default menu music may load on the phone title screen')
 const musicKey=page.locator('#touchMenu [data-do=music]')
 assert.equal(await musicKey.getAttribute('aria-pressed'),'true')
 await tap('rig1')
 await wait(()=>audioContext.state==='running'&&S.rig===1)
 await tap('music')
 await wait(()=>musicOff&&!muted&&score.level===0)
 await page.locator('#touchMenu [data-do=music][aria-pressed=false]').waitFor({state:'visible'})
 await tap('music')
 await wait(()=>!musicOff&&score.level>0)
 await tap('garage')
 await wait(()=>S.mode==='garage'&&S.rig===1)
 await tap('rig0');await tap('home')
 await page.setViewportSize({width:320,height:568})
 await wait(()=>device.offsetWidth===320)
 await checkStages()
 assert(await page.locator('.wordmark strong').evaluate(el=>{
  const title=el.getBoundingClientRect(),next=document.querySelector('header [data-do=wide]').getBoundingClientRect()
  return title.height<parseFloat(getComputedStyle(el).fontSize)*1.5&&title.right<=next.left
 }),'Title should stay on one line beside the phone audio controls')
 await page.setViewportSize(portrait)
 await wait(()=>device.offsetWidth===390)
 await tap('start')
 await wait(()=>S.mode==='play'&&S.fired>0&&score.node&&floorImg.naturalWidth)
 assert.deepEqual(requests.filter(f=>f!=='menu.mp3').sort(),['forge.mp3','foundry.webp'])
 const runId=await page.evaluate(()=>S.runId)
 const finger=await point('#stick',1)
 await send('touchStart',finger)
 const right={...finger,x:finger.x+40}
 await send('touchMove',right)
 await wait(()=>p.x>420&&stick.x>.9)
 await send('touchStart',right,await point('#dash',2))
 await wait(()=>p.cap<1.65&&p.dx>.95&&stick.x>.9&&!mouse.down)
 await send('touchEnd')
 await wait(()=>stick.id===null&&!stick.x&&!stick.y)
 await send('touchStart',right)
 await send('touchCancel')
 await wait(()=>stick.id===null&&!stick.x)
 await page.setViewportSize(wide)
 await wait(()=>device.offsetWidth===844&&!turned)
 assert.equal(await page.evaluate(()=>S.runId),runId)
 await tap('pause');await wait(()=>S.mode==='pause')
 await tap('home');await checkStages()
 await tap('stage5')
 await wait(()=>S.mode==='draft'&&S.level===5)
 await tap('mod1');await tap('mod2')
 await wait(()=>S.mode==='play'&&S.level===5&&score.id===5&&score.node&&S.fired>0)
 assert(requests.includes('warden.mp3')&&!requests.includes('armada.mp3'))
 // Simulate collecting the final energy charge. The tap must really spend it.
 await page.evaluate(()=>charge(100))
 await page.locator('#counter.ready').tap()
 await wait(()=>S.beams>0&&p.energy<100)
 await tap('pause');await tap('retry')
 await wait(()=>S.mode==='play'&&S.level===5&&S.picks.length===2)
 await tap('pause');await tap('home')
 await page.setViewportSize(portrait)
 await wait(()=>device.offsetWidth===390)
 // Simulate a browser that refuses native fullscreen/landscape lock.
 await page.evaluate(()=>{
  document.documentElement.requestFullscreen=()=>Promise.reject(Error('Unsupported'))
  screen.orientation.lock=()=>Promise.reject(Error('Unsupported'))
 })
 await tap('wide')
 await wait(()=>turned&&device.offsetWidth===844)
 await checkStages()
 await tap('continue')
 await wait(()=>S.mode==='play'&&S.level===5&&turned)
 const rotated=await point('#stick',1)
 await send('touchStart',rotated)
 await send('touchMove',{...rotated,y:rotated.y+40})
 await wait(()=>stick.x>.9&&p.x>360&&Math.abs(stick.y)<.1)
 // An embedded browser may zoom or pan its visual viewport without resizing
 // the layout viewport. The same finger must keep steering through the change.
 const zoom=pageScaleFactor=>cdp.send('Emulation.setPageScaleFactor',{pageScaleFactor})
 await zoom(1.8)
 await wait(()=>visualViewport.scale>1.7&&Math.abs(device.getBoundingClientRect().width-visualViewport.width)<.1)
 assert(await page.evaluate(()=>stick.id!==null&&stick.x>.9))
 await send('touchEnd')
 await cdp.send('Input.synthesizePinchGesture',{x:125,y:315,scaleFactor:1.25,gestureSourceType:'mouse',relativeSpeed:600})
 await wait(()=>{
  const v=visualViewport,r=device.getBoundingClientRect()
  return v.offsetLeft>0&&v.offsetTop>0&&Math.abs(r.x-v.offsetLeft)<.1&&Math.abs(r.y-v.offsetTop)<.1
 })
 // CDP touch points are relative to the visual viewport in CSS pixels.
 const targets=await page.evaluate(()=>{
  const v=visualViewport,result={}
  for(const id of ['game','stick','dash','attack','counter']){
   const r=document.getElementById(id).getBoundingClientRect()
   const x=r.left-v.offsetLeft,y=r.top-v.offsetTop
   if(x<-.1||y<-.1||x+r.width>v.width+.1||y+r.height>v.height+.1||r.width*v.scale<44)throw Error(id+' is clipped')
   result[id]={x:x+r.width/2,y:y+r.height/2,w:r.width}
  }
  return result
 })
 const {stick:move,attack:fire}=targets
 const steer={id:1,x:move.x,y:move.y+move.w*.35}
 await send('touchStart',steer)
 await send('touchStart',steer,{id:2,x:fire.x,y:fire.y})
 await send('touchMove',steer,{id:2,x:fire.x+fire.w*.4,y:fire.y})
 await wait(()=>stick.x>.9&&touchAim.y<-.95&&S.shots.some(s=>!s.target&&Math.sin(s.a)<-.95))
 await send('touchEnd')
 await wait(()=>stick.id===null&&touchAim.id===null&&S.shots.at(-1)?.target)
 await zoom(1)
 await wait(()=>{
  const v=visualViewport,r=device.getBoundingClientRect()
  return v.scale===1&&!v.offsetTop&&!v.offsetLeft&&Math.abs(r.left)<.1&&Math.abs(r.top)<.1&&
    Math.abs(r.width-innerWidth)<.1&&Math.abs(r.height-innerHeight)<.1
 })
 // Let the compositor present the reset viewport before the next touch.
 await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
 await tap('pause')
 await wait(()=>S.mode==='pause'&&!phoneMenu.hidden)
 await tap('wide')
 await wait(()=>!turned&&S.mode==='pause')
 await tap('resume')
 await wait(()=>S.mode==='play'&&S.level===5)
 assert.deepEqual(errors,[])
 await ctx.close()
 const desktop=await browser.newPage({viewport:portrait})
 await desktop.goto('data:text/html,ready')
 await desktop.route(origin,route=>route.fulfill({body:html,contentType:'text/html; charset=utf-8'}))
 await desktop.route(origin+'src/**',route=>route.abort())
 await desktop.goto(origin)
 await desktop.waitForFunction(()=>!document.querySelector('#loading')&&!touchMode&&phoneMenu.hidden)
 await desktop.keyboard.press('Enter')
 await desktop.waitForFunction(()=>S.mode==='play'&&S.fired>0)
 await desktop.close()
 console.log('Chrome mobile menu, stage 05, multitouch, dash, counter, rotation, resume, lazy media and narrow desktop passed.')
}
run(check).catch(e=>{console.error(e);process.exitCode=1})



