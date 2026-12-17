// Precompute a thin rim on the light-facing side of the original animation.
// The source alpha is preserved, including around the head and between the legs.
function lightMasks(s){
 const list=[...Array.from({length:8},(_,i)=>'hero_run_0'+i),...jumpKeys,...skidKeys]
 for(const name of [...list,...list.map(k=>"storm_"+k)]){
  for(const side of [-1,1]){
   bake(s,'rim'+side+name,96,96,()=>{
    const sheet=name.startsWith('storm_')?'runner-wind':'runner'
    const f=actorData[sheet].frames[name.replace(/^storm_/,'')].frame
    c.drawImage(I[sheet],f.x,f.y,48,48,0,0,96,96)
    const src=c.getImageData(0,0,96,96).data
    const mask=c.createImageData(96,96),p=mask.data
    for(let i=0;i<96*96;i++){
     const k=i*4
     if(!src[k+3])continue
     const x=i%96,y=i/96|0
     const alpha=(dx,dy)=>x+dx<0||x+dx>=96||y+dy<0?0:src[k+4*(dx+96*dy)+3]
     const strong=!alpha(2*side,-2),soft=!alpha(4*side,-4)
     p[k]=255;p[k+1]=strong?210:154;p[k+2]=strong?130:67
     p[k+3]=Math.round((strong?203:soft?96:32)*(1-.46*y/96))
    }
    c.putImageData(mask,0,0)
   })
  }
 }
}
function lightPass(fx,d){
 const s=fx.scene
 let delta=mod(99-d-X+276,552)-276
 const active=!fx.day&&d+X+delta<9889
 const amount=active?ease(1-Math.abs(delta)/116):0
 const glow=amount*(1-fx.cam.air*.36)
 for(const [i,rim] of s.rims.entries()){
  const dir=i?1:-1
  const weight=unit(.5+delta*dir/100)
  rim.setVisible(glow>.025).setTexture('rim'+dir+(s.hero.texture.key==='runner-wind'?'storm_':'')+s.hero.frame.name)
     .setPosition(s.hero.x,s.hero.y).setAlpha(glow*weight*s.hero.alpha)
 }
 const air=fx.cam.air
 s.shadow.x=s.hero.x-delta*glow*.7
 s.shadow.setDisplaySize(Math.round(54-25*air+18*fx.cam.low+glow*32),Math.round(7-3*air))
 s.shadow.setAlpha((.42+glow*.18)*(1-air*.64))
}
