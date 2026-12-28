// Durations are in seconds. Cues are measured from the start of a run.
const route=[
 ['Cover',7,'РАЗВЛЕЧЕНИЕ'],
 ['Slide',0,'31 декабря','Один огонёк на гирлянде погас.\nА потом я увидел его за окном.',6],
 ['Run',0,'ЗИМНИЙ ДВОР',36,[[6,'dog'],[15,'gust'],[23,'bells'],[31,'dog']]],
 ['Slide',1,'Диктор','В каждом телевизоре — один и тот же диктор.\nА в стекле мы с братом. По колено в снегу.',6],
 ['Run',1,'ПОГОНЯ',40,[[3,'dog'],[17,'bells'],[23,'dog'],[30,'gust'],[33,'bells']]],
 ['Slide',2,'У реки','Ветер поднял снег. Когда я открыл глаза,\nмежду нами уже плыли льдины.',5],
 ['Ice',2,'НА ЛЬДИНАХ',49],
 ['Slide',3,'Подъезд','На том берегу горело одно окно.\nКажется, я помню этот подъезд.',5],
 ['Stairs',3,'ПОДЪЕЗД',69],
 ['Slide',4,'Дома','Тот вечер… Столько я наговорил лишнего тогда.\nНо как иначе?',5],
 ['Kitchen',4,'КУХНЯ',74],
 ['Slide',5,'За кулисами','Где я проснулся? Наша старая гримёрка?\nИ опять эта звезда!',5],
 ['Run',5,'ЗА КУЛИСАМИ',36,[[4,'flash'],[9,'flash'],[14,'bells'],[19,'flash'],[25,'bells'],[31,'flash'],[34,'bells']]],
 ['Balance',6,'РАВНОВЕСИЕ',36],
 ['Slide',6,'Пора назад','Снова упал. Кажется, забыл, зачем бежал.',5],
 ['Run',7,'ОБРАТНЫЙ ПУТЬ',36,[[3,'memory',6],[8,'memory',5],[13,'memory',4],[18,'memory',3],[23,'memory',2],[27,'memory','brothers'],[30,'memory',1],[33,'bells']]],
 ['Slide',9,'','Та же скамейка. Тот же фонарь.\nЯ остановился. И звезда сама легла на ладонь.',14],
 ['End',7,'РАЗВЛЕЧЕНИЕ']
]
let index=0,total=0,falls=0,river=0
function go(scene,n){
 if(scene.leaving)return
 scene.leaving=true
 if(n<=1){total=falls=river=0}
 if(n===1&&index===0)runSeed=crypto.getRandomValues(new Uint32Array(1))[0]
 scoreScene(index,n)
 index=n
 scene.scene.start(route[n][0])
}
function textAt(s,x,y,msg,size,color='#fff'){
 return s.add.text(x,y,msg,{fontFamily:'Arial',fontSize:size+'px',fontStyle:'bold',color,align:'center',lineSpacing:5}).setOrigin(.5).setDepth(100)
}
function panel(s,x,y,w,h,color=0x050e27,alpha=.89){
 return s.add.rectangle(x,y,w,h,color,alpha).setDepth(95)
}
function background(s,i){
 return s.add.image(384,288,'pic'+i).setDisplaySize(768,576)
}

