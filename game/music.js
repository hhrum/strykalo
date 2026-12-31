// Album track, offset within the exported clip.
const cues = {0:[11,0],1:[12,0],3:[13,0],7:[14,0],2:[1,0],4:[2,0],6:[3,0],8:[6,0],9:[9,0],10:[4,0],12:[5,0],13:[10,0],15:[7,0],16:[8,0],17:[8,14]}
const soundtrack = new Audio()
soundtrack.volume = .3
let currentSong = 0
function playMusic(){
 if(currentSong && soundtrack.paused && !soundtrack.ended && !document.hidden){
  soundtrack.play().catch(()=>{})
 }
}
function scoreScene(previous,next){
 stopEffects()
 const [track,offset] = cues[next] || [0,0]
 if(track && track===currentSong && next===previous+1 && Math.abs(soundtrack.currentTime-offset)<.25)return
 soundtrack.pause()
 currentSong=track
 if(!track)return
 soundtrack.src=musicClips[track]
 soundtrack.currentTime=offset
 playMusic()
}
function unlockMusic(){
 startEffects()
 if(index===0)playMusic()
 else if(!currentSong){
  soundtrack.src=musicClips[1]
  soundtrack.play().catch(()=>{}); soundtrack.pause()
 }
 window.removeEventListener('pointerdown',unlockMusic,true)
 window.removeEventListener('keydown',unlockMusic,true)
}
function wakeEffects(){
 if(!document.hidden && !window.game?.scene.getScene(route[index][0])?.frozen)startEffects()
}
for(const input of ['pointerup','touchend','click','keydown']){
 window.addEventListener(input,wakeEffects,true)
}
window.addEventListener('pointerdown',unlockMusic,true)
window.addEventListener('keydown',unlockMusic,true)
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)soundtrack.pause()
 else if(window.game && !game.scene.getScene(route[index][0])?.frozen)playMusic()
})

const effectsVolume = 0.55
let effectsMuted=false
let effectsBus
try{effectsMuted=localStorage.getItem('effectsMuted')==='yes'}catch{}
function effectsCaption(){return effectsMuted?'ЗВУКИ ВЫКЛ':'ЗВУКИ ВКЛ'}
function toggleEffects(scene){
 effectsMuted=!effectsMuted
 if(effectsBus)effectsBus.gain.value=effectsMuted ? 0 : effectsVolume
 try{localStorage.setItem('effectsMuted',effectsMuted?'yes':'no')}catch{}
 scene.effectsLabel?.setText(effectsCaption())
 if(!effectsMuted&&!scene.frozen){
  startEffects()
  sound('jump',.85)
 }
}
let soundContext
const sounds={}
const playing=new Set()
function startEffects(){
 const Context=window.AudioContext||window.webkitAudioContext
 if(!Context)return
 if(!soundContext){
  soundContext=new Context()
  effectsBus=soundContext.createGain()
  effectsBus.gain.value=effectsMuted ? 0 : effectsVolume
  effectsBus.connect(soundContext.destination)
  const rate=soundContext.sampleRate
  const tick=soundContext.createBuffer(1,Math.floor(rate*.065),rate)
  const data=tick.getChannelData(0)
  for(let i=0;i<data.length;i++){
   const t=i/rate
   data[i]=Math.exp(-115*t)*(Math.sin(7300*t)*.55+Math.random()-.5)
  }
  sounds.clock=tick
  for(const [name,data] of Object.entries(effectClips)){
   const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0))
   soundContext.decodeAudioData(bytes.buffer).then(buffer=>sounds[name]=buffer)
  }
 }
 if(soundContext.state!=='running')soundContext.resume().catch(()=>{})
}
function sound(name,volume,loop=false,rate=1){
 if(!sounds[name])return
 const source=soundContext.createBufferSource()
 const gain=soundContext.createGain()
 gain.gain.value=volume
 source.buffer=sounds[name]
 source.loop=loop
 source.playbackRate.value=rate
 source.connect(gain).connect(effectsBus)
 playing.add(source)
 source.onended=()=>playing.delete(source)
 source.start()
 return gain
}
function stopEffects(){
 for(const source of playing)source.stop()
 playing.clear()
 if(soundContext?.state==='suspended'&&!document.hidden)soundContext.resume()
}
function movementAudio(scene,time,leap,skid,airborne){
 const beat=Math.floor(time*3.5)
 if(leap>=0&&scene.heardJump!==leap){
  scene.heardJump=leap
  sound('jump',.95)
 }
 if(skid>=0&&scene.heardSlide!==skid){
  scene.heardSlide=skid
  sound('slide',.62)
 }
 if(beat!==scene.beat&&!airborne&&time-skid>.57){
  const surface=scene.flights?'stairs':scene.hall?'soft':scene.step[1]===1?'asphalt':'snow'
  // Pick one of the other two takes so consecutive footfalls always differ.
  scene.foot=((scene.foot??0)+1+Math.floor(Math.random()*2))%3
  const take=surface+(scene.hall?['','Heel','Toe'][scene.foot]:scene.foot)
  sound(sounds[take]?take:surface==='soft'?'soft':surface+'0',.42,false,.97+Math.random()*.06)
 }
 scene.beat=beat
}
function streetAudio(scene){
 if(scene.hall)return
 scene.traffic??=sound('street',.2,true)
 scene.breeze??=sound('wind',0,true)
 const gust=Math.max(0,1-(t-scene.wind)/2)
 scene.breeze?.gain.setTargetAtTime(.075+.26*(scene.storm?.power||0)+.18*gust,soundContext.currentTime,.18)
 if(t-scene.dogAt>=1.7&&scene.dogAt>=0&&scene.barked!==scene.dogAt){
  scene.barked=scene.dogAt
  sound('bark',.62)
 }
}
try{soundtrack.muted=localStorage.getItem('musicMuted')==='yes'}catch{}
function musicCaption(){return soundtrack.muted?'МУЗЫКА ВЫКЛ':'МУЗЫКА ВКЛ'}
function toggleMusic(scene){
 soundtrack.muted=!soundtrack.muted
 try{localStorage.setItem('musicMuted',soundtrack.muted?'yes':'no')}catch{}
 scene.musicLabel?.setText(musicCaption())
}



