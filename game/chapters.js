class Interlude extends Chapter{
 constructor(name){super(name)}
 create(){
 const [kind,pic]=this.step
 this.kind=kind
 this.points=0
 this.lean=0
 this.rest=0
 background(this,pic)
 if(kind==='Kitchen')return this.kitchen()
 this.hud()
 this.hero=this.add.sprite(384,453,'performer','balance_0').setOrigin(.5,1)
 this.arrows=[-1,1].map(side=>textAt(this,384+side*213,491,side<0?'←':'→',38).setStroke('#071832',5))
 panel(this,384,520,768,112,0x040d22,.92).setDepth(90)
 panel(this,384,493,340,12,0x647690,1)
 panel(this,384,493,96,12,0x82e1f9,1)
 this.dot=this.add.circle(384,493,10,0xffbf6b).setDepth(100)
 this.hero.setTexture('performer','balance_0').setScale(3).setDepth(5)
 this.add.tileSprite(384,510,768,110,'platform').setDepth(2)
 for(const x of [112,656])this.add.image(x,457,'monitor').setDisplaySize(110,87).setDepth(6)
 this.keys=this.input.keyboard.createCursorKeys()
 }
 kitchen(){
  this.lastTap=0
  this.tickSecond=0
  this.touches=0
  this.turned=0
  this.accepted=false
  if(!this.textures.exists('offering'))this.textures.addImage('offering',I.offering)
  this.answer=this.add.image(384,288,'offering').setDisplaySize(768,576).setAlpha(0)
  this.pauseLabel=plate(this,729,36,50,46)
  for(const x of [723,735])panel(this,x,36,6,18,0xffcd86,1).setDepth(100)
  this.caption=textAt(this,384,534,'',21,'#fff5dc').setStroke('#100d20',6)
  this.objects=[
   [341,380,32,22,'«Прости меня» так и лежит в черновиках.'],
   [375,333,39,35,'Предложила бы и мне чаю, что ли.'],
   [73,258,47,45,'Налью себе чай, сделаю вид, что всё в порядке.'],
   [702,248,62,41,'Если включить музыку, она расслабится?'],
   [470,338,53,33,'Она всегда оставляет мне последнюю дольку.','Одна долька на двоих.'],
   [622,419,78,95,'Может, подсесть?'],
   [230,283,94,119,'Злится. А так хочется просто обнять.'],
   [326,226,32,38,'Нужно было, наверное, с цветами приходить.'],
   [407,168,132,90,'Да как она могла в такую метель меня прогнать?']
  ]
  this.clues=['Может, просто помолчать?','Она ведь остынет со временем?','Может, решится само собой?','Дай себе немного времени.','Подожди. Всё решится само собой.']
  this.glint=this.add.image(0,0,'guide').setScale(.27).setAlpha(0)
  this.look=-1
 }
 findObject(p){
  return this.objects.findIndex(([x,y,w,h])=>Math.abs(p.x-x)<w&&Math.abs(p.y-y)<h)
 }
 move(p){
  if(this.kind==='Kitchen'&&!this.turned)this.look=this.findObject(p)
 }
 up(){this.hold=0}
 down(p){
  if(this.kind==='Balance'){this.hold=p.x<384?-1:1;return}
  if(this.turned){
   if(Math.hypot(p.x-525,p.y-351)<55||this.findObject(p)===5)this.accepted=true
   return
  }
  const i=this.findObject(p)
  if(i<0)return
  const obj=this.objects[i]
  this.reply=obj.seen&&obj[5]?obj[5]:obj[4]
  obj.seen=true
  this.touches++
  this.lastTap=this.age
  this.look=i
 }
 roomFrame(){
  const a=this.age,quiet=a-this.lastTap
  if(!this.turned&&quiet>=30)this.turned=a
  if(!this.turned&&Math.floor(a)>this.tickSecond){
   this.tickSecond=Math.floor(a)
   sound('clock',.11,false,this.tickSecond%2?1:.85)
  }
  if(this.turned){
   const elapsed=a-this.turned
   this.answer.alpha=Math.min(1,elapsed/.55)
   this.glint.alpha=0
   let line=elapsed<.5?'':'— Будешь?'
   if(elapsed>4)line='— Садись, если хочешь.'
   if(elapsed>9)line=''
   if(this.accepted)line='— Спасибо.'
   if(elapsed>7)line='Так и начался разговор. Болтали, пока не уснули.'
   if(elapsed>11)return go(this,index+1)
   this.caption.setText(line)
   return
  }
  this.glint.alpha=0
  if(this.look>=0&&quiet<.6){
   const [x,y]=this.objects[this.look]
   this.glint.setPosition(x,y).setAlpha(.8)
  }
  let line=a<3?'Надо же что-то сказать…':''
  if(this.touches&&quiet<2.4)line=this.reply
  if(this.touches&&quiet>=3&&quiet<6)line=this.clues[Math.min(4,this.touches-1)]
  this.caption.setText(line)
 }
 frame(dt){
 const a=this.age
 if(this.kind==='Kitchen')return this.roomFrame()
 if(a>=this.step[3]){go(this,index+1);return}
 if(a>=this.rest){
  const push=this.keys.left.isDown?-1:this.keys.right.isDown?1:this.hold
  this.lean+=dt*(push*1.55+sin(a*2.8)*.75+sin(a*.94)*.63+this.lean*.64)
  if(Math.abs(this.lean)>1){
   this.fallSide=Math.sign(this.lean);falls++;this.points++;this.rest=a+.76;this.lean=0
  }
 }
 // Discrete poses. The feet stay anchored on stage through the weight shift.
 let pose='balance_'+Math.round(this.lean*4)
 if(a<this.rest){
   const q=(this.rest-a)/.76
   const idx=Math.round(Math.min(1,(1-q)*3,q*3)*4)
   pose='fall_'+this.fallSide+'_'+idx
 }
 this.hero.setFrame(pose).setPosition(384,464)
 this.dot.x=384+this.lean*162
 const correction=Math.abs(this.lean)>.22?-Math.sign(this.lean):0
 this.arrows.forEach((arrow,i)=>{
  const active=correction===(i?1:-1)
  arrow.setColor(active?'#ffcd70':'#b9d6f1').setAlpha(active?1:.48)
 })
 if(correction)this.hint.setText(correction<0?'←  Удерживай левую половину экрана или клавишу ←':'Удерживай правую половину экрана или клавишу →')
 else this.hint.setText(a<3?'Удерживай точку в голубой зоне':'Точка в центре — отпусти')
 this.counter.setText('Падения  '+this.points)
 }
}

