import {mascotFor} from './journeyMascots.js';
export const MAP_LANGUAGES=[['ja','日本語'],['en','English'],['both','日英併記']];
export const MAP_MARKERS=[['mascot','キャラクター'],['vehicle','乗り物']];
export const MAP_PREF_KEY='timepalette-journey-map-presentation-v1';
export function normalizeMapPresentation(v){return {language:MAP_LANGUAGES.some(([id])=>id===v?.language)?v.language:'ja',marker:MAP_MARKERS.some(([id])=>id===v?.marker)?v.marker:'mascot'};}
export function mapNameParts(stop,language='ja'){const ja=String(stop?.label||''),en=String(stop?.labelEn||ja);return language==='en'?{primary:en,secondary:''}:language==='both'?{primary:ja||en,secondary:en&&en!==ja?en:''}:{primary:ja||en,secondary:''};}
export function mapName(stop,language='ja'){const {primary,secondary}=mapNameParts(stop,language);return secondary?primary+' / '+secondary:primary;}
export function mapMascot(team){return mascotFor(team?.mascot,team?.id??0);}
