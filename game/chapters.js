class Interlude extends Chapter{
 constructor(name){super(name)}
 create(){
 const [kind,pic]=this.step
 this.kind=kind;this.points=0;this.lastTap=-5;this.round=0;this.selected=-1;this.lean=0;this.lane=1;this.rest=0;this.hop=-1
 background(this,pic)
 this.add.rectangle(384,288,768,576,0x050a24,.27)
 this.hud()
 this.hero=this.add.sprite(384,453,'runner','hero_idle_00').setOrigin(.5,1)
if(kind==='Kitchen'){
 this.hero.setTexture('tea7').setFlipX(true).setOrigin(1,1).setPosition(750,410).setScale(4).setDepth(3)
 
 panel(this,384,466,768,118,0x050e27,.72)
 this.hint.setText('Что делать после ссоры?')
 this.choices=['Написать','Вскипятить','Позвонить'].map((label,i)=>{
 const button=panel(this,138+i*246,435,222,53);this.add.image(59+i*246,435,['sms','kettle','call'][i]).setDisplaySize(40,40).setDepth(99)
 return {button,label:textAt(this,158+i*246,435,(i+1)+'  '+label,17)}
 })
 this.bar=panel(this,384,495,460,7,0xffb875)
 }else{
 this.hint.setText('Удерживай левую или правую сторону для равновесия')
 panel(this,384,105,340,8);panel(this,384,105,96,8,0x82e1f9)
 this.dot=this.add.circle(384,105,10,0xffbf6b).setDepth(100)
 this.hero.setTexture('performer','balance_0').setScale(3).setDepth(5)
 this.add.tileSprite(384,510,768,110,'platform').setDepth(2)
 for(const x of [112,656])this.add.image(x,457,'monitor').setDisplaySize(110,87).setDepth(6)
 this.keys=this.input.keyboard.createCursorKeys()
 }
 }
 key(k){
  if(this.kind==='Balance')return
  const actions={Digit1:0,Digit2:1,Digit3:2,ArrowLeft:0,ArrowUp:1,ArrowRight:2,Space:2,Enter:2}
  if(Object.hasOwn(actions,k))this.choose(actions[k])
 }
 choose(i){
  if(this.rest||this.age>=this.step[3]-3)return
  this.lastTap=this.age
  this.selected=i
  const replies=[
   ['Стереть последнее слово. И ещё одно.','Чайник загудел. Стало чуть легче.','Гудки слышны из соседней комнаты.'],
   ['«Чаю будешь?» Две галочки.','Ставлю на стол вторую чашку.','За стеной тихо смеются.'],
   ['«Я на кухне».','Она достала варенье.','Дверь открывается ещё до гудка.']
  ]
  this.hint.setText(replies[this.round][i])
 }
 up(){this.hold=0}
 down(p){
  if(this.kind==='Kitchen'&&Math.abs(p.y-435)<=27){
   const i=this.choices.findIndex(({button})=>Math.abs(p.x-button.x)<=111)
   if(i>=0)this.choose(i)
  }
 if(this.kind==='Balance')this.hold=p.x<384?-1:1
 }
 frame(dt){
 const a=this.age
 if(a>=this.step[3]){go(this,index+1);return}
 
if(this.kind==='Kitchen'){
  this.hero.y=410+sin(a*2)
 this.choices.forEach(({button,label},i)=>{
  const active=i===this.selected&&a-this.lastTap<.6
  button.setFillStyle(active?0x395679:0x050e27,.93)
  label.setColor(active?'#ffcd85':'#ffffff')
 })
 const playTime=this.step[3]-3
 const phase=a*3/playTime
 this.round=Math.min(2,Math.floor(phase))
 this.bar.displayWidth=460*(1-phase%1)
 if(a-this.lastTap>2)this.hint.setText(['Что делать после ссоры?','На столе одна чашка. А нас двое.','За дверью послышались шаги…'][this.round])
 if(a>=playTime){
  this.hint.setText('Сидим рядом. Чай опять остыл.')
  this.bar.visible=false
  this.choices.forEach(({label})=>label.setAlpha(.42))
 }
 }else{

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
 this.counter.setText('Падения  '+this.points)
 }
 }
}


