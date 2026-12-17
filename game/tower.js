class TowerRun extends Chapter{
 constructor(){super('Stairs')}
 create(){
  this.flights=towerRoute(this.step[3])
  this.points=0;this.hop=-2;this.lastGem=-2
  // Fixed hand-authored staircase. Cache its wall and stairs as a single scrolling layer.
  this.baseY=(this.flights.length+1)*252
  bake(this,'tenFloors',768,this.baseY+252,()=>{
   const offset=this.baseY
   c.drawImage(I.landingB,0,0,768,252)
   c.drawImage(I.landingC,0,offset,768,252)
   for(let j=this.flights.length-1;j>=0;j--)this.paint(this.flights[j],offset)
   glow(102,182,161,'#ffb14188')
  })
  this.towerImage=this.add.image(0,0,'tenFloors').setOrigin(0)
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
  
  const a=f.from,b=f.to,mid=(a+b)/2,sign=f.side
  const side=a<384?24:627

  c.save()
  if(sign<0){c.translate(768,0);c.scale(-1,1)}
  c.drawImage(I[f.back],0,top,768,252)
  box(0,top,768,252,'#040f2b42')
  if(f.accent==='mail')c.drawImage(I.boxes7,351,top+34,122,76)
  if(f.accent==='festive')glow(368,top+22,122,'#ffc25729')
  if(f.accent==='blue')glow(95,top+103,174,'#94cff744')
  else glow(f.back==='landing'?575:134,top+56,140,'#ffb35655')
  c.restore()
  const numberX=sign===1?25:743
  box(numberX-17,y-104,34,33,'#112443')
  box(numberX-17,y-104,34,2,'#e2a665')
  label(String(f.i+1),numberX,y-81,18,'#ffe2ae')

  const span=Math.abs(b-a)*.84/f.stairs
  const start=a+(b-a)*.08
  const end=a+(b-a)*.92

  const strip=(x,v,w)=>{
    x=Math.round(x);v=Math.round(v);w=Math.ceil(w)
    box(x,v,w,24,'#080e20')
    box(x,v+4,w,10,'#33415c')
    box(x,v,w,4,'#bca47e')
    box(x,v,w,2,'#f5d293')
  }
  c.beginPath()
  c.moveTo(start,y-2);c.lineTo(end,top-2);c.lineTo(end,top+24);c.lineTo(start,y+24);c.closePath()
  c.fillStyle='#080e20';c.fill()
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
  }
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






