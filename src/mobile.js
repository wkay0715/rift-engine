// The simulation and save data are shared. Only the controls and layout change.
const touchQuery=matchMedia('(pointer: coarse)')
const phoneMenu=document.getElementById('touchMenu'),flight=document.getElementById('flight')
const joy=document.getElementById('stick'),knob=document.getElementById('knob')
const dashKey=document.getElementById('dash'),counterKey=document.getElementById('counter')
const attackKey=document.getElementById('attack')
const reportControls=document.getElementById('reportControls')
let touchMode=false,menuStamp='',menuMode='',arenaState=''
let landscape=false,turned=false
const device=document.getElementById('device')
const screenButton=()=>'<button type="button" data-do="wide">'+(landscape?'退出横屏':'横屏')+'</button>'
function releaseOrientation(){
 landscape=false
 try{screen.orientation?.unlock()}catch{}
 phoneLayout()
}
async function toggleLandscape(){
 if(landscape){
  releaseOrientation()
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
  return
 }
 landscape=true
 phoneLayout()
 // Try native immersive mode inside the tap. Rotation in CSS also works in
 // embedded browsers where fullscreen or screen orientation lock is denied.
 try{
  if(!document.fullscreenElement)await document.documentElement.requestFullscreen({navigationUI:'hide'})
 }catch{}
 if(!landscape)return
 try{await screen.orientation.lock('landscape')}catch{}
 phoneLayout()
}
document.addEventListener('fullscreenchange',()=>{
 if(!document.fullscreenElement&&landscape)releaseOrientation()
 else phoneLayout()
})
function phoneLayout(){
 const wasTouch=touchMode
 touchMode=touchQuery.matches||(navigator.maxTouchPoints>0&&!matchMedia('(pointer:fine)').matches)
 document.body.classList.toggle('touch',touchMode)
 if(wasTouch!==touchMode){
  releaseStick();releaseAim()
  mouse.seen=mouse.down=false
  menuStamp=arenaState=''
 }
 still=null
 requestPlates()
 if(!touchMode){
  turned=false
  document.body.classList.remove('turned','upright','tallPhone','returning')
  device.removeAttribute('style')
  flight.hidden=phoneMenu.hidden=reportControls.hidden=true
  canvas.removeAttribute('style')
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
  c.setTransform(1,0,0,1,0,0)
  return
 }
 fitPhone(true)
}
// The fixed layer is positioned in layout-viewport pixels. Anchor its origin
// to the visible rectangle and undo page zoom once for BOTH arena and HUD.
let fittedView=null
function fitPhone(force=false){
 if(!touchMode)return
 const v=window.visualViewport
 const zoom=v?.scale||1,vw=v?.width||innerWidth,vh=v?.height||innerHeight
 if(!vw||!vh)return
 const x=v?.offsetLeft||0,topEdge=v?.offsetTop||0
 // During a pinch, the compositor may change the viewport before a resize
 // notification arrives. Check again at draw time, with no writes if stable.
 if(force!==true&&fittedView&&zoom===fittedView.zoom&&vw===fittedView.vw&&vh===fittedView.vh&&
    x===fittedView.x&&topEdge===fittedView.topEdge)return
 fittedView={zoom,vw,vh,x,topEdge}
 const widthPx=vw*zoom,heightPx=vh*zoom
 const rotate=landscape&&heightPx>widthPx
 if(turned!==rotate){
  turned=rotate
  document.body.classList.toggle('turned',turned)
  releaseStick();releaseAim()
 }
 const w=turned?heightPx:widthPx,h=turned?widthPx:heightPx
 device.style.left=(x+(turned?vw:0))+'px'
 device.style.top=topEdge+'px'
 device.style.transform='scale('+(1/zoom)+')'+(turned?' rotate(90deg)':'')
 device.style.width=w+'px';device.style.height=h+'px'
 const css=getComputedStyle(device)
 const inset=name=>parseFloat(css.getPropertyValue('--'+name))||0
 const left=inset('sl'),right=inset('sr'),top=inset('st'),bottom=inset('sb')
 const width=w-left-right,height=h-top-bottom
 const tall=height>width*.90
 document.body.classList.toggle('upright',tall)
 // Keep the same 16:9 play area, reserving the space beyond its edges for hands.
 const available=max(100,height-(tall?min(260,height*.52):0))
 const cw=min(width,available*W/H),ch=cw*H/W
 const y=top+(tall?(height-ch-min(200,height*.29))*.54:(height-ch)/2)
 document.body.classList.toggle('tallPhone',tall&&y-top>136)
 canvas.style.width=cw+'px';canvas.style.height=ch+'px'
 canvas.style.top=y+'px';canvas.style.left=left+(width-cw)/2+'px'
 document.body.style.setProperty('--fieldTop',y+'px')
 document.body.style.setProperty('--fieldEnd',y+ch+'px')
 const pixels=clamp(round(cw*min(devicePixelRatio||1,2)/16),36,80)
 if(canvas.width!==pixels*16||canvas.height!==pixels*9){
  canvas.width=pixels*16;canvas.height=pixels*9
 }
 c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
}
function phoneHome(){
 const saved=profile.campaign||profile.practice
 const musicOn=!musicOff&&!muted
 const pilots=['白隼','幽影'].map((name,i)=>`<button type="button" data-do="rig${i}" aria-pressed="${S.rig===i}" class="rigCard">
   <canvas width="480" height="268" aria-hidden="true"></canvas>
   <span><strong>${name}</strong><small>${i?'近战 · 双刃':'远程 · 双炮'}</small></span>
  </button>`).join('')
 const stages=STAGES.slice(1).map((stage,i)=>`<button type="button" data-do="stage${i+1}" style="--tone:${stage.color}">
    <b>0${i+1}</b><span>${stage.name}</span><small>${stage.boss}</small><i>${profile.clears[i]?'✓':'›'}</i>
   </button>`).join('')
 return `<section class="hangarPhone">
  <header>
   <div class="wordmark"><strong>裂隙引擎</strong><small>V7　/　五境远征</small></div>
   ${screenButton()}
   <button type="button" class="soundKey" aria-label="${musicOn?'关闭音乐':'开启音乐'}" aria-pressed="${musicOn}" data-do="music">
    <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
     <path d="M8 18V6l12-3v12M8 10l12-3"/><ellipse cx="5" cy="18" rx="3" ry="2.5" fill="currentColor"/><ellipse cx="17" cy="15" rx="3" ry="2.5" fill="currentColor"/>
     ${musicOn?'':'<path d="M2 2l20 20" stroke="#0d1d30" stroke-width="5"/><path d="M2 2l20 20"/>'}
    </svg>
   </button>
   <button type="button" class="soundKey" aria-label="${muted?'开启声音':'静音'}" data-do="sound">
    <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
     <path d="M3 9h4l5-5v16l-5-5H3Z" fill="currentColor"/>
     <path d="${muted?'M16 9l6 6m0-6-6 6':'M16 8q3 4 0 8m3-11q6 7 0 14'}"/>
    </svg>
   </button>
   <button type="button" data-do="garage" aria-label="机甲车库"><span>机甲</span>车库</button>
  </header>
  <div class="pickRig">
   <div class="subHead">选择机甲<small>${storageOK?'资源　'+profile.credits:'本页临时进度'}</small></div>
   <div class="pilots">${pilots}</div>
   <button type="button" data-do="start" class="deploy">开始战役<span>01 → 05</span><i>»</i></button>
   ${saved?`<div class="saves"><button type="button" data-do="continue">继续${profile.campaign?'战役':'挑战'} · 0${saved.level}</button>${profile.campaign&&profile.practice?`<button type="button" data-do="practice">继续挑战 · 0${profile.practice.level}</button>`:''}</div>`:''}
  </div>
  <div class="challenges">
   <div class="subHead">单关挑战<small>首领战绩　${wonCount()} / 5</small></div>
   ${stages}
  </div>
  <footer>摇杆移动　·　拖动攻击瞄准　·　冲刺吸弹　·　满能反击</footer>
 </section>`
}
function pilotThumb(sheet,i){
 const previous=c
 try{
  c=sheet.getContext('2d')
  const color=i?purple:cyan
  c.fillStyle=grad(0,0,460,238,i?'#35275c':'#174158','#0a1729','#07101d')
  c.fillRect(0,0,480,268)
  for(let j=-6;j<19;j++)line(j*38,0,j*38-110,268,color+'12',2)
  for(let j=0;j<7;j++)line(0,j*41,480,j*41,color+'10',2)
  for(const r of [95,109,162])circle(240,135,r,color+'45',2)
  under(235,135,-.32,()=>{
   for(const y of [-36,36])for(const w of [26,8,3])line(-300,y,-78,y,grad(-300,0,-78,0,color+'00',color+(w===26?'35':'e5')),w)
  })
  hero(i?220:243,138,-.32,i?2.4:2.68,false,i)
 }finally{c=previous}
}
function tapMenu(e){
 const button=e.target.closest('button[data-do]')
 if(!button||button.disabled)return
 const action=button.dataset.do
 if(action==='wide'){toggleLandscape();return}
 if(action==='pause'){if(S.mode==='play')pause();return}
 if(action==='sound'){
  muted=!muted
  if(muted)quitAudio()
  else if(S.mode!=='pause')unlock()
  return
 }
 if(action==='music'){toggleMusic();return}
 if(action==='rig0'||action==='rig1'){
  const i=Number(action.at(-1))
  if(S.mode==='garage'){S.rig=i;profile.selectedRig=i;persistProfile('已选择'+pilotName())}
  else setPilot(i)
  return
 }
 if(action==='import'){importSave();return}
 if(action==='export'){exportSave();return}
 if(action==='skip'||action==='report'){endInput(action==='skip'?'Enter':'KeyP');return}
 if(action==='garage'){openGarage();return}
 if(action==='home'){menuAction('KeyQ');return}
 if(action==='continue'||action==='practice'){continueSaved(action==='practice');return}
 if(action.startsWith('buy')){buyUpgrade(PERM_UPGRADES[Number(action.at(-1))].key);return}
 if(action.startsWith('mod')){equip(Number(action.at(-1)));return}
 if(action.startsWith('stage')){unlock();startChallenge(Number(action.at(-1)));return}
 if(action==='resume'||action==='start')continueGame()
 if(action==='retry')menuAction('KeyT')
 if(action==='restart')menuAction('KeyR')
}
for(const el of [phoneMenu,flight,reportControls])el.addEventListener('click',tapMenu)
// Chrome can suppress click just after a pinch or a multi-finger release.
// Accept a touch released on Pause itself and keep click for other inputs.
const pauseKey=flight.querySelector('[data-do=pause]')
pauseKey.addEventListener('pointerup',e=>{
 if(e.pointerType==='touch'&&S.mode==='play'&&pauseKey.contains(document.elementFromPoint(e.clientX,e.clientY)))pause()
})
// Some mobile browsers issue native gesture events even over captured pointers.
for(const name of ['gesturestart','gesturechange'])device.addEventListener(name,e=>{
 if(touchMode&&e.cancelable)e.preventDefault()
},{passive:false})
function phoneEnd(){
 const e=S.epilogue
 if(!e.skipped)return '<button type="button" data-do="skip">查看战报　›</button>'
 return `<div>${S.shortRun?'单关获胜':'战役通关'}　·　${pilotName()}　 +${S.records.reduce((sum,r)=>sum+r.reward,0)} 资源</div>
  <nav><button data-do="resume">${S.shortRun?'再次挑战':'新战役'}</button><button data-do="report">保存战报</button><button data-do="garage">车库</button><button data-do="home">主菜单</button></nav>
  ${e.note?`<small>${e.note}</small>`:''}`
}
function syncPhone(){
 const ending=endScreen(),play=S.mode==='play'
 const scene=ending?'ending':S.mode
 if(arenaState!==scene){
  arenaState=scene
  requestPlates()
  releaseStick();releaseAim()
  knob.style.transform=''
  canvas.style.visibility=play||ending?'visible':'hidden'
  phoneMenu.hidden=play||ending
  flight.hidden=!play
  reportControls.hidden=!ending
  document.body.classList.toggle('returning',ending)
  menuStamp=''
 }
 if(play){updateInstruments();return true}
 const stamp=[scene,landscape,S.rig,S.level,S.picks.length,S.draftTime>=.32,profile.updated,saveNoticeText,muted,musicOff,S.epilogue?.skipped,S.epilogue?.note].join('|')
 if(stamp!==menuStamp){
  menuStamp=stamp
  if(ending)reportControls.innerHTML=phoneEnd()
  else{
   phoneMenu.innerHTML=S.mode==='title'?phoneHome():phonePanel()
   phoneMenu.querySelectorAll('.rigCard canvas').forEach(pilotThumb)
   if(menuMode!==S.mode)phoneMenu.scrollTop=0
  }
  menuMode=scene
 }
 return !!ending
}
const armorReadout=document.getElementById('armor'),targetReadout=document.getElementById('target')
const advisory=document.getElementById('advisory'),energyReadout=counterKey.querySelector('span'),aimReadout=attackKey.querySelector('span')
const charges=dashKey.querySelectorAll('i')
function putText(el,value){if(el.textContent!==value)el.textContent=value}
function hintForTouch(){
 if(S.scene==='finish')return STAGES[S.level].boss+' 已击破'
 if(S.scene==='wreck')return '装甲损毁'
 if(b?.lock)return '日冕切割　离开红带，冲刺吸弹'
 if(S.lances.some(q=>!q.back))return '冰矛来袭　松开摇杆，命中前点冲刺反弹'
 if(S.level===1&&S.scene==='warm'&&S.wave===1&&S.stageTime<5.3)return '自动开火，拖动攻击键可手动瞄准'
 const info=S.level>=3?newHint():S.level===2?coldHint():S.adv>0?S.advice:
  S.scene==='entry'?'击破月甲，削弱核心':'冲刺吸收红弹，满能反击回血'
 return info.replace('按 E 或鼠标右键反击','点反击').replace('按空格','点冲刺')
  .replace('按 E ','点反击').replace(/空格\s*/g,'').replace(/\sE\s+/g,' · ')
  .replace(/\s+/g,' ').trim()
}
function updateInstruments(){
 const stage=STAGES[S.level],hp=playerMaxHP(),enemy=b?.life>0
 const label=enemy?stage.boss+' · '+(b.kind==='nullwarden'?['','断锚 '+b.anchorBreaks+'/4','镜界','终焉'][b.phase]:b.shield>0?'护盾':b.phase===2?'Ⅱ':'Ⅰ'):
  '0'+S.level+'　'+stage.name
 putText(armorReadout,pilotName()+'　'+p.hp+' / '+hp)
 armorReadout.style.setProperty('--percent',100*max(0,p.hp)/hp+'%')
 armorReadout.classList.toggle('low',p.hp<=3)
 putText(targetReadout,label)
 const life=b?.shield>0?b.shield/b.shieldMax:enemy?b.life/(b.maxLife||(b.frost?FROST_HP:MAXB)):0
 targetReadout.style.setProperty('--percent',100*clamp(life)+'%')
 targetReadout.classList.toggle('shield',b?.shield>0)
 targetReadout.classList.toggle('enemy',enemy)
 putText(advisory,hintForTouch())
 advisory.classList.toggle('warning',!!(b?.lock||b?.riftPulse||S.hazards.length||S.lances.some(q=>!q.back)))
 if(stick.id===null&&knob.style.transform)knob.style.transform=''
 const aiming=!!(touchAim.x||touchAim.y)
 attackKey.classList.toggle('aiming',aiming)
 putText(aimReadout,aiming?'手动':touchAim.id===null?'自动':'拖动')
 const ready=p.energy>=100
 counterKey.classList.toggle('ready',ready)
 putText(energyReadout,ready?(S.rig?'突进斩':'光炮'):floor(p.energy)+'%')
 dashKey.classList.toggle('charging',p.cap<1)
 charges.forEach((el,i)=>el.style.setProperty('--percent',100*clamp(p.cap-i)+'%'))
}
function canSteer(){
 return touchMode&&S.mode==='play'&&S.scene!=='finish'&&S.scene!=='wreck'
}
// Use current bounds rather than a rectangle cached before a resize or pan.
function controlVector(el,e){
 const r=el.getBoundingClientRect()
 const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5
 return turned?{x:y,y:-x}:{x,y}
}
function tilt(e){
 if(e.pointerId!==stick.id||!canSteer())return
 const {x:dx,y:dy}=controlVector(joy,e)
 const distance=hypot(dx,dy)||.001
 const radius=.31
 const speed=clamp((distance/radius-.12)/.88)
 stick.x=dx/distance*speed;stick.y=dy/distance*speed
 const k=min(1,radius/distance)*joy.offsetWidth
 knob.style.transform='translate('+dx*k+'px,'+dy*k+'px)'
}
joy.addEventListener('pointerdown',e=>{
 if(!canSteer()||stick.id!==null)return
 e.preventDefault()
 joy.setPointerCapture(e.pointerId)
 stick.id=e.pointerId
 mouse.seen=mouse.down=false
 tilt(e)
})
joy.addEventListener('pointermove',tilt)
for(const name of ['pointerup','pointercancel','lostpointercapture'])joy.addEventListener(name,e=>{
 if(e.pointerId===stick.id){releaseStick();knob.style.transform=''}
})
let aimStart
attackKey.addEventListener('pointerdown',e=>{
 if(!canSteer()||touchAim.id!==null)return
 e.preventDefault()
 attackKey.setPointerCapture(e.pointerId)
 touchAim.id=e.pointerId
 aimStart=controlVector(attackKey,e)
})
attackKey.addEventListener('pointermove',e=>{
 if(e.pointerId!==touchAim.id||!canSteer())return
 const pos=controlVector(attackKey,e)
 const dx=pos.x-aimStart.x,dy=pos.y-aimStart.y,length=hypot(dx,dy)
 // Small thumb movements should keep target lock.
 touchAim.x=length>.12?dx/length:0
 touchAim.y=length>.12?dy/length:0
 attackKey.style.setProperty('--angle',atan2(dy,dx)+'rad')
})
for(const name of ['pointerup','pointercancel','lostpointercapture'])attackKey.addEventListener(name,e=>{
 if(e.pointerId===touchAim.id)releaseAim()
})
function pressSkill(button){
 if(!canSteer())return
 mouse.seen=mouse.down=false
 if(button===dashKey)S.dashBuf=.17
 else S.beamBuf=.28
}
for(const el of [dashKey,counterKey]){
 el.addEventListener('pointerdown',e=>{e.preventDefault();pressSkill(el)})
 // Keyboard and accessibility activation have no pointerdown.
 el.addEventListener('click',e=>{if(e.detail===0)pressSkill(el)})
}
