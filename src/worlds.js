// One lazy 1600 × 900 background per sector. Keep thousands of tiny pieces,
// panel seams and surface scratches out of the animation loop.
const worlds={}
function worldLayer(drawLayer){
 const image=document.createElement('canvas'),screen=c
 image.width=W;image.height=H
 c=image.getContext('2d',{willReadFrequently:true})
 try{drawLayer()}finally{c=screen}
 return image
}
function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function flare(x,y,r,color){
 c.save();c.globalCompositeOperation='lighter';light(x,y,r,color)
 const strip=grad(x-r*1.7,0,x+r*1.7,0,color+'00',color,'#fffdef',color,color+'00')
 line(x-r*1.7,y,x+r*1.7,y,strip,1.5);c.restore()
}
function scratch(random,x,y,w,h,n,f='#fff0c926'){
 for(let i=0;i<n;i++){
  const u=random(x,x+w),v=random(y,y+h),l=i%17===0?random(3,25):random(.5,2.8)
  line(u,v,u+l,v+random(-2,2),i%3?f:'#06071540',random(.2,1.35))
 }
}
function machineTower(x,y,k,seed){
 under(x,y,0,()=>{
  const steel=grad(-42,0,44,0,'#332931','#6f5240','#c48451','#47332d','#281f25','#171921')
  rect(-18,-60,36,65,steel);rect(-43,-24,86,284,steel)
  for(let i=-1;i<2;i++){
   rect(i*22-4,-85-seed%26,9,96,steel);rect(i*22-7,-73-seed%26,14,5,'#d47c41')
  }
  for(let i=0;i<5;i++){
   const v=i*43-12
   rect(-51,v,102,12,'#211a22');rect(-52,v,104,3,'#cb8755')
   for(let j=0;j<5;j++)rect(-42+j*18,v+15,12,6,j===seed%5?'#ffb451':'#32252a')
   for(let z of [-1,1])line(z*42,v+12,z*22,v+43,'#342630',5)
  }
  for(let z of [-1,1]){
   line(z*33,-26,z*33,-65,'#513832',3)
   for(let w of [12,8,3])line(z*46,63,z*65,93,w===12?'#1a141c':w===8?'#80513c':'#efa059',w)
  }
  rect(-53,-32,106,7,'#201920');flare(-35,-36,17,'#ff561c')
 },k,k)
}
function desertSky(rand){
 rect(0,0,W,H,grad(0,0,0,269,'#653944','#d27246','#ffc175','#744332','#1d1820'))
 light(468,60,254,'#ffb238');circle(468,60,61,'#ffe7af')
 for(let l=0;l<3;l++){
  const y=70+l*26
  for(let i=0;i<50;i++){
   const x=i*35-60,h=rand(14,68)
   poly('M'+x+' '+(y+84)+'l16 -'+h+' 24 -18 12 -28 37 4 9 42 65 100Z',['#c06d49','#91503c','#653931'][l],null)
  }
  for(let j=0;j<75;j++){
   const x=rand(0,W),w=rand(7,37),v=rand(y-52,y+35)
   const color=['#994f3d','#6e3b33','#41272a'][l]
   rect(x,v,w,200,color);rect(x+w*.2,v-9,w*.6,12,color);rect(x+w*.4,v-27,2,27,color)
   for(let i=0;i<4;i++)rect(x+4,v+i*11+5,w-7,2,i===2?'#f2a7529a':'#1c161a78')
  }
  rect(0,0,W,242,grad(0,24,0,190,'#ffc67b00','#ff954c46'))
 }
 for(const [x,y,k] of [[36,84,1.48],[254,101,.73],[690,123,.6],[984,81,.82],[1290,88,.7],[1548,72,1.31]])machineTower(x,y,k,x)
 for(let j=0;j<6;j++){
  c.beginPath();c.moveTo(-15,18+j*6);c.quadraticCurveTo(184,127+j*7,260,63+j*4)
  c.moveTo(1288,48+j*3);c.quadraticCurveTo(1448,130+j*3,1559,4+j*8)
  c.strokeStyle='#281920be';c.lineWidth=j%3===0?3:1.1;c.stroke()
 }
 flare(494,90,50,'#ff9439');rect(0,0,W,214,grad(0,50,0,184,'#ffac6000','#e5854138'))
}
function desertBackdrop(){
 const rand=prng(8068)
 desertSky(rand)
 rect(0,146,W,754,grad(0,144,0,900,'#1d151c','#5c422f','#211d22','#0b0d18'))
 for(let i=0;i<520;i++){
  const x=rand(0,W),y=rand(162,907),k=rand(.2,1.5)
  under(x,y,rand(-2,2),()=>{
   poly('M-35 -12L-24 -27 19 -20 39 14 1 23 -31 11Z','#46312b','#160f18',3)
   line(-22,-25,17,-19,'#9b5934',3)
   if(i%6===0){circle(0,0,23,'#302126',6);circle(0,0,10,'#15131a')}
  },k,k)
 }
 const deck='M82 162L153 121H1447L1518 162 1580 755 1498 806H102L20 755Z'
 const plate=poly(deck,'#413131','#181219',22)
 poly(deck,null,'#bc8351',4)
 c.save();c.clip(plate)
 rect(0,120,W,720,grad(0,120,0,810,'#a47249','#655043','#584437','#49403a','#604638','#302932'))
 for(let i=0;i<8;i++)for(let j=-1;j<11;j++){
  const x=j*168+(i%2)*84,y=139+i*85
  under(x,y,0,()=>{
   poly('M1 7L9 0H157L167 9V77L158 84H9L1 78Z',rand()>.5?'#17132027':'#ffba6821','#20181ec7',2)
   line(10,2,157,2,'#ffd4986a',1.4);line(3,9,3,75,'#fad19736',1.3)
   for(let v of [11,155])for(let w of [10,74])bolt(v,w,2.1)
   if(rand()>.72)for(let h=0;h<8;h++)line(50+h*8,66,55+h*8,56,'#18121b97',3)
   if(rand()>.8)rect(22,10,35,4,'#ffc27642')
  })
 }
 // Grind marks, sand drifts, hot dust and patches of lying sunlight.
 for(let i=0;i<235;i++)under(rand(0,W),rand(128,838),rand(-.24,.14),()=>{
  c.globalAlpha=rand(.07,.39);light(0,0,rand(22,215),i%3?'#23191a':'#d99a59')
 },1,rand(.08,.68))
 for(let v of [298,628])under(800,v,-.032,()=>{
  rect(-880,-45,1760,90,'#1d171c')
  for(let z of [-1,1]){
   rect(-880,z*43-3,1760,6,'#815942');line(-860,z*43-3,860,z*43-3,'#d6995f',2)
   for(let x=-812;x<820;x+=48){bolt(x,z*43,2.8);line(x+9,z*33,x+39,z*33,'#ba7c41',1.25)}
  }
  rect(-860,-27,1720,54,grad(0,-27,0,27,'#17141b','#4b3931','#4e423d','#261c22'))
 })
 for(let x=92;x<1550;x+=69){
  for(let y of [129,780]){
   rect(x,y,65,14,'#241920')
   for(let j=0;j<3;j++)slant(x+j*20,y+1,11,12,'#d79746',null,8)
  }
 }
 for(let [x,y] of [[321,468],[1300,469]])under(x,y,0,()=>{
  c.globalAlpha=.22;c.fillStyle='#e6bc86';c.font='900 108px Arial';c.textAlign='center';c.fillText('03',0,34)
  for(let z of [-1,1])line(z*80,-31,z*80,29,'#ffda91',4)
 })
 scratch(rand,0,136,1600,689,16100)
 for(let j=0;j<132;j++){
  const x=rand(0,1600),y=rand(140,789),r=rand(8,80)
  line(x,y,x+r,y-r*.48,'#0d090f37',1.9)
 }
 rect(0,120,1600,695,grad(0,120,0,815,'#ffd07936','#42191906','#150e1d52'))
 c.restore()
 for(let z of [-1,1])under(800,0,0,()=>{
  for(let j=0;j<5;j++){
   const v=181+j*126,x=715+12*j
   under(x,v,-.094,()=>{
    rect(-17,-12,58,119,grad(-17,0,41,0,'#1c171e','#a26c43','#55403a','#231b21'))
    rect(-7,1,37,86,'#24191d');rect(1,6,9,73,'#ea7934')
    for(let h=0;h<8;h++)rect(-8,h*11+5,40,4,'#3e2b26')
    for(let v of [-5,96])bolt(5,v,4)
    flare(2,42,21,'#f66823')
   })
  }
 },z,1)
 for(let i=0;i<19;i++){
  const x=i*96-27
  rect(x,809,94,76,grad(0,808,0,880,'#c17b45','#604132','#221d23','#0f121a'))
  for(let j=0;j<7;j++)rect(x+8+j*12,830,7,32,'#14141b')
  if(i%4===0)flare(x+30,818,23,'#fc711e')
 }
 rect(0,0,W,H,grad(0,0,0,900,'#07091490','#09091a00','#130c1400','#0b08162e','#060915bd'))
}

