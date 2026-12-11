import {rubySegments} from './schoolQuestionBank.js';
const normalize=value=>String(value??'').normalize('NFKC').toLowerCase()
 .replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60))
 .replace(/[\p{P}\p{Z}\s]/gu,'');
const LETTERS=[['a','えー','えい','えぇ','ay'],['b','びー','びい','びぃ','bee'],['c','しー','しい','しぃ','see','sea'],['d','でぃー','でぃ','でい','でー','dee']];
const letterIndex=s=>LETTERS.findIndex(arr=>arr.includes(s));
const zero=()=>[0,0,0,0];
const clean=value=>normalize(value).replace(/^(?:答えは|こたえは|回答は|かいとうは|私は|わたしは|theansweris|myansweris|ithinkits|ithinkitis|its|itis)/,'').replace(/(?:だと思います|だとおもいます|だと思う|だとおもう|にします|です|だよ|かな|を選びます|をえらびます)$/,'');
// Do not strip arbitrary words or count letters embedded in ordinary words.
function oneEdit(a,b){
 if(a===b)return false;
 if(Math.abs(a.length-b.length)>1)return false;
 let i=0,j=0,edits=0;
 while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue;}if(++edits>1)return false;if(a.length>=b.length)i++;if(b.length>=a.length)j++;}
 return edits+(a.length-i)+(b.length-j)===1;
}
function makeMatcher(choices,readings){
 const aliases=choices.slice(0,4).map(label=>new Set([normalize(label),normalize(rubySegments(label,readings).map(p=>p.reading||p.text).join(''))].filter(Boolean)));
 const find=s=>aliases.flatMap((set,i)=>set.has(s)?[i]:[]);
 const exact=s=>{
  if(!s)return null;
  const matches=find(s),letter=letterIndex(s);
  const all=[...new Set([...matches,...(letter>=0?[letter]:[])])];
  return all.length===1?all[0]:null;
 };
 const direct=value=>{
  const raw=normalize(value),s=clean(value);let hit=exact(raw);
  if(hit!==null)return hit;hit=exact(s);if(hit!==null)return hit;
  // "B 英語" / "ビーの英語" is one vote, and conflicting labels are rejected.
  for(let i=0;i<4;i++)for(const name of LETTERS[i])if(s.startsWith(name)&&s.length>name.length){
   const tail=s.slice(name.length).replace(/^の/,'');
   const matches=find(tail);if(matches.length===1)return matches[0]===i?i:null;
  }
  return null;
 };
 const segment=value=>{
  const raw=String(value??'').normalize('NFKC').trim(),s=normalize(raw);
  if(!s||s.length>500)return null;
  const map=new Map();
  const add=(a,i)=>{if(!map.has(a))map.set(a,new Set());map.get(a).add(i);};
  aliases.forEach((set,i)=>set.forEach(a=>{if(a.length>1)add(a,i);}));
  // Joined kana letter names are common in Japanese recognition. Bare Latin
  // letters only segment as separate whitespace tokens or an all-caps sequence.
  LETTERS.forEach((set,i)=>set.filter(a=>/[ぁ-ん]/.test(a)&&a.length>1).forEach(a=>add(a,i)));
  if(/^[A-D]{2,500}$/.test(raw))return [...raw].map(c=>c.charCodeAt(0)-65);
  // Repeated lowercase letters can be emitted by automatic transcription.
  // Do not interpret ordinary words such as "bad" or "add" as votes.
  if(/^(?:a{2,}|b{2,}|c{2,}|d{2,})+$/.test(raw))return [...raw].map(c=>c.charCodeAt(0)-97);
  const memo=new Map();
  const walk=at=>{if(at===s.length)return [[]];if(memo.has(at))return memo.get(at);const ways=new Map();for(const [a,ids] of map){if(ids.size!==1||!s.startsWith(a,at))continue;const i=[...ids][0];for(const tail of walk(at+a.length)){const seq=[i,...tail];ways.set(seq.join(','),seq);if(ways.size>1){const ambiguous=[...ways.values()];memo.set(at,ambiguous);return ambiguous;}}}const result=[...ways.values()];memo.set(at,result);return result;};
  const ways=walk(0);return ways.length===1&&ways[0].length>1?ways[0]:null;
 };
 const fuzzy=value=>{
  const s=clean(value);
  // One small transcription error only; never approximate isolated letters,
  // short choices, negations, or two nearly identical answer candidates.
  if(s.length<5||/(?:じゃない|ではない|ではなく|じゃなく|ちがう|違う|not|ratherthan)/.test(s))return null;
  if(find(s).length||letterIndex(s)>=0)return null;
  const candidates=aliases.flatMap((set,i)=>[...set].some(a=>a.length>=5&&oneEdit(s,a))?[i]:[]);
  return candidates.length===1?candidates[0]:null;
 };
 return {direct,segment,fuzzy};
}
export function parseVoiceVotes(transcript,choices=[],readings={},allowFuzzy=true){
 const counts=zero(),{direct,segment,fuzzy}=makeMatcher(choices,readings);
 const count=seq=>{for(const i of seq)counts[i]++;};
 const exactOrSequence=value=>{const i=direct(value);if(i!==null)return [i];const explicit=String(value??'').trim().match(/^([^\s]+)\s+(.+)$/u);if(explicit&&letterIndex(normalize(explicit[1]))>=0&&letterIndex(normalize(explicit[2]))<0&&choices.some(label=>normalize(label)===normalize(explicit[2])||normalize(rubySegments(label,readings).map(p=>p.reading||p.text).join(''))===normalize(explicit[2])))return null;const seq=segment(value);if(seq)return seq;
  const tokens=String(value??'').trim().split(/\s+/u);
  if(tokens.length>1){const matched=tokens.map(token=>{const hit=direct(token);return hit!==null?[hit]:segment(token);});if(matched.every(Boolean)){if(tokens.length===2&&letterIndex(normalize(tokens[0]))>=0&&letterIndex(normalize(tokens[1]))<0&&matched[1].length===1&&direct(tokens[1])!==null)return null;return matched.flat();}}
  // Salvage explicit standalone answer tokens even when other words are noise.
  // Never scan letters inside normal English words; preserve the conflict guard above.
  if(tokens.length>1){const picked=[];for(const token of tokens){const raw=token.normalize('NFKC').replace(/^[「『（(\["']+|[」』）)\]"':：]+$/gu,'');const i=letterIndex(normalize(raw));if(i>=0){picked.push(i);continue;}if(/^[A-D]{2,500}$|^(?:a{2,}|b{2,}|c{2,}|d{2,})+$/.test(raw)||/^[ぁ-んァ-ヶー]+$/.test(raw)){const seq=segment(raw);if(seq&&(/^[A-Da-d]+$/.test(raw)||/^(?:(?:えー|えい|えぇ|びー|びい|びぃ|しー|しい|しぃ|でぃー|でぃ|でい|でー))+$/u.test(normalize(raw))))picked.push(...seq);}}if(picked.length)return picked;}
  return null;};
 const full=direct(transcript);if(full!==null){count([full]);return counts;}
 const parts=String(transcript??'').split(/[、。！？!?;,\n]+/u);
 for(const part of parts){const seq=exactOrSequence(part);if(seq){count(seq);continue;}if(allowFuzzy){if(/^\s*(?:[a-dａ-ｄ]|[エえ][ーイい]|[ビび][ーイい]|[シし][ーイい]|[デで][ィぃ][ー]?)\s+/iu.test(part))continue;const i=fuzzy(part);if(i!==null)count([i]);}}
 return counts;
}
// Prefer the first exact interpretation. If it fails, accept only lower-ranked
// exact alternatives that agree, then try a unique minor-error correction.
export function resolveVoiceAlternatives(alternatives,choices,readings){
 const list=[...new Set((alternatives||[]).filter(s=>typeof s==='string'&&s.trim()))];
 for(const allowFuzzy of [false,true]){
  const hits=list.map(transcript=>({transcript,counts:parseVoiceVotes(transcript,choices,readings,allowFuzzy)}));
  if(hits[0]?.counts.some(Boolean))return hits[0];
  const valid=hits.filter(h=>h.counts.some(Boolean));
  if(valid.length){if(valid.every(h=>h.counts.join(',')===valid[0].counts.join(',')))return valid[0];return {transcript:list[0]||'',counts:zero()};}
 }
 return {transcript:list[0]||'',counts:zero()};
}
export function voteSummary(counts){
 const total=counts.reduce((a,b)=>a+b,0),max=Math.max(...counts);
 const leaders=total?counts.flatMap((n,i)=>n===max?[i]:[]):[];
 return {total,leaders,percent:counts.map(n=>total?Math.round(n*100/total):0)};
}

// SpeechRecognition results are a complete session snapshot. Recompute rather
// than accumulating callbacks: interim text can grow, change, or become final.
export function summarizeVoiceResults(results,choices=[],readings={}){
 const counts=zero();let transcript='';
 for(const result of Array.from(results||[])){
  const alternatives=Array.from(result||[],a=>a?.transcript||'');
  const hit=resolveVoiceAlternatives(alternatives,choices,readings);
  if(hit.transcript)transcript=hit.transcript;
  for(let i=0;i<4;i++)counts[i]+=hit.counts[i];
 }
 return {counts,transcript};
}
