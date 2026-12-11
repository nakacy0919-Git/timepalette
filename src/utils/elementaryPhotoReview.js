import {hasCompleteReadings} from './schoolQuestionBank.js';
import {isQualityPhotoQuestion} from './worldGamePhotoQuality.js';
// Human-authored, unambiguous Japanese word conversions. Do not guess unknown readings.
const words={
'しゃしん':['写真','しゃしん'],'くに':['国','くに'],'せかい':['世界','せかい'],'にほん':['日本','にほん'],'やま':['山','やま'],'かわ':['川','かわ'],'うみ':['海','うみ'],'みず':['水','みず'],'そら':['空','そら'],'くも':['雲','くも'],'き':['木','き'],'もり':['森','もり'],'はな':['花','はな'],'くさ':['草','くさ'],'いわ':['岩','いわ'],'いし':['石','いし'],'すな':['砂','すな'],'しお':['塩','しお'],'しま':['島','しま'],'みずうみ':['湖','みずうみ'],'たき':['滝','たき'],'さばく':['砂漠','さばく'],'まち':['町','まち'],'むら':['村','むら'],'ひと':['人','ひと'],'ひろば':['広場','ひろば'],'たてもの':['建物','たてもの'],'やね':['屋根','やね'],'まど':['窓','まど'],'いえ':['家','いえ'],'どうぶつ':['動物','どうぶつ'],'しょくぶつ':['植物','しょくぶつ'],'たべもの':['食べ物','たべもの'],'のみもの':['飲み物','のみもの'],'りょうり':['料理','りょうり'],'くだもの':['果物','くだもの'],'やさい':['野菜','やさい'],'さかな':['魚','さかな'],'とり':['鳥','とり'],'うま':['馬','うま'],'はたけ':['畑','はたけ'],'がっこう':['学校','がっこう'],'こども':['子ども','こども'],'ともだち':['友達','ともだち'],'ことば':['言葉','ことば'],'えいご':['英語','えいご'],'にほんご':['日本語','にほんご'],'なまえ':['名前','なまえ'],'かたち':['形','かたち'],'いろ':['色','いろ'],'あか':['赤','あか'],'あお':['青','あお'],'しろい':['白い','しろい'],'くろい':['黒い','くろい'],'あかい':['赤い','あかい'],'あおい':['青い','あおい'],'みどり':['緑','みどり'],'きいろ':['黄色','きいろ'],'おおきな':['大きな','おおきな'],'おおきい':['大きい','おおきい'],'ちいさな':['小さな','ちいさな'],'ちいさい':['小さい','ちいさい'],'たかい':['高い','たかい'],'ひくい':['低い','ひくい'],'ながい':['長い','ながい'],'みじかい':['短い','みじかい'],'まるい':['丸い','まるい'],'ほそい':['細い','ほそい'],'ひろい':['広い','ひろい'],'ふるい':['古い','ふるい'],'あたらしい':['新しい','あたらしい'],'ばしょ':['場所','ばしょ'],'じめん':['地面','じめん'],'しぜん':['自然','しぜん'],'けしき':['景色','けしき'],'ちず':['地図','ちず'],'とけい':['時計','とけい'],'じかん':['時間','じかん'],'ひる':['昼','ひる'],'よる':['夜','よる'],'あさ':['朝','あさ'],'ゆき':['雪','ゆき'],'こおり':['氷','こおり'],'あめ':['雨','あめ'],'ひだり':['左','ひだり'],'みぎ':['右','みぎ'],'うえ':['上','うえ'],'した':['下','した'],'なか':['中','なか'],'そと':['外','そと'],'まえ':['前','まえ'],'うしろ':['後ろ','うしろ'],'ちかく':['近く','ちかく'],'ふたつ':['二つ','ふたつ'],'ひとつ':['一つ','ひとつ'],'みっつ':['三つ','みっつ'],'よっつ':['四つ','よっつ'],'みえる':['見える','みえる'],'みえます':['見えます','みえます'],'みて':['見て','みて'],'みる':['見る','みる'],'みます':['見ます','みます'],'たべる':['食べる','たべる'],'たべます':['食べます','たべます'],'のむ':['飲む','のむ'],'あるく':['歩く','あるく'],'あるきます':['歩きます','あるきます'],'つくる':['作る','つくる'],'つくります':['作ります','つくります'],'つかう':['使う','つかう'],'つかいます':['使います','つかいます'],'ながれる':['流れる','ながれる'],'ながれています':['流れています','ながれています'],'はこぶ':['運ぶ','はこぶ'],'はこびます':['運びます','はこびます'],'まもる':['守る','まもる'],'まもります':['守ります','まもります'],'そだてる':['育てる','そだてる'],'そだつ':['育つ','そだつ'],'くらべる':['比べる','くらべる'],'くらべます':['比べます','くらべます'],'かんがえる':['考える','かんがえる'],'かんがえよう':['考えよう','かんがえよう'],'えらぶ':['選ぶ','えらぶ'],'えらびます':['選びます','えらびます'],'よむ':['読む','よむ'],'かく':['書く','かく'],'きく':['聞く','きく'],'はなす':['話す','はなす'],'はなします':['話します','はなします'],'かざん':['火山','かざん'],'いせき':['遺跡','いせき'],'れきし':['歴史','れきし'],'ぶんか':['文化','ぶんか'],'しゅと':['首都','しゅと'],'しゅうどういん':['修道院','しゅうどういん'],'きょうかい':['教会','きょうかい'],'ひめじじょう':['姫路城','ひめじじょう'],'しらさぎじょう':['白鷺城','しらさぎじょう'],'とりい':['鳥居','とりい'],'いつくしまじんじゃ':['厳島神社','いつくしまじんじゃ'],'やまみち':['山道','やまみち'],'しゃめん':['斜面','しゃめん'],'とう':['塔','とう'],'すなはま':['砂浜','すなはま'],'どうくつ':['洞窟','どうくつ'],'かいがん':['海岸','かいがん'],'かこう':['火口','かこう'],'ちけい':['地形','ちけい'],'しょとう':['諸島','しょとう'],'さんち':['山地','さんち'],'そうげん':['草原','そうげん'],'じょうき':['蒸気','じょうき'],'こうげき':['攻撃','こうげき'],'かちく':['家畜','かちく'],'せつめい':['説明','せつめい'],'しょうかい':['紹介','しょうかい'],'けんがく':['見学','けんがく'],'がくしゅう':['学習','がくしゅう'],'きょか':['許可','きょか'],'えさ':['餌','えさ'],'おおきく':['大きく','おおきく'],'ちいさく':['小さく','ちいさく'],'たくさん':['たくさん','たくさん']
};
const ambiguousWords=new Set(['はな','かく','きく','き','とう','あめ','かこう']); // context-dependent homophones: retain kana unless exact phrase establishes meaning
const suffixes=['','の','を','が','は','に','で','と','へ','も','から','まで','では','には','など','です','でした','ですか','という','について','より','なら','だけ'];
const explicitPhrases={'ながい はな':['長い鼻',{'長':'なが','鼻':'はな'}],'しろい くも':['白い雲',{'白':'しろ','雲':'くも'}],'やまの しゃめん':['山の斜面',{'山':'やま','斜面':'しゃめん'}],'ながい かわ':['長い川',{'長':'なが','川':'かわ'}],'かわの うえ':['川の上',{'川':'かわ','上':'うえ'}],'おおきな き':['大きな木',{'大':'おお','木':'き'}],'この しろ':['この城',{'城':'しろ'}],'おしろ':['お城',{'城':'しろ'}],'しろい すがた':['白い姿',{'白':'しろ','姿':'すがた'}]};
const kanji=/[\p{Script=Han}々〆]/u;
const kanaWord=/^[ぁ-ゖー]+$/u;
function addReading(readings,key,value){if(kanji.test(key)&&!readings[key])readings[key]=value;}
export function readableJapanese(text,readings={}){
 let result=String(text??'');
 for(const [from,[to,rs]] of Object.entries(explicitPhrases)){
  if(result.includes(from)){result=result.split(from).join(to);for(const [k,v] of Object.entries(rs))addReading(readings,k,v);}
 }
 result=result.split(/([\s。、？！!?「」『』（）・：,:])/u).map(token=>{
  if(!kanaWord.test(token))return token;
  for(const suffix of suffixes){if(suffix&&!token.endsWith(suffix))continue;const key=suffix?token.slice(0,-suffix.length):token;const match=words[key];if(!match||ambiguousWords.has(key))continue;
   const [written,reading]=match;if(written===key)return token;
   // annotate only the kanji-containing stem, excluding inflected kana suffixes
   const m=written.match(/^([\p{Script=Han}々]+)([ぁ-ゖ]+)$/u);
   if(m&&reading.endsWith(m[2]))addReading(readings,m[1],reading.slice(0,-m[2].length));else addReading(readings,written,reading);
   return written+suffix;
  }
  return token;
 }).join('');
 // Japanese word spacing is unnecessary once the sentence has mixed script; preserve Latin word spacing.
 return result.replace(/([ぁ-ゖァ-ヺー\p{Script=Han}々0-9]) +(?=[ぁ-ゖァ-ヺー\p{Script=Han}々0-9])/gu,'$1');
}
const difficult=/(?:せかいいさん|世界遺産).*(?:とうろく|登録|きじゅん|基準)|(?:じさ|時差|UTC|GMT)|(?:けいざい|経済|ぼうえき|貿易|ゆしゅつ|輸出|ゆにゅう|輸入|GDP|さんぎょうこうぞう|産業構造|せいじ|政治|しゅけん|主権|しゅうきょうかいかく|宗教改革|いでん|遺伝|こうぞう|構造|こうすいりょう|降水量|ひょうこう|標高|いど|緯度|けいど|経度|こうはい|勾配|ねんだい|年代|なんせいき|何世紀|せいき|世紀|へんどう|変動|しょくみんち|植民地|どくりつ|独立|しんこう|信仰|せいさく|政策|ほぞんけいかく|保存計画|こうげき|攻撃|さんせい|酸性|アルカリ)/u;
const upperConcept=/(?:しゅと|首都|いせき|遺跡|れきし|歴史|しゅうどういん|修道院|しゅうきょう|宗教|でんとう|伝統|ぶんか|文化|かざん|火山|しゃめん|斜面|ちけい|地形|かこう|火口|じょうき|蒸気|かちく|家畜|えんとう|円筒|しゅるい|種類|しくみ|仕組み|げんり|原理|とくちょう|特徴|どのくに|どの国|どこのくに|どこの国|なまえ|名前|なんとよ|何と呼|なんという|何という|なぜ|どうして|理由|りゆう|くらべ|比べ|こうすると|このよう|どんなよい|どんな良い)/u;
const direct=/(?:しゃしん|写真|この|みえる|見える|みえます|見えます|みると|見ると)/u;
export function elementaryDecision(q){
 if(q.gradeBand!=='elementary')return {gradeBand:q.gradeBand,stage:null,reason:'not-elementary'};
 const prompt=String(q.prompt||'').replace(/\s+/g,'');
 const answer=String(q.choices?.[q.correctIndex]||'').replace(/\s+/g,'');
 const choiceLength=Math.max(...(q.choices||[]).map(x=>String(x).length));
 if(difficult.test(prompt+' '+answer)||prompt.length>105||choiceLength>65)return {gradeBand:'middle',stage:null,reason:'advanced-knowledge-or-long-choice'};
 if(q.elementaryStage==='lower'||q.elementaryStage==='upper')return {gradeBand:'elementary',stage:q.elementaryStage,reason:'authored-stage'};
 if(q.domain==='time'||q.domain==='language'||q.domain==='japanConnection'||q.domain==='thinkConnect'||upperConcept.test(prompt+' '+answer)||prompt.length>42||choiceLength>15||!direct.test(prompt))return {gradeBand:'elementary',stage:'upper',reason:'knowledge-or-contextual-reading'};
 return {gradeBand:'elementary',stage:'lower',reason:'short-observation'};
}
export function reviewElementaryPhotoQuestion(q){
 if(q.gradeBand!=='elementary')return q;
 const decision=elementaryDecision(q),readings={...(q.readings||{})};
 const prompt=readableJapanese(q.prompt,readings),choices=q.choices.map(s=>readableJapanese(s,readings)),explanation=readableJapanese(q.explanation,readings);
 // Never introduce unannotated kanji; if a reading is ambiguous, keep original kana text.
 const next={...q,prompt,choices,explanation,readings};
 const content=hasCompleteReadings(next)&&new Set(choices).size===choices.length&&(!isQualityPhotoQuestion(q)||isQualityPhotoQuestion(next))?next:q;
 return {...content,gradeBand:decision.gradeBand,elementaryStage:decision.stage,elementaryReviewReason:decision.reason,elementaryReviewStatus:decision.reason==='authored-stage'?'authored':'rule-screened',elementaryReadingStatus:content===q?'manual-review-required':'dictionary-converted'};
}
export function matchesElementaryStage(q,stage='all'){return stage==='all'||(q.gradeBand==='elementary'&&(stage==='first'?q.elementaryStage==='lower'&&q.firstGradeReady===true:q.elementaryStage===stage));}
export const elementaryStageLabels={lower:'小1〜3',upper:'小4〜6'};