function warship(x,y,a,k){
 under(x,y,a,()=>{
  for(let z of [-1,1])under(0,0,0,()=>{
   poly('M-158 0L-95 -13 -58 -13 22 -37 68 -39 113 -24 102 -6 23 0Z',grad(0,-36,0,-6,'#1b2e48','#7288ab','#293f67','#0b1229'),'#0a0d23',3)
   poly('M-61 -13L-2 -31 31 -32 6 -16Z','#172448','#b5bcd9',1)
   for(let j=0;j<8;j++)line(-7+j*10,-15,2+j*10,-27,'#131931',4)
   line(-120,-5,79,-9,'#83a9d9',1.6)
   line(101,-21,199,-21,grad(101,0,199,0,'#edfdff','#49b8ff99','#155aff00'),7)
   flare(105,-21,24,'#44baff')
  },1,z)
  poly('M-150 0L-97 -7 41 -10 67 0 39 10 -82 7Z',grad(0,-8,0,7,'#9fb8da','#364566','#10172d'))
  for(let j=0;j<12;j++)rect(-110+j*10,1,3,2,'#afedff')
 },k,k)
}
function fleetBackdrop(){
 const rand=prng(9118)
 rect(0,0,W,H,grad(0,0,1460,720,'#1e2d60','#060c22','#160e37','#05091c'))
 for(let i=0;i<122;i++){
  const x=rand(-120,1700),y=565-x*.36+rand(-126,131)
  under(x,y,-.39,()=>{c.globalAlpha=rand(.03,.26);light(0,0,rand(12,281),i%3?'#8e52ff':'#3472fe')},1,.36)
 }
 for(let i=0;i<2450;i++){
  const x=rand(0,1600),y=rand(0,900)
  if(i%181===0)flare(x,y,rand(4,16),'#8fa4fc')
  else rect(x,y,rand(.6,2),rand(.5,1.9),i%4?'#b3cbf58f':'#fcf7ff')
 }
 // Rim-lit planet. Cloud bands are cut to the planet in the cached sky.
 under(195,439,-.27,()=>{
  light(0,-220,440,'#215adf')
  for(let [w,color] of [[40,'#3983fc36'],[18,'#4691ff72'],[7,'#84deff'],[3,'#d2fbff']])circle(0,0,392,color,w)
  c.save();circle(0,0,390,grad(0,-394,-120,145,'#89c7ff','#436db1','#263773','#100e2a','#05091b'));c.clip()
  for(let i=0;i<1580;i++){
   const x=rand(-390,360),y=rand(-386,140)
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+26,y+rand(-6,3),x+rand(49,145),y+rand(-3,15))
   c.strokeStyle=i%4?'#b1ccfb1b':'#03103d32';c.lineWidth=rand(.5,5);c.stroke()
  }
  const g=c.createRadialGradient(-101,164,224,-101,164,552)
  g.addColorStop(0,'#040a1c');g.addColorStop(.71,'#04091acc');g.addColorStop(1,'#09134400')
  rect(-400,-400,800,800,g);c.restore()
 })
 flare(400,105,73,'#2e89ff')
 under(1320,112,.22,()=>{
  light(0,0,207,'#4643fa')
  for(let i=0;i<47;i++)under(0,0,i*TAU/47,()=>{
   rect(-11,-183,21,45,grad(0,-182,0,-138,'#646997','#181b43','#8d8ec6','#111d32'))
   rect(-8,-151,16,4,'#4ecbff')
   if(!(i%4)){rect(-16,-212,31,62,'#172344');rect(-10,-202,19,51,'#384974');rect(-6,-187,11,29,'#967bff')}
  })
  for(let r of [103,128,134,161,196])circle(0,0,r,'#829afa',r===134?4:1)
  circle(0,0,128,'#c0faff',3)
 },1,.83)
 for(const args of [[88,187,.22,.68],[253,70,.22,.37],[1455,203,-.3,.64],[1220,57,-.26,.33],[720,72,-.18,.45],[114,753,-.45,.83],[1470,793,.58,.86]])warship(...args)
 const deck='M114 314L350 100H1250L1486 314V586L1250 800H350L114 586Z'
 poly(deck,null,'#10152b',60);poly(deck,null,'#556689',45);poly(deck,null,'#0d122c',42)
 poly(deck,null,'#435a8d',20);poly(deck,null,'#7fe7ff',4)
 const field=poly(deck,grad(100,103,1421,820,'#192c50df','#142345ee','#131731df','#24234de6'),'#53638d',1.4)
 c.save();c.clip(field)
 // Steel and glass deck with an illuminated recessed iris.
 for(let j=-1;j<10;j++)for(let i=-1;i<12;i++){
  under(20+i*151+(j%2)*75,82+j*86,0,()=>{
   poly('M0 11L13 0H137L150 11V75L136 85H14L0 75Z',rand()>.5?'#6c8ab217':'#01071431','#04081995',2)
   line(13,1,136,1,'#acccff41',1.2)
   line(3,74,16,83,'#85b3ff77',1.4)
   for(let i=0;i<4;i++)rect(110+i*8,73,5,2,i===0?'#578db6':'#263b5b')
   for(let k of [12,138])circle(k,13,2,'#080b24')
  })
 }
 under(800,450,0,()=>{
  for(let r of [154,191,375,400,506,534,678]){
   circle(0,0,r,'#0a132b',7);circle(0,0,r+3,'#5f7fac99',2)
   for(let i=0;i<12;i++)circle(0,0,r,'#91c8ec85',2,i*PI/6+.17,i*PI/6+.27)
  }
  for(let k=0;k<96;k++)under(0,0,k*PI/48,()=>{
   line(379,0,k%6?386:396,0,'#92b0de6e',3)
   if(k%4===0){
    line(190,0,370,0,'#142040',2)
    poly('M403 -43L430 -46 484 -15 500 -14 500 14 484 15 430 46 403 43Z','#34426554','#536b9587',1)
    line(513,-3,516,27,'#77c8f5a1',2)
   }
  })
  circle(0,0,152,'#0c13299c')
  for(let i=0;i<16;i++)under(0,0,i*PI/8,()=>{
   poly('M-25 -143L25 -143 7 -70 -56 -105Z','#263b5f','#0d1638',2)
   line(-14,-136,15,-136,'#7b9dcd',2)
  })
  light(0,0,114,'#354fbd');circle(0,0,83,'#82b6fa9e',2)
  for(let r of [35,67,70])circle(0,0,r,'#7599d9c4',2)
 },1,.63)
 scratch(rand,65,80,1480,730,7200,'#7b92be21')
 c.restore()
 const pts=[[114,314],[350,100],[1250,100],[1486,314],[1486,586],[1250,800],[350,800],[114,586]]
 pts.forEach(([x,y],i)=>{
  const [X,Y]=pts[(i+1)%8],n=round(hypot(X-x,Y-y)/80)
  under(x,y,atan2(Y-y,X-x),()=>{
   for(let j=0;j<n;j++)under((j+.5)*hypot(X-x,Y-y)/n,0,0,()=>{
    poly('M-35 -28H35L31 -8 20 -1 -20 -1 -31 -8Z',grad(0,-30,0,-1,'#8498bb','#262d4c','#435177','#182040'))
    rect(-24,-20,48,7,'#080c24');rect(-21,-17,42,2,'#92ddff')
    if(j%3===0)flare(0,-16,21,'#247fff')
   })
  })
 })
 rect(0,0,W,H,grad(0,0,0,900,'#00011275','#00011500','#01092200','#01041773'))
}
// V. The sunken observatory. Project the limits of the playable deck onto
// the stone dais, leaving a small bevel outside the player's collision area.
const graveEdge=[[112,307],[352,98],[1248,98],[1488,307],[1488,593],[1248,802],[352,802],[112,593]]
const graveDeck='M'+graveEdge.map(([x,y])=>x+' '+y).join('L')+'Z'
const graveRifts=[[137,751,-.76],[1454,144,-.66]]

