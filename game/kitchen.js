// Coordinates in the original 1448 × 1086 painting, before Phaser scales it.
const kitchenBulbs=[
 [247,51],[286,76],[327,98],[384,115],[426,124],[478,128],
 [512,116],[572,101],[603,89],[632,72],[660,49],
 [849,67],[877,89],[908,107],[944,124],[992,137],[1053,141],
 [1096,137],[1141,125],[1267,92],[1303,76],[1334,51]
]
const bulbSeconds=2
function kitchenAtmosphere(t,quiet){
 c.save()
 c.scale(768/1448,576/1086)
 const cycle=t%32
 const pulse=(start,length)=>Math.max(0,Math.min(1,(cycle-start)*2,(start+length-cycle)*2))
 const kettle=pulse(2,6),staticNoise=pulse(10,3),phone=pulse(16,5),wind=pulse(23,7)
 // Snow stays behind the mullions, plants, lamp and both strands of lights.
 if(wind){
  c.save()
  c.beginPath()
  c.rect(556,257,178,98);c.rect(657,355,77,92)
  c.rect(785,251,222,90);c.rect(785,341,121,103)
  c.clip()
  c.strokeStyle='#e3f6ff'
  for(let i=0;i<165;i++){
   const x=490+mod(rnd(i)*560-t*(260+180*rnd(3*i)),560)
   const y=230+mod(rnd(i+75)*250+t*65+16*sin(t*4+i),250)
   c.globalAlpha=wind*(.2+.65*rnd(i+13))
   c.lineWidth=1+i%3
   c.beginPath();c.moveTo(x,y);c.lineTo(x+wind*(6+i%15),y-3);c.stroke()
  }
  c.restore()
 }
 if(kettle){
  const lift=5*kettle*Math.pow(Math.max(0,sin(t*16)),3)
  c.fillStyle='#281212';c.fillRect(102,464,58,8)
  c.drawImage(I.pic4,100,445,62,27,100,445-lift,62,27)
  for(let i=0;i<28;i++){
   const u=mod(t*.64+i/28,1)
   c.fillStyle='rgba(255,244,218,'+(.22*kettle*(1-u))+')'
   c.beginPath();c.arc(202-17*u+sin(u*10-t*4)*12*u,461-u*136,4+12*u,0,2*pi);c.fill()
  }
 }
 if(staticNoise){
  c.save()
  c.globalAlpha=staticNoise
  for(let i=0;i<48;i++){
   const n=Math.floor(t*14)*51+i
   box(1236+rnd(n)*124,418+rnd(n+80)*57,3+rnd(n+54)*14,2,i%2?'#ffde87cc':'#411f11bb')
  }
  c.strokeStyle='#ffdc95';c.lineWidth=3
  for(let j=0;j<3;j++){
   c.beginPath()
   for(let i=0;i<=10;i++)c.lineTo(1440-j*12+rnd(i+j+Math.floor(t*10))*8,423+i*5)
   c.stroke()
  }
  c.restore()
 }
 c.save()
 c.globalAlpha=1-phone
 c.fillStyle='#172633';c.fillRect(625,696,36,13)
 c.restore()
 // Dim the painted glow until each two-second interval completes.
 kitchenBulbs.forEach(([x,y],i)=>{
  const left=(i+1)*bulbSeconds-quiet
  if(left<=0)return
  c.save()
  c.globalAlpha=Math.min(1,left*6)
  const shade=c.createRadialGradient(x,y,0,x,y,19)
  shade.addColorStop(0,'#241c23');shade.addColorStop(.36,'#30242aff')
  shade.addColorStop(.6,'#261e2677');shade.addColorStop(1,'#261e2600')
  c.fillStyle=shade;c.fillRect(x-19,y-19,38,38)
  c.fillStyle='#705348';c.beginPath();c.arc(x,y,5,0,2*pi);c.fill()
  box(x-3,y-3,3,3,'#b38969')
  c.restore()
 })
 c.restore()
}
