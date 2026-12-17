// Album track, offset within the exported clip.
const cues = {2:[1,0],4:[2,0],6:[3,0],8:[6,0],10:[4,0],12:[5,0],13:[5,36],15:[7,0],16:[8,0],17:[8,8]}
const soundtrack = new Audio()
soundtrack.volume = .72
let currentSong = 0
function playMusic(){
 if(currentSong && soundtrack.paused && !soundtrack.ended && !document.hidden){
  soundtrack.play().catch(()=>{})
 }
}
function scoreScene(previous,next){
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
 if(!currentSong){
  soundtrack.src=musicClips[1]
  soundtrack.play().catch(()=>{}); soundtrack.pause()
 }
 window.removeEventListener('pointerdown',unlockMusic,true)
 window.removeEventListener('keydown',unlockMusic,true)
}
window.addEventListener('pointerdown',unlockMusic,true)
window.addEventListener('keydown',unlockMusic,true)
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)soundtrack.pause()
 else if(window.game && !game.scene.getScene(route[index][0])?.frozen)playMusic()
})

