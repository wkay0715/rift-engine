// All seven recordings are embedded. Only the current score is decoded.
// A state change during decode invalidates the old request before it can play.
const cueNames=['待命轨道','熔炉脉冲','晶雪回声','铁锈荒原','舰群破晓','零界终曲','归航']
const scoreGain=[.35,.104,.096,.16,.20,.155,.28]
let musicOff=false
const score={id:-1,node:null,bus:null,serial:0,failed:false,level:-1}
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
function syncScore(){
 if(!audioContext||S.mode==='pause'||document.hidden)return
 const id=musicScene()
 if(score.id===id){mixScore();return}
 const serial=++score.serial,t=audioContext.currentTime
 if(score.node){
  score.bus.gain.setTargetAtTime(0,t,.04)
  score.node.stop(t+.23)
 }
 score.id=id;score.node=score.bus=null;score.level=-1;score.failed=false
 if(id<0)return
 try{
  const encoded=tracks[id]
  let bytes
  if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(encoded)
  else{
   const raw=atob(encoded)
   bytes=new Uint8Array(raw.length)
   for(let j=0;j<raw.length;j++)bytes[j]=raw.charCodeAt(j)
  }
  audioContext.decodeAudioData(bytes.buffer).then(buffer=>{
   if(score.serial!==serial||id!==musicScene())return
   const node=audioContext.createBufferSource(),bus=audioContext.createGain()
   node.buffer=buffer;node.loop=id!==6
   node.connect(bus).connect(audioContext.destination)
   bus.gain.value=0
   node.onended=()=>{node.disconnect();bus.disconnect()
    if(score.node===node)score.node=score.bus=null
   }
   score.node=node;score.bus=bus;mixScore();node.start()
  }).catch(()=>{if(serial===score.serial)score.failed=true})
 }catch{score.failed=true}
}
function toggleMusic(){
 if(!audioContext||muted){muted=false;musicOff=false}
 else musicOff=!musicOff
 if(S.mode!=='pause')unlock()
 mixScore()
}
function musicAt(x,y){return x>=85&&x<=408&&y>=833&&y<=884}
function nowPlaying(){
 const active=musicAt(mouse.x,mouse.y)
 const audible=!muted&&!musicOff&&audioContext?.state==='running'&&!score.failed
 const f=audible?cyan:'#90a5bf'
 slant(85,833,310,51,active?'#193548':'#0b1a29',active?cyan:'#294153',12)
 for(let i=0;i<5;i++){
  const h=audible?5+16*sq(sin(S.t*4.3+i*2.17)):4
  line(113+5*i,859-h/2,113+5*i,859+h/2,f,2.7)
 }
 const hint=score.failed?'音乐载入失败':audible?'正在播放   '+cueNames[0]:muted?'取消静音':musicOff?'开启音乐':'点击播放音乐'
 txt(hint,154,865,17,'#d7eaf5','left')
 txt('L',366,865,16,f)
}
