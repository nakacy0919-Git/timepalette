import {createContext,useContext,useEffect,useState} from 'react';
import {UI_LANGUAGES,UI_LANGUAGE_KEY,resolveUiLanguage,translateUi,translateUiPhrase} from './uiLanguageData.js';
const UiLanguageContext=createContext({locale:'ja',t:key=>translateUi('ja',key),phrase:(ja,en)=>translateUiPhrase('ja',ja,en),setLocale:()=>{}});
export function UiLanguageProvider({children}){
 const [locale,setLocaleState]=useState(()=>{try{return resolveUiLanguage(localStorage.getItem(UI_LANGUAGE_KEY)||navigator.language);}catch{return 'ja';}});
 const setLocale=value=>setLocaleState(resolveUiLanguage(value));
 useEffect(()=>{document.documentElement.lang=locale;try{localStorage.setItem(UI_LANGUAGE_KEY,locale);}catch{/* private browsing */}},[locale]);
 return <UiLanguageContext.Provider value={{locale,setLocale,t:key=>translateUi(locale,key),phrase:(ja,en)=>translateUiPhrase(locale,ja,en)}}>{children}</UiLanguageContext.Provider>;
}
export const useUiLanguage=()=>useContext(UiLanguageContext);
export function UiLanguageSelect(){const {locale,setLocale,t}=useUiLanguage();return <label className="inline-flex min-h-11 max-w-[160px] items-center gap-1 rounded-full border border-white/70 bg-white/95 px-3 py-2 text-sm font-semibold text-slate-800 shadow-sm"><span aria-hidden="true">🌐</span><select aria-label={t('language')} value={locale} onChange={event=>setLocale(event.target.value)} className="min-w-0 max-w-[120px] bg-transparent text-sm outline-offset-2">{UI_LANGUAGES.map(([id,label])=><option key={id} value={id} lang={id}>{label}</option>)}</select></label>;}

export function UiText({ja,en}){const {phrase}=useUiLanguage();return phrase(ja,en);}
