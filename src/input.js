function pause(){
 if(!S)return
 if(S.mode==='play'||S.mode==='draft'){S.returnMode=S.mode;S.mode='pause';quitAudio()}
 stopControls()
}
onkeydown=e=>{
 const k=e.code
 if(e.ctrlKey||e.altKey||e.metaKey)return
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k))e.preventDefault()
 if(e.repeat||!S)return
 if(k==='KeyM'){muted=!muted;if(muted)quitAudio();else unlock();return}
 if(k==='KeyF'){
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
  else document.documentElement.requestFullscreen?.().catch(()=>{})
  return
 }
 if(S.mode==='title'){
  unlock()
  if(['Digit1','Numpad1','ArrowLeft','KeyA'].includes(k))setPilot(0)
  if(['Digit2','Numpad2','ArrowRight','KeyD'].includes(k))setPilot(1)
  if(k==='KeyG')openGarage()
  else if(k==='KeyV')continueSaved()
  else if(k==='KeyN')continueSaved(true)
  else if(k==='KeyB')nextStation(true)
  else if(k==='Digit3'||k==='Numpad3')nextStation(true,false,3)
  else if(k==='Digit4'||k==='Numpad4')nextStation(true,false,4)
  else if(k==='Digit5'||k==='Numpad5')nextStation(true,false,5)
  else if(['Enter','NumpadEnter','Space'].includes(k))continueGame()
  return
 }
 if(S.mode==='garage'){
  if(k==='Enter'||k==='NumpadEnter'){unlock();reset('play',S.rig);return}
  if(k==='KeyV'){continueSaved();return}
  if(k==='Escape'||k==='KeyC'){reset('title',S.rig);return}
  if(k==='Digit1'||k==='Numpad1'){S.rig=0;profile.selectedRig=0;persistProfile('已选择白隼')}
  else if(k==='Digit2'||k==='Numpad2'){S.rig=1;profile.selectedRig=1;persistProfile('已选择幽影')}
  else if(k==='KeyX')exportSave()
  else if(k==='KeyI')importSave()
  else if(/^(Digit|Numpad)[3456]$/.test(k))buyUpgrade(PERM_UPGRADES[Number(k.slice(-1))-3].key)
  return
 }
 if(S.mode==='draft'){
  if(k==='Escape')pause()
  else if(/^(Digit|Numpad)[123]$/.test(k))equip(Number(k.slice(-1))-1)
  return
 }
 if(S.mode!=='play'){menuAction(k);return}
 if(k==='Escape'){pause();return}
 if(S.scene==='finish'||S.scene==='wreck')return
 keys.add(k)
 if(k==='Space'||k.startsWith('Shift'))S.dashBuf=.17
 if(k==='KeyE')S.beamBuf=.28
}
onkeyup=e=>keys.delete(e.code)
onblur=pause
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
oncontextmenu=e=>e.preventDefault()
function pointer(e){
 const r=canvas.getBoundingClientRect();mouse.x=(e.clientX-r.left)*W/r.width;mouse.y=(e.clientY-r.top)*H/r.height;mouse.seen=true
}
onpointermove=pointer
canvas.onpointerdown=e=>{
 pointer(e)
 if(S.mode!=='play'){
  if(e.button!==0)return
  if(S.mode==='draft')equip(cardAt(mouse.x,mouse.y))
  else if(S.mode==='title'){
   unlock();const id=hangarAt(mouse.x,mouse.y)
   if(id===0||id===1)setPilot(id)
   else if(id===2)continueGame()
   else if(id===3)nextStation(true)
   else if(id===4)openGarage()
   else if(id===5)continueSaved()
   else if(id===8)continueSaved(true)
   else if(id===6)nextStation(true,false,3)
   else if(id===7)nextStation(true,false,4)
   else if(id===9)nextStation(true,false,5)
  }else if(S.mode==='garage'){
   const ri=garageRigAt(mouse.x,mouse.y);if(ri>=0){S.rig=ri;profile.selectedRig=ri;persistProfile('已选择'+(ri?'幽影':'白隼'));return}
   const id=garageAt(mouse.x,mouse.y);if(id>=0&&id<4)buyUpgrade(PERM_UPGRADES[id].key);else if(id===4){reset('title',S.rig)}else if(id===5)exportSave();else if(id===6)importSave()
  }else{
   const action=summaryAction(mouse.x,mouse.y);if(action)menuAction(action)
  }
  return
 }
 if(S.clickLock>0||S.scene==='finish'||S.scene==='wreck')return
 if(e.button===2)S.beamBuf=.26
 else if(e.button===0)mouse.down=true
}
onpointerup=e=>{if(e.button===0)mouse.down=false}
let last=0,acc=0,still=null
function frame(time){
 acc+=min(.085,(time-last)/1000);last=time
 while(acc>=STEP){tick(STEP);acc-=STEP}
 canvas.style.cursor=S.mode==='play'?'crosshair':S.mode==='garage'?'pointer':S.mode==='draft'&&cardAt(mouse.x,mouse.y)<0||S.mode==='title'&&hangarAt(mouse.x,mouse.y)<0?'default':'pointer'
 if(!still||still.mode!==S.mode||still.state!==S||still.muted!==muted)draw()
 still=['won','lost','clear','pause'].includes(S.mode)?{mode:S.mode,state:S,muted}:null
 requestAnimationFrame(frame)
}
loadProfile()
reset('title',profile.selectedRig)
Promise.all([floorImg.decode(),iceImg.decode()]).then(()=>{createModels();makeIceArt();document.querySelector('#loading').remove();requestAnimationFrame(frame)})



