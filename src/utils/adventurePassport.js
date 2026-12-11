import {FIELD_GUIDES} from '../data/adventureFieldGuide.js';
import {getWorldAdventureProgress} from './worldAdventureProgress.js';
import {fieldGuideStops} from './fieldGuideRoute.js';

export const PASSPORT_KEY='timepalette_adventure_passport_v1';
const catalog=new Map(Object.entries(FIELD_GUIDES).flatMap(([country,chapters])=>chapters.map(chapter=>[chapter.id,{country,chapter}])));
const empty=()=>({version:1,chapters:{}});
const object=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
const timestamp=v=>typeof v==='string'&&Number.isFinite(Date.parse(v))?v:null;
const storage=()=>{try{return globalThis.localStorage;}catch{return null;}};
export function normalizePassport(raw){
 const out=empty();
 for(const [id,value] of Object.entries(object(raw?.chapters))){
  const entry=catalog.get(id);if(!entry)continue;
  const v=object(value),review={};
  for(const [key,item] of Object.entries(object(v.review))){
   const i=Number(key);if(!Number.isInteger(i)||String(i)!==key||!entry.chapter.questions[i])continue;
   const errors=Math.min(999,Math.max(0,Math.floor(Number(item?.errors)||0)));
   if(errors)review[key]={errors,pending:item.pending===true,lastWrongAt:timestamp(item.lastWrongAt),reviewedAt:timestamp(item.reviewedAt)};
  }
  out.chapters[id]={visitedAt:timestamp(v.visitedAt),lastAt:timestamp(v.lastAt),reflection:typeof v.reflection==='string'?v.reflection.slice(0,600):'',review};
 }
 return out;
}
export function readPassport(store=storage()){
 try{return normalizePassport(JSON.parse(store?.getItem(PASSPORT_KEY)||'null'));}catch{return empty();}
}
export function updatePassport(id,event,{store=storage(),now=new Date().toISOString()}={}){
 const entry=catalog.get(id);if(!entry||!store||!timestamp(now))return false;
 const state=readPassport(store),record=state.chapters[id]||{visitedAt:null,lastAt:null,reflection:'',review:{}};
 if(event.type==='visit'){record.visitedAt=record.visitedAt||now;}
 else if(event.type==='reflection'){record.reflection=String(event.text||'').slice(0,600);}
 else if(event.type==='answer'||event.type==='review'){
  const q=entry.chapter.questions[event.index];if(!q||!Number.isInteger(event.index)||!Number.isInteger(event.choice)||event.choice<0||event.choice>=q.options.length)return false;
  const key=String(event.index),previous=record.review[key];
  if(event.choice!==q.correct){record.review[key]={errors:Math.min(999,(previous?.errors||0)+1),pending:true,lastWrongAt:now,reviewedAt:previous?.reviewedAt||null};}
  else if(event.type==='review'&&previous?.pending){record.review[key]={...previous,pending:false,reviewedAt:now};}
  else return true;
 }else return false;
 record.lastAt=now;state.chapters[id]=record;
 try{store.setItem(PASSPORT_KEY,JSON.stringify(state));return true;}catch{return false;}
}
export const PASSPORT_DOMAINS=['place','time','language','lifeCulture','japanConnection','thinkConnect'];
export function buildAdventurePassport({passport=readPassport(),adventure=getWorldAdventureProgress()}={}){
 const state=normalizePassport(passport),review=[],countries=Object.entries(FIELD_GUIDES).map(([iso,chapters])=>{
  const records=object(adventure?.countries?.[iso]?.domains?.fieldGuide?.missions);
  const completed=new Set(chapters.filter(c=>records[c.id]?.completed===true).map(c=>c.id));
  const visits=new Set(chapters.filter(c=>completed.has(c.id)||state.chapters[c.id]?.visitedAt).map(c=>c.id));
  const lessons=chapters.map(c=>{
   const r=state.chapters[c.id]||{};
   for(const [index,item] of Object.entries(r.review||{}))if(item.pending)review.push({iso,chapterId:c.id,chapterTitle:c.title,index:Number(index),errors:item.errors,lastWrongAt:item.lastWrongAt});
   return {id:c.id,title:c.title,titleEn:c.titleEn,domain:c.domain,completed:completed.has(c.id),visited:visits.has(c.id),firstClearAt:timestamp(records[c.id]?.firstClearAt),reflection:r.reflection||''};
  });
  const stops=fieldGuideStops(iso,chapters).map(s=>({id:s.id,label:s.label,labelEn:s.labelEn,visited:s.indices.some(i=>visits.has(chapters[i].id)),completed:s.indices.every(i=>completed.has(chapters[i].id))}));
  const domains=PASSPORT_DOMAINS.map(id=>({id,total:chapters.filter(c=>c.domain===id).length,completed:chapters.filter(c=>c.domain===id&&completed.has(c.id)).length}));
  return {iso,lessons,stops,domains,total:chapters.length,completed:completed.size,visited:visits.size,stamp:completed.size===chapters.length&&chapters.length>0,firstDiscovery:completed.size>0};
 });
 return {countries,review:review.sort((a,b)=>String(b.lastWrongAt).localeCompare(String(a.lastWrongAt))),completed:countries.reduce((n,c)=>n+c.completed,0),total:countries.reduce((n,c)=>n+c.total,0),visitedCountries:countries.filter(c=>c.visited>0).length,visitedStops:countries.reduce((n,c)=>n+c.stops.filter(s=>s.visited).length,0),stamps:countries.filter(c=>c.stamp).length};
}
