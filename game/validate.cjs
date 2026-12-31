const fs=require('node:fs'),assert=require('node:assert/strict')
const {buildRiver,guideLane,towerRoute,position}=Function(fs.readFileSync(__dirname+'/layout.js','utf8')+';return {buildRiver,guideLane,towerRoute,position}')()
let misses=0
for(let seed=0;seed<1000;seed++){
 const river=buildRiver(seed,49)
 let at=0,lane=1
 for(let row of river.rows){
  assert(!row.block.some(b=>b.lane===row.lane))
  assert(Math.abs(row.lane-lane)<=1)
  assert(row.at-at>1.2)
  for(let offset=-.29;offset<=.53;offset+=.02)assert.equal(guideLane(river.rows,row.at+offset),row.lane)
  at=row.at;lane=row.lane
 }
 if(seed>0)continue;const flights=towerRoute(20)
 assert.equal(flights.length,8)
 for(let [i,f] of flights.entries()){
  if(i){let last=position(flights[i-1],1)
   assert(Math.abs(last.x-position(f,0).x)<.001)
   assert.equal(last.y,f.y)}
  // Simulate 30 Hz input and collision windows, jumping slightly before the centre.
  const marks=[-.14,0,.14].map(off=>({x:position(f,f.obstacle+off).x,z:off?66:98}))
  let jumped=false,begin=-1
  for(let j=0;j<f.time*30;j++){
   const time=j/30,x=position(f,time/f.time).x
   if(!jumped&&time>=f.obstacle*f.time-.38){jumped=true;begin=time}
   const height=Math.max(0,(time-begin)*(.73-time+begin)*680)
   if(f.blocked&&Math.abs(x-marks[1].x)<27)assert(height>=42)
   for(const mark of marks)if(Math.abs(mark.x-x)<27&&Math.abs(mark.z-height-39)<43)mark.got=true
  }
  if(marks.some(m=>!m.got))misses++
 }
}
assert.equal(misses,0)
console.log('1000 river layouts and fixed tower: safe lanes, landings, jumps, all pickups OK')

// Simulate both early runs with correct inputs and with jumps alone.
const simulate=Function('document','index','seconds','useSlides',
 fs.readFileSync(__dirname+'/world.js','utf8')+`
 duration=seconds
 start()
 let next=0
 while(t<duration){
  const a=hazards[next]
  if(a&&t>=a.at-(a.high?.28:.36)){
   action(a.high&&useSlides)
   next++
  }
  tick(1/90)
 }
 return hazards.filter(a=>a.off).length
`)
for(const [chapter,seconds] of [[2,36],[4,40]]){
 const doc={querySelector:()=>null}
 assert.equal(simulate(doc,chapter,seconds,true),0)
 assert(simulate(doc,chapter,seconds,false)>=3)
}
console.log('Both early runs cleared with jumps and slides. Jumps alone fail.')