function graveSky(rand){
 rect(0,0,W,H,grad(0,0,W,H,'#070718','#261432','#151532','#0e0820'))
 for(const [x,y,a] of graveRifts)under(x,y,a,()=>{
  // Twin wounds in the sky. The dark chasm separates two turbulent banks.
  for(let j=0;j<136;j++)under(rand(-342,305),rand(-118,115),rand(-.22,.22),()=>{
   c.globalAlpha=rand(.04,.27)
   light(0,0,rand(43,240),j%4?'#934ddd':'#695cfa')
  },1,rand(.12,.62))
  const lip='M-372 33Q-197 0 -125 2L-76 -12 -9 -8 63 -21 108 -15 196 -22 232 -15 327 -32'
  for(const [w,color] of [[89,'#713ace42'],[38,'#bc6df554'],[22,'#e9c2ff8a'],[18,'#190d35'],[12,'#09051e']])
   poly(lip,null,color,w)
  for(let i=0;i<126;i++){
   const u=rand(-330,260),v=(i%2?1:-1)*rand(12,100)-u*.06
   c.beginPath();c.moveTo(u,v)
   c.quadraticCurveTo(u+rand(38,71),v+rand(-11,8),u+rand(82,230),v*.72-12)
   c.strokeStyle=i%6?'#d495ff24':'#17062155';c.lineWidth=rand(.4,2.5);c.stroke()
  }
  for(let i=0;i<76;i++){
   const u=rand(-310,291),v=rand(-112,92)
   under(u,v,rand(0,TAU),()=>{
    poly('M-4 -5L11 -8 3 4 -6 7Z','#100c22','#a892d858',.5)
    line(-4,-5,10,-8,'#e8ccf273')
   },rand(.18,1.75),rand(.2,1))
  }
 })
 for(let i=0;i<1540;i++){
  const x=rand(0,W),y=rand(0,H)
  if(i%109===0)flare(x,y,rand(3,9),'#d6abfb')
  else rect(x,y,rand(.45,1.7),rand(.6,1.6),i%3?'#c1b2ee7e':'#ffeeddd9')
 }
 // An eclipsed star, its broken equatorial ring and a smaller, cold moon.
 under(151,132,-.31,()=>{
  light(0,0,185,'#fc9543')
  for(let j=0;j<50;j++)under(0,0,rand(0,TAU),()=>{
   line(80,0,rand(85,130),2,'#ffcb824f',rand(.3,1.3))
  })
  for(const [w,tint] of [[20,'#ea685359'],[6,'#ffa562b8'],[2,'#ffe3ac']])circle(0,0,84,tint,w)
  circle(0,0,83,grad(-53,-83,38,96,'#4b2341','#100f25','#070718','#07071a'))
  under(0,0,0,()=>{
   for(let i=0;i<46;i++)if(i%9>0){
    const a=i*TAU/46
    circle(0,0,148,'#160e20',18,a,a+.125)
    circle(0,0,142,'#c88c68',3,a,a+.131)
    circle(0,0,154,'#625065',5,a,a+.126)
   }
   circle(0,0,167,'#eacda97a',1.6)
  },1,.31)
  circle(0,0,80,'#100b20',0,PI,TAU)
  flare(72,-42,23,'#f09b45')
 })
 under(1448,796,.44,()=>{
  light(0,0,218,'#563a99')
  circle(0,0,136,grad(-120,0,-62,88,'#bea6da','#644c83','#2d2149','#0b0b20'))
  c.save();c.clip()
  for(let i=0;i<130;i++){
   const x=rand(-149,138),y=rand(-147,48),r=rand(1,13)
   circle(x,y,r,'#0c0a222b');circle(x,y,r,'#e4e3fd24',1,.2,2.6)
  }
  c.restore();circle(0,0,136,'#c6abe4',2,PI,PI*1.72)
 })
}

