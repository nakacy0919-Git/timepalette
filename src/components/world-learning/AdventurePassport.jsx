import {useEffect,useState} from 'react';
import {getFieldGuide} from '../../data/adventureFieldGuide.js';
import {textbookQuestion} from '../../data/adventureTextbook.js';
import {buildAdventurePassport,updatePassport} from '../../utils/adventurePassport.js';
import './adventurePassport.css';

const names={jp:['日本','Japan','🇯🇵'],np:['ネパール','Nepal','🇳🇵'],bo:['ボリビア','Bolivia','🇧🇴']};
const domains={place:'場所・地理',time:'時間・時差',language:'ことば・交流',lifeCulture:'生活・文化',japanConnection:'日本とのつながり',thinkConnect:'比較・思考'};
const date=v=>v?new Date(v).toLocaleDateString('ja-JP'):'';
function ReviewCard({item,onResolve}){
 const [choice,setChoice]=useState(null),[language,setLanguage]=useState('ja'),[saved,setSaved]=useState(null);
 const chapter=getFieldGuide(item.iso).find(c=>c.id===item.chapterId);
 if(!chapter)return null;
 const q=textbookQuestion(chapter,item.index,language);
 const answer=i=>{setChoice(i);setSaved(updatePassport(item.chapterId,{type:'review',index:item.index,choice:i}));};
 return <article className="tp-pass-review"><div className="tp-pass-row"><small>{item.chapterTitle} · Q{item.index+1}</small><button type="button" onClick={()=>setLanguage(v=>v==='ja'?'en':'ja')}>{language==='ja'?'English':'日本語'}</button></div><h4>{q.prompt}</h4><div className="tp-pass-options">{q.options.map((o,i)=><button type="button" key={i} disabled={choice===q.correct&&saved} aria-pressed={choice===i} onClick={()=>answer(i)}>{o}</button>)}</div>{choice!==null&&<p role="status">{choice===q.correct?q.explanation:language==='en'?'Try again.':'もう一度考えてみよう。'}{saved===false&&' · 記録を保存できませんでした。'}</p>}{choice===q.correct&&saved&&<button type="button" className="tp-pass-primary" onClick={onResolve}>復習完了・次へ</button>}</article>;
}
export default function AdventurePassport({selectedIso,onSelectCountry,onExplore}){
 const [summary,setSummary]=useState(buildAdventurePassport),[tab,setTab]=useState('stamps'),[localIso,setLocalIso]=useState('jp'),[showReview,setShowReview]=useState(null);
 const refresh=()=>setSummary(buildAdventurePassport());
 useEffect(()=>{window.addEventListener('storage',refresh);return()=>window.removeEventListener('storage',refresh);},[]);
 const iso=summary.countries.some(c=>c.iso===selectedIso)?selectedIso:localIso;
 const selected=summary.countries.find(c=>c.iso===iso)||summary.countries[0];
 const select=c=>{setLocalIso(c);onSelectCountry?.(c);};
 const active=summary.review.find(i=>i.chapterId+':'+i.index===showReview);
 const nextReview=()=>{refresh();setShowReview(null);};
 return <section className="tp-passport" aria-label="Adventure Passport">
  <header className="tp-pass-head"><div><small>TIMEPALETTE · ADVENTURE PASSPORT</small><h2>世界を学んだ、わたしの記録</h2><p>冒険で訪れた地点と、身につけた知識を集めよう。</p></div><div className="tp-pass-emblem" aria-hidden="true">TP<br/><span>EXPLORER</span></div></header>
  <div className="tp-pass-stats">{[[summary.visitedCountries,'学習した国'],[summary.visitedStops,'訪れた学習地点'],[summary.completed+'/'+summary.total,'修了した章'],[summary.stamps,'国別修了スタンプ']].map(([v,label])=><div key={label}><strong>{v}</strong><small>{label}</small></div>)}</div>
  <nav className="tp-pass-tabs" aria-label="パスポート表示">{[['stamps','国別記録'],['review','復習（'+summary.review.length+'）'],['notes','振り返り']].map(([id,label])=><button type="button" key={id} aria-pressed={tab===id} onClick={()=>{setTab(id);setShowReview(null);refresh();}}>{label}</button>)}</nav>
  {tab!=='review'&&<div className="tp-pass-countries">{summary.countries.map(c=><button key={c.iso} type="button" aria-pressed={selected.iso===c.iso} onClick={()=>select(c.iso)}><span>{names[c.iso][2]} {names[c.iso][0]}</span><small>{c.completed}/{c.total} 章</small><span className={'tp-pass-stamp'+(c.stamp?' earned':'')}>{c.stamp?'修了':c.firstDiscovery?'発見':'未取得'}</span></button>)}</div>}
  {tab==='stamps'&&<div className="tp-pass-body"><div className="tp-pass-row"><h3>{names[selected.iso][0]} <small>{names[selected.iso][1]}</small></h3><button type="button" onClick={()=>onExplore?.(selected.iso)}>この国を学ぶ →</button></div>
   <p className="tp-pass-muted">国別修了スタンプは現在公開されている全章を修了すると取得します。教材追加で修了条件は更新されます。</p>
   <div className="tp-pass-domain-grid">{selected.domains.map(d=><div key={d.id}><span>{domains[d.id]}</span><strong>{d.completed}/{d.total}</strong><progress max={d.total||1} value={d.completed}/></div>)}</div>
   <h4>訪れた学習地点</h4><div className="tp-pass-stops">{selected.stops.map(s=><span key={s.id} data-state={s.completed?'complete':s.visited?'visited':'new'}>{s.completed?'✓ ':s.visited?'● ':'○ '}{s.label}</span>)}</div>
   <h4>知識コレクション</h4><div className="tp-pass-lessons">{selected.lessons.map(l=><div key={l.id}><span>{l.completed?'✓':l.visited?'●':'○'}</span><div><strong>{l.title}</strong><small>{domains[l.domain]}{l.firstClearAt?' · '+date(l.firstClearAt):''}</small></div><small>{l.completed?'修了':l.visited?'学習中':'未学習'}</small></div>)}</div>
  </div>}
  {tab==='review'&&<div className="tp-pass-body"><h3>もう一度、発見しよう</h3><p className="tp-pass-muted">学習中に間違えた問題がここに集まります。正解するまで復習できます。</p>{active?<ReviewCard key={showReview} item={active} onResolve={nextReview}/>:summary.review.length?<div className="tp-pass-lessons">{summary.review.map(i=><button key={i.chapterId+':'+i.index} type="button" onClick={()=>setShowReview(i.chapterId+':'+i.index)}><span>{names[i.iso][2]}</span><div><strong>{i.chapterTitle}</strong><small>Q{i.index+1} · 間違い {i.errors} 回</small></div><span>復習 →</span></button>)}</div>:<p className="tp-pass-empty">現在、復習待ちの問題はありません。</p>}</div>}
  {tab==='notes'&&<div className="tp-pass-body"><h3>{names[selected.iso][0]}の振り返り</h3>{selected.lessons.filter(l=>l.reflection).length?selected.lessons.filter(l=>l.reflection).map(l=><article className="tp-pass-note" key={l.id}><strong>{l.title}</strong><p>{l.reflection}</p></article>):<p className="tp-pass-empty">教材を読み終えた後、気づいたことを記録できます。</p>}</div>}
  <footer>記録はこの端末のブラウザーに保存されます。学校アカウントへの同期や共有は行いません。</footer>
 </section>;
}
