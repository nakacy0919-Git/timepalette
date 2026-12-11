export const MY_QUIZ_KEY='timepalette.myQuizLists.v1';
export const MAX_LISTS=100, MAX_IDS=20000;
export function validateQuizLists(input){
 if(!Array.isArray(input)||input.length>MAX_LISTS)throw Error('リスト数が上限を超えているか、形式が正しくありません。');
 const keys=new Set();
 return input.map(item=>{
  if(!item||typeof item.id!=='string'||!item.id||item.id.length>120||keys.has(item.id)||typeof item.name!=='string'||!item.name.trim()||item.name.length>100||!Array.isArray(item.questionIds)||item.questionIds.length>MAX_IDS||item.questionIds.some(id=>typeof id!=='string'||!id||id.length>200))throw Error('リストの形式が正しくありません。');
  keys.add(item.id);
  return {id:item.id,name:item.name.trim(),questionIds:[...new Set(item.questionIds)]};
 });
}
export function readQuizLists(storage){try{return validateQuizLists(JSON.parse((storage??globalThis.localStorage).getItem(MY_QUIZ_KEY)||'[]'));}catch{return [];}}
export function writeQuizLists(lists,storage){(storage??globalThis.localStorage).setItem(MY_QUIZ_KEY,JSON.stringify(validateQuizLists(lists)));}
export function decodeQuizBackup(text){const data=JSON.parse(text);if(data?.format!=='timepalette-my-quiz-list'||data.version!==1)throw Error('TimePaletteのバックアップファイルを指定してください。');return validateQuizLists(data.lists);}
export function encodeQuizBackup(lists){return JSON.stringify({format:'timepalette-my-quiz-list',version:1,lists:validateQuizLists(lists)},null,2);}
export function newQuizList(name,questionIds=[]){return {id:globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),name:name.trim().slice(0,100),questionIds:[...new Set(questionIds)]};}
export function restrictQuizPool(pool,list){if(!list)return pool;const byId=new Map(pool.map(q=>[q.id,q]));return [...new Set(list.questionIds)].map(id=>byId.get(id)).filter(Boolean);}
export function moveQuizId(ids,from,to){if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<0||from>=ids.length||to>=ids.length)return ids;const next=ids.slice();next.splice(to,0,next.splice(from,1)[0]);return next;}
export function searchQuizCatalog(bank,{query='',countries=[],regions=[],domains=[],grade='all',language='all',photo='all',registration='all',sort='catalog'}={},countryMap={},registeredIds=[],isPlayable=()=>false){
 const norm=s=>String(s??'').normalize('NFKC').toLowerCase();
 const terms=norm(query).trim().split(/\s+/).filter(Boolean),registered=new Set(registeredIds);
 const results=bank.filter(q=>{
  const c=countryMap[q.country]||{};
  if(countries.length&&!countries.includes(q.country)||regions.length&&!regions.includes(c.region)||domains.length&&!domains.includes(q.domain)||grade!=='all'&&q.gradeBand!==grade)return false;
  if(language==='en'&&!q.translations?.en?.prompt)return false;
  if(photo==='playable'&&!isPlayable(q)||photo==='photo'&&!q.image?.url&&!q.previewImage?.url)return false;
  if(registration==='saved'&&!registered.has(q.id)||registration==='unsaved'&&registered.has(q.id))return false;
  const hay=norm([q.id,q.country,c.nameJa,c.nameEn,q.prompt,...(q.choices||[]),q.explanation,q.translations?.en?.prompt,...(q.translations?.en?.choices||[]),q.translations?.en?.explanation].join(' '));
  return terms.every(t=>hay.includes(t));
 });
 if(sort==='country')results.sort((a,b)=>(countryMap[a.country]?.nameJa||a.country).localeCompare(countryMap[b.country]?.nameJa||b.country,'ja')||a.id.localeCompare(b.id));
 if(sort==='id')results.sort((a,b)=>b.id.localeCompare(a.id,'en',{numeric:true}));
 return results;
}