function gravePillar(x,y,a,k){
 under(x,y,a,()=>{
  // Split obelisk in three planes, with sections hanging in the fissure.
  const basalt=grad(-36,0,36,0,'#846484','#2a2841','#17132e','#08071b')
  poly('M-43 77L-29 61 -27 -17 -7 -35 13 -19 30 -39 35 58 47 74 17 115 -22 104Z',basalt,'#090921',3)
  poly('M-26 -35L-29 -97 -3 -158 21 -111 30 -52 10 -34 -9 -48Z',basalt,'#110f27',2)
  poly('M-29 -97L-3 -158 -9 -48 -26 -35Z','#826078',null)
  poly('M35 58L30 -39 13 -19 13 73 23 93Z','#060615',null)
  poly('M-28 -19L-6 -37 13 -21 30 -41',null,'#be89ff',2.5)
  for(let v of [-96,37,70]){
   rect(-35,v,70,10,grad(-32,0,33,0,'#fbcd87','#775447','#36203c','#926346'))
   line(-31,v+2,20,v+2,'#ffe3a698')
   rect(-35,v+9,70,4,'#100d21')
  }
  poly('M-8 -7L0 -16 10 -7 1 20Z','#0f0c19','#c8905a',1.6)
  line(1,-8,1,8,'#ffe4ab',1.6)
  for(let z of [-1,1])line(z*17,3,z*17,34,'#ad8354',1)
  under(-8,-34,-.41,()=>{light(0,0,31,'#8557ea')},1,.43)
 },k,k)
}

