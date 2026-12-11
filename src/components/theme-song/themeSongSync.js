import {sections} from './themeSongData.js';
import {audioAlignment} from './themeSongAlignment.js';
export const lyricLines=sections.flatMap(section=>section.lines.map(([en,ja])=>({en,ja,section:section.id})));
export function recordingCues(duration){
 if(!Number.isFinite(duration)||Math.abs(duration-audioAlignment.duration)>.35||audioAlignment.lines.length!==lyricLines.length)return [];
 return audioAlignment.lines.every((r,i)=>r.line===lyricLines[i].en&&Number.isFinite(r.start)&&Number.isFinite(r.end)&&r.start>=0&&r.end>r.start&&r.end<=duration&&(i===0||r.start>audioAlignment.lines[i-1].start))?audioAlignment.lines:[];
}
export function lyricAt(cues,time){
 if(!cues.length||!Number.isFinite(time)||time<cues[0].start)return {index:-1,progress:0,singing:false};
 if(time>=cues.at(-1).end)return {index:cues.length,progress:1,singing:false};
 let lo=0,hi=cues.length-1;
 while(lo<hi){const mid=Math.ceil((lo+hi)/2);if(cues[mid].start<=time)lo=mid;else hi=mid-1;}
 const cue=cues[lo];
 return {index:lo,progress:Math.min(1,Math.max(0,(time-cue.start)/(cue.end-cue.start))),singing:time<cue.end};
}

// A scroll target uses the actual rendered row midpoint, including wrapped bilingual lines.
export function centeredScrollTarget(scrollTop,rowTop,rowHeight,viewportHeight,scrollHeight){
 const max=Math.max(0,scrollHeight-viewportHeight);
 return Math.max(0,Math.min(max,scrollTop+rowTop+rowHeight/2-viewportHeight/2));
}
export function edgeSpacerHeight(viewportHeight,rowHeight){
 return Math.max(0,Math.ceil((viewportHeight-rowHeight)/2));
}
