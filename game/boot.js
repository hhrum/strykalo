class Boot extends Phaser.Scene{
 constructor(){super('Boot')}
 create(){
 for(let i=0;i<10;i++)this.textures.addImage('pic'+i,I['pic'+i])
 for(const name in actorData)this.textures.addAtlas(name,I[name],actorData[name])
 bake(this,'guide',128,128,()=>star(64,64,21,'#5be7ff'))
 bake(this,'spark',64,64,()=>star(32,32,10,'#35dfff'))
 

 for(const name of ['iceRaft','drift','log7'])this.textures.addCanvas(name,crop(I[name]))
 for(const name of ['pine','bank7','reed7'])this.textures.addCanvas('bank'+name,crop(I[name]))
 for(const key of ['window7','door','pipe7','lamp7','tread7','boxes7','bench7'])I[key]=crop(I[key])
 this.textures.addCanvas('tea7',crop(I.tea7))
 bake(this,'case',144,96,()=>c.drawImage(I.case,5,5,134,91))
 for(const key of ['tea','stairs','floe','monitor','sms','call','kettle'])this.textures.addCanvas(key,I[key])
 for(const key of ['yard','snowball','brothers','puddle','rear',...Array.from({length:8},(_,i)=>'kat'+i)])this.textures.addImage(key,I[key])
 bake(this,'windowNight',768,576,()=>{
  c.drawImage(I.pic0,0,0,768,576)
  // Cover the large baked star with the neighbouring night sky.
  c.fillStyle='#142343'
  c.beginPath();c.arc(505,126,47,0,Math.PI*2);c.fill()
  for(let i=0;i<15;i++)box(479+i*17%55,96+i*23%62,2,2,'#b4ceef')
 })
 bake(this,'windowLight',80,80,()=>{glow(40,40,39,'#73e8ffca');glow(40,40,14,'#deffff');box(37,37,6,6,'#ffffff')})
 const memories=[I.echo0,I.echo1,I.echo2,I.solo,I.guitar,I.knees].map(crop)
 const visitor=document.createElement('canvas')
 visitor.width=I.runner.width
 visitor.height=I.runner.height
 const ink=visitor.getContext('2d')
 ink.drawImage(I.runner,0,0)
 ink.globalCompositeOperation='source-in'
 ink.fillStyle='#0b162e'
 ink.fillRect(0,0,visitor.width,visitor.height)
 ink.globalCompositeOperation='destination-over'
 ink.shadowColor='#ffda91'
 ink.shadowOffsetX=1
 ink.shadowOffsetY=-1
 ink.drawImage(I.runner,0,0)
 this.textures.addAtlas('visitor',visitor,actorData.runner)
 for(let motif=0;motif<6;motif++)for(let frame=0;frame<8;frame++){
  bake(this,'shade'+(motif*8+frame),176,128,()=>{
   const phase=frame*pi/4
   c.save()
   c.imageSmoothingEnabled=false
   c.translate(24,0)
   for(let layer=0;layer<4;layer++){
    c.fillStyle=['#a7b3db48','#7a87b166','#384367b0','#585575ad'][layer]
    for(let row=0;row<36;row++){
     const y=22+row*2+layer*3
     if(y>=94)break
     const width=Math.round((72-layer*8)*Math.sqrt(1-((row-30)/31)**2))
     const offset=Math.round(5*sin(row*.32+phase+layer)+3*sin(row*.7-phase))
     c.fillRect(64-width+offset,y,width*2,2)
    }
   }
   for(let i=0;i<24;i++){
    const drift=(i*7+frame*2)%16
    c.fillStyle='#b8b8dc50'
    c.fillRect(64+(i%2?1:-1)*(26+i+drift),39+i*2,10+i%6,2)
   }
   const art=memories[motif]
   const scale=Math.min(96/art.width,60/art.height)
   const w=Math.round(scale*art.width),h=Math.round(scale*art.height)
   glow(64,62,54,'#111831ed')
   c.globalAlpha=.95+.05*sin(phase)
   c.imageSmoothingEnabled=motif<3
   if(motif>=3)c.filter="grayscale(1) sepia(.6) hue-rotate(165deg) brightness(1.3)"
   c.drawImage(art,Math.round(64-w/2),91-h,w,h)
   c.restore()
  })
 }
 bake(this,'platform',768,115,()=>c.drawImage(I.floor,0,42,384,30,0,0,768,115));bake(this,'table',440,130,()=>c.drawImage(I.tea,0,Math.round(I.tea.height*.705),4,Math.floor(I.tea.height*.26),0,0,440,130))
 scoreScene(-1,0)
 this.scene.start('Cover')
 }
}
Promise.all(Object.keys(A).map(k=>{let im=I[k]=new Image();im.src=A[k];return im.decode()})).then(()=>{
 scenery();prepareArt();prepareClose()
 window.game=new Phaser.Game({type:Phaser.CANVAS,canvas:el,width:768,height:576,pixelArt:true,audio:{noAudio:true},scene:[new Boot(),new Card('Cover'),new Card('Slide'),new Run(),new IceRun(),new TowerRun(),...['Kitchen','Balance'].map(k=>new Interlude(k)),new Card('End')]})
})