function gravePavement(rand){
 const field=poly(graveDeck,grad(0,84,0,807,'#28233b','#16182e','#131327','#201931','#0b0c1e'),null)
 c.save();c.clip(field)
 // Staggered slate, beveled at the top. Hairline gold repairs, not attack lines.
 for(let row=-1;row<10;row++)for(let col=-1;col<10;col++){
  under(800+(col-4)*183+(row%2)*91.5,450+(row-4)*92,0,()=>{
   poly('M-90 -29L-57 -45H57L90 -29V29L57 45H-57L-90 29Z',rand()>.5?'#9676b115':'#04051328','#09091aa1',2)
   poly('M-89 18V-28L-56 -44H56L88 -28',null,'#c7a0e22b',1.3)
   const diamond='M90 29L124 46 90 63 56 46Z'
   poly(diamond,'#16162a','#80638947',1.2)
   if(rand()<.34)poly('M-90 -28L-41 -8 -12 -11 4 12 44 24 56 45',null,'#bf9d6842',1)
   if(rand()<.31)for(let v of [-1,1])line(v*69,-20,v*69,20,'#99819327',2)
  })
 }
 // Twin recessed star charts. Concentric diamonds and an eight-point compass
 // in low relief distinguish this platform from the fleet's metal launch pads.
 under(800,450,0,()=>{
  for(let r of [133,149,335,373,384,533,584]){
   const d='M0 -'+r+'L'+r+' 0 0 '+r+' -'+r+' 0Z'
   poly(d,null,'#0a0a1db8',r===373?19:8)
   poly(d,null,r===373?'#886a5966':'#9c90b145',2)
   if(r===373)for(let j=0;j<4;j++)under(0,0,j*PI/2,()=>{
    for(let i=1;i<30;i++){
     const u=i*r/30,z=i%5?2:5
     line(u-z,u-r+z,u+z,u-r-z,'#dcb58466',2)
    }
   })
  }
  for(let j=0;j<8;j++)under(0,0,j*PI/4,()=>{
   const len=j%2?193:302
   poly('M0 -'+len+'L46 -70 0 -32 -46 -70Z','#29233cba','#68556a88',2)
   poly('M0 -'+len+'L0 -32 46 -70Z','#12122aad',null)
   line(0,-len+33,0,-67,'#bfa27557',2)
   poly('M0 -111L7 -85 0 -75 -7 -85Z','#9276586b',null)
  })
  for(let r of [49,42,26])under(0,0,PI/4,()=>{
   rect(-r,-r,r*2,r*2,r===42?'#181526':'#72564657')
  })
 },1,.545)
 // Remnants of two buried gates at the far sides.
 for(let z of [-1,1])under(800,450,0,()=>{
  poly('M604 -210L462 -90 422 0 462 90 604 210',null,'#08081777',24)
  for(let v of [-1,1])under(0,0,0,()=>{
   poly('M611 -211L463 -88 424 0',null,'#b7a4bd38',2)
   for(let i=0;i<8;i++)under(490+i*16,-93-i*13,-.685,()=>{
    rect(-7,-8,14,18,'#382c426b');rect(-4,-2,8,4,'#ba996e4a')
   })
  },1,v)
  poly('M439 0L528 -44 617 0 528 44Z','#0b0c1e88','#78647e75',2)
  for(let x of [501,521,541])poly('M'+x+' -12l10 12 -10 12',null,'#ad87626c',3)
 },z,1)
 for(let i=0;i<85;i++)under(rand(118,1490),rand(115,788),rand(-.3,.4),()=>{
  c.globalAlpha=rand(.025,.15);light(0,0,rand(51,263),i%3?'#7761ad':'#d18b64')
 },1,rand(.13,.52))
 scratch(rand,116,98,1372,711,5300,'#b8a1e41a')
 rect(90,80,1420,750,grad(90,450,1500,450,'#140d27a8','#090b1e1a','#100f2211','#21152a71'))
 c.restore()
}

