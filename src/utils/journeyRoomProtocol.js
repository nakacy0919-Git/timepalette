import {buildJourneyStops} from './worldJourneyStops.js';
import {advanceGame,answerGame,buySouvenir} from './worldGameEngine.js';

export function roomCode(){return String(crypto.getRandomValues(new Uint32Array(1))[0]%1000000).padStart(6,'0');}
export function publicGame(game){
 if(!game)return null;
 const {pool,deck,geo,journeyStops,...state}=game;
 return {...state,...(journeyStops?{journeyStopIds:journeyStops.map(s=>s.id)}:{})};
}
export function restoreGame(state,previous=null){if(!state)return null;const ids=state.journeyStopIds,oldIds=previous?.journeyStopIds;if(previous?.journeyStops&&Array.isArray(ids)&&Array.isArray(oldIds)&&ids.length===oldIds.length&&ids.every((id,i)=>id===oldIds[i])&&state.journeyHeading===previous.journeyHeading&&state.journeyCountry===previous.journeyCountry)return {...state,journeyStops:previous.journeyStops};const generated=buildJourneyStops(state.route,state.journeyHeading,state.journeyCountry),byId=new Map(generated.map(s=>[s.id,s]));const exact=Array.isArray(ids)&&ids.length===generated.length&&new Set(ids).size===ids.length&&ids.every(id=>byId.has(id));return {...state,journeyStops:exact?ids.map(id=>byId.get(id)):generated};}
export function acceptsJourneyAction(game,action,team=null){
 return !!game&&!!action&&game.mode==='journey'&&action.round===game.round&&action.phase===game.phase&&(team===null||team===game.turn);
}
export function applyJourneyAction(game,action,team=null){
 if(!acceptsJourneyAction(game,action,team))return game;
 if(action.type==='answer')return answerGame(game,action.index);
 if(action.type==='next')return advanceGame(game);
 if(action.type==='buy'&&typeof action.item==='string')return buySouvenir(game,action.item);
 return game;
}
