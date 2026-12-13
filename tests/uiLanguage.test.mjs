import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {UI_LANGUAGES,UI_MESSAGES,resolveUiLanguage,translateUi,UI_PHRASES,translateUiPhrase,uiCountryName} from '../src/i18n/uiLanguageData.js';
test('all interface messages have a translation in every supported locale',()=>{assert.equal(UI_LANGUAGES.length,12);for(const [key,values] of Object.entries(UI_MESSAGES)){assert.equal(values.length,UI_LANGUAGES.length,key);for(const [id] of UI_LANGUAGES)assert.ok(translateUi(id,key).trim(),id+' '+key);}});
test('locale detection and fallback',()=>{assert.equal(resolveUiLanguage('ja-JP'),'ja');assert.equal(resolveUiLanguage('zh-Hant-HK'),'zh-TW');assert.equal(resolveUiLanguage('zh-Hans'),'zh-CN');assert.equal(resolveUiLanguage('pt-BR'),'pt');assert.equal(resolveUiLanguage('xx'),'en');assert.equal(translateUi('xx','home'),'Home');});

test('shared gameplay phrases have 12 nonempty translations',()=>{assert.ok(Object.keys(UI_PHRASES).length>=93);for(const [key,values] of Object.entries(UI_PHRASES)){assert.equal(values.length,UI_LANGUAGES.length,key);assert.equal(values[0],key);for(const [id] of UI_LANGUAGES)assert.ok(translateUiPhrase(id,key).trim(),id+' '+key);}});
test('interface phrases remain independent of question language',()=>{assert.equal(translateUiPhrase('es','次の問題','Next question'),'Siguiente pregunta');assert.equal(translateUiPhrase('ja','正解','Correct'),'正解');assert.equal(translateUiPhrase('fr','未翻訳の説明','Untranslated help'),'Untranslated help');assert.equal(translateUiPhrase('en','学年','Grade'),'School level');});
test('country names follow the interface locale and preserve fallback labels',()=>{const c={iso:'jp',nameJa:'日本',nameEn:'Japan'};assert.equal(uiCountryName('ja',c),'日本');assert.equal(uiCountryName('en',c),'Japan');assert.equal(uiCountryName('es',c),'Japón');assert.equal(uiCountryName('fr',c),'Japon');assert.equal(uiCountryName('en',{iso:'xk',nameEn:'Kosovo'}),'Kosovo');});

test('literal localized gameplay calls have complete catalog entries',()=>{
 const paths=['world-games/BattleRush.jsx','world-games/JourneyRoomLobby.jsx','world-games/OnlineBattle.jsx','world-games/JourneyBoard.jsx','world-games/ShuffleStage.jsx','world-games/WorldGameHub.jsx','navigation/ToolsMenu.jsx','world-learning/ExploreWorld.jsx'];
 const known=new Set([...Object.keys(UI_PHRASES),...Object.values(UI_MESSAGES).map(row=>row[0])]);
 const missing=[];
 for(const path of paths){
   const source=readFileSync(new URL('../src/components/'+path,import.meta.url),'utf8');
   for(const m of source.matchAll(/<UiText ja="([^"]+)" en="([^"]+)"|\b(?:tr|phrase)\('([^'\n]+)','([^'\n]+)'\)/g)){
     const key=m[1]||m[3];if(!known.has(key))missing.push(path+': '+key);
   }
 }
 assert.deepEqual(missing,[]);
});