function graveBackdrop(){
 const rand=prng(50517)
 graveSky(rand)
 // The toppled colonnade sits *behind* the ledge, never inside the fight.
 for(const args of [
  [30,292,-.5,.86],[308,63,.44,.62],[1329,72,-.52,.56],
  [1566,285,.54,1.08],[1533,681,-.56,.67],[1268,867,.29,.69],
  [63,580,-.4,.87],[188,826,-.42,.84],[296,839,.31,.48]
 ])gravePillar(...args)
 for(let i=0;i<195;i++){
  const x=rand(-14,1610),y=rand(-16,923),r=rand(.08,.57)
  under(x,y,rand(0,TAU),()=>{
   poly('M-32 -34L-1 -44 21 -14 20 31 -8 46 -27 21Z','#0e0a1e','#070818',2)
   poly('M-32 -34L-1 -44 21 -14 -19 -10Z','#806684',null)
   poly('M-32 -34L-19 -10 -8 46 -27 21Z','#42344b',null)
  },r,r)
 }
 for(let j=6;j>0;j--)under(0,j*7,0,()=>poly(graveDeck,'#0c0c19',j%3?'#191228':'#69465f',9))
 poly(graveDeck,null,'#0d0c19',48)
 poly(graveDeck,null,'#6f5760',32)
 poly(graveDeck,null,'#1d1931',28)
 gravePavement(rand)
 // Follow each of the eight sides so the luminous lip marks the true edge.
 graveEdge.forEach(([x,y],i)=>{
  const [X,Y]=graveEdge[(i+1)%8],len=hypot(X-x,Y-y),n=round(len/69),d=len/n
  under(x,y,atan2(Y-y,X-x),()=>{
   for(let k=0;k<n;k++)under((k+.5)*d,0,0,()=>{
    poly('M-31 -17H31L28 -1 20 7H-20L-28 -1Z',grad(0,-17,0,7,'#856849','#4c3341','#22192d','#735865'),'#0e0b1c',2)
    rect(-25,-11,50,8,'#090b1a');rect(-19,-8,38,2,k%4?'#906a50':'#c69860')
    if(k%4===0)poly('M0 -20L10 -8 0 3 -10 -8Z','#6f4b5a','#ecbf79',1.5)
   },d/64,1)
   line(0,6,len,6,'#d3ad7ca8',1.6)
   line(0,10,len,10,'#87719880')
  })
 })
 rect(0,0,W,H,grad(0,0,0,92,'#05051add','#08091800'))
 rect(0,0,W,H,grad(0,814,0,900,'#09061700','#060619dc'))
}

