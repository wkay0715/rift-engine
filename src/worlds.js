// One lazy 1600 × 900 background per sector. Keep thousands of tiny pieces,
// panel seams and surface scratches out of the animation loop.
const worlds={}
function worldLayer(drawLayer){
 const image=document.createElement('canvas'),screen=c
 image.width=W;image.height=H
 c=image.getContext('2d')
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
function v6Backdrop(level){
 const city=level===3
 if(!worlds[level])worlds[level]=worldLayer(city?desertBackdrop:fleetBackdrop)
 c.drawImage(worlds[level],0,0)
 const t=S.t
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
