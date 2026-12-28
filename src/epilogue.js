// The receipt is written at core collapse. This sequence only displays it.
const endScreen=()=>S.mode==='won'&&S.level===5&&!!S.epilogue
const endDuration=()=>S.shortRun?4.6:7.25
const endGold='#ffde99'
const endActions=[
 ['Enter',87,337,'回车    再次出击'],['KeyG',458,319,'G    机甲车库'],
 ['KeyP',813,319,'P    保存战报'],['KeyQ',1168,332,'Q    返回主菜单']
]
function advanceEnding(dt){
 const e=S.epilogue
 e.time+=dt
 if(e.time>=endDuration())e.skipped=true
}
function endingAt(x,y){
 if(!S.epilogue.skipped)return x>=1244&&x<=1520&&y>=762&&y<=842?'Enter':''
 if(y>=765&&y<=837)for(const [key,l,w] of endActions)if(x>=l&&x<=l+w+13)return key
 return ''
}
function endInput(k){
 if(!k)return
 const e=S.epilogue
 if(!e.skipped){
  if(['Escape','Enter','NumpadEnter','Space'].includes(k))e.skipped=true
  return
 }
 if(k==='KeyP'){exportReport();return}
 if(k==='Escape')menuAction('KeyQ')
 else menuAction(k)
}
function exportReport(){
 const e=S.epilogue
 if(e.exporting)return
 e.exporting=true
 const failed=()=>{e.exporting=false;e.note='未能保存战报，可截屏留念'}
 try{
  // Repaint a still without controls. The PNG contains game results only.
  const sheet=worldLayer(()=>drawEnding(true))
  sheet.toBlob(blob=>{
   if(!blob||S.epilogue!==e){failed();return}
   try{
    const a=document.createElement('a'),url=URL.createObjectURL(blob)
    a.href=url;a.download='裂隙引擎-'+(S.shortRun?'零界看守':'五境远征')+'-'+pilotName()+'.png'
    a.click();setTimeout(()=>URL.revokeObjectURL(url),2500)
    e.exporting=false;e.note='已请求保存 PNG 战报'
   }catch{failed()}
  },'image/png')
 }catch{failed()}
}

