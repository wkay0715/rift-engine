const cyan='#35edff',redC='#ff3b20',col={violet:'#d181ff',ice:'#66dbff',gold:'#ffbf64',cyan,red:redC,orange:'#ff7929'},ink='#080913'
function circle(x,y,r,f,w=0,a=0,z=TAU){
 c.beginPath();c.arc(x,y,r,a,z)
 if(w){c.strokeStyle=f;c.lineWidth=w;c.stroke()}else{c.fillStyle=f;c.fill()}
}
function line(x,y,X,Y,f,w=1){c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function grad(x,y,X,Y,...colors){
 let g=c.createLinearGradient(x,y,X,Y);colors.forEach((f,i)=>g.addColorStop(i/(colors.length-1),f));return g
}
function light(x,y,r,f){
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,f);g.addColorStop(.41,f+'61');g.addColorStop(1,f+'00');circle(x,y,r,g)
}
function poly(d,f,s=ink,w=1.5){
 let a=new Path2D(d)
 if(f){c.fillStyle=f;c.fill(a)}
 if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(a)}
 return a
}
function under(x,y,a,fn,sx=1,sy=1){c.save();c.translate(x,y);c.rotate(a);c.scale(sx,sy);fn();c.restore()}
function shade(x,y,rx,ry,alpha=.7){under(x,y,0,()=>{c.globalAlpha*=alpha;light(0,0,rx,'#000006')},1,ry/rx)}
function bolt(x,y,r=3){circle(x,y+.7,r,'#e9d6bc');circle(x,y,r,'#17131c');circle(x-.4,y-.5,r*.65,'#60565d')}
const sprites={}
// The pilot and Frost's moving assemblies must survive loss of auxiliary
// canvas surfaces. Keep their vector instructions and draw on the game canvas.
function vectorPart(id,paint){sprites[id]={paint}}
function cache(id,size,draw,scale=1.5){
 // The temporary canvas is only a work surface. Keep an immutable image,
 // like the station backdrop, instead of sampling a live canvas each frame.
 const previous=c
 const sheet=typeof OffscreenCanvas!=='undefined'&&OffscreenCanvas.prototype.transferToImageBitmap
  ?new OffscreenCanvas(1,1):document.createElement('canvas')
 sheet.width=sheet.height=round(size*scale)
 try{
  c=sheet.getContext('2d',{willReadFrequently:true})
  c.setTransform(scale,0,0,scale,sheet.width/2,sheet.height/2)
  draw()
 }finally{c=previous}
 const part=sprites[id]={paint:draw,size}
 // Freeze the surface before the first frame. This avoids PNG compression,
 // decoding, and a mid-battle switch between procedural and cached art.
 if(sheet.transferToImageBitmap){
  part.img=sheet.transferToImageBitmap()
  return
 }
 sheet.toBlob(blob=>{
  if(!blob||sprites[id]!==part)return
  const img=new Image(),url=URL.createObjectURL(blob)
  img.onload=()=>{part.img=img;URL.revokeObjectURL(url)}
  img.onerror=()=>URL.revokeObjectURL(url)
  img.src=url
 },'image/png')
}
function stamp(id,x=0,y=0,k=1){
 const part=sprites[id]
 if(!part.img)return under(x,y,0,part.paint,k,k)
 const {img,size}=part,n=k*size
 c.drawImage(img,x-n/2,y-n/2,n,n)
}
function createModels(){
 // Mechanical parts are painted once. Every joint, armor leaf and rotor is
 // positioned separately in the scene, including the recoil of the two guns.
 const rand=prng(3217)
 cache('blade',330,()=>{
  c.translate(0,175)
  const path='M-47 -91 Q48 -208 -77 -263 C36 -263 123 -199 92 -111 Q24 -145 -47 -91Z'
  for(let y=10;y>0;y-=2)under(0,y,0,()=>poly(path,y===2?'#847777':'#241d28','#16131a',2))
  let clip=poly(path,grad(-23,-241,65,-112,'#ffeada','#b8a9a5','#eee1dc','#c7b6b3','#887879'),'#f1ddd0',1.6)
  c.save();c.clip(clip)
  poly('M-73 -263 C57 -233 11 -146 -51 -88 L-53 -264Z','#655a62','#fff2e5',2)
  poly('M92 -112 Q115 -211 -66 -260 Q145 -255 92 -112Z','#64586466','#fff5e9a1',1.2)
  poly('M-48 -94 Q25 -146 93 -113 L82 -125 Q17 -148 -48 -94Z','#ffebdccc','#655965',.85)
  poly('M3 -218 L21 -210 25 -205 38 -202 38 -196 92 -176 M0 -149 L26 -164 42 -165 47 -171 88 -166 116 -181 M35 -210 L42 -218 45 -236',null,'#403742',1.12)
  poly('M-3 -146 L27 -162 42 -163 M39 -194 L90 -174',null,'#fff0d9',1)
  for(let [x,y] of [[9,-208],[82,-172],[20,-158],[79,-137],[48,-201],[17,-187]])bolt(x,y,1.9)
  for(let i=0;i<800;i++){
   let x=rand(-50,100),y=rand(-252,-96)
   line(x,y,x+rand(-2,i%23===0?18:2),y+rand(-1,1),i%4?'#20151e2b':'#ffffee62',rand(.2,1.2))
  }
  for(let j=0;j<12;j++){
   let x=rand(-6,110),y=rand(-239,-109)
   for(let i=0;i<6;i++){let u=x+rand(-5,4),v=y+rand(0,6);line(x,y,u,v,'#4f4245b0',rand(.45,1.5));x=u;y=v}
  }
  c.restore()
 })
 cache('body',400,()=>{
  let metal=grad(-69,-159,71,165,'#292834','#888491','#48404d','#1f1a23','#635863','#302738')
  for(let [r,f] of [[186,'#0c0b12'],[182,metal],[175,'#251b26'],[162,'#08060d'],[128,metal],[118,'#21151d'],[102,'#0b080d']])circle(0,0,r,f)
  for(let i=0;i<36;i++)under(0,0,i*PI/18,()=>{
   poly('M-11 -177L-10 -148 -7 -134 7 -134 11 -145 11 -176 6 -182 -6 -182Z',grad(-8,0,11,0,'#231925','#4f454f','#15121e'))
   line(-10,-177,9,-177,'#978086',2);line(-7,-143,6,-143,'#670b12',6)
   line(-5,-143,3,-143,'#ff3922',2)
   line(-6,-153,-6,-166,'#0e0d14',4);bolt(2,-169,2)
   if(i%3===0){line(-6,-155,6,-155,'#ff3419',3);light(0,-155,17,'#fc1d01')}
   line(0,-105,0,-118,'#1a101a',2)
  })
  circle(0,0,100,'#988389',2);circle(0,0,96,'#540510',4)
 })
 cache('turbine',220,()=>{
  circle(0,0,94,'#3b070f')
  for(let i=0;i<20;i++)under(0,0,i*PI/10,()=>{
   poly('M-6 -35L-2 -71 18 -91 26 -86 14 -38Z',grad(-6,-70,20,-60,'#420410','#f62109','#7d0d12','#210612'),'#230911')
   poly('M0 -39L3 -69 18 -90 7 -63Z','#ffb04e','#ff5924',1.5)
  })
  light(0,0,88,'#ff4309')
  circle(0,0,39,'#240d1a');circle(0,0,34,'#a1311e',3)
  for(let i=0;i<12;i++)under(0,0,i*PI/6,()=>line(0,-37,0,-28,'#eb5533',2))
  circle(0,0,27,'#23060d');light(0,0,29,'#ff4503');circle(0,0,12,'#ffe080')
 })
 for(let n of [0,1])cache('arm'+n,210,()=>{
  c.scale(1,n?.84:1)
  poly('M-84 -12L-66 -18 51 -15 81 -10 79 11 36 16 -69 17 -84 9Z',grad(0,-17,0,15,'#c2a59b','#3d3643','#211e29','#635a60','#171019'),'#080711',3)
  poly('M-63 -17L-44 -21 -31 -16 37 -17 52 -11 47 5 -25 8 -42 14 -67 9Z',grad(0,-17,0,11,'#9a8b8c','#464350','#1a1822','#373343'))
  line(-59,-14,43,-12,'#a29b9d',1);line(-51,5,41,3,'#080613',8);line(-49,4,38,2,'#ff2918',3);line(-47,4,27,2,'#ffb578',1)
  for(let x of [-71,-24,43,62]){line(x,-13,x+3,12,'#0f0b15',4);bolt(x,-7,2.4)}
 })
 cache('joint',60,()=>{
  poly('M-19 -17L5 -24 22 -12 20 15 7 22 -16 17 -24 3Z',grad(-9,-18,0,21,'#b9a29c','#292535','#100d16','#726366'),'#181321',2)
  circle(0,0,15,'#0a0911');circle(0,0,11,'#625760',3);circle(0,0,5,'#ab281b')
 })
 cache('claw',100,()=>{
  poly('M-39 -14L-24 -18 3 -12 21 -2 44 22 7 8 -27 13Z',grad(-10,-19,0,20,'#b1a5a3','#383445','#110e1b','#686172'))
  line(-25,-9,6,-4,'#ef4b37',2)
 })
 cache('orb',66,()=>{
  light(0,0,33,'#ff2210');circle(0,0,9,'#fd210b');circle(0,0,7.3,'#ff9470',1.4);circle(0,0,5.1,'#fff9e6')
  poly('M-28 0L-7 -2 -7 2Z','#ff785d',null)
 },2)
 pilotParts()
 cache('socket',164,()=>{
  poly('M-43 39L-54 11 -38 -42 -16 -63 26 -58 53 -31 49 23 23 49 -20 50Z',grad(0,-61,0,45,'#887878','#332d36','#0e0a13','#56454a'),'#0d0c12',4)
  for(let i=-1;i<=1;i++){
   line(i*28-4,-45,i*28+5,29,'#1a121b',14)
   line(i*28-4,-45,i*28+5,29,'#935b47',7)
   line(i*28-4,-44,i*28+5,20,'#fc5623',3)
  }
  circle(0,0,42,'#120d17');circle(0,0,38,'#705760',3)
  for(let i=0;i<16;i++)under(0,0,i*TAU/16,()=>{
   line(0,22,0,35,'#5f4c51',6);line(0,22,0,32,'#c88e69',1)
   if(i%4===0)bolt(0,39,3)
  })
  circle(0,0,24,'#2a1212');circle(0,0,21,'#f56531',3)
  circle(0,0,14,'#08090d');circle(0,0,9,'#efa560',2)
  poly('M-41 -24L-52 -47 -27 -32 -32 -21 -17 -15Z','#c0b1b0')
  poly('M21 21L37 19 48 44 35 41 31 31 17 33Z','#beada4')
 })
}
function limb(a,d,name,k=1){
 let l=dist(a,d)
 under((a.x+d.x)*.5,(a.y+d.y)*.5,face(a,d),()=>stamp(name),l/159,k)
}
function boss(){
 const t=S.t,q=b.lock?1:b.charge
 c.save();c.translate(b.x,b.y);c.scale(1,.84)
 shade(4,83,347,251,.98)
 for(let i=0;i<6;i++){
  let a=i*TAU/6+.32,cycle=sin(t*2.3+i*3.58),r=360+cycle*18+24*b.open
  const start={x:cos(a)*133,y:sin(a)*145+16},elbow={x:cos(a-.15)*269,y:sin(a-.15)*267-28+cycle*13},
   end={x:cos(a+.08)*r,y:sin(a+.08)*r+99+15*cycle}
  line(start.x,start.y+89,elbow.x,elbow.y+79,'#00000b66',36)
  line(elbow.x,elbow.y+79,end.x,end.y+21,'#00000b66',21)
  shade(end.x,end.y+12,49,22)
  limb(start,elbow,'arm0');limb(elbow,end,'arm1')
  under(elbow.x,elbow.y,a,()=>stamp('joint'));under(end.x,end.y,face(elbow,end)-.23,()=>stamp('claw'))
  light(end.x,end.y,14,'#e63410')
 }
 circle(0,38,185,'#090710');stamp('body',0,22);stamp('body')
 if(b.open>0){c.globalAlpha=.47*b.open;light(0,0,243,'#ff2204');c.globalAlpha=1}
 for(let i=0;i<6;i++)under(0,0,i*PI/3+b.rot,()=>{
  let d=plateOffset(),part=b.plates[i]
  line(0,-136,0,-183-d,'#110c14',37);line(0,-138,0,-184-d,'#6b5c67',22)
  line(0,-137,0,-170-d,'#ff3015',5)
  under(0,-112-d,b.open*.28,()=>{
     if(part.hp<=0){
      stamp('socket',35,-64);light(35,-64,32+8*sin(4*S.t+i),'#ec4607')
     }else{
      stamp('blade',0,-63)
      if(part.hp<PLATE_HP*.65){
       for(let [w,f] of [[4,'#631607'],[1.6,'#ffbe5c']]){
        poly('M4 -68 L23 -47 35 -50 32 -38 59 -39 77 -20 M32 -38L25 -31 33 -25 25 -16',null,f,w)
        if(part.hp<PLATE_HP*.33)poly('M37 -48L52 -74 39 -80 50 -87 47 -110 M51 -74L68 -67 73 -78',null,f,w)
       }
      }
      if(part.hit>0){c.globalAlpha=part.hit*7;light(35,-64,64,'#ffb431')}
     }
    })
 })
 under(0,0,b.fan,()=>stamp('turbine'))
 c.globalCompositeOperation='lighter'
 c.globalAlpha=.27+b.hit*4+q*.35;light(0,0,127,'#ff3406')
 c.globalAlpha=1
 if(q>.1)circle(0,0,36+q*56,'#ff9c46',1.6)
 c.restore()
}

