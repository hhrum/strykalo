class TowerRun extends Chapter{
 constructor(){super('Stairs')}
 create(){
  this.flights=towerRoute(this.step[3])
  this.points=0;this.hop=-2;this.lastGem=-2
  // Fixed hand-authored staircase. Cache its wall and stairs as a single scrolling layer.
  this.baseY=(this.flights.length+1)*252
  bake(this,'tenFloors',768,this.baseY+252,()=>{
   const offset=this.baseY
   c.drawImage(I.night33,0,0,768,252)
   c.drawImage(I.entry33,0,offset,768,252)
   for(let j=this.flights.length-1;j>=0;j--)this.paint(this.flights[j],offset)
   glow(102,182,161,'#ffb14188')
  })
  this.towerImage=this.add.image(0,0,'tenFloors').setOrigin(0)
  this.near=plane(this,'stairForeground',12)
  this.pipe=crop(I.pipe33)
  this.plant=crop(I.vine33)
  this.contact=this.add.ellipse(0,377,44,7,0x080c1a,.68).setDepth(8)
  this.hero=this.add.sprite(0,0,'runner','hero_stairs_run_00').setScale(2).setOrigin(.5,1).setDepth(9)
  this.guide=this.add.image(0,0,'guide').setDepth(4).setScale(.65)
  for(const f of this.flights){
   const marks=[f.obstacle-.14,f.obstacle,f.obstacle+.14]
   f.items=marks.map((p,i)=>({p,high:i===1?98:66,node:this.add.image(0,0,'spark').setDepth(6)}))
   if(f.blocked){
    f.visitor=this.add.sprite(0,0,'visitor','hero_idle_00').setOrigin(.5,1)
      .setScale(f.i%2?1.8:2).setFlipX(f.side<0).setDepth(5).setVisible(false)
   }
  }
  this.hud()
 }
 key(k){if(['Space','ArrowUp','KeyW','Enter'].includes(k))this.down()}
 down(){if(this.age-this.hop>.7)this.hop=this.age}
 paint(f,offset){
  const y=Math.round(offset-f.y),top=y-f.rise
  
  const a=f.from,b=f.to,sign=f.side

  c.save()
  if(sign<0){c.translate(768,0);c.scale(-1,1)}
  const wall={mail:I.entry33,warm:I.home33,festive:I.pine33,blue:f.i<14?I.frost33:I.night33}
  c.drawImage(wall[f.accent],0,0,256,f.accent==='warm'?75:84,0,top,768,252)
  box(0,top,768,252,'#07133147')
  const shade=c.createLinearGradient(0,top,0,y)
  shade.addColorStop(0,'#03081bce');shade.addColorStop(.28,'#03081b00');shade.addColorStop(1,'#040a2480')
  box(0,top,768,252,shade)
  glow(155,top+100,176,f.accent==='blue'?'#82caff38':'#ffaf452c')
  if(f.accent==='festive'){
   glow(120,top+47,98,'#ffb35480')
   for(let j=0;j<20;j++){
    const x=22+38*j,v=top+17+Math.round(8*Math.abs(sin(j*.48)))
    const color=['#ef9563','#ffcf69','#80d7c2'][j%3]
    glow(x,v,15,color+'66')
    box(x-2,v,4,5,color)
   }
  }
  c.restore()
  const numberX=sign===1?67:701
  box(numberX-17,y-104,34,33,'#112443')
  box(numberX-17,y-104,34,2,'#e2a665')
  label(String(f.i+1),numberX,y-81,18,'#ffe2ae')

  const span=Math.abs(b-a)*.84/f.stairs
  const start=a+(b-a)*.08
  const end=a+(b-a)*.92

  const strip=(x,v,w)=>{
    x=Math.round(x);v=Math.round(v);w=Math.ceil(w)
    box(x,v,w,24,'#080e20')
    box(x,v+4,w,10,'#414757')
    box(x,v+10,w,4,'#242b40')
    box(x,v,w,5,'#957d68')
    box(x,v,w,2,f.accent==='blue'?'#b8cfea':'#f5d293')
    box(x+3,v+5,3,7,'#22263b88')
  }
  c.beginPath()
  c.moveTo(start,y-2);c.lineTo(end,top-2);c.lineTo(end,top+24);c.lineTo(start,y+24);c.closePath()
  c.shadowColor='#030718';c.shadowBlur=18;c.shadowOffsetY=14
  c.fillStyle='#080e20';c.fill()
  c.shadowColor='transparent';c.shadowBlur=c.shadowOffsetY=0
  for(let j=0;j<f.stairs;j++){
    const x=start+sign*span*j
    strip(sign===1?x:x-span,y-(j+.5)*14,span+1)
  }
  const rail=(x,y,xx,yy,w,color)=>{
   c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(Math.round(x),Math.round(y));c.lineTo(Math.round(xx),Math.round(yy));c.stroke()
  }
  for(let j=0;j<=f.stairs;j+=2){
   const x=start+sign*span*j,v=y-j*14
   rail(x,v,x,v-48,4,'#101633')
   rail(x+1,v-8,x+1,v-44,1,'#8a8275')
   box(x-4,v-43,9,5,'#685651')
  }
  rail(start,y-20,end,top-20,3,'#151931')
  rail(start,y-49,end,top-49,7,'#10142c')
  rail(start,y-52,end,top-52,3,'#e3ad75')
  const edge=sign===1?0:768
  const last=sign===1?768:0
  strip(Math.min(last,end),top,Math.abs(last-end))
  strip(Math.min(edge,start),y,Math.abs(edge-start))
  
 }
 frame(){
  const t=this.age
  if(t>=this.step[3]){go(this,index+1);return}
  const f=this.flights[Math.min(this.flights.length-1,Math.floor(t/this.flights[0].time))]
  const p=(t-f.at)/f.time
  const hero=position(f,p),offset=376+hero.y
  const up=Math.max(0,(t-this.hop)*(.73-t+this.hop)*680)
  movementAudio(this,t,this.hop,-2,up>0)
  this.towerImage.y=Math.round(offset-this.baseY)
  this.contact.setPosition(hero.x,377).setAlpha(.68-up*.005)
  this.near(0,()=>{
   const scroll=Math.round(hero.y*1.16)
   c.save()
   c.globalAlpha=.92
   for(let y=scroll%320-320;y<576;y+=320)c.drawImage(this.pipe,-9,y,51,321)
   for(let y=scroll%1060-250;y<576;y+=1060){
    box(740,y-4,28,6,'#101425')
    box(743,y-4,25,2,'#856748')
    c.drawImage(this.plant,702,y,82,182)
   }
   c.restore()
   for(let i=0;i<60;i++){
    const x=mod(i*173+sin(i+t*.7)*12,768)
    box(x,mod(i*89+hero.y*.89+t*8,576),2,2,'#ffe7b05c')
   }
  })
  const running=p<.08||p>.92?'hero_run_0':'hero_stairs_run_0'
  this.hero.setFrame(up?jumpingPose((t-this.hop)/.73):running+Math.floor(t*13)%8).setPosition(hero.x,378-up).setFlipX(f.side<0)
  const lead=position(f,Math.min(1,p+.32))
  this.guide.setPosition(lead.x,offset-lead.y-121+sin(t*4)*5)
  for(const flight of this.flights){
   const visitor=flight.visitor
   if(!visitor)continue
   const gap=(flight.obstacle-p)*Math.abs(flight.to-flight.from)
   const elapsed=(145-gap)*flight.time/Math.abs(flight.to-flight.from)
   const visible=flight===f&&elapsed<.82
   visitor.setVisible(visible)
   if(!visible)continue
   const seconds=Math.max(0,elapsed)
   const place=position(flight,Math.min(1,flight.obstacle+seconds*.58))
   const pose=elapsed<0?'hero_idle_00':'hero_stairs_run_0'+Math.floor(seconds*16)%8
   visitor.setFrame(pose).setPosition(place.x,offset-place.y+2)
   visitor.setAlpha(.94*Math.min(1,p*8,(.82-seconds)/.34))
  }
  for(const flight of this.flights)for(const item of flight.items){
   const q=position(flight,item.p),y=offset-q.y-item.high
   item.node.visible=!item.done&&y>0&&y<560
   if(!item.node.visible)continue
   item.node.setPosition(q.x,y)
   if(flight!==f||Math.abs(hero.x-q.x)>27)continue
   if(Math.abs(item.high-up-39)<43){
    item.done=true;this.points++;total++;this.lastGem=t
   }
  }
  this.counter.setText('✦  '+this.points)
  this.hint.setText(f.i===0?'Тап или пробел — прыжок':p<f.obstacle?'↑   Собирай искры в прыжке':'Этаж '+(f.i+1)+'   /   '+this.flights.length)
 }
}






