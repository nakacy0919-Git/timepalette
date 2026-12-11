// The host shares absolute presentation timings in each roll plan.
// Legacy plans without timing fields keep their original animation length.
const legacy={rollMs:2440,revealMs:1600,diceAnimationMs:2260};
export function journeyPresentationTiming(speed,networked=false){
 if(speed==='fast')return {rollMs:940,revealMs:450,diceAnimationMs:780};
 return networked?{rollMs:1400,revealMs:650,diceAnimationMs:1180}:{...legacy};
}
export function journeyPlanTiming(plan,speed){
 if(!plan)return journeyPresentationTiming(speed,false);
 const {rollMs,revealMs,diceAnimationMs}=plan;
 if(Number.isFinite(rollMs)&&rollMs>=0&&rollMs<=5000&&Number.isFinite(revealMs)&&revealMs>=0&&revealMs<=3000&&Number.isFinite(diceAnimationMs)&&diceAnimationMs>=0&&diceAnimationMs<=rollMs)return {rollMs,revealMs,diceAnimationMs};
 return {...legacy};
}
export const journeyRollLeadMs=300;
export function journeyMovementStartAt(plan){
 const timing=journeyPlanTiming(plan);
 return (Number(plan.startAt)||0)+timing.rollMs+timing.revealMs;
}
export function journeyRollFinishDelay(plan,stepMs,now=Date.now()){
 return Math.max(0,journeyMovementStartAt(plan)+Math.max(0,Number(plan.steps)||0)*stepMs+350-now);
}
