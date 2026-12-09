// Browser-only prewarming; the actual displayed image must also finish decoding.
export function photoAssetUrl(photo,base='/'){
 if(!photo?.url)return null;
 return photo.localAsset?base+photo.url.replace(/^\//,''):photo.url;
}
const warmCache=new Map();
export function warmShufflePhoto(url){
 if(!url||typeof Image==='undefined'||warmCache.has(url))return;
 const image=new Image();image.decoding='async';image.referrerPolicy='no-referrer';
 warmCache.set(url,image);
 image.onerror=()=>{if(warmCache.get(url)===image)warmCache.delete(url);};
 image.onload=()=>{if(typeof image.decode==='function')image.decode().catch(()=>{});};
 image.src=url;
 while(warmCache.size>4)warmCache.delete(warmCache.keys().next().value);
}
export const settlePhotoState=(previous,next)=>previous==='pending'?next:previous;
export const shuffleIntroReady=(elapsed,photoState,hasClue)=>elapsed&&(photoState==='ready'||(photoState==='error'&&hasClue));
// A missing image is not a wrong answer: don't change scores, streaks or history.
export function skipUnavailableShuffleQuestion(game,questionId){
 if(game?.mode!=='shuffle'||game.phase!=='question'||game.question?.id!==questionId)return game;
 const round=game.round+1,finished=round>=game.limit||!game.deck?.[round];
 return {...game,round,used:[...game.used,questionId],mediaSkipped:(game.mediaSkipped||0)+1,answers:{},last:null,phase:finished?'finished':'question',question:finished?null:game.deck[round]};
}
