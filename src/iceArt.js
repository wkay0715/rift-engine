const frost='#83eeff',goldIce='#ffcc55'
function crystal(x,y,rot,r,h,tint=frost){
 under(x,y,rot,()=>{
  poly('M0 -65L21 -7 14 22 0 39 -18 13 -23 -7Z',grad(-20,-22,22,14,'#e9ffff','#63c7ee','#2564b5','#97effb'),tint,1.25)
  poly('M0 -65L-5 -12 -23 -7Z','#ecffffbb',null)
  poly('M0 -65L12 -8 -5 -12Z','#63bafb',null)
  poly('M12 -8L21 -7 14 22 0 39Z','#16387688',null)
  poly('M-5 -12L0 39 -18 13Z','#c1f8ffab',null)
  line(-5,-12,12,-8,'#efffff',1)
  line(-5,-12,0,39,tint,1.1)
 },r,h)
}
function makeIceArt(){
 let rnd=prng(9134)
 cache('floe',306,()=>{
  rnd=prng(9134)
  light(0,0,151,'#51acde')
  circle(0,0,140,'#5c9ac355')
  c.save();c.clip()
  for(let k=0;k<176;k++){
   const x=rnd(-141,141),y=rnd(-141,141),r=rnd(7,39)
   under(x,y,rnd(0,TAU),()=>poly('M0 -1L1 .7 -1.2 .36Z',k%2?'#b8edff24':'#13639a2e',null),r,r)
  }
  for(let i=0;i<13;i++)under(0,0,TAU*i/13,()=>{
   let x=rnd(-17,17),y=rnd(8,56)
   for(let j=0;j<10;j++){
    const X=x+rnd(-18,18),Y=y+rnd(9,25)
    line(x,y,X,Y,'#b1e8ff99',rnd(.6,1.8))
    if(j%3===1)line(X,Y,X+19,Y+18,'#ace5ff71',1)
    x=X;y=Y
   }
  })
  c.restore()
 })
 // Keep the etching stable across frames and separate it from Judgment's wings.
 const etching=new Path2D()
 for(let j=0;j<110;j++){
  const x=rnd(40,123),y=-x*.6+rnd(-15,7)
  etching.moveTo(x,y);etching.lineTo(x+rnd(1,6),y-1)
 }
 vectorPart('iceWing',()=>{
  c.translate(-165,19)
  const metal=grad(63,-116,136,30,'#dbfeff','#537891','#23304a','#10192a','#637789')
  poly('M6 16L28 -51 143 -102 299 -131 244 -33 132 16 70 57Z',metal,'#080f20',5)
  for(let i=0;i<6;i++)under(68+i*24,-18-i*9,-.55,()=>{
   poly('M-9 -39L8 -39 9 30 -9 27Z','#141a32','#475778')
   line(-5,-31,-5,21,'#4d81b4',2.5);line(2,-17,2,16,frost,3)
  })
  for(let j=0;j<4;j++){
   const x=41+j*52
   poly('M'+x+' '+(-32-j*20)+'l88 -52 71 -11 -36 36 -89 42Z',grad(x,-100,x+67,-11,'#617691','#effbff','#899db6','#25364b'),'#071023',2)
   line(x+15,-33-j*20,x+77,-69-j*20,'#fff',1.5)
   bolt(x+36,-35-j*20,3)
  }
  poly('M12 -34L112 -89 198 -102 116 -54 86 -9 44 28Z',grad(63,-88,119,11,'#eaffff','#6687aa','#132648','#bce1f6'),'#172338',3)
  poly('M81 -50L182 -99 119 -54 103 -29Z','#133656','#305b87')
  line(89,-48,141,-72,frost,4);line(88,-49,133,-70,'white',1.4)
  c.lineWidth=1;c.strokeStyle='#19274362';c.stroke(etching)
  for(let [x,y,a,w,h] of [[112,3,2.92,1.17,1.45],[166,-18,2.66,.99,1.55],[226,-51,2.42,.82,1.26],[276,-88,2.11,.58,1.21]])crystal(x,y,a,w,h)
 })
 vectorPart('icebody',()=>{
  const metal=grad(-116,-25,98,80,'#d8f5ff','#677fa8','#1e334f','#0e192c','#5884a2')
  poly('M0 -148L113 -78 121 19 73 99 0 147 -73 99 -121 19 -113 -78Z',metal,'#090f1b',6)
  for(let z of [-1,1])under(0,0,0,()=>{
   poly('M0 -146L63 -132 113 -85 99 -46 37 -74Z',grad(20,-140,56,-43,'#dff7ff','#5777a5','#254171','#0e243c'))
   poly('M17 -98L54 -109 105 -76 75 -82Z','#e5f8ff','#6a98af')
   poly('M39 66L133 13 142 75 34 108 0 160 12 87Z',grad(25,11,114,64,'#47729b','#10203d','#060d18','#5781a2'))
   poly('M75 47L142 -1 128 55 88 90 39 134 47 95Z',grad(78,34,113,103,'#baddec','#314f79','#ebf9ff','#558ab0'),'#071329',3)
   line(109,42,68,95,'#113350',9);line(109,42,68,95,frost,3)
   for(let y=0;y<4;y++)line(75+y*10,-37+y*10,95+y*8,-48+y*12,'#152942',5)
   bolt(108,59,4);bolt(74,-96,4)
  },z,1)
  for(let i=0;i<8;i++)under(0,0,i*PI/4,()=>{
   poly('M-34 -81L-27 -95 26 -95 34 -81 21 -57 -21 -57Z',metal,'#13233a',3)
   line(-19,-87,19,-87,'#112743',6);line(-15,-87,15,-87,'#70ddff',2.3)
  })
  poly('M0 -80L65 -34 72 19 0 102 -72 19 -65 -34Z','#04132b','#92c8e8',3)
 })
 vectorPart('icepod',()=>{
  poly('M-56 -32L-39 -40 38 -33 57 -13 51 24 25 46 -35 44 -57 16Z',grad(-37,-36,42,34,'#b5d4e4','#24334b','#081124','#416b95'),'#0b1122',3)
  circle(0,1,39,'#040d27');circle(0,0,34,'#456582',5)
  for(let j=0;j<8;j++)under(0,0,j*PI/4,()=>line(0,24,0,36,'#afedff',4))
  circle(0,0,17,'#58ccff');circle(0,0,11,'#faffff')
  bolt(41,-19,4);bolt(-39,22,4)
 })
}
function station(){
 paintPlate(iceImg,-8,-5,W+16,H+10)
 c.save();c.globalCompositeOperation='lighter'
 c.globalAlpha=.42+.15*sin(S.t*.73);light(91,39,251,'#2168dc')
 for(let j=0;j<8;j++){
  const x=356+(j%4)*265,y=j<4?47:851
  c.globalAlpha=.46+.32*sin(S.t*1.87+j)
  line(x,y,x+74,y,'#88ceff',2)
 }
 for(let i=0;i<92;i++){
  const x=(i*459.72+S.t*(14+i%47)+sin(i+S.t*.56)*34)%W,y=(i*78.624+S.t*(24+i%42))%H
  c.globalAlpha=.14+.29*sq(sin(S.t+i))
  line(x,y,x+1+i%4,y+2+i%4,'#c9edff',1+i%3*.55)
 }
 c.restore()
}
function frostModel(){
 const t=S.t,z=b.open,charge=b.charge
 shade(b.x,b.y+104,395,161,.85)
 c.save();c.translate(b.x,b.y);c.scale(.93,.85)
 const dying=S.finale?.time||0
 const flex=sin(t*2.24)*.065-.065*charge
 for(let sign of [-1,1])under(0,0,0,()=>{
  const off=41*z+dying*41
  for(let j=0;j<4;j++)crystal(53+j*41+off,-83-j*13+10*sin(t*2+j),.22+j*.18,.98-j*.12,1.67-j*.21+z*.37)
  line(61,-31,118+off,0,'#111d31',43);line(86,-19,160+off,-8,'#91aac1',18)
  line(86,-19,160+off,-8,'#172e46',8);line(86,-19,160+off,-8,'#83fcff',3)
  under(36+off,-3-23*z,flex+.12-z*.19+dying*.18,()=>stamp('iceWing',165,-19,.92))
  under(105+off*.45,21+11*sin(t*2.3),-.21,()=>{
   stamp('icepod');light(0,0,42+charge*25,b.expose>0?'#ffb53e':'#3b9dff')
   crystal(0,79,-2.99,.9,1.51+.29*z)
  })
  if(z>.25){
   under(218+off,68+sin(t*2)*12,.19,()=>{
    stamp('icepod',0,0,.57*z);crystal(0,47,PI,.64*z,1.2*z)
   })
  }
 },sign,1)
 crystal(0,-131,sin(t*1.4)*.05,1.34,1.44+z*.53)
 stamp('icebody')
 const heat=b.expose>0?'#ffae37':frost
 for(let sign of [-1,1])under(0,0,0,()=>{
  poly('M8 69L62 33 79 93 38 137 12 167 24 109Z',grad(11,54,54,149,'#b6eaff','#214671','#0b1935','#a6ddfa'),'#101829',2)
  line(61,60,46,110,heat,3)
  line(20,82,30,121,'#5876a1',5)
 },sign,1)
 under(0,0,b.fan*.34,()=>{
  for(let i=0;i<8;i++)under(0,0,PI*i/4,()=>poly('M0 66 L13 37 -8 59Z',heat,null))
 })
 crystal(0,6+sin(t*2)*4,0,2.39,1.41)
 light(0,0,96,heat)
 poly('M0 -41L32 3 0 53 -32 3Z','#0c2243',heat,2)
 poly('M0 -25L18 3 0 35 -18 3Z',heat,'#eeffff',3)
 if(b.hit>0||charge>.3)light(0,0,110,charge>.8?'#ffcb6c':'#f5feff')
 c.restore()
}
function iceScout(d){
 under(d.x,d.y,d.rot,()=>{
  for(let i=0;i<3;i++)under(0,0,i*TAU/3+d.age*1.64,()=>crystal(0,-23,.6,.55,.59))
  stamp('icepod',0,0,.45);light(4,0,26,d.fire<.53?'#ff4322':'#3687ff')
 })
}

