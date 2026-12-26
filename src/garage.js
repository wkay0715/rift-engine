const CARD={x:164,y:230,width:402,height:438,step:435}
function cardAt(x,y){
 if(y<CARD.y||y>CARD.y+CARD.height)return -1
 for(let i=0;i<3;i++){
  const dx=x-CARD.x-i*CARD.step
  if(dx>=0&&dx<CARD.width)return i
 }
 return -1
}
function modArt(i,f,t){
 const steel=grad(-33,-40,32,41,'#8e94a1','#f6f9ff','#79879d','#effaff','#758197')
 c.save();c.globalAlpha=.48;light(0,0,116,f);c.restore()
 for(let k=0;k<4;k++){
  let a=k*PI/2+.25
  circle(0,0,91,f+'62',1.4,a+t*.17,a+1.18+t*.17)
  circle(0,0,81,f+'34',2,a-t*.15,a+.34-t*.15)
 }
 for(let z of [-1,1])for(let k=0;k<5;k++)line(z*(105+k*13),0,z*(105+k*13+5),0,f+'70',1)
 under(0,0,-.49,()=>{
  if(i===0&&S.rig){
   for(let z of [-1,1])under(0,0,z*.59,()=>{
    poly('M-34 -8Q16 -24 96 -7Q29 2 -29 8Z','#f5c8ff','#b959ff',3)
    line(-77,0,-32,0,'#8c7abb',12);line(-32,-16,-32,16,'#d1c6ed',6)
    light(8,0,39,'#b45eff')
   })
  }else if(i===0){
   for(let z of [-1,1])under(-10,0,0,()=>{
    poly('M-71 12L-51 4 7 5 39 22 -8 22 -35 32 -67 27Z','#1e3043','#0b111e',3)
    poly('M-62 21L-39 9 -7 8 42 23 -10 17 -32 27 -62 29Z',steel)
    line(-33,12,3,12,f,3);line(-53,24,-36,17,'#263444',3)
    bolt(-26,21,2.8)
   },1,z)
   for(let w of [26,13,6])line(-40,0,105,0,w===6?'#fff':f+(w===26?'33':'c2'),w)
   for(let x of [-13,19,56])under(x,0,0,()=>circle(0,0,23,f,3),.39,1)
   light(48,0,32,f);circle(46,0,7,'white')
  }else if(i===1){
   for(let z of [-1,1]){
    for(let k=0;k<4;k++){
     let x=-105+k*23,y=z*(16+k%2*5)
     line(x,y,1,y,grad(x,y,1,y,f+'00',f),4)
    }
    under(25,z*14,0,()=>{
     poly('M-31 -10L-6 -15 29 -9 43 0 26 10 -7 14 -31 9Z',steel)
     poly('M-33 -9L-20 -11 -13 0 -19 10 -33 8Z','#332c51')
     line(-33,-8,-33,8,f,6);line(-41,0,-80,0,'#fff',3)
     line(-2,-5,27,-1,'#27384c',4);bolt(8,5,3)
     light(-33,0,25,f)
    },1,z)
   }
   for(let k of [64,82])poly('M'+k+' -18 l16 18 -16 18',null,f,5)
  }else{
   for(let z of [-1,1,0])under(z===0?24:-19,z*39,z*.12,()=>{
    poly('M-39 -6 L-50 -20 -25 -17 -18 -11 -18 11 -25 17 -50 20 -39 6Z','#b56935')
    poly('M-40 -10L17 -10 39 -5 46 0 39 5 17 10 -40 10Z',steel)
    poly('M18 -10L39 -5 46 0 39 5 18 10Z',f)
    line(-25,-9,-25,9,'#131926',4);line(7,-9,7,9,'#383841',3)
    light(-43,0,20,f);line(-44,0,-80,0,grad(-44,0,-80,0,'#ffedb6',f+'00'),5)
   },z===0?1.14:.77,z===0?1.14:.77)
  }
 })
}
function draftUI(){
 const t=S.draftTime,canPick=t>.32,hovered=canPick?cardAt(mouse.x,mouse.y):-1
 c.fillStyle='#020711d9';c.fillRect(0,0,W,H)
 txt((S.level>1?STAGES[S.level].name+'  /  出击准备':'波 次  0'+S.wave+'  已 清 除')+'     /     改 装  0'+S.wave+'   ·   02',800,93,19,cyan)
 for(let z of [-1,1])line(800+z*195,84,800+z*360,84,'#64d4ee78',1)
 txt('选择机甲改装',800,172,51)
 const leave=mouse.x>=54&&mouse.x<=268&&mouse.y>=57&&mouse.y<=111
 slant(54,57,202,54,leave?'#18394a':'#061526','#426582',12)
 txt('Q    返回主菜单',161,91,19,leave?'white':'#c7deee')
 txt('ESC   暂停',1518,91,18,'#adbed3','right')
 for(let i=0;i<3;i++){
  const mod=loadout[i],f=mod.color,active=i===hovered,level=1+S.mods[i]
  const lift=active?-7:0,h=CARD.height,w=CARD.width
  under(CARD.x+i*CARD.step,CARD.y+lift,0,()=>{
   const face='M0 27L27 0H402V409L373 438H0Z'
   poly(face,grad(0,0,0,h,'#132135','#0f1827','#0b111c'),active?f:'#4c586c',active?2.8:1.45)
   poly('M28 3H401V104H0V30Z',grad(0,0,0,104,f+(active?'4a':'26'),f+'00'),null)
   line(27,1,151,1,f,3);line(w-28,h-1,w,409,f,3)
   slant(27,25,46,33,'#111724',f,8);txt(String(i+1),54,50,23,f)
   txt(mod.type,93,50,18,'#deebff','left')
   txt(level===2?'升至 Ⅱ 级':'Ⅰ 级',369,50,18,f,'right')
   under(201,155+sin(2*t+i)*3,0,()=>modArt(i,f,t))
   line(38,257,364,257,grad(38,0,364,0,f+'00',f+'80',f+'00'),1)
   txt(mod.name,201,306,33)
   txt(mod.brief(level),201,355,25,f)
   txt(mod.detail(level),201,397,18,'#c5d2e2','center',500)
  })
 }
 if(S.picks.length){
  const m=loadout[S.picks[0]]
  txt('已装配    '+m.name+'  Ⅰ      /      再选同项可升至 Ⅱ 级',800,735,22,m.color)
 }else txt((S.level>1?'单关挑战     ·     出击前可选两次改装':'本局生效     ·     下一波结束后可再选一次'),800,735,21,'#bccddd')
 txt(canPick?'按 1 / 2 / 3 或点击卡片装配':'正在连接机甲',800,807,23,'#f4f7fc')
}
function buildHUD(){
 let x=47
 loadout.forEach((m,i)=>{
  const n=S.mods[i]
  if(!n)return
  slant(x-8,76,106,25,'#070d19cd',m.color+'8f',7)
  txt(m.name+' '+(n===2?'Ⅱ':'Ⅰ'),x+48,95,15,m.color)
  x+=120
 })
 if(b?.kind){newBossHUD();return}
 if(b?.frost){txt('反弹命中  '+S.returned+'    /    '+(b.expose>0?'易伤 +30%':'冰封空间站'),800,87,16,b.expose>0?'#ffdc88':'#baedff')}
 else if(b){
  const dx=800
  for(let i=0;i<6;i++){
   const q=b.plates[i],x=dx-101+34*i
   slant(x,71,27,6,'#251915',null,4)
   if(q.hp>0)slant(x,71,27*q.hp/PLATE_HP,6,q===b.priority?'#ffd687':'#ddd3c8',null,4)
   else line(x+11,70,x+17,78,'#ee7355',1.7)
  }
  if(b.broken>0)txt('易伤 +'+5*b.broken+'%',916,81,16,'#ffd392','left')
 }
}
