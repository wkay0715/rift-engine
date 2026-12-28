const uiFont='"Microsoft YaHei UI","Microsoft YaHei","PingFang SC",sans-serif'
function txt(s,x,y,n=22,f='white',align='center',weight=700){
 c.save();c.fillStyle=f;c.textAlign=align;c.font=weight+' '+n+'px '+uiFont
 c.shadowColor='#030512';c.shadowBlur=5;c.shadowOffsetY=2;c.fillText(s,x,y);c.restore()
}
function slant(x,y,w,h,f,border=null,s=10){
 poly('M'+x+' '+(y+h)+'l'+s+' '+(-h)+'h'+w+'l'+(-s)+' '+h+'Z',f,border,1.4)
}
function timeText(v){return String(floor(v/60)).padStart(2,'0')+ ' : '+String(floor(v%60)).padStart(2,'0')}
function helmet(){
 under(52,39,0,()=>{
  for(let z of [1,-1])under(0,0,0,()=>{
   poly('M0 -20L12 -16 16 -8 23 -16 21 -3 16 2 13 15 0 25Z',grad(0,-20,16,14,'#fff','#bbc5d0','#596076','#d0dce2'))
   poly('M1 20L0 11 4 5 17 -4 12 9Z','#111524',null)
   line(3,7,12,1,S.rig?purple:cyan,2)
   line(0,-18,0,3,'#414857',1)
  },z,1)
 })
}
function ui(){
 if(S.mode==='draft'){draftUI();return}
 if(S.mode!=='play'){summaryUI();return}
 if(S.finale){finishHUD();return}
 if(S.focus>0)focusHUD()
 if(touchMode)return // Touch HUD uses CSS pixels outside the arena.
 c.fillStyle=grad(0,0,0,100,'#060912d4','#0509115c','#00050b00');c.fillRect(0,0,W,100)
 c.fillStyle=grad(0,812,0,H,'#06091200','#0509116b','#040611cd');c.fillRect(0,812,W,88)
 helmet()
 slant(88,23,229,19,'#080b15','#f1f7fa')
 const hpCap=playerMaxHP(),hpStep=220/hpCap;for(let i=0;i<hpCap;i++)slant(94+i*hpStep,27,hpStep-2,11,i<p.hp?'#edf5ff':i<p.mark?'#ff572e':'#302631',null,6)
 for(let i=0;i<2;i++){
  slant(89+i*46,51,40,10,'#192434',null,7)
  slant(89+i*46,51,40*clamp(p.cap-i),10,cyan,null,7)
 }
 if(b){
  const warden=b.kind==='nullwarden',accent=warden?'#e295ff':'#ff4420'
  txt(STAGES[S.level].boss.split('').join(' '),warden?747:776,36,25)
  for(let i=0;i<(warden?3:2);i++)under(840+26*i,27,PI/4,()=>{
   if(i<b.phase)light(0,0,24,accent)
   c.fillStyle=i<b.phase?'#fffcf0':'#110e14';c.fillRect(-6,-6,12,12)
   c.strokeStyle=i<b.phase?accent:'#ece9fa';c.lineWidth=2;c.strokeRect(-7,-7,14,14)
  })
  poly('M446 46L1154 46 1138 63 462 63Z','#080912da','#ccd1da',1.5)
  for(let [v,f] of [[b.mark,'#ffbb93'],[b.life,grad(0,48,0,60,...(S.level>=4?['#f4baff','#be45ff','#9130ef']:S.level===3?['#ffe488','#ff922b','#da4b16']:['#ff613a','#f8241b','#ae1015']))]]){
   if(v>0){c.fillStyle=f;c.fillRect(464,49,672*v/(b.maxLife||(b.frost?FROST_HP:MAXB)),11)}
  }
  if(warden){
   for(let i=1;i<3;i++){
    const x=464+672*WARDEN_GATE[i]
    line(x,46,x-3,63,'#211132',6)
    line(x,46,x-3,63,i>=b.phase?'#fff5bc':'#9373ad',2)
   }
  }else for(let i=1;i<12;i++)line(464+i*56,49,461+i*56,60,'#180e16a1',1.8)
 }else txt(S.level===5?'裂隙守卫':S.level>=3?(S.level===3?'废土巡逻队':'舰队先遣队'):S.level===2?'冰 霜 警 戒 机':'无 人 机 群   /   0'+S.wave,800,47,22)
 txt('L  音乐'+(musicOff?'关':'开')+'     M  '+(muted?'已静音':'声音开')+'     ESC  暂停',1558,45,17,'#f3f4f6','right')
 if(!muted&&!musicOff&&S.elapsed<4.8&&S.scene==='warm'&&score.node&&score.id===S.level){
  c.save();c.globalAlpha=clamp(4.8-S.elapsed)
  txt('正在播放    /    '+cueNames[S.level],1558,76,16,STAGES[S.level].color,'right')
  c.restore()
 }
 let hint=S.adv>0?S.advice:'WASD   移动      空格   冲刺吸弹      E / 右键   反击'
 if(S.scene==='entry')hint='蚀日降临    /    每击破 1 片月甲，核心易伤增加 5%'
 if(S.scene==='open')hint='核心开甲    /    冲刺已充满'
 if(b?.lock){
  let left=CUT.warning-b.lock.age
  hint=left>0?'日冕切割   '+left.toFixed(1)+' 秒     离开红带，冲刺吸收弹幕':'日冕切割   /   放电'
  slant(29,842,482,43,'#4c1312df','#ff6745')
 }
 if(S.level===2){
  hint=coldHint()
  if(S.lances.some(q=>!q.back))slant(26,842,511,43,'#43270ded','#ffcd6a')
 }
 if(S.level>=3)hint=newHint()
 if(b?.kind==='nullwarden'){
  const danger=b.riftPulse>0||S.hazards.length
  if(danger||b.mirrors.length||b.exposed>0)
   slant(27,841,554,44,danger?'#351248ed':'#201638ed',danger?'#f69eff':b.exposed?'#ffd490':'#b999ff')
 }
 txt(hint,50,871,19,b?.lock||S.lances.some(q=>!q.back)?'#ffe0aa':'#e8f4fa','left')
 txt(timeText(S.elapsed),800,874,18,'#d1dce9')
 const full=p.energy>=100
 txt(full?(S.rig?'E  突进就绪':'E  反击就绪'):S.beam?'光炮释放':S.rush?'突进斩':(S.rig?'刃能  ':'光炮  ')+floor(p.energy)+'%',1325,874,21,full||S.beam?S.rig?purple:cyan:'#f3f6ff','right')
 slant(1340,856,210,20,'#070e1a','#deedf4')
 for(let i=0;i<8;i++){
  slant(1346+i*25,860,22.8,12,'#243340',null,8)
  slant(1346+i*25,860,22.8*clamp(p.energy*.08-i),12,S.rig?purple:full?'#a4ffff':cyan,null,8)
 }
 buildHUD()
}

