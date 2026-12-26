// Mechanical assemblies are baked at 1.5×. Hinges, guns, armor and reactors
// are rendered separately so poses, recoil and destruction follow combat.
function steel6(x,y,X,Y){
 return grad(x,y,X,Y,'#2a2631','#88848d','#d1caca','#716a70','#36343e','#999095','#242437')
}
function brass6(x,y,X,Y){
 return grad(x,y,X,Y,'#73341b','#eb9733','#ffe6a1','#e8842b','#8f351c','#d16a23')
}
function chrome6(x,y,X,Y){
 return grad(x,y,X,Y,'#2b324b','#acb8d2','#ecf3ff','#8192b3','#45567d','#acb9e3')
}
function piston(x,y,X,Y,size=12){
 const angle=atan2(Y-y,X-x),length=hypot(X-x,Y-y)
 under(x,y,angle,()=>{
  line(0,0,length,0,'#100e18',size+4)
  line(0,0,length,0,steel6(0,-size*.3,0,size*.42),size*.63)
  rect(-2,-size*.55,length*.58,size*1.1,steel6(0,-size*.55,0,size*.55))
  rect(length*.47,-size*.53,6,size*1.06,'#32202a')
  bolt(0,0,size*.44);bolt(length,0,size*.41)
 })
}
function makeCrawler(){
 const rand=prng(9351)
 cache('spine',168,()=>{
  for(let z of [-1,1])piston(-48,12*z,48,12*z,15)
  circle(0,0,30,'#14101c');circle(0,0,25,steel6(-15,-15,14,29))
  circle(0,0,18,'#211a22')
  for(let i=0;i<12;i++)under(0,0,i*PI/6,()=>rect(-2,-24,4,8,'#342534'))
  circle(0,0,11,'#0b0d16');circle(0,0,8,'#ff5727',2)
  bolt(0,0,5.2)
 })
 cache('pod',170,()=>{
  const path='M-52 -7L-43 -41 -20 -52 21 -56 47 -37 53 -7 48 33 25 51 -19 54 -45 36Z'
  under(0,7,0,()=>poly(path,'#201b28','#120c15',4))
  poly(path,steel6(-8,-51,5,51),'#150e17',3.6)
  for(let z of [-1,1])under(0,0,0,()=>{
   poly('M-48 -12L-54 -32 -28 -57 10 -63 48 -43 51 -18 12 -27 -16 -22Z',brass6(-30,-61,-24,-17),'#241525',2.5)
   poly('M-35 -37L-21 -51 8 -55 37 -42 34 -34 5 -42 -20 -34Z','#382836','#ffd594',1)
   for(let j=0;j<5;j++)line(-19+j*10,-48-4*sin(j*.7),-15+j*10,-40-4*sin(j*.7),'#15121b',3)
   line(-39,-25,-25,-40,'#fff4b5',2);bolt(40,-28,3.3);bolt(-38,-35)
   line(-23,-27,-6,-31,'#ffecae',1)
  },1,z)
  poly('M-50 -8L-35 -24 9 -35 47 -17 56 4 29 29 -21 27 -47 17Z','#281f27','#392128',2)
  for(let i=0;i<3;i++)line(18+i*9,-20,23+i*9,18,'#9c683b',3)
  for(let [r,f] of [[30,'#100e16'],[28,steel6(-18,-12,13,21)],[23,'#2b1a20'],[20,'#611812']])circle(-5,0,r,f)
  for(let i=0;i<10;i++)under(-5,0,i*.628,()=>{rect(-3,-21,6,9,'#fa620c');bolt(0,-25,1.7)})
  light(-5,0,25,'#ff770a');circle(-5,0,12,'#fcad35');circle(-5,0,7,'#fff6bd')
  scratch(rand,-38,-38,76,74,105)
 })
 cache('jaw',236,()=>{
  poly('M12 17L-23 24 -66 9 -101 -19 -71 -9 -31 -14 3 -21 22 -7Z',steel6(-27,-17,-31,24),'#180e17',3)
  poly('M-95 -16L-44 0 -6 -15 -16 -22 -52 -5Z','#fff4c9','#815130',1)
  poly('M18 -15L-11 -26 -42 -14 -51 3 -20 22 15 20 25 1Z',brass6(0,-22,0,21),'#36202a',2.4)
  for(let i=0;i<4;i++)line(-19-i*7,1,-14-i*7,10,'#1a1622',4)
  circle(0,0,17,'#201926');circle(0,0,13,steel6(0,-12,4,13));bolt(0,0,9)
 })
 cache('crawler',278,()=>{
  const path='M-95 -24L-73 -67 -28 -87 49 -75 90 -37 104 0 84 52 38 78 -47 79 -85 55 -99 9Z'
  under(0,9,0,()=>poly(path,'#231921','#15101b',5))
  poly(path,steel6(-11,-78,2,86),'#130e1a',3)
  for(let z of [-1,1])under(0,0,0,()=>{
   poly('M-99 -11L-84 -52 -57 -75 -3 -87 49 -76 84 -41 94 -14 32 -28 1 -41 -56 -20Z',brass6(-11,-86,7,-16),'#221523',3)
   poly('M-77 -49L-40 -67 6 -74 26 -67 18 -54 -31 -48 -69 -29Z','#312028','#ffd17e',1.5)
   for(let i=0;i<6;i++)line(-50+i*11,-58-i*1.5,-41+i*11,-47-i*1.5,'#110d17',6)
   poly('M24 -72L62 -64 84 -43 56 -43 36 -51Z','#473644','#281926',2)
   line(-62,-69,-5,-83,'#fff4c2',2.4);bolt(-65,-56,4);bolt(62,-50,4)
   for(let i=0;i<3;i++){rect(60+i*9,-31,6,15,'#16111a');rect(62+i*9,-30,2,8,'#ff7830')}
  },1,z)
  poly('M-87 -15L-41 -37 43 -46 102 -14 93 7 37 44 -45 33 -91 18Z','#191624','#623d2d',3)
  for(let i=0;i<4;i++)rect(-77,-14+i*9,33,4,'#ff6423')
  for(let [r,f] of [[56,'#16151d'],[51,brass6(-21,-42,27,51)],[46,'#130e18'],[37,'#991510']])circle(12,0,r,f)
  for(let i=0;i<16;i++)under(12,0,i*PI/8,()=>{rect(-5,-45,10,11,'#46353a');bolt(0,-41,2.3)})
  scratch(rand,-67,-61,131,119,370)
 })
}
function crawlerLeg(q,z,k){
 const flex=sin(6*b.travel+q.i*1.19+z*.7)
 under(4,32*z,0,()=>{
  const y=45+12*flex,x=28+13*flex
  piston(-12,2,x,y,16);piston(12,-6,x+9,y-10,9)
  under(x,y,.37*flex,()=>{
   poly('M-11 -9L13 -8 17 14 -6 48 -35 66 -18 37 -15 13Z',steel6(-24,3,17,9),'#171320',2.6)
   poly('M-14 4L9 2 6 26 -14 44 -24 44 -10 21Z',brass6(-12,2,7,37))
   line(-8,27,-16,41,'#ffe6a6',2);bolt(0,0,8)
  })
 },k,z*k)
}
function centipedeBossArt(){
 if(!sprites.pod)makeCrawler()
 const f=S.finale
 for(let i=6;i>=0;i--){
  const q=b.segments[i],r=i?b.segments[i-1]:b
  if(f&&f.step>6-i)continue
  shade(q.x,q.y+28,101,65,.85)
  line(q.x,q.y,r.x,r.y,'#130e17',38)
  line(q.x,q.y,r.x,r.y,'#59424a',29)
  for(let z of [-1,1])line(q.x,q.y+z*7,r.x,r.y+z*7,'#e57b26',3)
 }
 for(let i=6;i>=0;i--){
  const q=b.segments[i],k=1-i*.037
  if(f&&f.step>6-i)continue
  under(q.x,q.y,q.a,()=>{
   if(!q.broken)for(let z of [-1,1])crawlerLeg(q,z,k)
   stamp('spine')
   if(q.broken){
    light(0,0,32+9*sin(S.t*6+i),'#ee4818')
    for(let j=0;j<3;j++)line(-12,6*j-5,-25-6*sin(j*1.6),j*11-10,'#1d1518',3)
   }else{
    if(i===6)for(let z of [-1,1])under(-29,14*z,z*(.2+.1*sin(S.t*3)),()=>stamp('jaw',0,0,.73),1,z)
    stamp('pod');if(q.hit>0)light(-5,0,63,'#ffcd6f')
    if(q===b.priority)circle(-5,0,31+3*sin(S.t*10),'#fff3aa',2)
   }
  },k,.88*k)
 }
 shade(b.x,b.y+52,172,98,.86)
 under(b.x,b.y,sin(b.travel*1.7)*.16,()=>{
  for(let z of [-1,1])under(0,0,0,()=>{
   piston(21,-46,83,-95,23)
   under(83,-95,-.28+.32*sin(b.travel*6),()=>stamp('jaw',0,0,.86),-1,1)
   under(-58,-61,.06+.27*b.charge-.1*b.kick,()=>stamp('jaw'))
  },1,z)
  stamp('crawler')
  under(12,0,-b.fan*1.6,()=>{
   for(let i=0;i<14;i++)under(0,0,i*TAU/14,()=>poly('M-6 -35L4 -36 13 -14 1 -9Z','#f66a0a','#43131c',1))
  })
  flare(12,0,36+b.charge*16+(b.hit>0?15:0),'#ff5115')
  circle(12,0,18,'#ffe867');circle(12,0,11,'#fffef0')
  if(!b.priority)circle(12,0,61+sin(S.t*9)*3,'#ffe7ae',2)
 },1,.93)
}

