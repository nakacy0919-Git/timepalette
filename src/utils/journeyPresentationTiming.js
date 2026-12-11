// Shared multiplayer roll timing must remain unchanged (relay uses 2440 + 1600).
// Only the local presentation is shortened in high-speed single-device play.
export function journeyPresentationTiming(speed,networked=false){
 return speed==='fast'&&!networked?{rollMs:940,revealMs:450,diceAnimationMs:780}:{rollMs:2440,revealMs:1600,diceAnimationMs:2260};
}
