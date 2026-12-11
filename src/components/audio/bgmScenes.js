// Scene selection is independent of round updates and playback events.
export function activityMusic(mode){
 return ['journey','shuffle','battle'].includes(mode)?mode:mode==='adventure'?'explore':'menu';
}
export function gameMusic({guest,game,mode,voiceMode,roomLobby,showLibrary}){
 if(guest)return 'silent';
 if(game?.phase==='finished')return 'results';
 if(game?.mode==='journey')return 'journey-start';
 if(game?.mode==='shuffle')return voiceMode?'silent':'shuffle';
 if(game?.mode==='battle')return 'battle';
 if(roomLobby)return 'lobby';
 return showLibrary?'menu':activityMusic(mode);
}
export function resolveMusic(requested,introDone){
 return requested==='journey-start'?(introDone?'journey':'journey-intro'):requested;
}
export function advanceJourneyIntro(target,current){
 return target==='journey-intro'&&current==='journey-intro';
}

// A quiet home is distinct from guest/voice silence, so stale child overrides cannot restart music.
export function baseMusicForPage({showOpening,activeTab,initialGameMode,hasLeftHome}){
 if(showOpening)return 'opening';
 if(activeTab==='home')return hasLeftHome?'home-quiet':'opening';
 if(activeTab==='worldGames')return activityMusic(initialGameMode);
 if(activeTab==='explore'||activeTab==='worldExplorer3D')return 'explore';
 return 'silent';
}
