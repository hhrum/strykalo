// Deterministic per run. A retry keeps the same geometry and timing.
let runSeed = 1
function generator(seed){
 let v=seed>>>0
 return ()=>{v=(Math.imul(1664525,v)+1013904223)>>>0;return v/4294967296}
}
function buildRiver(seed,seconds){
 const r=generator(seed), rows=[]
 let lane=1,previous=1
 for(let at=2.55;at<seconds-1.6;at+=1.22+r()*.42){
  const choices=[0,1,2].filter(x=>Math.abs(x-lane)<=1)
  if(previous===lane)choices.splice(choices.indexOf(lane),1)
  previous=lane
  lane=choices[Math.floor(r()*choices.length)]
  const other=[0,1,2].filter(k=>k!==lane)
  if(r()<.5)other.reverse()
  rows.push({at,lane,block:other.slice(0,at>seconds*.4&&r()<.54?2:1).map(x=>({lane:x,type:r()<.37?'log7':'drift'}))})
 }

 return {rows}
}

// Fixed level, bottom to top. The first and last eight percent of each
// flight are flat landings. All anchor positions are in 768 x 576 pixels.
const entrance=[
 // from, to, height from lobby, jump timing, shadow, backdrop, accent
 [112,656,   0,.51,false,'landing','mail'],
 [656,112, 252,.44,false,'landingC','blue'],
 [112,656, 504,.52,true, 'landingB','warm'],
 [656,112, 756,.60,true, 'landing','warm'],
 [112,656,1008,.41,false,'landingC','blue'],
 [656,112,1260,.55,true, 'landingB','festive'],
 [112,656,1512,.42,true, 'landing','mail'],
 [656,112,1764,.59,true, 'landingC','blue'],
]
function towerRoute(seconds){
 const floors=entrance
 const time=seconds/floors.length
 return floors.map(([from,to,y,obstacle,blocked,back,accent],i)=>({
   i,from,to,y,obstacle,blocked,back,accent,time,at:i*time,side:Math.sign(to-from),stairs:18,rise:252
 }))
}
function position(f,p){
 const q=Math.max(0,Math.min(1,(p-.08)/.84))
 return {x:f.from+(f.to-f.from)*p,y:f.y+q*f.rise}
}

// Sample the river at the raft's feet. Leave room for the tall upstream
// edge of a passing floe before crossing into its lane.
function guideLane(rows,time){
 const next=rows.findIndex(row=>row.at>time)
 if(next<0)return rows[rows.length-1]?.lane??1
 const prev=rows[next-1]??{at:0,lane:1}
 const target=rows[next]
 const p=Math.max(0,Math.min(1,(time-prev.at-.53)/(target.at-prev.at-.53-.29)))
 return prev.lane+(target.lane-prev.lane)*p*p*(3-2*p)
}
