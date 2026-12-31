function bake(s,key,w,h,paint){
 if(s.textures.exists(key))return
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 c=canvas.getContext('2d');c.imageSmoothingEnabled=false;paint()
 s.textures.addCanvas(key,canvas)
}
function plane(s,key,depth){
 bake(s,key,768,576,()=>{})
 const tex=s.textures.get(key)
 const image=s.add.image(0,0,key).setOrigin(0).setDepth(depth)
 return (offset,paint)=>{
  image.y=offset;c=tex.getSourceImage().getContext('2d');c.clearRect(0,0,768,576);paint();tex.refresh()
 }
}
function backstage(d,gear,flash){
 const wings=[I.wingA,I.wingB,I.wingC,I.wingB]
 const scroll=Math.round(d*.34)
 for(let i=Math.floor(scroll/512);i*512-scroll<768;i++){
  const x=i*512-scroll
  c.drawImage(wings[i%4],x,0,512,448)
  box(x-6,0,12,448,'#0b0c1b')
  if(i%4===0)glow(x+256,196,210,'#ffc17745')
 }
 box(0,0,768,448,'#080e253d')
 for(let x=mod(520-Math.round(d*.52),1280)-192;x<768;x+=1280)
  c.drawImage(I.drape,x,-40,192,456)
 const order=[0,1,2,0,2,1,0,0,2,1]
 const track=Math.round(d*.76)
 for(let i=Math.floor(track/184);i*184-track<768;i++){
  const img=gear[order[i%order.length]]
  const h=Math.round(190*img.height/img.width)
  c.drawImage(img,i*184-track,448-h,190,h)
 }
 const shadow=c.createLinearGradient(0,265,0,448)
 shadow.addColorStop(0,'#060b2000');shadow.addColorStop(1,'#060b2099')
 box(0,265,768,183,shadow)
 if(flash>=0&&flash<.68){
  c.save();c.globalAlpha=(1-flash/.68)*.55
  glow(560,130,390,'#ffecbd');c.restore()
 }
 for(let i=0;i<64;i++)box(mod(151*i-d*.47,768),mod(i*83+t*9,400),2,2,'#ffdda066')
}
class Run extends Chapter{
 constructor(){super('Run')}
 create(){
 duration=this.step[3];start();pressed=null
 this.hall=index===12
 this.stageFlash=-10
 this.last=index===15
 this.offset=index===4?1320:0
 this.cues=this.step[4].slice()
 this.memoryAt=-5;this.barked=-1;this.traffic=null;this.breeze=null;this.dogAt=-20;this.wind=-20;this.joy=-20
 if(this.last){hazards=hazards.filter(a=>a.at<duration-4);gems=gems.filter(g=>g.at<duration-4)}
 this.sky=plane(this,'distant',0)
 this.road=plane(this,'pavement',3)
 this.front=plane(this,'near',14)
 this.decor=street.map(([key,x,h,y=439],i)=>{
  const width=key==='bench'?110:Math.ceil(h*art[key][3]/art[key][4])
  const name='decor'+i
  bake(this,name,width+100,h+80,()=>prop(key,(width+100)/2,h,h+40))
  const node=this.add.image(0,y-h/2,name).setDepth(2).setName(key)
  return {node,x,width,base:y-h/2}
 })
 if(this.hall){
  this.decor.forEach(o=>o.node.setVisible(false))
  this.gear=[I.gearA,I.gearB,I.gearC].map(crop)
 }
 if(index===4)this.add.rectangle(384,220,768,440,0xffddab,.15).setDepth(2)
 this.memory=this.add.image(384,240,'pic1').setDepth(2).setAlpha(0).setDisplaySize(768,576)
 this.hero=this.add.sprite(X,Y,'runner','hero_run_00').setScale(2).setOrigin(.5,1).setDepth(10)
 this.dog=this.add.sprite(0,Y,'pic8').setOrigin(.5,1).setDepth(9).setVisible(false)
 this.guide=this.add.sprite(665,235,'guide').setDepth(6)
 this.shadow=(this.hall?this.add.rectangle(X,Y,55,6,0x14244a,.5):this.add.ellipse(X,Y,55,6,0x14244a,.5)).setDepth(5)
 for(const g of gems)g.node=this.add.image(0,0,'spark').setDepth(7)
 for(const a of hazards)a.node=this.add.sprite(0,0,'shade0').setDepth(8)
 this.hud()
 this.rig=this.hall?null:new StreetCamera(this.last,index===4)
 this.fx=this.hall?null:new StreetEffects(this,this.rig)
 this.storm=null;this.stepIndex=-1
 if(this.fx){
  lightMasks(this)
  for(let i=0;i<8;i++)if(!this.textures.exists('canine'+i))this.textures.addImage('canine'+i,I['fx_dogSeq'+i])
  this.rims=[-1,1].map(dir=>this.add.image(0,0,'rim'+dir+'hero_run_00').setOrigin(.5,1).setDepth(11))
 }

 }
 key(k){if(['Space','ArrowUp','KeyW'].includes(k))action(false);if(['ArrowDown','KeyS'].includes(k))action(true)}
 down(p){pressed=p.y}
 move(p){if(pressed!==null&&p.y-pressed>24){action(true);pressed=null}}
 up(p){if(pressed!==null)action(p.y-pressed>19);pressed=null}
 cue([at,name,arg]){
 this.events.emit('cue',name,at)
 if(name==='dog')this.dogAt=t
 if(name==='blizzard'&&this.storm)this.storm.start=at; if(name==='gust')this.wind=t
 if(name==='bells')this.joy=t
 if(name==='flash')this.stageFlash=t
 if(name==='memory'){
 this.memory.setTexture(typeof arg==='string'?arg:'pic'+arg).setDisplaySize(768,576)
 this.memoryAt=t
 }
 }
 frame(dt){
 now+=dt
 while(dt>0){let step=Math.min(dt,1/90);tick(step,this.fx);this.rig?.update(step);dt-=step}
 if(mode===2){total+=score;go(this,index+1);return}
 while(this.cues.length&&t>=this.cues[0][0])this.cue(this.cues.shift())
 let h=height(),low=t-slide<.57,d=t*speed+this.offset
 const pan=this.rig?.x??0
 const shift=this.rig?.y??Math.round(h*.075+Math.max(0,1-(t-land)*6)*-5+Math.max(0,1-(t-hit)*5)*sin(t*90)*6)
 if(!this.hall){
 d-=pan
 if(this.last){
  const u=t-(this.memoryAt??-5)
  const amount=ease(u/.85)*ease((2.35-u)/.85)
  this.memory.setAlpha(.48*amount)
  this.memory.setPosition(384+pan*.27,239+shift*.3)
  this.memory.setDisplaySize(784+18*amount,588+14*amount)
 }
 this.storm?.update(t);this.sky(0,()=>{city(d,shift);this.storm?.back()})
 const stride=Math.floor(t*3.5)
 if(stride!==this.stepIndex&&!low&&h<1)this.fx.trigger('step',Y)
 this.stepIndex=stride
 for(const {node,x,width,base} of this.decor){
 const px=Math.round(x-d*.92)
 node.setVisible(px>-width/2-50&&px<818+width/2).setPosition(px,base+Math.round(shift*.92))


 }
 }else this.sky(0,()=>backstage(d,this.gear,t-this.stageFlash))
 if(this.hall)this.road(shift,()=>{
  for(let x=-Math.round(mod(d,512));x<768;x+=512)c.drawImage(I.boards,x,447,512,130)
 })
 movementAudio(this,t,jump,slide,h>0)
 streetAudio(this)
 const pose=index===4&&t-hit<.54&&!h?slidingPose((t-hit)/.54):low?slidingPose((t-slide)/.57):h?jumpingPose((t-jump)/.72):'hero_run_0'+Math.floor(t*14)%8
 this.hero.setTexture(this.storm?.shield?'runner-wind':'runner',pose).setPosition(X+pan,Y-h+shift).setAlpha(t-hit<.24?.56:1)
 this.shadow.setPosition(X+pan,Y+shift)
 if(index===4)this.guide.setTexture('kat'+Math.floor(t*14)%8).setOrigin(.5,1).setScale(2).setPosition(646+sin(t*1.6)*26,Y-5+shift)
 else this.guide.setPosition(664+sin(t*2)*24+pan-(this.rig?.home??0)*127,235+sin(t*3)*17+shift+(this.rig?.home??0)*80)
 for(let g of gems){const x=X+pan+(g.at-t)*speed;g.node.setVisible(!g.off&&x>-32&&x<800).setPosition(x,g.y+sin(t*5+g.at)*3+shift)}
 for(let a of hazards){const x=X+pan+(a.at-t)*speed
 if(index===4&&!a.high){
  a.node.setTexture('puddle').setPosition(x,Y+shift-9).setDisplaySize(138,47).setVisible(x>-70&&x<838).setAlpha(1)
  continue
 }
 a.node.setVisible(!a.off&&x>-88&&x<856).setPosition(x,Y-(a.high?95:29)+shift).setTexture('shade'+((a.motif+(this.hall?3:0))*8+Math.floor(t*10)%8))}
 let u=t-this.dogAt
 this.dog.visible=u<4.2
 if(this.dog.visible){
 const x= Math.max(106,830-u*370)-Math.max(0,u-3.1)*160
 const follow=Math.max(0,1-Math.abs(u-2.5))

 const chasing=u>1.77
 if(this.fx)this.dog.setTexture('canine'+(Math.floor(u*14)%8)).setScale(1.6)
 this.dog.setPosition(x+pan,Y+shift+7-3*Math.abs(sin(u*12))-follow*h*.55).setFlipX(!chasing)
 }
 if(this.fx){
  this.fx.sample();lightPass(this.fx,d)
  this.road(shift,()=>{
   road(d)
   c.save();c.translate(0,-shift)
   this.storm?.near(shift);this.fx.behind(d)
   c.restore()
  })
 }
 this.front(this.hall?shift:0,()=>{
 if(!this.hall){
  c.save();c.translate(0,Math.round(shift*1.28));foreground(d);c.restore()
  if(index===4){
   for(let i=0;i<94;i++){
    const x=mod(i*191-d*.22,768),y=mod(i*137+t*(320+i%7*29),580)
    box(x,y,2,6+i%7,'#c7efff68')
    if(i%4===0)box(x,465+i%6*7,8+i%11,2,'#9bdaff70')
   }
   for(const a of hazards)if(!a.high&&a.node.visible)glow(a.node.x+16*sin(t*4),Y+shift,10,'#fffadaad')
  }else paintSnow(d+Math.min(2,t-this.wind)*100)
  this.storm?.front();this.fx.front(d);this.storm?.veil()
 }
 for(let p of particles)box(p.x,p.y,4,4,p.col)
 if(!this.rig?.reduced&&t-this.wind<2)for(let i=0;i<64;i++)box(mod(31*i-t*540,820),rnd(i)*440+sin(i+t)*12,12,2,'#def4ff9a')
 if(this.hall&&t-this.joy<2)for(let i=0;i<9;i++)star(i*100,120+sin(i)*18,Math.round(6+sin(t*6+i)*3),'#ffd77c')
 if(this.dog.visible&&u>1.7&&u<2.6)label('Гав!',this.dog.x, this.dog.y-72,18)
 })
 this.counter.setText('✦  '+score)
 const a=hazards.find(q=>q.at>t-.12&&!q.off)
 this.hint.setText(a&&a.at-t<1.8?(a.high?'↓   ПОДКАТ  ·  СВАЙП ВНИЗ':'↑   ПРЫЖОК'):t-hit<.8?'ЧАСТЬ ИСКР ПОТЕРЯНА':this.last&&t>duration-5?'ДОМОЙ':this.dog.visible?'ПЁС БЕЖИТ СЛЕДОМ':'СОБИРАЙ ИСКРЫ')
 }
}







