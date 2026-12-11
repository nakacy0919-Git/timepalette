import {useState} from 'react';
import {getTextbook,textbookRuby,textbookReading} from '../../data/adventureTextbook.js';
import './adventureTextbook.css';

export function TextbookRuby({text,enabled}){
 return textbookRuby(text).map((segment,i)=>segment.reading&&enabled?<ruby key={i}>{segment.text}<rp>（</rp><rt>{segment.reading}</rt><rp>）</rp></ruby>:segment.text);
}
const localized=(pair,lang)=>lang==='en'?pair[1]:pair[0];
function ConceptDiagram({items,lang}){
 return <figure className="tp-tb-diagram"><figcaption>{lang==='en'?'Concept diagram · not to scale':'しくみを図で理解する · 模式図'}</figcaption><ol>{items.map((pair,i)=><li key={i}><span className="tp-tb-step">{String(i+1).padStart(2,'0')}</span><strong>{localized(pair,lang)}</strong>{lang==='both'&&<small>{pair[1]}</small>}</li>)}</ol></figure>;
}
export default function AdventureTextbook({chapter,level,language,ruby,size,onSpeak,onStop}){
 const t=getTextbook(chapter.id);
 const [term,setTerm]=useState(null);
 const lang=language==='en'?'en':'ja',both=language==='both';
 if(!t)return null;
 return <article className="tp-tb-spread" aria-label="デジタル教科書">
  <div className="tp-tb-reading">
   <p className="tp-tb-kicker">02 · DISCOVER</p>
   <h5>{lang==='en'?'Read the story':'写真の向こうにある世界'}</h5>
   <div className="tp-tb-reading-tools"><button type="button" onClick={()=>onSpeak(lang)}>{lang==='en'?'Read aloud':'読み上げ'}</button>{both&&<button type="button" onClick={()=>onSpeak('en')}>English audio</button>}<button type="button" onClick={onStop}>{lang==='en'?'Stop':'停止'}</button></div>
   <p className="tp-tb-body" lang={lang} style={{fontSize:size}}><TextbookRuby text={textbookReading(chapter,level,lang)} enabled={ruby&&lang==='ja'}/></p>
   {both&&<p className="tp-tb-body tp-tb-translation" lang="en" style={{fontSize:size}}>{textbookReading(chapter,level,'en')}</p>}
   <ConceptDiagram items={t.diagram} lang={language}/>
   <details className="tp-tb-deeper"><summary>{lang==='en'?'Go deeper':'もっと深く知る'}</summary><p lang={lang}>{lang==='en'?t.deeperEn:t.deeper}</p>{both&&<p lang="en">{t.deeperEn}</p>}</details>
  </div>
  <aside className="tp-tb-notes">
   <p className="tp-tb-kicker">FIELD NOTES</p>
   <h5>{lang==='en'?'Key words':'重要語句'}</h5>
   <div className="tp-tb-terms">{t.terms.map((item,i)=><button type="button" key={i} aria-expanded={term===i} onClick={()=>setTerm(term===i?null:i)}>{lang==='en'?item[2]:<><ruby>{item[0]}{ruby&&<rt>{item[1]}</rt>}</ruby>{both&&<small>{item[2]}</small>}</>}<span aria-hidden="true">{term===i?'−':'+'}</span></button>)}</div>
   {term!==null&&<div role="status" className="tp-tb-definition"><strong>{lang==='en'?t.terms[term][2]:t.terms[term][0]}</strong><p>{lang==='en'?t.terms[term][4]:t.terms[term][3]}</p>{both&&<p lang="en">{t.terms[term][4]}</p>}</div>}
   <div className="tp-tb-inquiry"><p className="tp-tb-kicker">THINK & CONNECT</p><h5>{lang==='en'?'Think beyond the photo':'考えてみよう'}</h5><p>{localized(t.inquiry,lang)}</p>{both&&<p lang="en">{t.inquiry[1]}</p>}</div>
   <div className="tp-tb-source"><span>{lang==='en'?'Further reading':'関連資料'}</span><a href={t.source[1]} target="_blank" rel="noopener noreferrer">{t.source[0]} ↗</a></div>
  </aside>
 </article>;
}
