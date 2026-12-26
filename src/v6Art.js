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
// The Warden faces the camera. Cache the engraved surfaces, then hinge the
// individual blades, fists, visor and counter-rotating dials around the heart.
function wardenGold(x,y,X,Y){
 return grad(x,y,X,Y,'#6a3322','#cf823d','#fff7b8','#ffcd61','#ad5e29','#f5bf63','#5d322d')
}
function wardenSteel(x,y,X,Y){
 return grad(x,y,X,Y,'#161124','#544473','#2c274d','#110f23','#433858','#756a99','#241935')
}
function wardenSides(fn){
 for(const s of [-1,1])under(0,0,0,()=>fn(s),s,1)
}
function forgeWarden(){
 const rand=prng(7501),gold=wardenGold,metal=wardenSteel
 cache('nwDial',426,()=>{
  for(const [r,w,color] of [[172,21,'#0f0b23'],[172,16,gold(-144,-136,133,142)],
    [171,12,'#27182c'],[184,1.6,'#fada97'],[150,2,'#ce9341'],[144,1,'#fdedac']])circle(0,0,r,color,w)
  for(let i=0;i<96;i++)under(0,0,i*TAU/96,()=>{
   if(i%8===0){
    poly('M0 -208L10 -175 7 -160 0 -142 -7 -160 -10 -175Z',gold(-8,-166,9,-168),'#20102a',2)
    poly('M0 -192L5 -171 0 -158 -5 -171Z','#320b4e','#fff6c8',1.3)
    line(0,-182,0,-165,'#f7d3ff',2)
    for(const s of [-1,1])bolt(s*13,-171,2.1)
   }else{
    rect(-1,-177,2,i%2?5:11,'#efb56a')
    if(i%8===4){
     circle(0,0,157,'#624687',6,-1.729,-1.412)
     circle(0,0,157,'#d4b9ff',2,-1.729,-1.412)
     poly('M-9 -161H9L4 -153 0 -146 -4 -153Z','#ffd788','#642f1d')
    }
   }
  })
 })
 cache('nwBlade',212,()=>{
  // Centre the long wing blade on its texture, 65 units out from the hinge.
  c.translate(-65,0)
  const path='M-24 10L-11 -14 34 -29 73 -31 163 -46 124 -13 66 12 20 24Z'
  under(0,5,0,()=>poly(path,'#170f25','#060510',4))
  const mask=poly(path,metal(41,-34,54,18),'#f0b96e',1.7)
  c.save();c.clip(mask)
  poly('M-16 -10L60 -37 168 -49 106 -24 56 -22 24 0Z',gold(0,-21,144,-37),'#2b1821',2)
  poly('M22 -5L66 -21 145 -38 98 -17 62 -13 36 0Z','#100c22','#9b7cb8')
  poly('M39 -9L145 -39 92 -19Z','#d1a0ff',null)
  line(44,-10,114,-30,'#fff7ed',1.7)
  poly('M22 23L53 4 92 -9 162 -43 132 -7 59 22Z',gold(63,0,71,19))
  for(let j=0;j<6;j++){
   line(j*8+19,6-j*2,j*8+14,15-j*2,'#090819',5)
   line(j*8+20,6-j*2,j*8+16,13-j*2,'#9c91b9',1.2)
  }
  scratch(rand,-20,-44,180,68,176,'#fdd5b633')
  c.restore()
  poly('M-18 0L-4 -15 36 -24 16 6 1 19Z',chrome6(-5,-18,15,18),'#251937',2)
  bolt(0,0,7);bolt(21,-15,2.6)
 })
 cache('nwGauntlet',136,()=>{
  const path='M-50 -8L-29 -40 13 -49 45 -28 58 4 38 47 7 35 -20 47 -45 20Z'
  under(0,7,0,()=>poly(path,'#110b22','#06030d',4))
  poly(path,metal(14,-41,-17,31),'#e2aa56',2)
  poly('M-47 -9L-16 -39 10 -42 33 -27 -11 -23 -33 14Z',chrome6(0,-36,6,8),'#171122',2)
  poly('M14 -47L50 -30 61 0 43 33 29 16 33 -13Z',gold(20,-41,58,11),'#181125',2)
  poly('M-24 16L-4 31 23 14 14 43 -10 54Z',gold(-16,33,19,32))
  for(let i=0;i<3;i++)line(42+i,-14+i*9,51+i,-9+i*9,'#3f202b',4)
  circle(0,-4,25,'#0c0d20');circle(0,-4,21,gold(-13,-20,17,14),4)
  poly('M0 -22L13 -5 0 14 -13 -5Z','#813feb','#fde3ff',2)
  line(0,-16,0,6,'#ffffff',3);bolt(-28,10,4);bolt(32,18)
 })
 cache('nwTalon',124,()=>{
  c.translate(0,-35)
  poly('M-14 0L-7 -17 12 -10 16 24 6 59 -36 90 -12 49 -7 23Z',metal(-16,18,12,25),'#0c091d',3)
  poly('M9 -7L19 22 6 60 -36 90 -6 54 5 21Z',gold(0,15,12,48),'#ffdb95',1)
  line(-6,22,-12,49,'#cb89ff',3);line(-12,49,-33,86,'#fff9ff',1.5)
  bolt(0,0,7)
 })
 cache('nwTorso',350,()=>{
  poly('M-109 -69L-35 -91H35L109 -69 80 51 0 137 -80 51Z',metal(-68,-60,69,49),'#07091a',5)
  wardenSides(()=>{
   for(let i=0;i<4;i++)under(0,21*i-24,0,()=>{
    poly('M24 20L74 -1 100 -34 87 13 62 36 22 41Z',gold(64,4,78,34),'#130d29',2.5)
    line(50,29,77,13,'#4c2b30',3)
   },1-.059*i,1)
   const panel='M9 82L54 52 80 36 66 97 22 151 21 110Z'
   poly(panel,metal(23,73,60,111),'#f0b36b',2)
   poly('M27 91L65 61 55 96 26 137 41 96Z',gold(28,88,54,108))
   line(41,95,31,124,'#f5ddff',2);bolt(58,75,3.7)
  })
  poly('M0 168L-29 91 0 54 29 91Z',gold(-24,93,19,89),'#190b21',3)
  poly('M0 146L-15 92 0 72 15 92Z','#221534','#fff5cb',1.3)
  poly('M0 124L-7 92 0 80 7 92Z','#dcb5ff',null)
  for(const [r,f] of [[76,'#0c0b1e'],[71,gold(-53,-57,44,65)],[64,'#100a26'],[54,metal(-42,-48,53,28)],[46,'#180632']])circle(0,0,r,f)
  for(let i=0;i<32;i++)under(0,0,i*PI/16,()=>{
   rect(-4,-65,8,11,i%2?'#635771':'#a598b3')
   rect(-2,-64,4,7,'#201732')
   if(i%4===0)bolt(0,-68,2.8)
  })
 })
 forgeWardenCrown(rand)
}
function forgeWardenCrown(rand){
 const gold=wardenGold,metal=wardenSteel
 cache('nwMask',218,()=>{
  const mask='M-48 -21L-28 -42H28L48 -21 37 23 0 52 -37 23Z'
  under(0,6,0,()=>poly(mask,'#130a19','#090717',6))
  poly(mask,metal(-27,-38,27,29),'#db974a',1.8)
  wardenSides(()=>{
   // A pronounced swept brow leaves the hot eye slit recessed in shadow.
   poly('M11 -21L35 -41 70 -77 65 -42 91 -53 69 -17 44 3 24 8Z',gold(41,-69,65,-16),'#21182d',2.4)
   poly('M22 -16L60 -59 49 -23 74 -38 46 -8Z','#45212e',null)
   line(36,-27,63,-61,'#fff6bd',2)
   poly('M0 -8L16 -30 55 -15 32 6 8 19Z','#0a0718','#9b6255')
   poly('M3 -8L30 -28 61 -28 41 -13 11 1Z',gold(8,-26,21,-3),'#2f1831',2)
   poly('M7 4L43 -9 26 6 14 11Z','#bb68ff','#c494ff',1)
   line(12,5,32,-3,'#fffdff',3)
   poly('M12 15L32 5 55 -14 45 24 48 41 23 26 8 40Z',gold(12,8,47,31),'#1d1023',2)
   poly('M26 17L48 -3 38 20 41 31Z','#783f33',null)
   line(40,9,36,20,'#ffdb88',2)
   line(10,27,24,16,'#452334',3)
   bolt(43,-17,3)
  })
  poly('M0 -101L10 -47 29 -31 13 -5 0 21 -13 -5 -29 -31 -10 -47Z',gold(-19,-38,26,-24),'#321b24',2.3)
  poly('M0 -98L0 -47 -18 -29 0 12 -13 -7 -28 -31 -10 -47Z','#fff5bf',null)
  poly('M0 -60L13 -29 0 0 -13 -29Z','#2a1636','#ffdd81',1.6)
  poly('M0 -49L7 -29 0 -8 -7 -29Z','#c48cff','#fff6ff',1.7)
  poly('M0 8L11 24 0 52 -11 24Z',gold(-8,32,9,31),'#211027',2)
  line(0,13,0,39,'#fff6c1',1.5)
  c.save();c.clip(new Path2D(mask));scratch(rand,-50,-41,100,87,133);c.restore()
 })
 cache('nwPauldron',202,()=>{
  const plate='M-54 -10L-21 -30 18 -36 92 -58 74 -7 50 -6 37 22 8 42 -28 20Z'
  under(0,9,0,()=>poly(plate,'#251630','#0b0817',4))
  const mask=poly(plate,gold(-10,-37,20,29),'#2e1931',2)
  c.save();c.clip(mask)
  poly('M-36 -6L-15 -21 21 -26 86 -49 55 -22 25 -8 10 30Z',metal(2,-23,12,11),'#ffe9b9',2)
  poly('M-9 -6L6 -16 55 -31 25 -12 5 9Z','#170e21','#946d7b',1.3)
  line(6,-8,40,-24,'#dcbeff',3)
  for(let i=0;i<4;i++)line(-31+i*9,6+i*4,-24+i*9,-1+i*4,'#311923',4)
  poly('M11 36L28 -5 77 -35 68 -6 48 -5 40 18Z',chrome6(38,-21,56,3),'#392634',1.5)
  line(27,12,54,-12,'#fff7e1',2)
  scratch(rand,-55,-47,140,85,120);c.restore()
  bolt(-26,-12,4);bolt(13,20)
 })
 cache('nwAnchor',110,()=>{
  poly('M0 -49L22 -17 20 22 0 48 -20 22 -22 -17Z',gold(-22,0,20,0),'#0a0412',3)
  poly('M0 -38L18 -12 10 20 0 35 -10 20 -18 -12Z','#22122b','#ffdcac',1.8)
  wardenSides(()=>{
   poly('M13 -9L35 -28 29 1 37 20 22 15 10 28Z',metal(17,-14,33,9),'#fecc83',2)
   line(23,-7,29,-15,'#fff6dc',2)
  })
  poly('M0 -24L13 0 0 25 -13 0Z','#ffac2a','#ffeba6',2)
  poly('M0 -19L5 0 0 19 -6 0Z','#fffcdf',null)
 })
}
function wardenIris(t,unfold,collapse){
 const weak=b.exposed>0,charge=b.charge,hot=weak?'#ffba41':b.phase===3?'#f046e6':'#9d4aff'
 const pulse=1+.048*sin(t*7)+.12*charge-.08*b.kick
 const size=(.77+.14*unfold+(weak?.23:0))*pulse*(1-collapse*.68)
 under(0,0,0,()=>{
  light(0,0,95,hot)
  for(let i=0;i<8;i++)under(0,0,b.fan*.56+i*PI/4,()=>{
   poly('M-17 -46L6 -53 20 -40 4 -24 -11 -22 2 -37Z','#371156','#cfb2ff',1.3)
   line(-15,-45,3,-50,'#fff1ff',2)
   circle(0,0,36,hot,4,-.76,-.17)
  })
  // A white, faceted heart, with alternating light and dark crystal planes.
  poly('M0 -41L30 -4 22 17 0 43 -22 17 -30 -4Z','#240d4b','#fff5ff',2.3)
  poly('M0 -40L28 -3 0 8 -27 -3Z','#dba0ff',null)
  poly('M0 40L27 -3 0 8 -26 -3Z',hot,null)
  poly('M0 -40L15 -3 0 39 -15 -3Z','#fffaff',null)
  line(0,-34,0,36,'#fffaff',4)
  flare(0,-3,41+23*charge,hot)
 },size,size)
 if(weak||b.hit>0){
  c.save();c.globalCompositeOperation='lighter'
  if(weak)for(let i=0;i<4;i++)under(0,0,i*PI/2-t*.47,()=>{
   circle(0,0,76,'#ffed8e',2,.08,1.47)
   poly('M62 0L81 -7 81 7Z','#fff6b0','#ffbd61')
  })
  if(b.hit>0){c.globalAlpha=clamp(b.hit*9);light(0,0,121,'#ffeacc')}
  c.restore()
 }
}
// The glass vanes unfold behind the metal blades only in the last phase.
// Their tapered tips distinguish them from playable ring gaps and lane warnings.
function wardenAscension(t,k){
 if(k<=0)return
 c.save()
 c.globalAlpha*=k
 const hot=b.exposed>0?'#ffce63':'#eb86ff'
 under(0,-19,-.175*t,()=>{
  for(let i=0;i<12;i++)under(0,0,i*PI/6,()=>{
   circle(0,0,203,'#140d25',8,.045,.478)
   circle(0,0,207,'#ffdd96ad',2,.045,.478)
   circle(0,0,197,'#ffd5ab8a',1,.1,.423)
   poly('M192 0L206 -6 219 0 206 6Z','#412245','#ffd785',1.3)
   line(201,0,212,0,hot,2)
  })
 },k,k*.92)
 wardenSides(()=>{
  for(let j=0;j<3;j++){
   const lift=.042*sin(t*3.2+j*.72),a=-.79+j*.395+lift+.42*(1-k)
   const length=k*(1.05-j*.105+.036*cos(t*3+j))
   under(130,-45+16*j,a,()=>{
    const f=grad(4,0,228,0,'#2d1854','#803bcc','#da7bffab','#da7bff12')
    poly('M-23 -15L47 -19 220 -67 142 -9 92 -6 61 10 -10 17Z',f,'#311743',3)
    poly('M29 -3L220 -67 141 -18 62 1Z',grad(47,-7,219,-64,hot,'#ffedff','#e4afff24'),null)
    poly('M86 -26L128 -45 227 -77 142 -45Z',wardenGold(93,-37,132,-44),'#392141',1)
    line(54,7,137,-12,hot,1.65)
    line(137,-12,191,-46,'#fff2e9',1.3)
    const x=92+(t*84+31*j)%106
    light(x,16-.37*x,12,hot)
   },length,1)
  }
 })
 c.restore()
}
function wardenIdol(){
 const t=S.t,f=S.finale,settle=S.scene==='entry'?ease((S.stageTime-.55)/.81):1
 const collapse=f?ease((f.time-1)/.64):0
 const unfold=b.phase===1?0:b.phase-2+b.open
 const flex=.5+.5*sin(t*2.47),breath=sin(t*2)*4
 const intact=i=>!f||f.step<=i
 shade(b.x+19,b.y+81,346,170,.93)
 under(b.x,b.y,0,()=>{
  if(b.phase===3)wardenAscension(t,b.open*(f?1-ease(f.time/.72):1))
  under(0,-15,0,()=>{
   light(0,0,237,'#632f9c')
   const size=(.92+.055*unfold)*(.69+.31*settle)*(1-.86*collapse)
   under(0,0,.09*b.fan,()=>stamp('nwDial'),size,size)
   for(let i=0;i<6;i++)under(0,0,i*PI/3-b.fan*.135,()=>{
    circle(0,0,130*size,'#efdca6a6',2,.06,.92)
    circle(0,0,124*size,'#ca8eff',2,.15,.46)
    rect(129*size,-3,8,6,'#ffdf8e')
   })
  },1,.89)
  // Fracture order matches rollWardenFinale, lower right then clockwise.
  wardenSides(s=>{
   const top=intact(s>0?3:2),hand=intact(s>0?0:1)
   const spread=18*unfold+10*flex-35*(1-settle),x=95+spread,arm=37+spread*.71-b.kick*6
   if(top){
    for(let i=2;i>=0;i--){
     const a=-.61+i*.34+(i-1)*.092*unfold-.29*(1-settle)+.053*sin(t*2.1+i)-b.charge*.085
     under(x-24,-48+i*21+breath,a,()=>{
      const k=.94+.083*unfold-i*.057
      stamp('nwBlade',65*k,0,k)
     })
    }
    piston(33,-31,x,-54+breath,18)
    under(x,-55+breath-8*unfold,-.078*unfold+b.kick*.12,()=>stamp('nwPauldron'))
   }
   if(hand){
    piston(53,-9,x+22,arm,22);piston(64,-28,x+30,arm-12,10)
    under(x+20,arm+breath,.24-.28*unfold+.12*flex,()=>{
     for(let i=0;i<3;i++)under(-20+24*i,21+(i===1?11:0),.39-i*.33+(1-i)*.13*unfold-.18*b.charge,()=>{
      stamp('nwTalon',0,35)
     })
     stamp('nwGauntlet')
     flare(0,-4,17+18*b.charge,'#ad65ff')
    })
   }
  })
  stamp('nwTorso')
  const lift=breath*.48-94-9*unfold+9*b.kick
  under(0,lift,0,()=>{
   stamp('nwMask')
   for(let s of [-1,1])flare(20*s,1,14+7*b.charge,'#d767ff')
   flare(0,-30,17+7*flex,'#aa48ff')
  })
  wardenIris(t,unfold,collapse)
 })
}
function wardenAnchor(q){
 const t=S.t,focus=b.priority===q
 shade(q.x,q.y+10,68,48)
 under(q.x,q.y,.115*sin(q.a*3),()=>{
  stamp('nwAnchor')
  flare(0,0,q.hit>0?61:focus?31:20,'#ffae38')
  if(q!==b.priority&&q.hp<q.max){
   line(-23,48,23,48,'#1d0a1b',6)
   line(-22,48,-22+44*q.hp/q.max,48,'#ffcb64',3)
  }
  for(let z of [-1,1])under(0,0,0,()=>{
   const x=39+sin(t*4+q.i)*3
   line(x,-8,x+4,0,'#fff4b2',2);line(x+4,0,x,8,'#fff4b2',2)
  },z,1)
 })
}
function wardenMirror(m){
 const t=S.t,s=m.side||1,active=m.fire<=.52
 const power=clamp(1-m.fire/.52)
 shade(m.x,m.y+26,88,40)
 under(m.x,m.y,0,()=>{
  if(active)under(0,0,m.aim,()=>{
   const r=125+power*56
   for(let i=-2;i<=2;i++)under(0,0,i*.18,()=>{
    line(32,0,r,0,grad(32,0,r,0,'#ff8d6b','#ff6c6588','#ff324600'),2)
    line(38,0,56,0,'#ffd597',3)
   })
  })
  c.globalAlpha*=min(1,m.life*4)
  light(0,0,83,'#af43e9')
  under(0,-6,.06*sin(t*4+s),()=>{
   wardenSides(()=>{
    under(27,-2,-.18-.1*power,()=>stamp('nwBlade',23,0,.36))
    poly('M8 13L41 5 30 29 0 48Z','#5a207c','#e9bbff',1.8)
   })
   stamp('nwMask',0,-1,.55)
   c.globalCompositeOperation='lighter'
   for(let j=0;j<9;j++){
    const u=(j*11+t*41)%98-49
    const w=49-abs(u)*.65
    line(-w,u,w,u,'#eabaff75',1.4)
   }
  })
  flare(0,-4,m.hit>0?64:17+power*32,active?'#ff5021':'#d264ff')
 })
}
// Match riftContains() exactly. Leave both gaps physically empty and keep
// the mint guide visible even when the incoming front is still off screen.
function wardenPulse(){
 const r=b.riftRadius,arc=b.riftArc,warn=b.riftWarn>0,dir=b.riftSpeed<0?-1:1
 const t=S.t,pulse=.5+.5*cos(t*13)
 under(b.riftX,b.riftY,0,()=>{
  for(let half=0;half<2;half++)under(0,0,b.riftGap+PI*half,()=>{
   const end=PI-arc
   c.save()
   c.beginPath();c.arc(0,0,1240,-arc,arc);c.arc(0,0,101,arc,-arc,true);c.closePath()
   c.fillStyle=warn?'#24fdc720':'#29fad111';c.fill();c.restore()
   for(const z of [-1,1])under(0,0,z*arc,()=>{
    c.setLineDash([15,9]);line(98,0,1210,0,'#6fffd9a6',1.8);c.setLineDash([])
    line(r-14,0,r+14,0,'#bbffe9',5)
    light(r,0,24,'#60ffdb')
   })
   const g=warn?206:clamp(r,134,890)
   for(let i=0;i<2;i++)under(g+dir*(i*21+(t*63)%21),0,0,()=>{
    line(-7,-13,4,0,'#78ffe4',3);line(4,0,-7,13,'#78ffe4',3)
   },dir,1)
   if(warn){
    // The broken secondary arc previews motion, never a second damage band.
    for(let j=0;j<3;j++){
     const u=(t*1.8+j/3)%1
     c.save();c.globalAlpha=(1-u)*.76
     c.setLineDash([24,14]);circle(0,0,dir>0?99+271*u:434-288*u,'#fd94ff',3,arc,end)
     c.restore()
    }
    circle(0,0,r,'#cf59ff44',24,arc,end)
    circle(0,0,r,'#f5b3ff',2+2*pulse,arc,end)
   }else{
    circle(0,0,r,'#5510857a',35,arc,end)
    circle(0,0,r,'#8f1bccb0',24,arc,end)
    circle(0,0,r-dir*11,'#bd6aff',2,arc,end)
    circle(0,0,r+dir*6,'#ef6cff',11,arc,end)
    circle(0,0,r+dir*6,'#fff5ff',4,arc,end)
    c.setLineDash([26,9]);circle(0,0,r-dir*4,'#f5baff',2,arc,end);c.setLineDash([])
   }
  })
 },1,.79)
}
function nullwardenBossArt(){
 if(!sprites.nwMask)forgeWarden()
 for(const q of b.nodes)if(q.alive){
  line(b.x,b.y,q.x,q.y,'#200b37',6)
  line(b.x,b.y,q.x,q.y,'#cb75ff',2)
  const k=(S.t*1.4+q.i*.21)%1
  line(lerp(q.x,b.x,k),lerp(q.y,b.y,k),lerp(q.x,b.x,k+.08),lerp(q.y,b.y,k+.08),'#ffe1ff',3)
 }
 wardenIdol()
 for(const q of b.nodes)if(q.alive)wardenAnchor(q)
 for(const m of b.mirrors)wardenMirror(m)
 if(b.riftPulse>0)wardenPulse()
}
function drawNewBoss(){
 if(b.segments)centipedeBossArt();else if(b.kind==='nullwarden')nullwardenBossArt();else judgmentBossArt()
 for(const d of b.escorts)if(d.age>=0)drawEscort(d)
}
function wardenFinaleArt(){
 if(!sprites.nwMask)forgeWarden()
 const t=S.finale?.time??2.95,elapsed=t-CORE_BURST
 if(elapsed<0){
  wardenIdol()
  const k=ease(t/CORE_BURST)
  under(b.x,b.y,0,()=>{
   c.globalCompositeOperation='lighter'
   for(let i=0;i<12;i++)under(0,0,t*.37+i*PI/6,()=>{
    const r=65+((i*.68-t+3)%1)*205
    line(r*.46,0,r,0,i%2?'#fee097':'#c590ff',2.5*k+.2)
    line(0,0,r*.7,0,'#e9caff55',6*k+.2)
   })
   flare(0,0,31+87*k,'#ffafff')
  })
  return
 }
 const travel=1-pow(1-clamp(elapsed/1.3),2.5)
 shade(b.x,b.y+41,238,120,.8)
 under(b.x,b.y,0,()=>{
  // The crown shears in two. A torn, rotating halo remains around the void.
  const r=59+83*travel
  under(0,0,t*.16,()=>{
   for(let i=0;i<12;i++)under(0,0,i*PI/6,()=>{
    const dist=r*(i%2?1.16:.88)
    circle(0,0,dist,'#251620',9,0,.36)
    circle(0,0,dist,'#bf8755',2,0,.36)
    under(dist,0,elapsed*(i%3-1),()=>stamp(i%2?'nwTalon':'nwBlade',0,0,.26))
   })
  },1,.71)
  wardenSides(()=>{
   under(77*travel,-119+travel*159,travel*1.19,()=>{
    c.beginPath();c.rect(0,-112,115,220);c.clip()
    stamp('nwMask')
   })
  })
  const fade=1-ease(elapsed/1.29)
  c.globalAlpha=.35+.65*fade
  circle(0,0,57,'#040110');circle(0,0,59,'#f7b1fe',3)
  flare(0,0,22+88*fade,'#7f3ee3')
  line(-198*fade,0,198*fade,0,'#fff5ee',4*fade+.05)
 },1,.93)
}
function drawNewFinale(){
 if(b.kind==='nullwarden'){wardenFinaleArt();return}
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
  if(h.type==='rift'){
   if(t<0){
    rect(-1900,-w,3800,w*2,'rgba(224,46,147,'+(.09+.23*k)+')')
    for(const z of [-1,1]){
     line(-1900,z*w,1900,z*w,'#1e051e',5)
     line(-1900,z*w,1900,z*w,'#ff6ba4',2.6)
     line(-1900,z*w*(1-k),1900,z*w*(1-k),'#ffd3a5',1.3)
    }
    c.setLineDash([16,9]);line(-1900,0,1900,0,'#fee4eb',1.6);c.setLineDash([])
    for(let i=-1840;i<1900;i+=110)for(const z of [-1,1]){
     line(i-6,w*z,i,z*(w-7),'#ffda8e',2)
     line(i+6,w*z,i,z*(w-7),'#ffda8e',2)
    }
   }else{
    const decay=1-clamp((t-h.live)/h.fade)
    c.globalAlpha=decay
    for(const [width,color] of [[w*3,'#c6179970'],[w*2,'#fa3479'],[w,'#ffafce'],[7,'#ffffff']])
     line(-1900,0,1900,0,color,max(.05,width*decay))
   }
   return
  }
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





