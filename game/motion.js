const jumpKeys=Array.from({length:9},(_,i)=>'hero_jump_0'+i)
const skidKeys=Array.from({length:9},(_,i)=>'hero_slide_0'+i)
function phaseKey(keys,cuts,t){
 const i=cuts.findIndex(v=>t<v)
 return keys[i<0?keys.length-1:i]
}
const jumpingPose=p=>phaseKey(jumpKeys,[.045,.11,.21,.37,.63,.78,.88,.96],p)
const slidingPose=p=>phaseKey(skidKeys,[.035,.09,.16,.235,.76,.85,.93,.975],p)
