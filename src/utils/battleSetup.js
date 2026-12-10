export function selectBattleRegion(selected,all,region){const world=all.length>0&&all.every(id=>selected.includes(id));if(world)return [...region];const active=region.every(id=>selected.includes(id));return active?selected.filter(id=>!region.includes(id)):[...new Set([...selected,...region])];}
export function setupCanAdvance({step,grade,language,duration,selected,domains,eligibleCount,bankLoading,role,names}){
 const basic=['elementary','middle','high'].includes(grade)&&['ja','en'].includes(language)&&[60,120,180,300,600,900].includes(duration)&&['host','single'].includes(role);
 if(step===0)return basic;
 const content=basic&&selected.length>0&&domains.length>0&&!bankLoading&&eligibleCount>0;
 if(step===1)return content;
 return content&&(role==='host'||(names.length>=2&&names.length<=8));
}

 // Classroom difficulty is provisional until calibrated against actual student results.
 export const BATTLE_DIFFICULTIES=[['auto','学年に合わせる'],['basic','基礎'],['standard','標準'],['advanced','発展']];
 export const BATTLE_YEARS={elementary:[['lower','小1～3'],['upper','小4～6']],middle:[['m1','中学1年'],['m2','中学2年'],['m3','中学3年']],high:[['h1','高校1年'],['h2','高校2年'],['h3','高校3年']]};
 export const DEFAULT_BATTLE_YEAR={elementary:'upper',middle:'m1',high:'h1'};
 const advancedPattern=/緯度|経度|時差|標準時|日付変更|統計|割合|比率|GDP|制度|政策|経済|分析|推論|根拠|仮説|latitude|longitude|time.zone|UTC|time difference|statistics|percentage|ratio|economy|policy|inference|hypothesis/i;
 const gradeRank={elementary:0,middle:1,high:2};
 export function battleQuestionDifficulty(q){
  // Explicit reviewed knowledge tags take priority over fallback heuristics.
  if(['basic','standard','advanced'].includes(q.knowledgeDifficulty))return q.knowledgeDifficulty;
  if(q.gradeBand==='high'||q.dataVisual||q.domain==='thinkConnect'||advancedPattern.test(q.prompt||'')||q.domain==='time')return 'advanced';
  if(q.gradeBand==='elementary')return 'basic';
  return 'standard';
 }
 export function battleEnglishDifficulty(q){
  if(['basic','standard','advanced'].includes(q.englishDifficulty))return q.englishDifficulty;
  if(q.language!=='en')return null;
  const words=String(q.prompt||'').trim().split(/\s+/).filter(Boolean).length;
  return words<=12?'basic':words<=22?'standard':'advanced';
 }
 export function battleProfile(grade,year,difficulty='auto'){
  const y=(BATTLE_YEARS[grade]||[]).some(([id])=>id===year)?year:DEFAULT_BATTLE_YEAR[grade];
  const weights={lower:[1,0,0],upper:[1,0,0],m1:[.7,.3,0],m2:[.5,.4,.1],m3:[.3,.55,.15],h1:[.2,.5,.3],h2:[.15,.45,.4],h3:[.1,.4,.5]};
  return {grade,year:y,weights:difficulty==='auto'?(weights[y]||[1,0,0]):['basic','standard','advanced'].map(d=>Number(d===difficulty)),englishCap:y==='lower'||y==='m1'?0:y==='upper'||y==='m2'||y==='m3'?1:2};
 }
 export function battleEligibleQuestions(pool,profile){
  const levels=['basic','standard','advanced'];
  return pool.filter(q=>gradeRank[q.gradeBand]<=gradeRank[profile.grade]&&profile.weights[levels.indexOf(battleQuestionDifficulty(q))]>0&&(q.language!=='en'||levels.indexOf(battleEnglishDifficulty(q))<=profile.englishCap));
 }
 // Keep grade-level proportions wherever inventory permits, never silently
 // fill a shortage from a harder tier. The UI reports the usable deck size.
 export function battleDifficultyDeck(pool,profile,limit,select){
  const levels=['basic','standard','advanced'];
  const buckets=levels.map(d=>pool.filter(q=>battleQuestionDifficulty(q)===d));
  const target=Math.min(limit,pool.length);
  const quotas=profile.weights.map(w=>Math.floor(w*target));
  let remainder=target-quotas.reduce((a,b)=>a+b,0);
  const order=profile.weights.map((w,i)=>({i,f:w*target-quotas[i]})).filter(x=>profile.weights[x.i]>0).sort((a,b)=>b.f-a.f||a.i-b.i);
  for(let k=0;k<remainder&&order.length;k++)quotas[order[k%order.length].i]++;
  // A scarce harder tier may be replaced by easier questions, never the reverse.
  for(let i=2;i>=0;i--){const missing=Math.max(0,quotas[i]-buckets[i].length);quotas[i]-=missing;for(let j=i-1,left=missing;j>=0&&left>0;j--){if(!profile.weights[j])continue;const add=Math.min(left,Math.max(0,buckets[j].length-quotas[j]));quotas[j]+=add;left-=add;}}
  const selected=buckets.map((b,i)=>select(b,quotas[i]));
  const result=[];
  // Distribute chosen levels across the full deck, not all easy items first.
  while(selected.some(b=>b.length)){const total=result.length+1;const i=selected.map((b,i)=>({i,priority:b.length?total*profile.weights[i]-result.filter(q=>battleQuestionDifficulty(q)===levels[i]).length:-Infinity})).sort((a,b)=>b.priority-a.priority||a.i-b.i)[0].i;result.push(selected[i].shift());}
  return result;
 }
