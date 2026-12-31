const el=document.querySelector('canvas'),I={},pi=Math.PI,sin=Math.sin

let c,duration=38,speed=268;const X=203,Y=460
let t=0,mode=0,score=0,jump=-2,slide=-2,hit=-2,land=-2,particles=[],gems=[],hazards=[],now=0,prev=0,pressed=null,queued=0
const rnd=i=>Math.abs(sin(i*131.231+23)*41931)%1,mod=(a,b)=>(a%b+b)%b
function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
function label(s,x,y,size,color='#fff',align='center'){c.textAlign=align;c.fillStyle=color;c.font='bold '+size+'px Arial';c.fillText(s,x,y)}
function glow(x,y,r,color){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');box(x-r,y-r,r*2,r*2,g)}
function sprite(k,x,y,z=1){let [n,a,b,w,h]=F[k];c.drawImage(I[n],a,b,w,h,Math.round(x),Math.round(y),Math.round(w*z),Math.round(h*z))}

function star(x,y,r,col){
 glow(x,y,r*3,col+'80')
 c.drawImage(I.spark,Math.round(x-r*1.25),Math.round(y-r*1.25),Math.round(r*2.5),Math.round(r*2.5))
}
function crop(im){
 let b=document.createElement('canvas'),w=b.width=im.width,h=b.height=im.height
 const ctx=b.getContext('2d');ctx.drawImage(im,0,0)
 const data=ctx.getImageData(0,0,w,h).data
 let x=w,y=h,r=0,z=0
 for(let i=0;i<w*h;i++)if(data[4*i+3]>45){x=Math.min(x,i%w);r=Math.max(r,i%w);y=Math.min(y,i/w|0);z=Math.max(z,i/w|0)}
 b.width=r-x+1;b.height=z-y+1;ctx.drawImage(im,-x,-y);return b
}
function scenery(){
 for(const k of ['stairs','case','tea','floe','fog','high','rail','monitor','sms','call','kettle','lights'])I[k]=crop(I[k])

 const stair=I.stairs,ctx=stair.getContext('2d')
 const px=ctx.getImageData(0,0,stair.width,stair.height)
 for(let i=0;i<px.data.length;i+=4){
   let x=i/4%stair.width,y=Math.floor(i/4/stair.width)
   const edge=stair.height*(1-x/stair.width)
   if(y>edge+19)px.data[i+3]=0
   px.data[i]*=.69;px.data[i+1]*=.74;px.data[i+2]=px.data[i+2]*.73+24
 }
 ctx.putImageData(px,0,0)
 for(const layer of ['skyline_far','skyline_mid']){
  const b=crop(I[layer]),ctx=b.getContext('2d')
  ctx.globalCompositeOperation='source-atop'
  ctx.fillStyle=layer==='skyline_far'?'#283d75e6':'#10244bd2'
  ctx.fillRect(0,0,b.width,b.height)
  I[layer+'_night']=b
 }
}
// Signed encounter times in seconds. Negative marks an overhead obstacle.
const courses={
 2:[3.6,7.3,-11.2,14.4,17.1,-21.2,24.3,-27.1,-30.1,33.8],
 4:[3.6,-6.8,9.5,-13.1,-15.7,19.5,22.2,-25,28.6,31.2,-34,37.5]
}
function start(){
 t=score=queued=0;mode=1;jump=slide=hit=land=-2;particles=[];hazards=[];gems=[]
 const course=courses[index]??Array.from({length:Math.floor((duration-1)/3.48)},(_,i)=>3.6+i*3.48)
 for(const [i,cue] of course.entries()){
 const at=Math.abs(cue),high=cue<0
 hazards.push({at,high,motif:[2,0,1][i%3]})
 for(let j=-3;j<=3;j++)gems.push({at:at+j*.225,y:Y-36-(high?0:Math.max(0,116-j*j*30))})}
 for(let j=0;j<5;j++)gems.push({at:1+j*.23,y:Y-38})
}
const height=()=>Math.max(0,(t-jump)*(0.72-t+jump)*940)
function action(down){if(mode!==1){start();return}if(down){if(!height()&&t-slide>.57)slide=t}else if(!height()&&t-slide>.57)jump=t;else queued=t+.13}
function burst(x,y,n,col){for(let i=0;i<n;i++)particles.push({x,y,vx:Math.random()*340-200,vy:-Math.random()*280,col,life:.55})}
function tick(dt,fx){
 if(mode!==1)return
 let h=height();t+=dt;if(h&&!height()){land=t;if(!fx)burst(X,Y,6,'#bddffa')}
 if(queued>t&&!height()&&t-slide>.57){jump=t;queued=0}
 let y=Y-height(),low=t-slide<.57
 for(let g of gems)if(!g.off&&Math.abs(g.at-t)<.106&&Math.abs(g.y-y+(low?22:43))<48){g.off=true;score++;if(fx)fx.trigger('take',g.y);else burst(X,g.y,5,'#58eaff')}
 for(let a of hazards)if(!a.off&&Math.abs(t-a.at)<.115&&(a.high?!low:height()<53)){a.off=true;hit=t;const lost=Math.ceil(score*.25);score-=lost;if(fx)fx.trigger('hit',Y-(a.high?95:29),lost);else burst(X,y-42,23,'#79edff')}
 for(let p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=670*dt;p.life-=dt}particles=particles.filter(p=>p.life>0)
 if(t>=duration)mode=2
}
// Each entry gives the art key, centre X in the street layer, height and optional baseline.
const street=[
 ['birch',-10,310],['bench',390,46],['tree',580,239],['snowman',762,87],
 ['bush',920,63],['pine',1010,204],["sedan1",1230,84,439],['maple',1450,293],
 ['swing',1710,158],['slide',1970,144],['rocket',2160,192],['bush',2290,60],
 ['birch',2410,280],['kiosk',2650,152],['bench',2840,45],['stop',3080,150],
 ["coach",3530,156,439],['pine',3850,206],['bush',3980,50],
 ['green',4210,160],['rust',4490,153],["snowtruck",4840,123,439],
 ['maple',5060,318],['bench',5220,45],['tree',5460,276],['snowman',5610,84],
 ["sedan2",5890,82,439],['birch',6050,269],['pine',6190,187],['bush',6300,43],
 ['rocket',6450,191],['swing',6670,160],['maple',6910,289],
 ["wire",7310,179,439],['stop',7800,159],['birch',7950,279],['kiosk',8230,165],
 ['bush',8470,48],['rust',8740,155],['green',9040,159],['pine',9310,206],
 ['bench',9490,48],['tree',9740,240],['snowman',9890,93],['birch',10110,290],['stop',10370,150],['bench',10630,48],['tree',10830,243],['snowman',11030,93]
]
const vehicleKeys=new Set(["sedan1","coach","snowtruck","sedan2","wire"])
const art={}
function prepareArt(){
 for(const key of new Set(street.map(v=>v[0]))){
  const im=I[key];if(!im)continue
  const b=document.createElement('canvas'),w=b.width=im.width,h=b.height=im.height
  const ctx=b.getContext('2d');ctx.drawImage(im,0,0)
  const rgba=ctx.getImageData(0,0,w,h),data=rgba.data
  let l=w,r=0,u=h,v=0
  for(let i=0;i<w*h;i++){
   const off=i*4
   if(data[off+3]<40)continue
   const x=i%w,y=Math.floor(i/w)
   l=Math.min(l,x);r=Math.max(r,x);u=Math.min(u,y);v=Math.max(v,y)
   if(vehicleKeys.has(key)){
    const [r,g,b]=[data[off],data[off+1],data[off+2]]
    const neutral=(r+g+b)/3
    const warm=r>180&&g>105&&b<120
    data[off]=r*(warm?.82:.51)+neutral*.12+6
    data[off+1]=g*(warm?.82:.59)+neutral*.12+10
    data[off+2]=b*.71+neutral*.12+24
    continue
   }
   if(key==='tree'||key!=='bus'&&data[off]>data[off+2]*1.45&&data[off]>155)continue
   data[off]=data[off]*.68+3;data[off+1]=data[off+1]*.74+6;data[off+2]=data[off+2]*.87+20
  }
  ctx.putImageData(rgba,0,0)
  art[key]=[b,l,u,r-l+1,v-u+1]
 }
}
function prop(key,x,h,y){
 if(key==='bench'){if(x<-60||x>830)return;sprite('bench',x-48,y-47);box(x-42,y-47,84,4,'#cfdefb');return}
 const [b,l,u,w,a]=art[key],width=Math.round(h*w/a)
 if(x+width/2<-5||x-width/2>773)return
 if(vehicleKeys.has(key)){
   box(x-width*.45,y-4,Math.floor(width*.9),6,'#0a173bc4')
   box(x-width*.37,y-1,Math.floor(width*.74),4,'#071533')
 }
 c.drawImage(b,l,u,w,a,Math.round(x-width/2),y-h,width,h);c.globalAlpha=1
 if(vehicleKeys.has(key)){
  for(let i=0;i<20;i++)box(x-width*.5+rnd(i*11)*width,y-3+rnd(i)*4,4+Math.floor(rnd(i+4)*9),2,'#aac3e3aa')
 }
 if(key==='kiosk'||key==='stop')glow(x,y-h*.51,100,'#ffb54944')
 if(key==='tree'){glow(x,y-h+17,31,'#ffba5688')
 for(let j=0;j<8;j++){let r=j*.087+.23;glow(x+sin(j*4)*r*h*.25,y-h+h*r,12,sin(now*3+j)>.1?'#ffba4288':'#ffb55438')}}
}


function city(d,panY=0){
 let sky=c.createLinearGradient(0,0,0,460);const day=index===4;sky.addColorStop(0,day?'#6196bc':'#061132');sky.addColorStop(.72,day?'#ffd0ab':'#575483');sky.addColorStop(1,day?'#ffdcae':'#ef9f87');box(0,-30,768,620,sky)
 if(!day)for(let i=0;i<100;i++)box(mod(i*193-d*.012,780),rnd(i)*247,2,2,'#d6ecff88')
 if((index===2||index===15)&&t>duration-7)for(let n=0;n<5;n++){
 const u=t-duration+7-n*1.47
 if(u<0||u>1.7)continue
 const x=[230,545,565,482,369][n],y=106+42*rnd(n)
 c.globalAlpha=1-u/1.7
 glow(x,y,75,'#ffbd5555')
 for(let i=0;i<48;i++){
 let r=(1-Math.exp(-u*3))*(70+40*rnd(i)),a=i*pi/24
 box(x+r*Math.cos(a),y+r*sin(a)+u*u*23,3,3,n%2?'#ffb773':'#fff2b0')
 }
 c.globalAlpha=1
}

 c.save();c.translate(0,Math.round(panY*.12));const mx=608-d*.008
 glow(mx,105,89,'#ffebba55');sprite('moon',mx-28,77,2)
 c.globalAlpha=day?.64:.14
 for(let i=0;i<3;i++)sprite('cloud_far',mod(200+440*i-d*.045,1320)-320,122+i*22,1.45)
 c.globalAlpha=1
 c.restore();c.save();c.translate(0,Math.round(panY*.31))
 for(const [key,rate,y,h] of [['skyline_far',.09,152,288],['skyline_mid',.23,238,203]]){
  const w=Math.round(512*h/I[key].height)
  for(let x=-Math.round(mod(d*rate,w));x<768;x+=w){
   c.drawImage(I[day?key:key+'_night'],x,y,w,h)
   if(!day)c.drawImage(I[key+'_emit'],x,y,w,h)
  }
 }
 c.restore();c.save();c.translate(0,Math.round(panY*.55))
 c.globalAlpha=day?.84:.63
 for(let x=-Math.round(mod(d*.36,268));x<768;x+=268)sprite('overpass',x,309,.705)
 c.globalAlpha=1
 const train=mod(now*88+d*.36,2460)-1490
 for(let j=0;j<5;j++){
  let x=train+j*291
  if(x<-300||x>768)continue
  c.globalAlpha=day?.93:.63;sprite('train_car',x,279,.75);c.globalAlpha=1;if(!day)sprite('train_car_emit',x,279,.75)
 }
 for(let i=0;i<8;i++){
  let x=mod(i*150-d*.68,1200)-150
  c.drawImage(closeArt.pine,Math.floor(x),330,85,119)
 }
 c.restore();c.save();c.translate(0,Math.round(panY*.78))
 // Street numbers stay attached to the same houses throughout the run.
 for(const [idx,left] of [-100,1060,2090,3490,4360,5550,6580,7520].entries()){
  const x=Math.round(left-d*.78)
  if(x<-760||x>800)continue
  const roof=idx%3===1?-127:83,style='ABCAABCA'[idx],count=[2,2,1,2,3,1,2,2][idx]
  for(let k=0;k<count;k++){
   const xx=x+k*240,mid=style==='A'?'fac_A'+(1+k%2)+'_mid':'fac_'+style+'_mid'
   const shop=style==='A'&&!k?(idx===0?'shop':'tvshop'):style==='C'?'pharm':'entr'

   const parts=[[mid,104],['fac_'+style+'_gf_'+shop,314],['fac_'+style+'_roof',roof]]
   if(roof<0)parts.push([mid,-106])
   for(const [f,y] of parts){
    sprite(f,xx,y);box(xx,y,242,F[f][4],day?'#40395a59':'#131a3bd0')
    if(!day&&F[f+'_emit'])sprite(f+'_emit',xx,y)
    if(!day&&F[f+'_emit2']&&(idx+k)%2)sprite(f+'_emit2',xx,y)
   }
   box(xx,roof-1,242,6,'#97b4de');box(xx,307,242,4,'#7895bf')
   glow(xx+112,373,85,'#ff912f50')
  }
  box(x+240*count,roof+7,22,438-roof,'#0a1631')
  box(x+12,324,33,19,'#243662');label(String(8+idx*2),x+28,339,14)
 }

 if(!day)for(let x=-Math.round(mod(d*.81,270));x<768;x+=270){
   c.drawImage(I.lights,x,108,271,38)
   glow(x+122,146,42,'#ffac3b36')
 }
 c.restore()
}
function road(d){
 for(let k=0;k<20;k++){
  let x=k*510-d*.96
  if(x<-220||x>770||street.some(([key,pos])=>vehicleKeys.has(key)&&Math.abs(pos-(k*510+67-384)*.92/.96-384)<256))continue
  
  c.drawImage(I.rail,Math.round(x),393,134,60)
 }
 for(let x=-Math.round(mod(d,768));x<768;x+=768){
  c.drawImage(I.underground_wall,x,469,768,114)
  c.drawImage(I.ground,0,17,384,55,x,442,768,78)
  box(x,467,768,54,index===4?'#141b4155':'#061237a6')
 }
 for(let j=0;j<3;j++){
  let x=mod(130+j*552-d,1656)-70
  if(d+x>9850)continue
  sprite('lamp_street',x,173,.88)
  if(index!==4){
   sprite('lamp_street_emit',x,173,.88)
   glow(x+39,186,78,'#ffb343a0')
   sprite('light_cone_street',x-48,185,1.11)
   sprite('light_pool_street',x-80,420,.95)
  }
 }
}
const closeArt={}
function prepareClose(){
 for(const key of ['maple','bush','pine']){
  const [b,l,u,w,h]=art[key]
  const pic=document.createElement('canvas');pic.width=w;pic.height=h
  const ctx=pic.getContext('2d');ctx.drawImage(b,l,u,w,h,0,0,w,h)
  const pixels=ctx.getImageData(0,0,w,h),p=pixels.data
  for(let i=0;i<p.length;i+=4){
    const light=p[i+1]/200
    p[i]=3+25*light;p[i+1]=9+40*light;p[i+2]=26+57*light
  }
  ctx.putImageData(pixels,0,0);closeArt[key]=pic
 }
}
function foreground(d){
 // Foreground stays outside the lane, leaving the guide and pickup paths visible.
 const scroll=d*1.31
 for(let i=0;i<14;i++){
  const x=Math.round(44+i*1120+Math.sin(i*7)*175-scroll)
  if(x<-500||x>1260)continue
  c.save()
  c.translate(x,0)
  if(i%2)c.scale(-1,1)
  const scale=i%3===0?1:.78
  c.scale(scale,-scale)
  c.drawImage(closeArt.maple,-322,-200,662,471)
  c.restore()
 }
 for(let i=0;i<21;i++){
  let x=Math.round(32+i*735-scroll)
  if(x<-490||x>1040)continue

  if(i%3!==1)c.drawImage(I.rail,x,471,310,147)
  c.drawImage(closeArt.bush,x-156,476+i%4*9,273,104)
  if(i%3===1)c.drawImage(closeArt.bush,x+55,501,230,88)
 }
}



function paintSnow(d){for(let i=0;i<200;i++){let z=i%3+1;box(mod(i*59-d*z*.4-now*z*11+sin(now+i)*9,768),mod(rnd(i)*600+now*18*z,600)-15,z,z,'#f1fcff99')}
}

