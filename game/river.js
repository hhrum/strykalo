class IceRun extends Chapter{
 constructor(){super('Ice')}
 create(){
  this.layout=buildRiver(runSeed,this.step[3])
  this.lane=this.pos=1;this.points=0;this.bump=-5;this.collected=-5
  this.water=plane(this,'channel',0)
  // Precompose one seamless cycle. The riverbanks stay fixed across runs.
  this.channel=document.createElement('canvas')
  this.channel.width=768;this.channel.height=2816
  const ctx=this.channel.getContext('2d');ctx.imageSmoothingEnabled=false
  for(const [bank,start,sx,sw] of [[I.canalB,-1408,40,304],[I.canal,0,64,256],[I.canalB,1408,40,304]]){
   const strip=document.createElement('canvas');strip.width=768;strip.height=1536
   const g=strip.getContext('2d');g.imageSmoothingEnabled=false
   g.drawImage(bank,sx,0,sw,512,0,0,768,1536)
   const ramp=g.createLinearGradient(0,0,0,128)
   ramp.addColorStop(0,'#0000');ramp.addColorStop(1,'#000')
   g.globalCompositeOperation='destination-in';g.fillStyle=ramp;g.fillRect(0,0,768,1536)
   ctx.drawImage(strip,0,start)
  }

  this.bank=0
  // Pixel ponytail anchored at the bottom of the knit cap.
  const hair=this.pony=this.add.graphics().setPosition(-1,-51).setScale(1.4)
  const palette={k:0x030303,b:0x512f1c,h:0x96603b,s:0x301c11}
  ;['           kkk','         kkbhbk','       kkhhhbsk','     kkhhbbssk',
    '   kkhhbbsskk',' kkhhbbsskk','khbbbsskk','kbsskkk','kkk'].forEach((line,y)=>{
   for(let x=0;x<line.length;x++)if(line[x]!==' ')
    hair.fillStyle(palette[line[x]]).fillRect(x-13,y,1,1)
  })
  this.ahead=this.add.container(384,145,[
   this.add.image(0,0,'iceRaft').setDisplaySize(86,39),
   this.add.image(0,-2,'rear').setOrigin(.5,1).setScale(1.4),hair
  ]).setDepth(1)
  this.raft=this.add.image(384,415,'iceRaft').setDisplaySize(122,56).setDepth(61)
  this.contact=this.add.ellipse(384,412,72,10,0x23476c,.42).setDepth(62)
  this.hero=this.add.sprite(384,412,'performer','surf_0').setOrigin(.5,1).setDepth(63).setScale(2)
  this.path=this.layout.rows.map(row=>({...row,objects:[
   ...row.block.map(b=>({...b,node:this.add.image(0,0,b.type).setOrigin(.5,.85)})),
   {lane:row.lane,type:'spark',node:this.add.image(0,0,'spark')}
  ]}))

  this.hud()
 }
 key(k){if(['ArrowLeft','KeyA','ArrowRight','KeyD'].includes(k))this.turn(k==='ArrowLeft'||k==='KeyA'?-1:1)}
 turn(dir){this.lane=Phaser.Math.Clamp(this.lane+dir,0,2)}
 down(p){this.turn(p.x<384?-1:1)}
 frame(dt){
  let t=this.age
  if(t>=this.step[3]){go(this,index+1);return}
  const phase=t%11,guideY=150+6*sin(t*2)
  const lane=guideLane(this.layout.rows,t+(415-guideY)/146)
  this.ahead.setAlpha(Math.max(0,Math.min(1,phase-1,6-phase)))
    .setPosition(384+(lane-1)*137,guideY).setDepth(guideY/10)
  this.pony.setAngle(8*sin(t*6))
  this.pos+=Phaser.Math.Clamp(this.lane-this.pos,-dt*4.5,dt*4.5)

  const project=(at,lane)=>{
   const y=415+(t-at)*146
   return {x:384+(lane-1)*137,y,z:1,visible:y>-70&&y<665}
  }
  this.water(0,()=>{
   const drift=Math.round(t*146)-2030,h=2816
   for(let i=-1;i<=1;i++){
     const y=drift%h+i*h
     if(y>576||y+h<0)continue
     c.drawImage(this.channel,0,y)
   }
   for(let k=0;k<56;k++){
    const y=mod(k*173+t*155,576)
    const x=384+(rnd(34+k)-.5)*372
    box(x,y,4+rnd(k)*12,2,'#b0e6ff4d')
   }
   for(const row of this.path){
    const q=project(row.at,row.lane)
    if(!q.visible||row.at<t-.15)continue
    const x=q.x,y=q.y
    for(const b of row.block){
      if(row.objects.some(o=>o.gone&&o.lane===b.lane))continue
      const bx=project(row.at,b.lane).x
      c.fillStyle='#031c39a6';c.beginPath();c.ellipse(bx,y-2,48,10,0,0,pi*2);c.fill()
      box(bx-30,y+9,60,2,'#71aac4')
    }
    if(row.at>t&&!row.objects.some(o=>o.gone&&o.type==="spark"))glow(x,y-21,43,'#57efff65')
   }
   const x=project(t,this.pos).x
   for(let k=0;k<26;k++){
    const age=mod(t*2+rnd(k),1)
    const side=k%2?-1:1
    box(x+side*(37+age*32)+sin(k)*10,424+age*68,2+age*5,3,'#c0ebffaa')
   }
   for(let k=0;k<30;k++)box(mod(k*171-t*24,768),mod(rnd(k)*550+t*32,570),2,2,'#eafaffaa')
  })
  
  for(let row of this.path){
   for(const ob of row.objects){
    const p=project(row.at,ob.lane),gem=ob.type==='spark'
    ob.node.visible=p.visible&&!ob.gone
    if(!ob.node.visible)continue
    ob.node.setPosition(p.x,p.y-(gem?14:0)).setDepth(Math.min(80,p.y/10))
    if(gem)ob.node.setScale(1.35)
    else ob.node.setDisplaySize(p.z*(ob.type==='log7'?126:112),p.z*(ob.type==='log7'?52:69))
    if(!ob.counted&&Math.abs(row.at-t)<.115&&Math.abs(this.pos-ob.lane)<.48){
     ob.counted=ob.gone=true
     if(gem){this.points++;river++;this.collected=t}
     else{let loss=Math.ceil(this.points/4);this.points-=loss;river-=loss;this.bump=t;this.bumpType=ob.type}
     this.spray(p.x,409,gem?0x8beaff:0xffbc88)
    }
   }
  }
  const x=project(t,this.pos).x,y=415+sin(t*5)*3
  // Angle the ice and the rider together so the boots keep contact.
  const aim=Phaser.Math.Clamp(this.lane-this.pos,-1,1)
  this.bank+=(aim-this.bank)*(1-Math.exp(-dt*14))
  const tilt=1.1*sin(t*3)+this.bank*4
  this.raft.setPosition(x,y).setAngle(tilt)
  this.contact.setPosition(x,y-3).setAngle(tilt)
  this.hero.setFrame('surf_'+(Math.floor(t*10)%8)).setPosition(x,y+6).setAlpha(t-this.bump<.34?.62:1)
  this.counter.setText('✦  '+this.points)
  this.hint.setText(t-this.bump<.75?(this.bumpType==='log7'?'Коряга!':'Удар о льдину!'):t<5?'←   Маневрируй стрелками или тапом по краям   →':'Держись огоньков, обходи лёд и коряги')
 }
 spray(x,y,color){
  for(let i=0;i<9;i++){
   const p=this.add.rectangle(x,y,4,5,color).setDepth(68)
   this.tweens.add({targets:p,x:x+sin(i*5)*70,y:y-10-rnd(i)*65,alpha:0,duration:380,onComplete:()=>p.destroy()})
  }
 }
}