function makeJudgment(){
 const rand=prng(7448)
 cache('wing',384,()=>{
  const shape='M-7 19L-137 -4 -161 -27 -68 -39 7 -102 67 -136 153 -143 130 -105 44 -45 4 7Z'
  under(0,10,0,()=>poly(shape,'#15142c','#090d1a',5))
  const clip=poly(shape,chrome6(-51,-119,9,6),'#080b1b',3)
  c.save();c.clip(clip)
  poly('M-151 -24L-41 -21 54 -124 132 -140 60 -94 14 -27 9 -11 -36 3Z','#182346','#e3eaff',2)
  poly('M-109 -24L-22 -48 37 -115 87 -141 54 -82 27 -34 -22 -5Z','#545c8d','#090b23',2)
  for(let i=0;i<9;i++)under(-26+i*10,-31-9*i,-.72,()=>{
   rect(-11,-11,17,18,'#191a36');rect(-9,-10,15,4,'#8694bd');rect(-7,-4,12,2,'#ae92ff')
  })
  line(39,-53,134,-128,'#251f43',8);line(39,-54,134,-129,'#e9f6ff',1.4)
  line(-165,-32,-21,-2,'#d6e3ff',2)
  scratch(rand,-161,-140,300,155,710,'#d2e9ff59')
  c.restore()
  for(const [x,y] of [[110,-127],[-61,-17],[-23,-53],[65,-101]])bolt(x,y,3.1)
 })
 cache('turret',192,()=>{
  for(let z of [1,-1])under(0,0,0,()=>{
   rect(-22,5,96,12,steel6(0,6,0,17))
   rect(25,4,26,15,'#14122c');rect(23,9,33,3,'#a4f6ff')
   rect(58,4,24,14,chrome6(0,4,0,18))
   rect(76,4,5,14,'#18142c')
  },1,z)
  poly('M-48 -17L-19 -36 19 -27 33 -12 25 22 -19 33 -49 14Z',chrome6(-13,-34,6,28),'#14132b',3)
  poly('M-43 -6L-14 -25 14 -14 23 0 8 18 -23 17Z','#24264d','#7b91bd',1.7)
  circle(-7,-1,18,steel6(-12,-15,7,13));circle(-7,-1,13,'#251134');circle(-7,-1,8,'#9b61ff')
  line(-13,-1,0,-1,'#fff1ff',2);bolt(12,-15);bolt(-23,14)
 })
 cache('bridge',352,()=>{
  const shape='M-153 0L-102 -38 -55 -73 49 -86 125 -59 158 -19 122 0 158 19 125 59 49 86 -55 73 -102 38Z'
  under(0,9,0,()=>poly(shape,'#0f1429','#030514',4))
  poly(shape,chrome6(-8,-86,0,86),'#060917',3)
  for(let z of [-1,1])under(0,0,0,()=>{
   poly('M-151 -1L-88 -35 56 -82 124 -50 151 -21 75 -22 -8 -9Z','#212443','#d8defd',1.8)
   poly('M-121 -9L-78 -36 20 -64 119 -51 138 -32 76 -27 -2 -10Z',chrome6(-35,-59,11,-13))
   line(-105,-14,48,-33,'#1b1a39',6);line(-109,-15,7,-30,'#a9faff',2)
   for(let j=0;j<7;j++)line(61+9*j,-51+2*j,64+9*j,-36+j,'#1e2344',5)
   rect(86,-25,49,9,'#090f24');rect(93,-22,37,3,'#a38bfa')
   bolt(-76,-25);bolt(68,-61)
  },1,z)
  for(const [r,f] of [[83,'#121329'],[77,chrome6(-54,-55,59,56)],[70,'#1b1b40'],[61,'#060c22']])circle(0,0,r,f)
  for(let j=0;j<24;j++)under(0,0,j*PI/12,()=>{
   rect(-4,-76,8,14,'#2d3153');rect(-2,-74,4,8,'#8589bb')
   if(j%2===0)bolt(0,-68,2.4)
  })
  scratch(rand,-100,-60,220,115,410)
 })
}
function judgmentBossArt(){
 if(S.level===5){c.save();c.translate(b.x,b.y);c.globalCompositeOperation="lighter";circle(0,0,180,"#8c39ff33",3);circle(0,0,118,"#d58cff55",2);c.restore()}
 if(!sprites.bridge)makeJudgment()
 const hard=b.phase===2,f=hard?'#d45aff':'#4dbdff',t=S.t
 shade(b.x+32,b.y+54,320,156,.85)
 under(b.x,b.y,0,()=>{
  for(let z of [-1,1])under(0,0,0,()=>{
   for(let j=0;j<3;j++){
    const y=28+j*11
    line(104,y,202+23*sin(t*13+j),y,grad(109,0,228,0,'#f3f6ff',f+'a0',f+'00'),9)
   }
   under(8,-27,-.12-.11*b.open+.032*cos(t*1.41),()=>stamp('wing',0,0,1.26))
   under(-28,-23,.15+.44*b.open,()=>stamp('wing',0,0,.94),-1,1)
   line(102,-53,181,-120,'#413f7f',7);line(103,-54,182,-121,f,2)
   flare(135,-39,29,f)
  },1,z)
  stamp('bridge')
  const turn=b.fan*.62
  for(let j=0;j<8;j++)under(0,0,turn+j*PI/4,()=>{
   poly('M-16 -59L15 -57 25 -28 3 -17 -11 -35Z',grad(0,-59,0,-18,'#414582',f,'#26124b'),'#0a1125',2.3)
   line(-11,-53,4,-29,'#e4f7ff',2)
   circle(0,0,89+b.open*11,f,2,-.59,-.21)
  })
  light(0,0,75,f)
  under(0,0,-turn*.61,()=>{
   poly('M-31 0L0 -43 31 0 0 43Z','#161836','#f7faff',2)
   poly('M-23 0L0 -33 23 0 0 33Z',grad(-21,0,23,0,'#8a62ff','#f8fcff',f),f,2)
  })
  flare(0,0,32+31*b.charge+(b.hit>0?17:0),f)
 },1,.91)
 for(let i=0;i<4;i++){
  if(S.finale&&i<S.finale.step)continue
  const q=turretPos(i)
  line(b.x+.55*(q.x-b.x),b.y+.55*(q.y-b.y),q.x,q.y,f+'94',2.3)
  shade(q.x,q.y+16,67,35,.7)
  const a=face(q,p)
  under(q.x,q.y,a,()=>{
   stamp('turret',-b.kick*10,0)
   for(let z of [1,-1])light(79-b.kick*10,z*10,9+16*b.charge+b.kick*27,'#ff6744')
  })
 }
 if(b.shield>0){
  under(b.x,b.y,0,()=>{
   const glow=c.createRadialGradient(0,0,144,0,0,245)
   glow.addColorStop(0,'#229aff05');glow.addColorStop(.91,'#54c7ff15');glow.addColorStop(1,'#61c7ff5a')
   circle(0,0,245,glow);circle(0,0,245,'#a6fbff80',1.5)
   for(let i=0;i<24;i++)under(0,0,i*PI/12+t*.34,()=>{
    if(i<24*b.shield/b.shieldMax){
     circle(0,0,249,'#71e1ff',4,-.10,.10)
     poly('M-16 -241L-8 -227 8 -227 16 -241',null,'#c2ffff66',1.5)
    }
   })
  },1,.76)
 }
}
function drawEscort(d){
 shade(d.x,d.y+12,55,23)
 under(d.x,d.y,d.rot,()=>{
  const fleet=S.level>=4
  for(let z of [-1,1])under(0,0,0,()=>{
   poly(fleet?'M-37 -36L12 -14 30 -3 -25 -4 -11 -15Z':'M-39 -9L-16 -32 8 -33 31 -7 20 -2 -24 -6Z',fleet?chrome6(0,-34,0,0):brass6(0,-34,0,0),'#181326',2)
   line(-24,-9,-58,-9,grad(-24,0,-58,0,fleet?'#a99aff':'#ffaf28','#5f60ff00'),6)
   bolt(-7,-19,2.7)
  },1,z)
  poly('M-23 0L-10 -13 25 -9 43 0 25 9 -10 13Z',steel6(0,-12,0,12))
  poly('M-13 0L7 -7 28 0 7 7Z','#1c1226')
  light(13,0,d.hit>0||d.fire<.36?39:17,'#ff4217')
  line(7,0,24,0,'#ffedbd',2)
 })
}
function nullwardenBossArt(){
 const f=b.phase>=2?'#e767ff':'#8b6dff',t=S.t
 shade(b.x,b.y+48,250,110,.8);under(b.x,b.y,0,()=>{circle(0,0,112,'#120b2a','#2d185a',3);circle(0,0,72,'#211044',f,3);circle(0,0,34,'#050611',f,2);for(let i=0;i<8;i++)under(0,0,t*.7+i*PI/4,()=>poly('M-7 -118L7 -118 20 -72 0 -56Z',f,'#32165c',2));light(0,0,48,f)},1,.9)
 for(const n of b.nodes||[])if(n.alive){circle(n.x,n.y,34,'#170b32',f,3);circle(n.x,n.y,12,f);txt('锚',n.x,n.y+6,13,'#fff','center')}
 for(const m of b.mirrors||[]){circle(m.x,m.y,54,'#8b6dff44',2);circle(m.x,m.y,28,'#d58cff',2);line(m.x-22,m.y-22,m.x+22,m.y+22,'#f5dcff',2)}
 if(b.riftPulse>0){const r=82+230*(1-b.riftPulse/1.15);circle(b.x,b.y,r,'#d58cff88',5);circle(b.x,b.y,r+18,'#8b6dff55',2)}
}function drawNewBoss(){
 if(b.segments)centipedeBossArt();else if(b.kind==='nullwarden')nullwardenBossArt();else judgmentBossArt()
 for(const d of b.escorts)if(d.age>=0)drawEscort(d)
}
function drawNewFinale(){
 if(b.segments&&!sprites.pod)makeCrawler()
 if(!b.segments&&!sprites.bridge)makeJudgment()
 const f=S.finale
 if(!f||f.time>=CORE_BURST){
  shade(b.x,b.y,256,131,.9)
  under(b.x,b.y,0,()=>{
   c.globalAlpha=.6
   for(let i=0;i<9;i++)under(0,0,i*2.43,()=>{
    if(b.segments)stamp('spine',122+i*5,0,.7)
    else stamp('wing',143+i*6,0,.38)
    light(95+i*10,0,29,b.segments?'#ff6920':'#9662fc')
   })
  },1,.72);return
 }
 const k=ease(f.time/CORE_BURST),color=b.segments?'#ff7514':'#ac54ff'
 drawNewBoss()
 c.save();c.globalCompositeOperation='lighter'
 under(b.x,b.y,0,()=>{
  if(!b.segments)for(let i=0;i<4;i++)circle(0,0,33+(1-k)*(250+60*i),'#99dfff88',4)
  for(let i=0;i<13;i++)under(0,0,i*2.09+f.time*.3,()=>{
   const r=k*(160+93*sin(i*13))
   poly('M0 -7L'+r+' 0 0 7Z',color+'88',null);line(0,0,r,0,'#fffce6',1.6)
  })
  flare(0,0,60+109*k,color)
 })
 c.restore()
}
function v6HazardsArt(){
 for(const h of S.hazards)under(h.x,h.y,h.a,()=>{
  const t=h.age-h.warning,k=clamp(h.age/h.warning),w=h.half
  if(t<0){
   const sweep=h.type==='sweep'
   rect(-1900,-w,3800,2*w,'rgba(255,102,14,'+(.095+.2*k)+')')
   for(let z of [-1,1]){
    line(-1900,z*w,1900,z*w,'#39151a',5);line(-1900,z*w,1900,z*w,'#ffae45',2.4)
    line(-1900,z*(w+23*(1-k)),1900,z*(w+23*(1-k)),'#ffeaab',1.4)
   }
   for(let i=-1880+(S.t*88)%90;i<1880;i+=90){
    if(sweep)for(let z of [-1,1]){
     line(i,w*z,i+9,(w-10)*z,'#211823',9)
     line(i+11,w*z,i+20,(w-10)*z,'#ffce6d',8)
    }
    else for(let z of [-1,1])line(i,z*12,i+13,0,'#ffdc81',2.2)
   }
   c.setLineDash([24,11]);line(-1900,0,1900,0,'#fff1ac',1.8);c.setLineDash([])
   if(!sweep){circle(0,0,38+34*(1-k),'#ffcc73',2);circle(0,0,25,'#ffea99',1.6)}
  }else{
   const decay=1-clamp((t-h.live)/h.fade)
   c.globalCompositeOperation='lighter';c.globalAlpha=decay
   for(const [size,color] of [[w*4,'#ff540c42'],[w*2,'#ff591f'],[w,'#ffc566'],[9,'white']])line(-1900,0,1900,0,color,size*decay)
  }
 })
}





