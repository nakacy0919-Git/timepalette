import test from 'node:test';
import assert from 'node:assert/strict';
import {UI_LANGUAGES,UI_MESSAGES,resolveUiLanguage,translateUi} from '../src/i18n/uiLanguageData.js';
test('all interface messages have a translation in every supported locale',()=>{assert.equal(UI_LANGUAGES.length,12);for(const [key,values] of Object.entries(UI_MESSAGES)){assert.equal(values.length,UI_LANGUAGES.length,key);for(const [id] of UI_LANGUAGES)assert.ok(translateUi(id,key).trim(),id+' '+key);}});
test('locale detection and fallback',()=>{assert.equal(resolveUiLanguage('ja-JP'),'ja');assert.equal(resolveUiLanguage('zh-Hant-HK'),'zh-TW');assert.equal(resolveUiLanguage('zh-Hans'),'zh-CN');assert.equal(resolveUiLanguage('pt-BR'),'pt');assert.equal(resolveUiLanguage('xx'),'en');assert.equal(translateUi('xx','home'),'Home');});