let graveSkyMask
function graveMotion(t){
 // Only short glints and embers move. Both currents stay outside deckPoint.
 if(!graveSkyMask)graveSkyMask=new Path2D('M0 0H1600V900H0Z'+graveDeck)
 c.save();c.clip(graveSkyMask,'evenodd')
 for(const [x,y,a] of graveRifts)under(x,y,a,()=>{
  c.globalCompositeOperation='lighter'
  for(let i=0;i<19;i++){
   const u=(t*(39+i%5*9)+i*101)%487-244
   const v=(i%2?1:-1)*(19+i%4*5)-u*.063-7+sin(u*.03+t+i)*4
   const fade=1-sq(u/245)
   c.globalAlpha=fade*.53
   line(u-14,v+2,u,v,'#c78bff',.7+i%2)
   rect(u,v,2,1.6,'#ffe7c9')
  }
  c.globalAlpha=.3+.12*sin(t*1.56)
  light(6,-17,94,'#e28fff')
 },1,.84)
 c.restore()
 for(let i=0;i<46;i++){
  const x=48+(i*197)%1498+sin(i+t*.33)*15,y=810-((159*i+t*(9+i%8))%737)
  const s=sin(i+t*1.08)
  if(s>0)line(x,y,x+1.2,y-2.8,i%4?'#dfb47a6b':'#c6bbff70',s*1.42)
 }
}

