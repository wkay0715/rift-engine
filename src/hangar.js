const BAYS=[{x:97,w:682},{x:821,w:682}]
const stageButtons=[10,3,6,7,9]
const launchButtons=[
 [2,86,682,218,73],...stageButtons.map((id,i)=>[id,335+i*236,682,218,73]),
 [4,1240,65,250,66],[5,956,65,249,66],[8,744,65,183,66]
]
function hangarAt(x,y){
 if(y>=206&&y<642)return BAYS.findIndex(r=>x>r.x&&x<r.x+r.w)
 for(const [i,l,t,w,h] of launchButtons){
  const dx=x-l-14*(1-(y-t)/h)
  if((i!==8||profile.campaign&&profile.practice)&&dx>=0&&dx<=w&&y>=t&&y<=t+h)return i
 }
 return -1
}
function hangar(){
 const t=S.t,over=hangarAt(mouse.x,mouse.y)
 if(iceImg.complete&&iceImg.naturalWidth)c.drawImage(iceImg,800,0,800,900,800,0,800,900)
 c.fillStyle=grad(0,0,0,900,'#060b14ec','#050a14d9','#02050afb');c.fillRect(0,0,W,H)
 under(101,132,0,()=>{
  c.transform(1,0,-.12,1,0,0)
  c.font='1000 91px '+uiFont;c.textAlign='left'
  c.fillStyle=grad(0,-90,0,12,'#ffffff','#deebfc','#88a2be')
  c.fillText('裂隙引擎',0,0)
  poly('M-6 -15L388 -59 148 -25Z','#070e19',null)
  poly('M36 -20L377 -59 213 -38Z',cyan,null)
 })
 txt('V7   /   五 境 远 征',506,115,22,cyan,'left')
 const tint=S.rig?purple:cyan
 const checkpoint=profile.campaign||profile.practice
 for(const [id,x,y,w,h] of launchButtons){
  const active=over===id,disabled=id===5&&!checkpoint||id===8&&(!profile.campaign||!profile.practice)
  if(id===8&&disabled)continue
  const level=stageButtons.indexOf(id)+1
  const labels={2:'开始游戏',4:'G    机甲车库',5:checkpoint?'V    继续  0'+checkpoint.level+' 关':'V    暂无续关',8:'N   挑战 0'+profile.practice?.level}
  const color=disabled?'#607188':id===2?tint:level?STAGES[level].color:id===4?'#e7f8ff':cyan
  slant(x,y,w,h,id===2?(active?'white':tint):active&&!disabled?'#22425d':'#0b1726ec',color,14)
  if(id===2){c.fillStyle=ink;c.textAlign='center';c.font='900 25px '+uiFont;c.fillText(labels[id],x+w/2+7,y+45)}
  else if(level){
   slant(x+22,y+18,35,37,color+'20',null,7)
   txt(String(level),x+43,y+45,23,color)
   txt(STAGES[level].name,x+132,y+44,21,active?'#fff':color)
   if(profile.clears[level-1])line(x+160,y+h-4,x+207,y+h-4,color,3)
  }
  else txt(labels[id],x+w/2+7,y+h/2+8,22,color)
 }
 txt('A / D    选择机甲',102,181,18,'#cddeef','left')
 txt('资源  '+profile.credits+'      /      首领战绩  '+wonCount()+' / 5      /      '+(storageOK?'已启用本地存档':'本页临时进度'),1495,181,17,storageOK?'#bdcede':'#ffbf8b','right')
 line(103,193,1496,193,'#485266',1)
 for(let i=0;i<2;i++)under(BAYS[i].x,206,0,()=>{
  const active=i===S.rig,f=i?'#c596ff':cyan
  const panel='M0 38L38 0 682 0 682 394 644 432 0 432Z'
  const path=poly(panel,'#101728',null)
  c.save();c.clip(path)
  paintPlate(i?iceImg:floorImg,i?841:0,0,831,800,0,0,682,656)
  c.fillStyle=grad(0,0,0,435,'#04081578','#11132436','#060b14dc','#080d18');c.fillRect(0,0,682,440)
  c.fillStyle=i?'#37115e47':'#10253825';c.fillRect(0,0,682,440)
  const lift=sin(t*1.57+i)*7
  under(355,163+lift,-.38,()=>{
   for(let z of [-1,1])for(let w of [37,18,6])line(-336,z*40,-83,z*40,grad(-336,0,-74,0,f+'00',f+(w===37?'33':w===18?'85':'ff')),w)
  })
  if(i)shadowModel(355,163+lift,-.38,2.56)
  else hero(355,163+lift,-.38,2.88,false,0)
  c.restore()
  poly(panel,null,active?f:over===i?'#d6ddeb':'#657084',active?3:1.3)
  slant(29,29,54,35,'#070c18',f,8);txt('0'+(i+1),60,55,21,f)
  txt(active?'已选择':'',637,53,20,f,'right')
  if(active)for(let j=0;j<4;j++)slant(519+j*24,423,17,8,f,null,5)
  txt(i?'幽 影':'白 隼',47,330,43,'#fff','left')
  txt(i?'近战   /   能量双刃':'远程   /   自动双炮',205,327,21,f,'left')
  txt(i?'近身挥斩，远距飞刃。满能量按 E 锁敌突进。':'自动锁敌连射。满能量按 E 释放反击光炮。',47,387,22,'#e2e9f7','left',500)
 })
 txt('回车   ·   战役 01 → 05',196,794,17,'#a5bcce')
 line(340,787,701,787,'#25394d');line(1134,787,1495,787,'#25394d')
 txt('单关挑战     /     点击关卡或按数字 1 至 5',917,794,17,'#a5bcce')
 txt('WASD  移动       空格  冲刺吸弹       E / 右键  反击回血',800,864,20,'#d5e6f9')
 nowPlaying()
 txt('M  '+(muted?'已静音':'声音开')+'      F  全屏',1492,864,17,'#b8cede','right')
}
function summaryButtons(){
 const list=[['KeyQ','Q    返回主菜单'],['KeyR','R    重开战役']]
 if(S.mode!=='pause')list.push(['KeyG','G    机甲车库'])
 else if(S.level>1&&S.picks.length===2&&!S.finale)list.push(['KeyT','T    重试本关'])
 return list.map(([k,s],i)=>[k,s,678+284*(i-(list.length-1)/2)])
}
function summaryAction(x,y){
 if(y>=621&&y<=696&&x>=548&&x<=1056)return 'Enter'
 if(y>=731&&y<=788)for(const [k,,l] of summaryButtons())if(x>=l&&x<=l+243)return k
 return ''
}
function summaryUI(){
 const paused=S.mode==='pause',won=S.mode==='won',clear=S.mode==='clear',lost=S.mode==='lost'
 const stage=STAGES[S.level],full=won&&!S.shortRun,f=lost?'#ffa677':paused?'#ccddef':stage.color
 c.fillStyle=grad(0,0,0,H,'#020813e8','#060b17cf','#020712f3');c.fillRect(0,0,W,H)
 txt((S.shortRun?'单关挑战':'五境远征')+'      /      0'+S.level+'   '+stage.name+'     ·     '+pilotName(),800,91,22,f)
 txt(paused?'战 斗 暂 停':lost?'机 甲 损 毁':full?'五 境 制 霸':stage.boss+'  已击破',800,194,69)
 const sub=paused?'恢复后继续当前进度':lost?'重试从本关起点出发':clear?'下一站   /   '+STAGES[S.level+1].name+'      装甲与冲刺补满，两项改装保留':full?'五位首领已击破    /    全战役统计':'单关挑战完成'
 txt(sub,800,243,22,f)
 for(let i=1;i<=5;i++){
  const x=95+(i-1)*300,r=S.records.find(r=>r.level===i),a=STAGES[i],active=i===S.level
  slant(x,282,252,76,active?'#1d2c42':'#090f1be3',r||active?a.color:'#36465c',10)
  txt('0'+i+'    '+a.boss,x+131,313,20,r||active?a.color:'#91a1b8')
  txt(r?(r.elapsed?timeText(r.elapsed):'已击破')+'    +'+r.reward:active?lost?'待重试':'作战中':S.shortRun?'—':'待出击',x+131,342,16,'#e1edff')
 }
 const sum=k=>S.records.reduce((v,r)=>v+r[k],0)
 const n=k=>full?sum(k):S[k]
 const stats=[['用时',timeText(full?sum('elapsed'):paused?S.elapsed:S.finalTime)],['吸弹',n('absorbed')],['完美闪避',n('perfects')],['反击',n('beams')]]
 if(full)stats.push(['冰矛反弹',sum('returned')])
 else stats.push([['','月甲击破','冰矛反弹','节段击破','护盾击破','断锚数'][S.level],S.level===2?S.returned:S.level===4?(b?.cracked?1:0):S.level===5?b?.anchorBreaks||0:b?.broken||0])
 stats.forEach(([a,v],i)=>{txt(a,356+i*222,418,18,'#afc4db');txt(String(v),356+i*222,462,32)})
 const mounted=loadout.flatMap((m,i)=>S.mods[i]?[m.name+'  '+m.brief(S.mods[i])]:[])
 txt(mounted.join('     /     ')||'本局尚未装配改装',800,514,19,'#deeafa')
 txt('本关  +'+S.rewardEarned+'      /      本次累计  +'+sum('reward')+'      /      余额  '+profile.credits+'      ·      '+(storageOK?'本地存档':'仅本页有效'),800,571,22,f)
 const prompt=paused?'继续':clear?'前往第 '+(S.level+1)+' 关':lost?'重试本关':S.shortRun?'再次挑战':'重新出击'
 const hot=summaryAction(mouse.x,mouse.y)
 slant(548,621,492,75,hot==='Enter'?'#284159':'#0c1b2a',f,16);txt('回车     '+prompt,800,668,27,f)
 for(const [k,key,x] of summaryButtons()){
  slant(x,731,232,57,hot===k?'#1e364b':'#08111c',k==='KeyQ'?'#76d8ea':'#516580',11);txt(key,x+121,767,19,'#d3e1f2')
 }
 if(clear)txt('主菜单按 V 可从下一关开始',800,850,17,'#b9cce2')
 if(paused)txt('当前曲目    '+cueNames[S.level]+'      /      L   音乐'+(musicOff?'关':'开')+'      M   '+(muted?'已静音':'声音开'),800,846,17,'#b9cce2')
}










