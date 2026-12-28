// The offline build embeds every recording. Pages loads one scene at a time.
const cueNames=['待命轨道','熔炉脉冲','晶雪回声','铁锈荒原','舰群破晓','零界终曲','归航']
const scoreGain=[.35,.104,.096,.16,.20,.155,.28]
let musicOff=false
const score={id:-1,node:null,bus:null,serial:0,failed:false,level:-1,request:null}
function musicScene(){
 if(S.mode==='title'||S.mode==='garage')return 0
 if(S.mode==='won'&&S.level===5)return 6
 if(S.mode==='play'||S.mode==='draft')return S.level
 if(S.mode==='pause')return score.id
 return -1
}
function mixScore(){
 if(!audioContext||!score.bus)return
 const gain=musicOff||muted?0:scoreGain[score.id]*(S.mode==='draft'?.48:S.scene==='finish'&&score.id!==6?.38:1)
 if(gain===score.level)return
 score.level=gain
 score.bus.gain.setTargetAtTime(gain,audioContext.currentTime,.085)
}
async function loadScore(source,signal){
 let bytes
 if(source.startsWith('./src/')){
  const response=await fetch(source,{signal})
  if(!response.ok)throw Error('Score unavailable')
  bytes=await response.arrayBuffer()
 }else if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(source).buffer
 else{
  const raw=atob(source),data=new Uint8Array(raw.length)
  for(let j=0;j<raw.length;j++)data[j]=raw.charCodeAt(j)
  bytes=data.buffer
 }
 if(!signal.aborted)return audioContext.decodeAudioData(bytes)
}
function syncScore(){
 if(!audioContext||S.mode==='pause'||document.hidden)return
 const scene=musicScene()
 // Muting preserves playback position, but never starts another download.
 const id=(musicOff||muted)&&(!score.node||scene!==score.id)?-1:scene
 if(score.id===id){mixScore();return}
 const serial=++score.serial,t=audioContext.currentTime
 score.request?.abort()
 score.request=null
 if(score.node){
  score.bus.gain.setTargetAtTime(0,t,.04)
  score.node.stop(t+.23)
 }
 score.id=id;score.node=score.bus=null;score.level=-1;score.failed=false
 if(id<0)return
 score.request=new AbortController()
 loadScore(tracks[id],score.request.signal).then(buffer=>{
  // A superseded decode can finish after a new stage has already started.
  if(score.serial!==serial)return
  if(id!==musicScene()){score.id=-1;return}
  const node=audioContext.createBufferSource(),bus=audioContext.createGain()
  node.buffer=buffer;node.loop=id!==6
  node.connect(bus).connect(audioContext.destination)
  bus.gain.value=0
  node.onended=()=>{node.disconnect();bus.disconnect()
   if(score.node===node)score.node=score.bus=null
  }
  score.node=node;score.bus=bus;mixScore();node.start()
 }).catch(()=>{if(serial===score.serial)score.failed=true})
   .finally(()=>{if(serial===score.serial)score.request=null})
}
function toggleMusic(){
 if(score.failed){score.id=-1;score.failed=muted=musicOff=false}
 else if(!audioContext||muted){muted=false;musicOff=false}
 else musicOff=!musicOff
 if(S.mode!=='pause')unlock()
 mixScore()
}
function musicAt(x,y){return x>=85&&x<=408&&y>=833&&y<=884}
function nowPlaying(){
 const active=musicAt(mouse.x,mouse.y)
 const audible=!muted&&!musicOff&&audioContext?.state==='running'&&score.node&&!score.failed
 const f=audible?cyan:'#90a5bf'
 slant(85,833,310,51,active?'#193548':'#0b1a29',active?cyan:'#294153',12)
 for(let i=0;i<5;i++){
  const h=audible?5+16*sq(sin(S.t*4.3+i*2.17)):4
  line(113+5*i,859-h/2,113+5*i,859+h/2,f,2.7)
 }
 const hint=score.failed?'音乐载入失败，点击重试':audible?'正在播放   '+cueNames[0]:muted?'取消静音':musicOff?'开启音乐':score.request?'音乐载入中…':'点击播放音乐'
 txt(hint,154,865,17,'#d7eaf5','left')
 txt('L',366,865,16,f)
}