function frostFields(){
 for(let q of S.ice){
  c.save()
  c.globalAlpha=clamp(q.t*3)
  under(q.x,q.y,0,()=>{
   if(!q.active){
    circle(0,0,q.r,'#42acff20')
    c.setLineDash([11,8]);circle(0,0,q.r,'#bee9ff',2.5);c.setLineDash([])
    circle(0,0,q.r*(1-q.age/ICE_WARN),'#9fdcff',2)
    for(let k=0;k<6;k++)under(0,0,k*PI/3,()=>{
     line(0,0,0,34,'#deffff',2);line(-8,16,0,25,'#deffff',2);line(8,16,0,25,'#deffff',2)
    })
   }else{
    stamp('floe',0,0,q.r/140)
    circle(0,0,q.r,'#9debff',2)
    for(let k=0;k<13;k++){
     let a=k*TAU/13
     crystal(q.r*cos(a),q.r*sin(a),a+PI/2,.24,.24+.09*cos(4*k))
    }
   }
  },1,.76)
  c.restore()
 }
}
function lanceArt(){
 for(let q of S.lances){
  const f=q.back?'#43ffca':goldIce
  under(q.x,q.y,q.a,()=>{
   if(!q.live){
    c.setLineDash([23,10]);line(0,0,1900,0,'#ffcb69',2);c.setLineDash([])
    for(let z of [-1,1])line(0,0,1760,z*(8+q.warning*49),'#ffbd655a',2)
    for(let x=40+(S.t*150%122);x<1600;x+=122){
     line(x,-9,x+10,0,f,2);line(x,9,x+10,0,f,2)
    }
    light(0,0,72,'#ff941c')
   }
   const r=q.live?1:.35+.6*clamp(1-q.warning)
   c.scale(r,r)
   if(q.live){
    line(-148,0,-28,0,grad(-148,0,-28,0,f+'00',f),6)
    line(-136,0,-29,0,grad(-136,0,-29,0,f+'00','#fffdec'),1)
   }
   light(-20,0,74,q.back?'#1cc7bd':'#ff9e20')
   poly('M19 0L-41 -15 -35 -7 -92 -4 -63 0 -92 4 -35 7 -41 15Z','#253343',f,3.2)
   poly('M18 0L-36 -12 -21 0 -36 12Z',f,'#fffad8',1.4)
   line(13,0,-70,0,'#fcffff',3)
   for(let z of [-1,1])line(-33,z*8,-66,z*13,f,2.7)
  })
 }
}
function iceFinale(){
 const f=S.finale
 if(!f||f.time>=CORE_BURST){
  shade(b.x,b.y,244,110,.79)
  under(b.x,b.y,0,()=>{
   for(let k=0;k<19;k++)under(0,0,k*2.631,()=>crystal(121+k%5*13,k*2,1.5,.43+(k%2)*.58,.91))
   stamp('icepod',0,0,1.05);light(0,0,97,frost)
  },1,.61)
  return
 }
 frostModel()
 c.save();c.globalCompositeOperation='lighter'
 const k=f.time/CORE_BURST
 under(b.x,b.y,0,()=>{
  for(let i=0;i<9;i++)under(0,0,i*TAU/9+k*.6,()=>{
   poly('M0 -8 L'+(376*k)+' 0 0 8Z','#47c8ffaa',null)
   line(0,0,322*k,0,'#acffff',2)
   crystal(160*k,10,1.59,.55,1.2)
  })
  light(0,0,k*158+33,'#70cdff')
  circle(0,0,63+k*107,'#5bd8ff',3)
 })
 c.restore()
}
function coldHint(){
 if(S.scene==='warm')return S.adv>0?S.advice:'冰霜警戒机    /    避开雪花标记的减速区'
 if(S.scene==='entry')return '霜核降临    /    金色冰矛即将命中时，迎面冲刺反弹'
 if(S.scene==='open')return '霜核展翼    /    注意连续两发冰矛'
 if(S.lances.some(q=>!q.back))return '冰矛来袭    /    临近时朝矛冲刺，或松开方向按空格'
 if(b?.expose>0)return '霜核破防   '+b.expose.toFixed(1)+' 秒     伤害 +30%'
 if(inIce(p))return '低温减速  33%    /    冲刺可快速脱离'
 if(S.ice.some(q=>!q.active))return '地面即将冻结    /    雪花圈内移动减速'
 return S.adv>0?S.advice:'冰封空间站    /    空格  冲刺吸弹      E  '+(S.rig?'突进斩':'反击光炮')
}
