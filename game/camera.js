// Camera offsets are in logical pixels. Game time and collision coordinates
// never depend on framing. Each world plane projects the same camera pose.
const CAMERA_TUNING = Object.freeze({
  look: 10, lift: 19, crouch: 6, impact: 7, landing: 5,
  horizontalResponse: 8, verticalResponse: 14
})
const unit = n => Math.max(0,Math.min(1,n))
const ease = n => { const p=unit(n); return p*p*(3-2*p) }
function settle(axis,target,rate,dt){
 // Exact critically damped spring for a fixed target over one simulation step.
 const diff=axis.x-target, impulse=axis.v+rate*diff, weight=Math.exp(-rate*dt)
 axis.x=target+(diff+impulse*dt)*weight
 axis.v=(axis.v-rate*impulse*dt)*weight
}
class StreetCamera {
 constructor(finale,day){
  this.finale=finale;this.day=day
  this.reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches
  this.strength=this.reduced?.16:1
  this.pan={x:24,v:0}
  this.rise={x:0,v:0}
  this.x=0;this.y=0
  this.air=0;this.low=0;this.approach=0
 }
 update(dt){
  const cfg=CAMERA_TUNING
  const next=hazards.find(a=>!a.off&&a.at>t-.1)
  const timeTo=next?next.at-t:4
  this.approach=ease((1.65-timeTo)/1.15)
  this.air=unit(height()/122)
  this.low=ease((t-slide)/.12)*ease((slide+.57-t)/.15)
  const opening=1-ease(t/1.24)
  const home=this.finale?ease((t-duration+7)/6.4):0
  const goalX=24*opening-cfg.look*this.approach-6*this.air-4*this.low+50*home
  const goalY=cfg.lift*this.air-cfg.crouch*this.low+home*10
  settle(this.pan,goalX,cfg.horizontalResponse,dt)
  settle(this.rise,goalY,cfg.verticalResponse,dt)
  const bounce=unit((t-land)/.27), knock=unit((t-hit)/.29)
  const thud=-cfg.landing*Math.sin(bounce*pi*1.7)*(1-bounce)**2
  const recoil=cfg.impact*Math.sin(knock*pi*2.1)*(1-knock)**2
  this.x=Math.round(this.strength*(this.pan.x-recoil))
  this.y=Math.round(this.strength*(this.rise.x+thud+recoil*.48))
  this.recoil=recoil*this.strength
  this.home=home
 }
}
