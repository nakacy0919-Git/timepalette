import {sections} from './themeSongData.js';

export const lyricLines=sections.flatMap((section)=>section.lines.map(([en,ja])=>({en,ja,section:section.id})));
export const CUE_STORAGE_KEY='timepalette:theme-song:timing:v1';

// Provisional timings, not a transcript of the recording. A measured cue sheet overrides them.
export function estimateCues(duration){
 if(!Number.isFinite(duration)||duration<=0)return [];
 const weights=lyricLines.map(({en})=>Math.max(1.8,en.trim().split(/\s+/).length*.63+1.15));
 const total=weights.reduce((a,b)=>a+b,0),start=duration*.045,span=duration*.91;
 let elapsed=0;
 const starts=weights.map(w=>{const t=start+span*elapsed/total;elapsed+=w;return t;});
 return [...starts,start+span];
}
export function validCues(cues,duration){
 return Array.isArray(cues)&&cues.length===lyricLines.length+1&&Number.isFinite(duration)&&duration>0&&cues.every((t,i)=>Number.isFinite(t)&&t>=0&&t<=duration&&(i===0||t>cues[i-1]));
}
export function lyricAt(cues,time){
 if(!cues.length||!Number.isFinite(time)||time<cues[0])return {index:-1,progress:0};
 if(time>=cues.at(-1))return {index:lyricLines.length,progress:1};
 let lo=0,hi=cues.length-2;
 while(lo<hi){const mid=Math.ceil((lo+hi)/2);if(cues[mid]<=time)lo=mid;else hi=mid-1;}
 return {index:lo,progress:Math.max(0,Math.min(1,(time-cues[lo])/(cues[lo+1]-cues[lo])))};
}
export function readSavedCues(storage){
 try{const saved=JSON.parse(storage.getItem(CUE_STORAGE_KEY)||'null');return saved&&validCues(saved.cues,saved.duration)?saved:null;}catch{return null;}
}
