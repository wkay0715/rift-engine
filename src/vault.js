const GARAGE_BUTTONS=[
 {x:704,y:246,w:404,h:126,key:'fire'},
 {x:1128,y:246,w:404,h:126,key:'armor'},
 {x:704,y:390,w:404,h:126,key:'mobility'},
 {x:1128,y:390,w:404,h:126,key:'reactor'}
]
function garageRigAt(x,y){if(y>=124&&y<=179){if(x>=90&&x<382)return 0;if(x>=405&&x<697)return 1}return -1}
function garageAt(x,y){
 for(let i=0;i<GARAGE_BUTTONS.length;i++){const q=GARAGE_BUTTONS[i];if(x>=q.x&&x<=q.x+q.w&&y>=q.y&&y<=q.y+q.h)return i}
 if(y>=750&&y<=808)for(let i=0;i<3;i++){const dx=x-82-i*461;if(dx>=0&&dx<444)return i+4}
 return -1
}
function openGarage(){reset('garage',S.rig);S.returnMode=null;stopControls();mouse.seen=false;sound('click',.7)}
function garagePanel(x,y,w,h,active,accent){
 const path=poly('M0 24L24 0H'+w+'V'+(h-24)+'L'+(w-24)+' '+h+'H0Z',active?'#132337':'#0b1422',accent,active?2.1:1)
 if(active){c.save();c.clip(path);c.fillStyle=grad(0,0,w,h,accent+'20',accent+'00');c.fillRect(0,0,w,h);c.restore()}
 return path
}
function drawGarage(){
 const t=S.t,accent=S.rig?purple:cyan,r=rigData()
 c.drawImage(floorImg,-8,-5,W+16,H+10)
 c.fillStyle='#030813d9';c.fillRect(0,0,W,H)
 c.fillStyle=grad(0,0,0,H,'#071322e8','#050a14de','#02050bfa');c.fillRect(0,0,W,H)
 txt('机 甲 车 库',84,72,38,'#f3f7ff','left',900)
 txt('永久改装   /   V7',84,101,15,accent,'left',700)
 slant(1215,42,284,52,'#0b1726',accent,12);txt('资源  '+String(profile.credits).padStart(4,'0'),1357,76,24,'#fff')
 txt(saveNoticeText,1495,119,16,storageOK?'#a9c9d9':'#ffbc8e','right')
 // rig tabs
 for(let i=0;i<2;i++){
  const x=90+i*315,f=i?purple:cyan,active=i===S.rig
  slant(x,124,280,55,active?'#152b3b':'#08111f',active?f:'#3f5367',12)
  txt('0'+(i+1)+'   '+(i?'幽影':'白隼'),x+24,159,22,active?'#fff':'#9bacbf','left')
  txt(active?'当前机体':'点击切换',x+252,159,15,active?f:'#74859b','right')
 }
 // preview bay
 const bay=poly('M82 220L111 191H638V768L608 696H82Z','#0a1321','#3c536b',1.8)
 c.save();c.clip(bay);c.fillStyle=grad(82,191,638,668,accent+'20','#07101d');c.fillRect(80,190,560,510)
 c.globalCompositeOperation='lighter';for(let i=0;i<12;i++){const x=108+(i*47)%500,y=230+(i*71)%390+sin(t*.5+i)*8;circle(x,y,1.3,accent,1)}c.restore()
 under(354,407,sin(t*.7)*.08,()=>{
  for(let i=0;i<5;i++)circle(0,0,145+i*25,accent+'20',2,t*.2+i*.8,t*.2+i*.8+1.6)
  hero(0,0,-.36,2.9,false,S.rig)
 })
 txt(S.rig?'幽影':'白隼',354,558,35,'#fff')
 txt(S.rig?'紫色能量刃  /  突进斩':'白色双炮  /  光炮反击',354,590,18,accent)
 txt('本机体等级  '+(r.fire+r.armor+r.mobility+r.reactor)+' / 12',354,632,17,'#b9c9db')
 txt('1 / 2   切换机体     ·     3 至 6   升级',354,664,15,'#8195a9')
 // upgrade cards
 txt('永久改装',704,200,28,'#fff','left')
 txt('下次出击生效      个人最佳   '+(r.best?timeText(r.best):'—'),1075,200,16,'#a8bacb','left')
 for(let i=0;i<GARAGE_BUTTONS.length;i++){
  const q=GARAGE_BUTTONS[i],u=PERM_UPGRADES[i],lv=r[u.key],cost=upgradeCost(u.key),hover=garageAt(mouse.x,mouse.y)===i,accent2=S.rig&&i===0?purple:(i===1?'#ffbd78':i===2?'#bba2ff':accent)
  under(q.x,q.y,0,()=>{
   garagePanel(0,0,q.w,q.h,hover,accent2)
   txt('['+(i+3)+']',23,36,18,accent2,'left')
   txt(u.name,67,36,24,'#f5f8ff','left')
   txt(u.tag,380,35,13,accent2,'right')
   txt(u.desc(S.rig)+'   '+['每级 +12%','每级 +2','每级 +8%','每级 +10'][i],67,65,16,'#b5c6d8','left')
   for(let j=0;j<u.max;j++){slant(67+j*42,80,35,10,j<lv?accent2:'#263344',null,5)}
   txt(lv>=u.max?'MAX':('Lv.'+lv+'  →  '+(lv+1)),67,110,16,lv>=u.max?'#f6d48f':'#dbe6f4','left')
   txt(lv>=u.max?'已满':('购买  '+cost+' 资源'),380,110,17,lv>=u.max?'#f6d48f':profile.credits>=cost?'#f2fbff':'#ffad8c','right')
  })
 }
 drawProgress()
 slant(82,750,431,58,garageAt(mouse.x,mouse.y)===4?'#17293a':'#081522',accent,13);txt('ESC   返回机甲选择',298,786,19,accent)
 slant(543,750,431,58,'#081522','#8eb3cc',13);txt('X   导出存档 JSON',758,786,19,'#dcefff')
 slant(1004,750,431,58,'#081522','#8eb3cc',13);txt('I   导入存档 JSON',1219,786,19,'#dcefff')
 txt('回车   开始战役       V   继续存档       ·       支持 V5 至 V7 备份',84,850,16,'#9bb2c8','left')
 txt('L  音乐'+(musicOff?'关':'开')+'      M  '+(muted?'已静音':'声音开'),1440,850,17,'#b9ccda','right')
}

function drawProgress(){
 txt('首领战绩    '+wonCount()+' / 5',704,569,22,'#fff','left')
 txt('五关通关  '+profile.stats.wins+' 次    ·    单关挑战全开放',1532,569,17,'#cddced','right')
 for(let i=0;i<5;i++){
  const x=697+i*170,a=STAGES[i+1],wins=profile.clears[i],open=!i||profile.clears[i-1]>0||profile.campaign?.level===i+1
  const k=wins?a.color:open?cyan:'#93a4b9'
  slant(x,591,153,111,'#0c1727',k,9)
  txt('0'+(i+1)+'  '+a.boss,x+81,622,19,k)
  txt(a.name,x+81,652,17,'#dfeaff')
  txt(wins?'×'+wins+(profile.best[i]?'   '+timeText(profile.best[i]):''):open?'战役已解锁':'战役待解锁',x+81,682,15,k)
 }
}