function v6Backdrop(level){
 const city=level===3
 if(!worlds[level])worlds[level]=worldLayer(level===5?graveBackdrop:city?desertBackdrop:fleetBackdrop)
 c.drawImage(worlds[level],0,0)
 const t=S.t
 if(level===5){graveMotion(t);return}
 if(city){
  for(let z of [-1,1])under(800,463+165*z,-.032,()=>{
   for(let i=-13;i<=13;i++){
    const x=i*70+z*(t*42%70)
    line(x,-25,x,25,'#110f1688',3);line(x+2,-25,x+2,25,'#c395673b',1)
    for(let y of [-19,19])rect(x+6,y-2,57,4,'#16131c57')
    if(i%3===0)for(let y of [-1,1])line(x+29*z,12*y,x+44*z,0,'#e4b36266',5)
   }
  })
  for(let i=0;i<60;i++){
   const x=(t*(55+i%12*9)+i*499)%1710-50,y=i*173%900+sin(i+t*1.3)*6
   line(x,y,x+4+i%12,y-1,'#ffe18b78',i%5===0?2:1)
  }
 }else{
  under(800,450,0,()=>{
   for(let j=0;j<8;j++)circle(0,0,178,'#77baff60',2,t*.2+j*.785,t*.2+j*.785+.28)
  },1,.63)
  for(let i=0;i<12;i++){
   const x=1650-(i*219+t*47)%1750,y=(i%2?827:45)+sin(i+t*.6)*23
   line(x,y,x+49,y-4,grad(x,y,x+49,y,'#defbff','#7fc5ff00'),1.6)
  }
 }
}