function plate(scene,x,y,w,h,primary=false,depth=95){
 const g=scene.add.graphics().setPosition(x,y).setDepth(depth)
 function layer(inset,dy,color,alpha=1){
  const a=w/2-inset,b=h/2-inset
  g.fillStyle(color,alpha)
  g.fillRect(-a+6,-b+dy,2*a-12,2*b)
  g.fillRect(-a,-b+6+dy,2*a,2*b-12)
  g.fillRect(-a+3,-b+3+dy,2*a-6,2*b-6)
 }
 layer(0,4,0x030921,.86)
 layer(0,0,primary?0x9d4829:0x101e41)
 layer(2,0,primary?0xffdb91:0x54769c)
 layer(4,0,primary?0xffaf55:0x0d1d39)
 g.fillStyle(primary?0xffefb5:0x92d8ee,.8).fillRect(-w/2+9,-h/2+2,w-18,2)
 return g
}
function menuKey(scene,x,y,w,msg,primary=false,depth=95){
 const base=plate(scene,x,y,w,primary?62:52,primary,depth)
 const label=textAt(scene,x,y,msg,primary?23:18,primary?'#271931':'#dcefff').setDepth(depth+1)
 const zone=scene.add.zone(x,y,w,58).setDepth(depth+2).setInteractive({useHandCursor:true})
 zone.on('pointerover',()=>{base.y=y-2;label.y=y-2})
 zone.on('pointerout',()=>{base.y=y;label.y=y})
 return [base,label,zone]
}
function logo(scene){
 const glyphs={
  Р:[30,17,17,30,16,16,16],А:[14,17,17,31,17,17,17],З:[30,1,1,14,1,1,30],
  В:[30,17,17,30,17,17,30],Л:[15,9,9,9,9,9,17],Е:[31,16,16,30,16,16,31],
  Ч:[17,17,17,15,1,1,1],Н:[17,17,17,31,17,17,17],И:[17,17,19,21,25,17,17]
 }
 const g=scene.add.graphics().setDepth(96)
 for(const outline of [true,false]){
  Array.from('РАЗВЛЕЧЕНИЕ').forEach((letter,i)=>{
   glyphs[letter].forEach((bits,row)=>{
    for(let col=0;col<5;col++)if(bits&(16>>col)){
     const x=59+i*60+col*10,y=77+row*11
     if(outline)g.fillStyle(0x06102a).fillRect(x-4,y-4,19,26)
     else{
      g.fillStyle(0x286194).fillRect(x,y+5,11,11)
      g.fillStyle(row<4?0xfff8df:0xbce9ff).fillRect(x,y,11,11)
     }
    }
   })
  })
 }
}
class Chapter extends Phaser.Scene{
 init(){if(this.checkpoint?.index===index){[total,falls,river]=this.checkpoint.stats}else{this.checkpoint={index,stats:[total,falls,river]}};if(index===0){total=river=falls=0;for(const scene of this.scene.manager.scenes)scene.checkpoint=null}this.step=route[index];this.age=0;this.leaving=false;this.frozen=false;this.hold=0;this.pauseLabel=null;this.progress=null;this.cameras.main.fadeIn(250)
 const suspend=()=>{
  this.hold=0
  pressed=null
  if(this.pauseLabel&&!this.frozen&&!this.leaving)this.pauseGame()
 }
 const onVisibility=()=>{if(document.hidden)suspend()}
 document.addEventListener('visibilitychange',onVisibility)
 window.addEventListener('blur',suspend)
 this.events.once('shutdown',()=>{
  document.removeEventListener('visibilitychange',onVisibility)
  window.removeEventListener('blur',suspend)
 })
 this.input.on('pointerupoutside',()=>{this.hold=0;pressed=null})
 this.input.keyboard.on('keydown',e=>{
  if(e.repeat)return
  if(e.code==='KeyM')return toggleMusic(this)
  if(this.frozen&&['Enter','Space'].includes(e.code))return this.pauseGame()
  if(e.code==='Escape')return go(this,0)
  if(e.code==='KeyR')return go(this,index)
  if(e.code==='KeyP')return this.pauseGame()
  if(!this.frozen)this.key?.(e.code)
 })
 this.input.on('pointerdown',p=>{
  if(this.frozen){
   if(Math.abs(p.y-459)<=26){
    if(Math.abs(p.x-290)<=90)return toggleMusic(this)
    if(Math.abs(p.x-478)<=90)return toggleEffects(this)
   }
   if(Math.abs(p.x-384)<=150){
    if(Math.abs(p.y-259)<=31)this.pauseGame()
    else if(Math.abs(p.y-331)<=26)go(this,index)
    else if(Math.abs(p.y-395)<=26)go(this,0)
   }
   return
  }
  if(this.pauseLabel&&p.x>693&&p.y<60){this.pauseGame();return}
  this.down?.(p)
 })
 this.input.on('pointerup',p=>{if(!this.frozen)this.up?.(p)})
 this.input.on('pointermove',p=>{if(!this.frozen)this.move?.(p)})
 }
 pauseGame(){
  if(!this.pauseLabel)return
  this.frozen=!this.frozen
  this.hold=0
  pressed=null
  if(this.frozen){
   soundtrack.pause()
   soundContext?.suspend()
  }else{
   playMusic()
   soundContext?.resume()
  }
  if(this.frozen){
   const musicKey=menuKey(this,290,459,180,musicCaption(),false,203)
   const effectsKey=menuKey(this,478,459,180,effectsCaption(),false,203)
   this.effectsLabel=effectsKey[1]
   this.musicLabel=musicKey[1]
   this.overlay=[...musicKey,...effectsKey,
    panel(this,384,288,768,576,0x03091c,.73).setDepth(200),
    plate(this,384,305,406,416,false,201),
    textAt(this,384,151,'П А У З А',32,'#fff2d6').setDepth(202),
    textAt(this,384,192,this.step[2],17,'#90dcff').setDepth(202),
    ...menuKey(this,384,259,294,'▶   ПРОДОЛЖИТЬ',true,203),
    ...menuKey(this,384,331,294,'ЗАНОВО',false,203),
    ...menuKey(this,384,395,294,'В МЕНЮ',false,203)
   ]
  }else{this.musicLabel=null;this.effectsLabel=null;this.overlay.forEach(item=>item.destroy())}
 }
 hud(){
  const balance=this.step[0]==='Balance'
  const kitchen=this.step[0]==='Kitchen'
  if(!kitchen)plate(this,85,36,142,46)
  this.counter=textAt(this,85,36,'',balance?18:22,'#95edff')
  plate(this,384,36,350,46)
  textAt(this,384,32,this.step[2],17,'#fff4dd')
  panel(this,384,49,310,4,0x364b68,1)
  this.line=this.add.rectangle(229,47,1,4,0xffbd66).setOrigin(0).setDepth(101)
  plate(this,635,36,100,46)
  this.clock=textAt(this,635,36,'',22).setFontFamily('Consolas, monospace')
  this.pauseLabel=plate(this,729,36,50,46)
  for(const x of [723,735])panel(this,x,36,6,18,0xffcd86,1).setDepth(100)
  this.hint=textAt(this,384,542,'',19,'#fff6de')
  this.hintBox=plate(this,384,542,370,42)
 }
 update(_,ms){
 if(this.leaving||this.frozen)return
 const dt=Math.min(ms/1000,.1)
 this.age+=dt
 this.frame?.(dt)
 if(this.clock){
 const left=Math.max(0,Math.ceil(this.step[3]-this.age))
 this.clock.setText(Math.floor(left/60)+':'+String(left%60).padStart(2,'0'))
 this.hintBox.scaleX=(this.hint.width+52)/370
 this.hintBox.visible=!!this.hint.text
 this.line.displayWidth=310*Math.min(1,this.age/this.step[3])
 }
 }
}
class Card extends Chapter{
 constructor(name){super(name)}
 create(){
 const [kind,pic,title,line]=this.step
 this.sequence=null
 this.flakes=null
 const bg=this.backdrop=kind==='Cover'||kind==='End'?this.add.image(384,288,'yard'):background(this,index===16?7:pic)
 const scenes={
  1:[['windowNight',7,line],['windowNight',7,'Он так и манит за собой. Да и какой толк сидеть\nздесь одному, вспоминая былое?']],
  3:[['pic1',9,'Тут мы с братом могли часами глазеть\nи кидать снежки в тех, кто не нравился.'],['snowball',5,'Кто это сделал?'],['brothers',6,'Это Катька! Лови её!']],
  7:[['pic3',5,'Звезда! Я всё же её поймаю!'],['pic3',4,'']]
 }
 if(scenes[index]){
  this.sequence=scenes[index];this.page=0;this.darkBulb=null
  this.star=this.add.image(0,0,index===1?'windowLight':'guide').setVisible(index!==3)
  this.captionBox=plate(this,384,491,712,144)
  this.caption=textAt(this,384,474,'',22)
  this.nextLabel=textAt(this,384,532,'ДАЛЬШЕ    ▸',16,'#9dddff')
  this.progress=this.add.rectangle(46,551,1,3,0xffbe73).setOrigin(0).setDepth(101)
  return this.showPage()
 }
 if(index===14){
  sound('boo',.48)
  this.tweens.add({targets:bg,y:295,duration:135,yoyo:true,repeat:-1})
  for(let i=0;i<12;i++){
   const head=this.add.ellipse(i*69+28,377,56,70,i%2?0x10142b:0x231832)
   this.tweens.add({targets:head,y:353+i%3*8,duration:210+i%4*45,yoyo:true,repeat:-1})
   const arm=this.add.graphics().setPosition(i*69,431)
   arm.fillStyle(i%2?0x10142b:0x231832).fillRoundedRect(-9,-94,18,120,7).fillRoundedRect(-13,-112,26,29,6).fillRect(-8,-131,7,23).fillRect(5,-128,6,21)
   this.tweens.add({targets:arm,y:385+i%4*10,angle:i%2?22:-20,duration:230+i%5*43,yoyo:true,repeat:-1})
  }
 }
 this.tweens.add({targets:bg,scale:bg.scaleX*1.06,duration:8000,ease:'Sine.easeInOut'})
 this.star=this.add.image(613,138,'guide').setVisible(pic!==0&&index!==14&&index!==0)
 if(index===9){
  this.star.setVisible(false)
  plate(this,384,472,688,184)
  textAt(this,384,425,line,22)
  menuKey(this,384,514,282,'Помириться',true)
 }else if(index===16){
  plate(this,384,487,704,150)
  this.finalText=textAt(this,384,466,'Среди сотен огней я узнал один.\nОн привёл меня в родной двор.',22)
  this.lastImage=background(this,pic).setAlpha(0)
  this.star.setDepth(2)
  textAt(this,384,534,'ДАЛЬШЕ    ▸',16,'#96dbff')
  this.progress=this.add.rectangle(46,551,1,3,0xffbe73).setOrigin(0).setDepth(101)
 }else if(kind==='Slide'){
 plate(this,384,474,724,174)
 textAt(this,384,417,title,22,'#ffc177')
 textAt(this,384,477,line,22)
 textAt(this,384,536,'ДАЛЬШЕ    ▸',16,'#9dddff')
 this.progress=this.add.rectangle(46,551,1,3,0xffbe73).setOrigin(0).setDepth(101)
 }else{
 this.star.setVisible(false)
 const sky=this.add.graphics().setDepth(90)
 for(let y=0;y<240;y+=4)sky.fillStyle(0x020923,.8*(1-y/240)).fillRect(0,y,768,4)
 textAt(this,384,41,'В А Л Е Н Т И Н     С Т Р Ы К А Л О',19,'#ffcb83').setStroke('#07122d',5)
 logo(this)
 textAt(this,384,190,'2016    ✦    10 ЛЕТ АЛЬБОМУ    ✦    2026',18,'#ffda99').setStroke('#081630',6)
 this.flakes=Array.from({length:52},(_,i)=>this.add.rectangle(i*137%768,i*73%576,i%3+2,i%3+2,0xdaefff,.65).setDepth(88))
 if(index){
  plate(this,609,314,254,182)
  for(const [y,value,label] of [[260,total,'ИСКРЫ'],[314,river,'НА РЕКЕ'],[368,falls,'ПАДЕНИЯ']]){
   textAt(this,504,y,label,18,'#afeaff').setOrigin(0,.5)
   textAt(this,714,y,String(value),28,'#ffcb80').setOrigin(1,.5)
  }
  for(const y of [287,341])panel(this,609,y,210,2,0x354c70,1).setDepth(96)
 }else{
  this.picker=null
  this.effectsLabel=menuKey(this,609,310,254,effectsCaption())[1]
  this.musicLabel=menuKey(this,609,246,254,musicCaption())[1]
  menuKey(this,609,462,254,'ВЫБРАТЬ МОМЕНТ')
 }
 menuKey(this,609,index?460:389,254,index?'В МЕНЮ':'БЕЖАТЬ',true)
 if(!index)textAt(this,384,554,'Прыжок — тап или пробел     Подкат — свайп вниз или ↓',17).setStroke('#06122a',5)
 }
 }
 showPage(){
  const [texture,,words]=this.sequence[this.page]
  this.age=0
  this.backdrop.setTexture(texture).setDisplaySize(768,576)
  this.caption.setText(words)
  for(const item of [this.captionBox,this.nextLabel,this.progress])item.setVisible(!!words)
  this.frame()
 }
 frame(){
 if(this.sequence){
  const u=this.age/this.sequence[this.page][1]
  this.progress.displayWidth=676*u
  if(index===1){
   const a=this.page?8:this.age
   this.darkBulb??=this.add.circle(302,54,9,0x44332f)
   this.darkBulb.setAlpha(Math.min(1,a*.65))
   this.star.setPosition(a<2?302:505,a<2?54:126).setAlpha(a<2?Math.max(0,1-a*.65):Math.min(1,a-2)*(.78+.21*sin(a*4)))
  }
  if(index===7){
   const v=this.page?Math.min(1,u*1.35):0
   this.star.setPosition(558+77*v,132-60*v+sin(this.age*4)*4).setScale(.7-.56*v).setAlpha(Math.min(1,(1-v)*6))
  }
  if(u>=1)this.down()
  return
 }
 if(index===16){
  const reveal=Math.min(1,Math.max(0,(this.age-5.5)*2))
  this.lastImage.alpha=reveal
  if(this.age>=6)this.finalText.setText(this.step[3])
  this.star.setPosition(613-81*reveal,138+166*reveal).setScale(.65)
  this.star.alpha=.5+.24*sin(this.age*3)
 }
 else if(this.flakes){
  this.star.y=186+sin(this.age*2)*4
  this.flakes.forEach((f,i)=>{f.y=(i*73+this.age*(12+i%21))%576;f.x=i*137%768+7*sin(this.age+i)})
 }else this.star.y=138+sin(this.age*2)*7
 if(this.progress){this.progress.displayWidth=676*this.age/this.step[4];if(this.age>=this.step[4])this.down()}
 }
 openPicker(){
  const labels=['31 декабря','Ускользает','Диктор','О брат · Погоня','У реки','Льдины','Подъезд','Бег по лестнице','Дома','Кухня','За кулисами','Бег за кулисами','Равновесие','Обратный путь','Бесполезно','Во дворе','Итоги']
  this.picker=[panel(this,384,288,768,576,0x030921,.95).setDepth(200),
   textAt(this,384,36,'С КАКОГО МОМЕНТА НАЧАТЬ?',23,'#ffcb83').setDepth(201)]
  this.entries=[]
  labels.forEach((name,i)=>{
   const x=i<9?202:566,y=90+(i%9)*53
   const tag=route[i+1][0]==='Slide'?'◇':'▶'
   const parts=menuKey(this,x,y,346,tag+'   '+name,false,202)
   parts[1].setColor(tag==='◇'?'#addaff':'#fff0ce')
   this.picker.push(...parts)
   this.entries.push({x,y,target:i+1})
  })
  this.picker.push(...menuKey(this,566,514,346,'←   НАЗАД',false,202))
  this.entries.push({x:566,y:514,target:0})
 }
 closePicker(){
  this.picker.forEach(o=>o.destroy())
  this.picker=null
 }
 down(p){
  if(this.age<=.2)return
  if(this.sequence&&this.page+1<this.sequence.length){this.page++;return this.showPage()}
  if(index===16&&this.age<6){this.age=6;return}
  if(index===9&&p&&(Math.abs(p.x-384)>141||Math.abs(p.y-514)>31))return
  if(index)return go(this,index===route.length-1?0:index+1)
  if(this.picker){
   if(!p)return
   const entry=this.entries.find(e=>Math.abs(p.x-e.x)<=173&&Math.abs(p.y-e.y)<=26)
   if(!entry)return
   if(!entry.target)return this.closePicker()
   if(entry.target!==1)runSeed=crypto.getRandomValues(new Uint32Array(1))[0]
   return go(this,entry.target)
  }
  if(p&&Math.abs(p.x-609)<=127&&Math.abs(p.y-310)<=28)return toggleEffects(this)
  if(p&&Math.abs(p.x-609)<=127&&Math.abs(p.y-246)<=28)return toggleMusic(this)
  if(p&&Math.abs(p.x-609)>127)return
  if(p&&Math.abs(p.y-462)<=26)return this.openPicker()
  if(!p||Math.abs(p.y-389)<=31)go(this,1)
 }
 key(k){if(['Space','Enter','ArrowRight'].includes(k))this.down()}
}




