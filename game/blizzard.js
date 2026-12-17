// Windblown fine snow. All motion uses the same clock as the chapter.
// The three particle sheets are painted once, then scrolled independently.
class Blizzard{
 constructor(reduced){
  this.reduced=reduced
  this.start=Infinity
  this.power=0
  this.sheets=[0,1,2].map(i=>this.sheet(i))
 }
 sheet(i){
  const b=document.createElement('canvas')
  b.width=600;b.height=196
  const ctx=b.getContext('2d'), random=generator(14721+i*711)
  for(let x=0;x<600;x+=2){
   const v=x/600,mid=100+13*sin(v*8+i*2)+7*sin(v*17)
   const width=26+13*sin(v*12+i)+6*sin(v*36)
   for(let y=0;y<196;y+=2){
    const r=(y-mid)/width
    const a=Math.exp(-.62*r*r)*Math.sin(v*pi)**1.5
    ctx.globalAlpha=unit(a*(.44+random()*.28))
    ctx.fillStyle=i===1?'#ffe7c4':'#d3e8ff'
    ctx.fillRect(x,y,2,2)
   }
  }
  for(let k=0;k<3800;k++){
   const x=random()*600,v=x/600
   const q=(random()+random()+random()-1.5)
   const y=98+12*sin(v*8+i*2)+q*(54+13*sin(v*13))
   ctx.globalAlpha=unit(sin(v*pi)*(.25+random()*.72))
   ctx.fillStyle=k%7===1?'#ffebcb':'#f2faff'
   ctx.fillRect(x|0,y|0,k%11===0?7:k%5===1?3:1,k%5===0?2:1)
  }
  return b
 }
 update(time){
  const age=time-this.start
  this.power=0
  this.shield=age>=.62&&age<9.28
  if(age<=0||age>=10)return
  this.power=ease(age/2.1)*ease((10-age)/2.35)*(.75+.25*sin(age*2.5-.7)**2)
  this.drift=(age*310-21*sin(age*2.5))*(this.reduced?.22:1)
 }
 back(){
  if(!this.power)return
  c.save()
  c.globalAlpha=this.power*.32
  const grad=c.createLinearGradient(0,70,0,465)
  grad.addColorStop(0,'#496b9a');grad.addColorStop(.6,'#a6bfdd');grad.addColorStop(1,'#fff1dd')
  box(0,0,768,480,grad)
  c.restore()
  this.ribbon(0,234,1080,234,.48,.62,-.28)
  this.ribbon(1,260,1100,245,.57,.50,-.31)
 }
 ribbon(i,mid,width,height,rate,opacity,angle){
  const cycle=width+210
  const pan=mod(this.drift*rate+323*i,cycle)
  for(let j=-1;j<2;j++){
   const x=384+j*cycle-pan
   const y=mid+(x-384)*Math.tan(angle)+9*sin(t*.82+i)
   fxDraw(this.sheets[i%3],x,y,width,height,opacity*this.power,angle)
  }
 }
 near(shift){
  if(!this.power)return
  this.ribbon(2,317+shift,1050,173,1,.99,-.32)
  this.ribbon(3,374+shift,840,126,1.42,.86,-.26)
  this.ribbon(1,293+shift,990,68,1.32,.64,-.35);this.ribbon(4,430+shift,1130,84,1.1,.84,-.10)
  this.ribbon(5,211+shift,1150,119,.88,.72,-.38)
  if(this.reduced)return
  c.save()
  for(let i=0;i<235;i++){
   const x=mod(i*91-this.drift*(1.22+rnd(i)),901)-65
   const y=mod(rnd(i+3)*560-x*.32+18*sin(i+t*1.7),510)
   const length=2+rnd(i+2)*11
   c.globalAlpha=this.power*(.28+.69*rnd(i+4))
   box(x,y,length/2,2,'#fff9f3')
   box(x+length/2,y-2,length/2,2,'#e1f4ff')
  }
  c.restore()
 }
 // Thin, near-camera spindrift crosses the player. Keep the HUD clear.
 veil(){
  if(!this.power)return
  const strength=this.reduced?.2:.8
  this.ribbon(0,348,1130,211,1.81,.58*strength,-.24)
  this.ribbon(2,324,1050,109,2.16,.56*strength,-.36)
  this.ribbon(3,398,1360,117,1.52,.46*strength,-.16)
  if(this.reduced)return
  c.save()
  for(let i=0;i<118;i++){
   const x=mod(i*107-this.drift*(2.2+rnd(i)*.76),870)-60
   const y=mod(rnd(i+8)*324-x*.21+11*sin(i+t*2),324)+156
   c.globalAlpha=this.power*(.25+rnd(i+1)*.53)
   box(x,y,4+i%6,2,'#e2f5ff')
   if(i%3===0)box(x+7,y-2,6,2,'#ffffff')
  }
  c.restore()
 }
 front(){
  if(!this.power||this.reduced)return
  this.ribbon(3,475,1060,82,1.84,.44,-.064)
  c.save()
  for(let i=0;i<59;i++){
   const x=mod(i*177-this.drift*2.37,850)-50
   const y=mod(i*197-x*.34+13*sin(t+i),610)
   const safeLane=y>230&&y<460
   c.globalAlpha=this.power*(safeLane?.24:.68)
   box(x,y,7,3,'#fffffb')
   box(x+7,y-2,6,2,'#e4f6ff')
  }
  c.restore()
 }
}