function pilotParts(){
 const pearl=()=>grad(-16,-12,9,14,'#848c9e','#e8effa','#fff','#94a0b6','#f5f0ec')
 vectorPart('pilot',()=>{
  for(let i of [-1,1])under(0,0,0,()=>{
   poly('M-28 7L-19 3 8 6 15 16 -21 22 -29 18Z','#27303f')
   poly('M-15 10L-3 13 7 20 -8 27 -44 33 -32 19Z',pearl())
   poly('M-10 14L-26 20 -42 31 -17 25Z','#c3c5ce','#3a4051',1)
   line(-27,23,-17,20,'#697185',2)
   poly('M-22 8L-8 9 -7 17 -23 21 -30 18 -30 12Z','#131a2b')
   line(-25,11,-25,19,'#50d9ff',2);bolt(-16,12,1.8)
  },1,i)
  poly('M-24 -5L-6 -14 12 -10 23 0 12 10 -6 14 -24 5Z',pearl())
  poly('M-7 -10L14 -10 26 0 14 10 -7 10 0 3Z','#172135')
  poly('M-20 1L-8 -9 3 -8 9 -2 -8 5Z','#f1f1ed','#62657b',1)
  poly('M7 -6L18 -9 26 -3 27 3 19 9 7 6 3 0Z',pearl())
  line(22,-5,23,5,'#0b1727',4);line(23,-4,24,4,cyan,1.9)
  bolt(-12,0,2)
 })
 vectorPart('armCannon',()=>{
  c.translate(-24,0)
  poly('M1 -6L38 -4 58 -3 58 3 29 4 4 7Z','#17202c')
  line(26,-2,57,-2,'#f0f2ff',2);line(32,1,57,1,'#8694a3',1.5)
  poly('M-7 -4L6 -8 25 -5 34 0 22 6 3 8 -6 5Z',pearl())
  poly('M-5 3L11 0 22 5 9 8 -5 6Z','#596175','#151d2a',1)
  line(9,-5,23,-3,'#fff',1.5);bolt(2,1,2);line(19,3,29,1,'#272435',1.6)
 })
 vectorPart('shin',()=>{
  poly('M-32 -5L-21 -3 -4 -8 15 -6 28 0 22 6 -4 8 -12 4 -31 4Z','#1c202b')
  poly('M-17 -5L3 -10 18 -8 22 -1 8 6 -11 4Z',pearl())
  line(-11,-3,5,-6,'#fff',2);line(-21,0,-8,-2,'#606976',3);bolt(14,-3,2)
 })
 cache('scout',112,()=>{
  circle(0,0,22,'#0b0d15');circle(0,0,20,'#7b7374',2)
  for(let i of [-1,1])under(0,0,0,()=>{
   poly('M-41 24L-31 7 7 9 34 25 7 32 -18 29Z',grad(0,9,0,31,'#a78165','#262537','#12121b'))
   poly('M-28 10L-12 14 5 12 29 25 -4 20 -28 27 -42 26Z',grad(0,11,0,28,'#e5cbbc','#817579','#c78f7a'))
   line(-28,14,-24,24,'#402827',3);line(-20,12,-18,20,'#402827',2)
   line(-27,22,-10,19,redC,2);bolt(4,15,2)
  },1,i)
  poly('M-29 0L-9 -15 6 -12 25 -5 31 0 25 5 6 12 -9 15Z','#675356')
  circle(5,0,12,'#160e1a');light(7,0,18,'#ff2609');circle(9,0,5,'#ffb052');circle(10,0,3,'white')
 },2)
}
function hero(x,y,a,size=1,ghost=false,rig=S.rig){
 if(rig)return shadowModel(x,y,a,size,ghost)
 if(!ghost)shade(x-7,y+34,79*size,36*size)
 const moving=clamp(hypot(p.vx,p.vy)/320),lift=sin(p.step)*moving
 under(x,y,a,()=>{
  for(let z of [-1,1]){
   let u=-32+lift*6*z,v=z*(16+moving*4)
   line(-3,z*7,u,v,'#070b15',12);line(-3,z*7,u,v,'#555b71',6)
   under(u,v,-z*.61+.29*sin(p.legs-a),()=>stamp('shin',0,0,1.05))
  }
  stamp('pilot')
  for(let i of [0,1]){
   let z=i?1:-1,r=p.recoil[i]
   stamp('armCannon',24-6*r,z*15)
   if(!ghost){
    let power=1+moving*.43+Number(p.dash>0)
    light(-29,15*z,21*power,'#00d5ff')
    line(-26,15*z,-26-power*14,15*z,'#d7ffff',3)
    if(r>.2)light(57-6*r,z*15,16*r,'#19ddff')
   }
  }
 },size,size)
}
