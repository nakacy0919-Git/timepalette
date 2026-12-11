import {useState,useEffect,useRef} from 'react';
import {BookOpen,Compass,CheckCircle2,ArrowRight,MapPin} from 'lucide-react';
import {getGeography197Photos} from '../../utils/geography197.js';
import {getFieldGuide,getNextFieldChapter,isFieldChapterComplete} from '../../data/adventureFieldGuide.js';
import {getWorldAdventureDomainProgress,completeWorldAdventureMission} from '../../utils/worldAdventureProgress.js';
import {MISSION_DOMAINS} from '../../utils/missionDomains.js';
import AdventureFieldMap from './AdventureFieldMap.jsx';
import {readPassport,updatePassport} from '../../utils/adventurePassport.js';
import './adventurePassport.css';
import AdventureTextbook from './AdventureTextbook.jsx';
import {getTextbook,textbookReading,plainTextbookReading,textbookQuestion} from '../../data/adventureTextbook.js';

const DOMAIN='fieldGuide';
const photoUrl=p=>import.meta.env.BASE_URL+p.deliveryUrl.replace(/^\/+/, '');
const readProgress=code=>getWorldAdventureDomainProgress(code,DOMAIN).completedMissionIds;

export default function AdventureFieldGuide({countryCode,countryName,level}){
 const chapters=getFieldGuide(countryCode);
 const [done,setDone]=useState(()=>readProgress(countryCode));
 const [index,setIndex]=useState(-1);
 const [stage,setStage]=useState('read');
 const [answers,setAnswers]=useState({});
 const [size,setSize]=useState(18);
 const [language,setLanguage]=useState(null);
 const [rubyPreference,setRubyPreference]=useState(null);
 const readingLanguage=language||(level==='highSchoolAdvanced'?'en':'ja');
 const ruby=rubyPreference??(level==='elementary');
 const [imageFailed,setImageFailed]=useState(false);
 const [notice,setNotice]=useState('');
 const [reflection,setReflection]=useState('');
 const [reflectionStatus,setReflectionStatus]=useState('');
 const [mapVisible,setMapVisible]=useState(true);
 const [category,setCategory]=useState('all');
 const heading=useRef(null);
 const chapter=chapters[index];
 const photo=chapter&&chapter.photo!==null?getGeography197Photos(countryCode)[chapter.photo]:null;
 useEffect(()=>{if(index>=0)heading.current?.focus({preventScroll:true});},[index,stage]);
 useEffect(()=>()=>{if('speechSynthesis' in window)window.speechSynthesis.cancel();},[level,readingLanguage]);
 if(!chapters.length)return null;
 const start=i=>{const id=chapters[i]?.id;if(!id)return;setIndex(i);setStage('read');setAnswers({});setImageFailed(false);setNotice('');setReflection(readPassport().chapters[id]?.reflection||'');setReflectionStatus('');updatePassport(id,{type:'visit'});};
 const next=getNextFieldChapter(chapters,done);
 const categoryIndices=chapters.flatMap((c,i)=>category==='all'||c.domain===category?[i]:[]);
 const resumeIndex=category==='all'?(next<0?0:next):(categoryIndices.find(i=>!done.includes(chapters[i].id))??categoryIndices[0]);
 const categoryComplete=categoryIndices.every(i=>done.includes(chapters[i].id));
 const followingIndex=categoryIndices.find(i=>i>index);
 const passed=chapter&&isFieldChapterComplete(chapter,answers);
 const finish=()=>{
  if(!passed)return;
  completeWorldAdventureMission({countryCode,domainId:DOMAIN,missionId:chapter.id});
  const saved=readProgress(countryCode);
  setDone(saved.includes(chapter.id)?saved:[...new Set([...done,chapter.id])]);
  setNotice(saved.includes(chapter.id)?'学習記録を保存しました。':'この端末に記録を保存できませんでした。');
  setStage('complete');
 };
 const speak=(lang=readingLanguage==='en'?'en':'ja')=>{
  if(!chapter||!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window))return;
  window.speechSynthesis.cancel();
  const utterance=new SpeechSynthesisUtterance(plainTextbookReading(textbookReading(chapter,level,lang)));
  utterance.lang=lang==='en'?'en-US':'ja-JP';window.speechSynthesis.speak(utterance);
 };
 const stop=()=>{if('speechSynthesis' in window)window.speechSynthesis.cancel();};
 const changeChapter=i=>{stop();if(category!=='all'&&chapters[i]?.domain!==category)setCategory('all');start(i);};
 const close=()=>{stop();setIndex(-1);};
 return <section aria-label="冒険学習ガイド" className="mb-5 overflow-hidden rounded-3xl border border-slate-200 bg-[#f8faf9]">
  <header className="flex flex-wrap items-center gap-3 bg-[#183d58] px-4 py-4 text-white md:px-6">
   <Compass size={27} aria-hidden="true"/><div className="min-w-0 flex-1"><p className="text-xs font-bold tracking-widest text-sky-200">WORLD ADVENTURE · FIELD GUIDE</p><h3 className="text-xl font-bold">旅して学ぶ · {countryName}</h3><p className="mt-1 text-sm text-sky-100">見る → 読む → 確かめる</p></div>
   <span className="rounded-full border border-white/40 px-3 py-1 text-sm">{chapters.filter(c=>done.includes(c.id)).length} / {chapters.length} 章</span>
  </header>
  <div className="p-4 md:p-6">
   <progress className="mb-4 h-2 w-full accent-teal-700" aria-label="冒険ガイドの学習進捗" value={chapters.filter(c=>done.includes(c.id)).length} max={chapters.length}/>
   <div className="mb-2 flex justify-end"><button type="button" aria-expanded={mapVisible} aria-controls="tp-field-guide-map" onClick={()=>setMapVisible(v=>!v)} className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm font-bold text-slate-700">{mapVisible?'地図を折りたたむ':'冒険マップを開く'}</button></div>
   <div id="tp-field-guide-map" hidden={!mapVisible}><AdventureFieldMap countryCode={countryCode} chapters={chapters} completed={done} active={index} onSelect={i=>{if(i!==index)changeChapter(i);}}/></div>
   <div className="mb-4">
    <p className="mb-2 text-xs font-bold tracking-widest text-teal-800">DISCOVERY CATEGORIES · 学習分野</p>
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" aria-label="教材のカテゴリー">
     {MISSION_DOMAINS.map(d=>{const list=chapters.filter(c=>c.domain===d.id);const count=list.filter(c=>done.includes(c.id)).length;return <button type="button" key={d.id} aria-pressed={category===d.id} onClick={()=>setCategory(v=>v===d.id?'all':d.id)} className={'min-h-14 rounded-xl border px-3 py-2 text-left '+(category===d.id?'border-teal-700 bg-teal-50':'border-slate-200 bg-white')}><strong className="block text-sm text-slate-900">{d.labelJa}</strong><span className="text-xs text-slate-600">{count} / {list.length} 章</span></button>;})}
    </div>
    <button type="button" onClick={()=>setCategory('all')} aria-pressed={category==='all'} className="mt-2 min-h-11 rounded-lg border bg-white px-3 text-sm font-bold text-slate-700">すべての教材（{chapters.length}章）</button>
   </div>
   <nav aria-label="冒険の地点" className="mb-4 grid gap-2 sm:grid-cols-2">{chapters.map((c,i)=>({c,i})).filter(({c})=>category==='all'||c.domain===category).map(({c,i})=><button key={c.id} type="button" onClick={()=>changeChapter(i)} aria-current={index===i?'step':undefined} className={'flex min-h-16 items-center gap-3 rounded-2xl border p-3 text-left '+(index===i?'border-teal-700 bg-teal-50':'border-slate-200 bg-white')}><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-700">{done.includes(c.id)?<CheckCircle2 className="text-teal-700" size={22}/>:String(i+1).padStart(2,'0')}</span><span className="min-w-0"><span className="block text-xs text-slate-600">{c.place} · {MISSION_DOMAINS.find(d=>d.id===c.domain)?.labelJa}</span><strong className="block text-slate-900">{c.title}</strong></span></button>)}</nav>
   {!chapter?<button type="button" onClick={()=>changeChapter(resumeIndex)} className="flex min-h-12 items-center gap-2 rounded-xl bg-[#183d58] px-5 py-3 font-bold text-white"><BookOpen size={19}/>{categoryComplete?'学習を振り返る':category!=='all'?'この分野を学ぶ':done.length?'続きから冒険する':'冒険学習を始める'}<ArrowRight size={18}/></button>:<>
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><p className="flex items-center gap-1 text-sm font-bold text-teal-800"><MapPin size={16}/>{chapter.place} / {chapter.placeEn}</p><button type="button" onClick={close} className="min-h-11 rounded-lg border border-slate-300 px-3 text-sm font-bold">章一覧へ</button></div>
    <h4 ref={heading} tabIndex={-1} className="mb-1 text-2xl font-bold text-slate-900 outline-none">{chapter.title}</h4><p className="mb-4 text-sm text-slate-600">{chapter.titleEn}</p>
    {stage!=='complete'&&<div className="tp-tb-controls mb-4" aria-label="教材表示設定">
      {[['ja','日本語'],['en','English'],['both','日英併記']].map(([id,label])=><button key={id} type="button" aria-pressed={readingLanguage===id} onClick={()=>setLanguage(id)}>{label}</button>)}
      {readingLanguage!=='en'&&<button type="button" aria-pressed={ruby} onClick={()=>setRubyPreference(!ruby)}>ふりがな {ruby?'ON':'OFF'}</button>}
      <button type="button" aria-label="文字を小さく" onClick={()=>setSize(s=>Math.max(16,s-2))}>A−</button><button type="button" aria-label="文字を大きく" onClick={()=>setSize(s=>Math.min(26,s+2))}>A＋</button>
    </div>}
    {stage==='read'&&<>
     <div className={photo?"mb-4 grid items-start gap-4 lg:grid-cols-[1.25fr_1fr]":"mb-4"}>
      {photo&&<figure className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white">
       {photo&&!imageFailed?<img src={photoUrl(photo)} alt={photo.captionJa} width={photo.width} height={photo.height} onError={()=>setImageFailed(true)} loading="lazy" decoding="async" className="max-h-[460px] w-full object-contain bg-slate-100"/>:<p role="status" className="p-8 text-center text-slate-600">写真を表示できません。下の出典を確認してください。</p>}
       {photo&&<figcaption className="p-3 text-xs leading-relaxed text-slate-600"><strong className="block text-sm text-slate-800">{photo.captionJa}</strong>{chapter.contextPhoto&&<span className="block">関連する地域の景観写真・本文の出来事そのものを撮影したものではありません。</span>}{photo.credit} · {photo.license} · <a href={photo.sourceUrl} target="_blank" rel="noreferrer" className="underline">写真の出典 ↗</a>{photo.licenseUrl&&<> · <a href={photo.licenseUrl} target="_blank" rel="noreferrer" className="underline">ライセンス</a></>}</figcaption>}
      </figure>}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 md:p-5">
       <p className="text-xs font-bold tracking-widest text-teal-800">01 · OBSERVE</p>
       <p className="mt-2 text-lg leading-relaxed text-slate-800" lang={readingLanguage==='en'?'en':'ja'}>{readingLanguage==='en'?getTextbook(chapter.id)?.observeEn||chapter.observe:chapter.observe}</p>
       {readingLanguage==='both'&&<p lang="en" className="mt-2 text-sm leading-relaxed text-slate-600">{getTextbook(chapter.id)?.observeEn}</p>}
      </div>
     </div>
     <AdventureTextbook key={chapter.id} chapter={chapter} level={level} language={readingLanguage} ruby={ruby} size={size} onSpeak={speak} onStop={stop}/>
     <button type="button" onClick={()=>{stop();setStage('check');}} className="mt-5 flex min-h-12 items-center gap-2 rounded-xl bg-[#183d58] px-5 py-3 font-bold text-white">確認テストへ <ArrowRight size={18}/></button>
    </>}
    {stage==='check'&&<div className="space-y-4">
     <p className="text-xs font-bold tracking-widest text-teal-800">03 · KNOWLEDGE CHECK</p>
     {photo&&!imageFailed&&<figure className="overflow-hidden rounded-xl border border-slate-200 bg-white"><img src={photoUrl(photo)} alt={photo.captionJa} width={photo.width} height={photo.height} className="max-h-64 w-full object-contain bg-slate-100" onError={()=>setImageFailed(true)}/><figcaption className="p-2 text-xs text-slate-600">{photo.captionJa}{chapter.contextPhoto?"（関連する地域の景観）":""} · <a href={photo.sourceUrl} target="_blank" rel="noreferrer" className="underline">{photo.credit} / {photo.license}</a>{photo.licenseUrl&&<> · <a href={photo.licenseUrl} target="_blank" rel="noreferrer" className="underline">ライセンス</a></>}</figcaption></figure>}
     {chapter.questions.map((_,i)=>{
      const q=textbookQuestion(chapter,i,readingLanguage==='en'?'en':'ja');
      const en=textbookQuestion(chapter,i,'en');
      return <fieldset key={i} className="rounded-2xl border border-slate-200 bg-white p-4"><legend className="px-1 font-bold text-slate-900" style={{fontSize:size}}>{i+1}. {q.prompt}{readingLanguage==='both'&&<span lang="en" className="block text-sm font-normal text-slate-600">{en.prompt}</span>}</legend>
       <div className="grid gap-2 sm:grid-cols-2">{q.options.map((opt,j)=><button key={j} type="button" disabled={answers[i]===q.correct} aria-pressed={answers[i]===j} onClick={()=>{setAnswers(a=>({...a,[i]:j}));updatePassport(chapter.id,{type:'answer',index:i,choice:j});}} style={{fontSize:size}} className={'min-h-12 rounded-xl border p-3 text-left text-slate-900 '+(answers[i]===j?(j===q.correct?'border-teal-700 bg-teal-50':'border-amber-600 bg-amber-50'):'border-slate-200 bg-white')}>{String.fromCharCode(65+j)}. {opt}{readingLanguage==='both'&&<span lang="en" className="block text-sm text-slate-600">{en.options[j]}</span>}</button>)}</div>
       {answers[i]!==undefined&&<p role="status" className="mt-3 text-sm font-medium text-slate-700">{answers[i]===q.correct?(readingLanguage==='en'?'Correct! ':'正解！ ')+q.explanation:readingLanguage==='en'?'Try again. You can return to the reading.':'もう一度考えてみよう。教材に戻って確認できます。'}{readingLanguage==='both'&&answers[i]===q.correct&&<span lang="en" className="block">{en.explanation}</span>}</p>}</fieldset>;
     })}
     <div className="flex flex-wrap gap-2"><button type="button" onClick={()=>setStage('read')} className="min-h-12 rounded-xl border border-slate-300 px-4 font-bold">教材を読み直す</button><button type="button" disabled={!passed} onClick={finish} className="min-h-12 rounded-xl bg-[#183d58] px-4 font-bold text-white disabled:opacity-40">学習を完了する</button></div>
    </div>}
    {stage==='complete'&&<div className="rounded-2xl border border-teal-200 bg-white p-5"><CheckCircle2 size={36} className="text-teal-700"/><h5 className="mt-2 text-xl font-bold text-slate-900">新しい発見を記録しました！</h5><p className="mt-2 text-sm text-slate-700" role="status">{notice}</p><div className="tp-pass-reflection"><label htmlFor="tp-adventure-reflection"><strong>今日の発見・振り返り</strong></label><p className="text-sm">何を学んだ？ もっと調べたいことは？</p><textarea id="tp-adventure-reflection" maxLength={600} value={reflection} onChange={e=>{setReflection(e.target.value);setReflectionStatus('');}} placeholder="自分の言葉で記録しよう。個人情報は書かないでください。"/><small>{reflection.length}/600</small><div className="mt-2 flex flex-wrap items-center gap-2"><button type="button" onClick={()=>setReflectionStatus(updatePassport(chapter.id,{type:'reflection',text:reflection})?'パスポートに保存しました。':'保存できませんでした。')}>振り返りを保存</button><small role="status">{reflectionStatus}</small></div></div><div className="mt-4 flex flex-wrap gap-2">{followingIndex!==undefined&&<button type="button" onClick={()=>changeChapter(followingIndex)} className="min-h-12 rounded-xl bg-[#183d58] px-4 font-bold text-white">次の発見へ →</button>}<button type="button" onClick={close} className="min-h-12 rounded-xl border px-4 font-bold">章一覧へ</button></div></div>}
   </>}
  </div>
 </section>;
}
