import {validQuestion} from './worldGameEngine.js';
import {hasEnglishQuestion} from './worldGameLanguage.js';
import {getJicaWorldDiaryUrls} from './jicaWorldDiary.js';
const EXPECTED=1948,PARTS=30;
const REVIEW_COUNTS={A_direct:350,B_card_rewrite:1405,B_geography_rewrite:193};
const domains=new Set(['place','time','language','lifeCulture','japanConnection','thinkConnect']);
// Permission was confirmed by the site owner. These are still original practice
// drafts, not the independently editorially approved AIA publication catalog.
export function validatePracticeBank(records){
 const ids=new Set(),countries=new Map(),counts={};
 for(const q of records){
  if(!validQuestion(q)||!hasEnglishQuestion(q)||!domains.has(q.domain)||!q.sources?.length||getJicaWorldDiaryUrls(q).length||ids.has(q.id))throw Error('Invalid bilingual practice question');
  if(!Object.hasOwn(REVIEW_COUNTS,q.photoReviewCategory)||q.gameEligible!==false)throw Error('Invalid photo review candidate');
  counts[q.photoReviewCategory]=(counts[q.photoReviewCategory]||0)+1;
  ids.add(q.id);countries.set(q.country,(countries.get(q.country)||0)+1);
 }
 if(ids.size!==EXPECTED||countries.size!==118||Object.entries(REVIEW_COUNTS).some(([key,n])=>counts[key]!==n))throw Error('Incomplete bilingual practice catalog');
 return records.map(q=>({...q,practiceDraft:true}));
}
let pending;
async function loadPart(i){
 const name='part-'+String(i).padStart(2,'0')+'.txt';
 const response=await fetch(import.meta.env.BASE_URL+'world-games/aia-practice-v1/'+name);
 if(!response.ok)throw Error('Practice catalog unavailable: '+name);
 return JSON.parse(await response.text());
}
export function loadAiaPracticeBank(){
 if(!pending)pending=Promise.all(Array.from({length:PARTS},(_,i)=>loadPart(i+1))).then(parts=>validatePracticeBank(parts.flat())).catch(e=>{pending=null;throw e;});
 return pending;
}