let dawnSky=null
function makeDawn(){
 const random=prng(520831)
 rect(0,0,W,H,grad(0,0,0,900,'#030816','#0b1733','#213857','#593c55','#110f21'))
 for(let i=0;i<70;i++){
  c.globalAlpha=random(.03,.105)
  const x=random(-100,1750),y=random(35,306)+x*.11
  under(x,y,-.3,()=>light(0,0,random(44,470),i%2?'#5a80e9':'#a952af'),1,.28)
 }
 c.globalAlpha=1
 for(let i=0;i<1180;i++){
  const x=random(0,W),y=random(0,H),r=random(.27,1.36)
  c.globalAlpha=random(.16,.86)
  circle(x,y,r,i%3?'#d2ecff':'#ffe6c3')
  if(i%103===0)flare(x,y,7,'#9cccff')
 }
 c.globalAlpha=1
 // A curved navy horizon with bands of atmosphere and scattered night lights.
 under(750,2250,-.13,()=>{
  const r=1680
  for(const [dr,w,f] of [[35,70,'#4ca4ff14'],[15,30,'#5caaff25'],[6,10,'#8fddff5e'],[3,4,'#a8eaff']])circle(0,0,r+dr,f,w)
  const g=c.createRadialGradient(0,0,1240,0,0,r)
  ;['#02060d','#03091b','#061326','#113358','#317699','#f8e1c3'].forEach((f,i)=>g.addColorStop([0,.4,.75,.9,.979,1][i],f))
  circle(0,0,r,g)
  for(let j=0;j<2200;j++){
   const a=random(-2.4,-.7),y=r-random(4,255),v=random(0,1)
   circle(0,0,y,v>.7?'#97d3ff12':'#02081719',random(1,6),a,a+random(.004,.097))
  }
  for(let j=0;j<88;j++){
   const a=random(-2.13,-1.02),y=random(1430,1674)
   for(let i=0;i<28;i++){
    const angle=a+random(-.025,.025),d=y+random(-10,5)
    circle(cos(angle)*d,sin(angle)*d,random(.36,1.3),i%3?'#efb47491':'#ffebc7b3')
   }
  }
 })
 c.save();c.globalCompositeOperation='lighter'
 under(412,605,0,()=>light(0,0,676,'#ff9e55'),1,.36)
 flare(412,605,149,'#ffad56');c.restore()
 rect(0,544,W,356,grad(0,544,0,H,'#02071a00','#030918ad','#030914'))
}
function homeFlight(t,report){
 if(!dawnSky)dawnSky=worldLayer(makeDawn)
 c.drawImage(dawnSky,0,0)
 const a=S.rig?purple:cyan
 const k=report?1:ease((t-.36)/2.2)
 for(let i=0;i<58;i++){
  const x=1670-((i*941+t*(24+16*(i%5)))%1830),y=110+((i*173+(1600-x)*.25)%544)
  line(x,y,x+7+(i%6)*5,y-2-i%6,'#baddff31',1.25)
 }
 const x=report?374:lerp(-185,425,k)+max(t-2.6,0)*22
 const y=(report?449:lerp(630,407,k))+sin(t*1.51)*6
 const size=report?2.18:lerp(.5,2.74,k),rot=-.31
 under(x,y,rot,()=>{
  c.save();c.globalCompositeOperation='lighter'
  for(const z of [-1,1]){
   const v=z*(S.rig?19:15)
   for(const [w,alpha] of [[22,'38'],[8,'89'],[2,'fe']])
    line(-38,v,-245,v,grad(-245,0,-38,0,a+'00',a+alpha,a+alpha,'#efffff'),w)
  }
  c.restore()
 },size,size)
 hero(x,y,rot,size)
}
function campaignSeal(x,y,k){
 under(x,y,0,()=>{
  const gold=grad(0,-87,0,107,'#f99846','#fff0b6','#fffce1','#b87034')
  c.save();c.globalAlpha=.35;light(0,0,143,'#efa043');c.restore()
  for(const z of [1,-1])under(0,0,0,()=>{
   for(let j=0;j<4;j++)under(0,13*j,0,()=>{
    poly('M22 0L'+(145-18*j)+' '+(-34+7*j)+'L'+(117-15*j)+' '+(-12+5*j)+'L27 10Z',gold,'#46261a',1)
   })
   circle(0,0,70,'#ffcb8580',2,-1.41,-.57)
   for(let j=0;j<8;j++)under(0,0,j*.1+.2,()=>line(0,-66,0,-61,endGold,1.3))
   poly('M0 -55L51 -5 0 79Z','#331d21','#ffdd93',3)
   poly('M0 -48L39 -3 0 65 12 4Z',gold,'#a45824',1)
   poly('M0 -38L13 -5 0 32Z','#fff3c5',null)
  },z,1)
  flare(0,-6,19,'#ffb237')
 },k,k)
}
function drawEnding(print=false){
 const e=S.epilogue,t=print?4:e.time,report=print||e.skipped,full=!S.shortRun
 const hot=print?'':endingAt(mouse.x,mouse.y)
 c.save();homeFlight(t,report)
 if(!report){
  const k=ease((t-.29)/1.28)
  c.save()
  c.globalCompositeOperation='lighter'
  under(1088,389,-.28,()=>{
   for(let i=0;i<8;i++){
    const radius=3+(1-ease((t-i*.066)/1.14))*(220+29*i)
    c.globalAlpha=1-ease((t-.6)/1.3)
    circle(0,0,radius,i%2?'#ffdaa1':'#b190ff',3)
   }
   flare(0,0,5+127*(1-k),'#b589ff')
  },.45,1)
  c.restore()
  rect(0,0,W,H,grad(627,0,1470,0,'#02071600','#020817ad','#050c19d9'))
  c.save();c.globalAlpha=k
  campaignSeal(1090,242+24*(1-k),.52+.48*k)
  txt(full?'五 境 远 征    /    05   ·   05':'单 关 挑 战    /    05',1090,363,21,endGold)
  txt(full?'战 役 通 关':'零界看守已击破',1090,466+32*(1-k),full?84:65,'#fff5db','center',900)
  line(785,508,1395,508,grad(785,0,1395,0,'#ffdc8700',endGold,'#ffdc8700'),1.6)
  c.globalAlpha=ease((t-1.5)/.7)
  txt(full?'最后一道裂隙闭合了。':'相位锚已断开，裂隙坟场恢复平静。',1090,565,23)
  c.globalAlpha=ease((t-2.14)/.9)
  txt(full?'收到你的信号，'+pilotName()+'。欢迎回家。':'返航许可已确认。',1090,612,23,'#bcd9e8')
  c.restore()
  rect(0,0,W,62,'#03070e');rect(0,841,W,59,'#03070e')
  txt('裂 隙 引 擎     /     归 航',79,39,16,endGold,'left')
  if(!touchMode)txt('回车   查看战报   ›',1475,809,19,hot?endGold:'#ecf4fe','right')
  rect(0,840,1600*clamp(t/endDuration()),2,endGold)
  rect(0,0,W,H,'rgba(3,6,16,'+(1-ease(t/.65))+')')
  c.restore();return
 }
 const sum=k=>S.records.reduce((s,r)=>s+r[k],0)
 const rows=S.records,elapsed=rows.every(r=>r.elapsed>0)?timeText(sum('elapsed')):'—'
 const color=full?endGold:'#dcb5ff'
 rect(0,0,W,H,grad(0,0,0,H,'#03091385','#03091303','#030913e6'))
 rect(0,0,W,117,grad(0,0,0,117,'#08101fe6','#08101f00'))
 txt('裂 隙 引 擎      /      五 境 远 征',89,76,20,color,'left')
 txt(full?'战役战报     /     05    ·    05':'单关战报     /     05    裂隙坟场',1510,76,20,'#cfdfec','right')
 line(90,103,1510,103,'#7e98aa73')
 campaignSeal(366,188,.73)
 txt(full?'战 役 通 关':'单 关 获 胜',366,316,61,'#fff4d9','center',900)
 txt(pilotName()+'    /    '+(full?'五位首领全部击破':'零界看守已击破'),366,610,23,'#fff4d9')
 txt(full&&S.newBest?'刷新机体最佳用时':full?'第 '+rigData().wins+' 次完成远征':'完成战役可记录五关总用时',366,650,18,color)
 const panel='M685 144H1510V675L1478 707H653V176Z'
 poly(panel,grad(653,145,1510,707,'#101e34ed','#070f1fef','#0c1326ee'),'#678198a3',1.5)
 line(686,145,814,145,color,3)
 const values=[[full?'战役用时':'战斗用时',elapsed],['吸收敌弹',sum('absorbed')],['完美闪避',sum('perfects')],['能量反击',sum('beams')]]
 values.forEach(([label,value],i)=>{
  const x=786+i*197
  txt(label,x,202,18,'#9db2c7')
  txt(String(value),x,251,34,i===0?color:'#f3f7ff')
  if(i)line(x-99,187,x-99,249,'#32435a')
 })
 line(698,284,1460,284,'#334159')
 if(full){
  rows.forEach((r,i)=>{
   const y=326+48*i,s=STAGES[r.level]
   slant(705,y-17,5,18,s.color,null,4)
   txt('0'+r.level+'     '+s.name,735,y,19,'#dfe9f5','left')
   txt(s.boss,991,y,19,s.color,'left')
   txt(r.elapsed?timeText(r.elapsed):'已击破',1219,y,19)
   txt('+'+r.reward,1452,y,19,endGold,'right')
  })
 }else{
  txt('零 界 看 守',1081,362,37,'#faf0ff')
  txt('相位锚击破   '+b.anchorBreaks+' / 4      ·      镜像击破   '+b.mirrorBreaks,1081,418,22,color)
  txt('已击败最终首领，单关挑战完成。',1081,468,20,'#e2ebf3')
  txt(profile.campaign?'可从主菜单继续已有战役。':'可从主菜单开始五关战役。',1081,508,17,'#a8bed6')
 }
 line(698,552,1460,552,'#334159')
 txt('获得资源   +'+sum('reward'),705,608,25,endGold,'left')
 txt('现有资源    '+profile.credits,1456,608,20,'#fff','right')
 txt(full?'最终战   ·   断锚 '+b.anchorBreaks+' / 4    破镜 '+b.mirrorBreaks:'单关最佳     '+timeText(profile.best[4]),705,660,17,'#bbd1e5','left')
 txt(print?'裂隙引擎    /    V7':storageOK?'战绩已保存':'临时进度   ·   请到车库导出存档',1456,660,17,storageOK?'#84e8db':'#ffcc85','right')
 if(print){
  line(90,764,1510,764,'#8aa2ad64')
  txt(full?'最后一道裂隙闭合了。欢迎回家，'+pilotName()+'。':'归航    /    裂隙坟场',800,829,23,color)
 }else if(!touchMode){
  for(const [key,x,w,s] of endActions){
   const primary=key==='Enter',active=key===hot
   slant(x,765,w,72,primary?(active?'#fff':color):active?'#293d54':'#0c1729',primary?color:active?'#d9efff':'#557189',13)
   const title=primary?(full?'回车    新战役':'回车    再次挑战'):s
   if(primary){c.fillStyle=ink;c.font='900 22px '+uiFont;c.textAlign='center';c.fillText(title,x+w/2+6,809)}
   else txt(title,x+w/2+6,809,21,active?'#fff':'#d1e2ef')
  }
  txt(e.note||'感谢游玩',800,876,17,'#a7bccf')
 }
 c.restore()
}
