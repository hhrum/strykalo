// PixelLab frames are transparent. Frame selection follows simulation time,
// so pause and retries have no outstanding tweens or particle timers.
function fxDraw(tex,x,y,w,h,alpha=1,angle=0,flip=false){
 if(alpha<=0||x<-w||x>768+w||y<-h||y>576+h)return
 c.save()
 c.globalAlpha=unit(alpha)
 c.translate(Math.round(x),Math.round(y))
 if(angle)c.rotate(angle)
 if(flip)c.scale(-1,1)
 c.drawImage(tex,-Math.round(w/2),-Math.round(h/2),Math.round(w),Math.round(h))
 c.restore()
}
const sequence=(id,u)=>I['fx_'+id+'Seq'+Math.min(8,Math.floor(unit(u)*9))]
function popFX(name,p,x,y,w,h,opacity=1,flip=false){
 if(p<0||p>=1)return
 const expand=.74+.39*ease(p*2)
 fxDraw(sequence(name,p),x,y,w*expand,h*expand,opacity*(1-ease((p-.28)/.72)),0,flip)
}
class StreetEffects{
 constructor(scene,cam){
  this.scene=scene;this.cam=cam
  this.reduced=cam.reduced
  this.events=[]
  this.lastPickup=-10;this.hitLoss=0
  this.day=scene.step[1]===1
  this.counterBase=scene.counter.scaleX
  this.trails=Array.from({length:9},(_,i)=>{
   const src=I['fx_trailSeq'+i],b=document.createElement('canvas')
   b.width=src.width;b.height=src.height
   const pen=b.getContext('2d');pen.drawImage(src,0,0)
   pen.globalCompositeOperation='source-atop'
   pen.fillStyle='#77ddff';pen.fillRect(0,0,b.width,b.height)
   return b
  })
  this.path=[]
 }
 // Called inside the collision step, not once per draw.
 trigger(type,y,n=0){
  this.events.push({type,at:t,y,n})
  if(type==='take')this.lastPickup=t
  if(type==='hit')this.hitLoss=n
 }
 sample(){
  const s=this.scene,cam=this.cam
  const x=s.guide.x-cam.x,y=s.guide.y-cam.y
  if(!this.path.length||t-this.path[0].time>=.024)this.path.unshift({x,y,time:t})
  while(this.path.length&&t-this.path[this.path.length-1].time>.53)this.path.pop()
  for(let i=this.events.length-1;i>=0;i--)if(t-this.events[i].at>1)this.events.splice(i,1)
  const light=unit(1-(t-this.lastPickup)/.25)
  s.counter.setScale(this.counterBase*(1+.13*light*(this.reduced?0:1)))
  s.counter.setColor(t-hit<.5?'#ffadba':light>.2?'#fffceb':'#8bebff')
  if(index!==4)s.guide.setScale(1+.075*sin(t*5))

 }
 // Draw above the street, but underneath the runner and the pickups.
 behind(d){
  const cam=this.cam,x=X+cam.x,y=Y+cam.y
  const ground=y-3
  for(const ev of this.events){
    if(ev.type==='hit'){
      const u=t-ev.at
      popFX('crack',u/.38,x+19-u*speed,ev.y+cam.y,121,90,.88)
    }
  }
  const age=t-jump,after=t-land,sliding=t-slide
  const wind=t-this.scene.wind
  for(let i=0;i<3;i++){
    const at=mod(380+i*427-d*.78-t*19,1281)-219
    fxDraw(I.fx_mist,at,413+6*sin(t+i)+cam.y,430,49,this.day?.10:.14)
  }
  // Reflected orange light and cold blue spark glints in the snow.
  for(let i=0;i<3;i++){
   const p=mod(130+i*552-d,1656)-31
   if(!this.day&&p+d<=9889){
    glow(p,ground-1,63,'#ffb45155')
    for(let j=0;j<9;j++)box(p-34+rnd(j)*57,ground-5+rnd(18+j)*14,5+rnd(j+10)*11,2,'#ffdf9666')
    const warm=unit(1-Math.abs(p-x)/92)
    if(warm>0){c.globalAlpha=warm;glow(x,ground-height()-51,65,'#ffab3b32');c.globalAlpha=1}
   }
  }
  for(const gem of gems){
   if(gem.node.visible&&gem.y>Y-61){
    const px=gem.node.x
    glow(px,ground,19,'#41ecff5c')
    box(px-6,ground+1,12,2,'#68eaff80')
   }
  }
  if(!this.reduced){
   // Short footprints recede with the street and stay put in world space.
   for(const ev of this.events){
    if(ev.type!=='step')continue
    const u=t-ev.at
    const sx=x-8-speed*u
    fxDraw(sequence('puff',u/.26),sx,ground-7-u*18,23,16,.55*(1-unit(u/.26)))
    if(u<.68){
     c.globalAlpha=.46*(1-u/.68)
     box(sx-7,ground+1,13,3,'#3c608a')
     box(sx-8,ground+4,14,1,'#dcffff')
     c.globalAlpha=1
    }
   }
   const breath=mod(t+.5,1.96)
   if(breath<.53&&cam.low<.1&&height()<10){
    popFX('breath',breath/.53,x+22-breath*68,y-69-breath*27,34,21,.53)
   }
   if(this.scene.dog.visible){
    const dog=this.scene.dog
    const phase=mod(t*3.82,1)
    popFX('puff',phase,dog.x-23-phase*30,ground-10,26,16,.52)
    popFX('breath',mod(t,1)/.48,dog.x+(dog.flipX?-28:28), dog.y-42,22,15,.4)
   }
  }
  if(age<.35)popFX('spritz',age/.35,x-23-age*142,ground-14,71,29,.92)
  if(after<.36){
    popFX('kick',after/.36,x-7-after*163,ground-9,90,27,.82)
    popFX('puff',after/.33,x+19-after*36,ground-10,43,28,.73,true)
  }
  if(sliding<.67){
   for(let j=0;j<4;j++){
     const a=sliding-j*.117
     popFX('spritz',a/.315,x-27-a*227,ground-11,79,26,.87)
   }
  }
  if(this.scene.dog.visible){
   const dog=this.scene.dog
   c.fillStyle='#101d4160';c.beginPath();c.ellipse(dog.x,ground+2,28,3,0,0,pi*2);c.fill()
  }
  const guide=this.scene.guide
  const phase=mod(t,2.3)
  if(index!==4&&phase<.5)popFX('glint',phase*2,guide.x+5,guide.y-2,74,28,.78)
  if(t-this.scene.joy<2.5){
    const dt=t-this.scene.joy
    for(let k=0;k<5;k++){
     const px=mod(k*270+90-d*.81,1350)-160
     popFX('sparkle',mod(dt-k*.21,1),px,135+sin(k)*11,33,33,.92)
    }
  }
  if(index!==4&&!this.reduced){
   for(const p of this.path){
    const u=t-p.time
    const gx=p.x+cam.x-218*u
    const gy=p.y+cam.y+sin(u*17)*5
    c.globalAlpha=unit(1-u/.53)*.72
    box(gx,gy,u<.13?4:2,2,'#a9fdff')
   }
   c.globalAlpha=1
   fxDraw(this.trails[Math.floor(mod(t*12,9))],guide.x-54,guide.y,112,24,.68)
  }
  if(wind>=0&&wind<2.4&&!this.reduced){
   for(let j=0;j<6;j++){
    const q=wind-j*.23
    if(q>=0&&q<1.18)fxDraw(I.fx_wind,856-900*q,184+rnd(4+j)*176,190,41,sin(q*pi/1.18)*.44)
   }
  }
 }
 front(d){
  const cam=this.cam,x=X+cam.x,y=Y+cam.y
  for(const ev of this.events){
   const u=t-ev.at
   if(ev.type==='take'){
    const a=u/.36,cy=ev.y+cam.y
    popFX('collect',a,x+18-u*99,cy-22*a,57,57,.88)
    if(!this.reduced&&a<1){
     const k=ease(a),sx=x+10+(74-x-10)*k
     const sy=cy+(26-cy)*k-53*sin(pi*k)
     fxDraw(I.fx_splinter,sx,sy,14-5*k,14-5*k,1-k*.5,-a*3)
    }
   }
   if(ev.type==='hit'&&u<.75){
    const sy=ev.y+cam.y

    if(!this.reduced){
     for(let j=0;j<9;j++){
      const r=80+144*rnd(j),vx=(j-5)*36
      const py=sy-u*r+u*u*343
      if(py>y)continue
      fxDraw(I.fx_icechip,x+u*vx,py,9,9,unit(1-u/.64),j+u*6)
     }
    }
    if(ev.n>0){
      c.globalAlpha=unit((.75-u)*4)
      c.shadowColor='#050f27';c.shadowBlur=4
      label('−'+ev.n+' ✦',x-64,y-125-38*u,20,'#ffdfe4')
      c.shadowBlur=0
      c.globalAlpha=1
    }
   }
  }
  // Isolated atmospheric flakes, brightest when crossing a lamp.
  const gust=unit(1-Math.abs(t-this.scene.wind-1.1)/1.1)
  if(!this.reduced)for(let j=0;j<29;j++){
    const sx=mod(97*j-d*1.14-t*24,809)-19
    const sy=mod(71*j+t*(46+j%8),600)-12
    const near=mod(sx+d-99+276,552)-276
    const lit=!this.day&&Math.abs(near)<62&&sy>185&&sy<452
    c.globalAlpha=.33+rnd(j)*.42
    box(sx,sy,3+j%3+gust*8,3+j%2,lit?'#ffdb9d':'#d9edff')
    c.globalAlpha=1
  }
  if(!this.reduced)for(let i=0;i<6;i++){
    const px=mod(i*615+340-d*1.42,3690)-215
    if(px<-200||px>969)continue
    fxDraw(I.fx_frost,px,53+cam.y*1.3,343,163,.88,0,i%2)
  }
  if(cam.home>0){
   const band=c.createLinearGradient(0,130,0,465)
   band.addColorStop(0,'#ffcfa000')
   band.addColorStop(.65,'#ffb066')
   band.addColorStop(1,'#ffc08000')
   c.globalAlpha=.11*cam.home;box(0,0,768,480,band);c.globalAlpha=1
  }
  const shine=t-this.scene.joy
  if(shine<2.4)for(let i=0;i<10;i++){
    const p=mod(shine-i*.065+2,1)
    popFX('sparkle',p,mod(i*91-d*.81,855)-32,125+sin(i)*17,28,28,.9)
  }
  if(t-hit<.32){
   const a=unit(1-(t-hit)/.32)
   const g=c.createLinearGradient(0,0,210,0)
   g.addColorStop(0,'#fa4788');g.addColorStop(1,'#fa478800')
   c.globalAlpha=a*(this.reduced?.08:.20);box(0,0,211,576,g);c.globalAlpha=1
  }
 }
}

