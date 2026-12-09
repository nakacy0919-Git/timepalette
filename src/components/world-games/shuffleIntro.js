import {shuffleOptions} from '../../utils/worldGameEngine.js';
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
export const shuffleIntroReady=(elapsed,photoState)=>elapsed&&photoState==='ready';
// A missing image is not a wrong answer: don't change scores, streaks or history.
export function skipUnavailableShuffleQuestion(game,questionId){
 if(game?.mode!=='shuffle'||game.phase!=='question'||game.question?.id!==questionId)return game;
 const used=[...(game.used||[]),questionId],deck=[...game.deck],failedPhotoUrls=[...new Set([...(game.failedPhotoUrls||[]),game.question.image?.url||game.question.previewImage?.url].filter(Boolean))];
 const blocked=new Set([...used,...deck.map(q=>q.id)]),countries=new Set(deck.filter((_,i)=>i!==game.round).map(q=>q.country));
 const reserve=(game.pool||[]).filter(q=>!blocked.has(q.id)&&(!game.question.photoQuestion||q.photoQuestion===true)&&!failedPhotoUrls.includes(q.image?.url)&&!failedPhotoUrls.includes(q.previewImage?.url));
 const replacement=reserve.find(q=>!countries.has(q.country))||reserve[0];
 if(replacement)deck[game.round]=shuffleOptions(replacement);else deck.splice(game.round,1);
 const limit=deck.length,finished=game.round>=limit||!deck[game.round];
 return {...game,deck,limit,used,failedPhotoUrls,mediaSkipped:(game.mediaSkipped||0)+1,answers:{},last:null,phase:finished?'finished':'question',question:finished?null:deck[game.round]};
}
