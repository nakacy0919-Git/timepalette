import {EXPANDED_GUIDES} from './adventureCurriculumExpansion.js';
// Field guide v1: chapter IDs are stable and separate from existing mission IDs.
const ORIGINAL_GUIDES = {
 jp: [
  {id:'jp-guide-himeji', domain:'lifeCulture', place:'姫路', placeEn:'Himeji', photo:0, title:'城の形から歴史を読む', titleEn:'Reading history through a castle',
   observe:'白い壁、重なった屋根、建物の配置に注目しよう。',
   elementary:'姫路城（ひめじじょう）は兵庫県（ひょうごけん）にあるお城です。高い場所に建ち、いくつもの建物がつながっています。',
   juniorHigh:'姫路城は丘の上に建つ城郭です。複数の建物をつなぐ構造は、城を守るための工夫と関係しています。',
   highSchoolStandard:'姫路城の建物配置や防御施設は、城郭が美的な建築であると同時に、防衛のための空間だったことを示します。写真だけでは内部の動線までは分かりません。',
   highSchoolAdvanced:'Himeji Castle is a hilltop castle complex. Its connected buildings and defensive structures show how architecture served both practical and aesthetic purposes. A photograph alone cannot reveal its entire interior plan.',
   questions:[{prompt:'姫路城はどのような場所に建っていますか？',options:['海の中','丘の上','湖の底','平らな砂浜'],correct:1,explanation:'丘の上に建つ城郭です。'}, {prompt:'外観の写真だけでは確認できないことは？',options:['屋根の形','壁の色','内部の部屋の配置すべて','建物の外観'],correct:2,explanation:'内部の配置を知るには平面図などの資料が必要です。'}]},
  {id:'jp-guide-itsukushima',domain:'lifeCulture',place:'宮島',placeEn:'Miyajima',photo:1,title:'海と建築のつながり',titleEn:'Architecture beside the sea',observe:'鳥居の足元と周りの水面を見てみよう。',
   elementary:'厳島神社（いつくしまじんじゃ）は広島県（ひろしまけん）の宮島にあります。海の近くに鳥居（とりい）が立っています。',
   juniorHigh:'厳島神社の大鳥居は海辺に立っています。潮の満ち引きによって、周囲の水面と鳥居の見え方が変わります。',
   highSchoolStandard:'厳島神社では海辺の自然環境と宗教建築が一体となった景観が見られます。潮汐による変化を理解するには、異なる時刻の写真を比較するとよいでしょう。',
   highSchoolAdvanced:'Itsukushima Shrine on Miyajima is known for its gate by the sea. Tides change how the gate and surrounding water appear. Comparing photographs taken at different times helps us examine this relationship.',
   questions:[{prompt:'大鳥居の周囲の水面が変わる主な自然現象は？',options:['火山活動','地震','潮の満ち引き','日食'],correct:2,explanation:'潮汐によって水位が変化します。'},{prompt:'水面の変化を調べるために役立つ資料は？',options:['異なる時刻の写真','同じ写真のコピー','城の内部の地図','山の標高だけ'],correct:0,explanation:'異なる時刻の写真を比較すると、水面の変化を観察できます。'}]}
 ],
 np: [
  {id:'np-guide-kathmandu',domain:'lifeCulture',place:'カトマンズ',placeEn:'Kathmandu',photo:0,title:'広場から街の文化を読む',titleEn:'Culture in a city square',observe:'建物の屋根や広場の様子を観察しよう。',
   elementary:'カトマンズはネパールの首都（しゅと）です。ダルバール広場には歴史（れきし）のある建物が並んでいます。',
   juniorHigh:'カトマンズのダルバール広場には寺院などの歴史的建築が集まっています。広場は街の歴史や宗教文化を学ぶ手がかりになります。',
   highSchoolStandard:'ダルバール広場の歴史的建築は、宗教と都市空間の関係を考える資料になります。ただし、一つの広場の景観をネパール全体の暮らしと同一視しないことが大切です。',
   highSchoolAdvanced:'Kathmandu Durbar Square contains historic buildings, including temples. The square is a useful starting point for exploring religion and urban space, but one photograph cannot represent every community in Nepal.',
   questions:[{prompt:'この広場があるネパールの首都は？',options:['ポカラ','ルンビニ','ナムチェバザール','カトマンズ'],correct:3,explanation:'ダルバール広場の写真はカトマンズで撮影されたものです。'},{prompt:'この写真を資料として使うとき、適切な考え方は？',options:['全国の家は同じ形だと考える','特定の広場の景観として読む','全国の気候が分かると考える','全住民の宗教が分かると考える'],correct:1,explanation:'特定の場所の写真から全国の状況を一般化することはできません。'}]},
  {id:'np-guide-namche',domain:'place',place:'ナムチェバザール',placeEn:'Namche Bazaar',photo:1,title:'山とともに暮らす',titleEn:'Living among mountains',observe:'山の斜面と建物が並ぶ場所に注目しよう。',
   elementary:'ナムチェバザールはネパールの山あいの町です。山の斜面（しゃめん）に建物が並んでいます。',
   juniorHigh:'ナムチェバザールでは山岳地形と集落の配置との関係を観察できます。山地では高低差が移動のしやすさにも関係します。',
   highSchoolStandard:'山岳集落では地形によって建物を配置できる場所や移動経路が制約されます。写真から地形を読み取り、地形図や交通資料を組み合わせて生活との関係を調べましょう。',
   highSchoolAdvanced:'Namche Bazaar is a mountain settlement. Steep terrain affects the space available for buildings and possible travel routes. Maps and transport data can help explain how local geography influences everyday life.',
   questions:[{prompt:'写真の町の地形として適切なのは？',options:['山の斜面','平らな海岸','砂丘の中央','低いサンゴ島'],correct:0,explanation:'建物が山の斜面に沿って並んでいる景観です。'},{prompt:'町の移動経路と高低差を調べるには何が役立つ？',options:['国旗の色','料理の写真','標高の分かる地形図','国歌の歌詞'],correct:2,explanation:'地形図は標高や傾斜を読み取るのに役立ちます。'}]}
 ],
 bo: [
  {id:'bo-guide-uyuni',domain:'place',place:'ウユニ塩湖',placeEn:'Salar de Uyuni',photo:0,title:'白い大地のなぞ',titleEn:'The mystery of a white landscape',observe:'広がる白い地面と地平線の様子を観察しよう。',
   elementary:'ウユニ塩湖（えんこ）はボリビアにある広い塩の大地です。白く見える地面は雪ではなく、主に塩でできています。',
   juniorHigh:'ウユニ塩湖は過去の湖に由来する広大な塩原です。水分が蒸発すると溶けていた塩類が残り、塩の地表が形成されます。',
   highSchoolStandard:'ウユニの塩原は水が外へ流れ出にくい盆地の環境と、蒸発による塩類の濃縮に関係しています。地形と水の循環を結びつけて考えましょう。',
   highSchoolAdvanced:'Salar de Uyuni is a vast salt flat connected to ancient lake environments. Evaporation concentrates dissolved salts, leaving deposits behind. Its landscape illustrates the relationship between drainage, water and minerals.',
   questions:[{prompt:'ウユニの白い地表の主な成分は？',options:['雪','石灰岩の粉','塩','サンゴの砂'],correct:2,explanation:'ウユニは塩類が堆積した塩原です。'},{prompt:'塩が残る過程と最も関係する現象は？',options:['水の蒸発','月食','海の波','火山の噴火'],correct:0,explanation:'水が蒸発すると溶けていた塩類が残ります。'}]},
  {id:'bo-guide-salt',domain:'lifeCulture',place:'ウユニ塩湖',placeEn:'Salar de Uyuni',photo:1,title:'自然の資源と人々の仕事',titleEn:'Natural resources and work',observe:'地面に集められた小さな山を探そう。',
   elementary:'ウユニ塩湖では塩を集める仕事も行われています。写真には集められた塩の山が写っています。',
   juniorHigh:'ウユニでは塩を小さな山に集め、乾燥や運搬につなげる方法が見られます。自然の資源と人々の仕事が結びついています。',
   highSchoolStandard:'写真はウユニで塩を集める作業の一例を示しています。資源の利用を理解するには、採取方法だけでなく、加工・流通・環境への影響も別の資料で調べる必要があります。',
   highSchoolAdvanced:'The photograph shows salt gathered into mounds at Salar de Uyuni. It illustrates one form of resource use. To understand its wider significance, investigate processing, distribution and environmental effects using additional evidence.',
   questions:[{prompt:'写真に写る小さな山は何を集めたもの？',options:['木材','塩','石炭','氷'],correct:1,explanation:'塩を集めた山が写っています。'},{prompt:'写真だけでは判断できないことは？',options:['山の形','地面の色','塩の山が複数あること','産業全体の環境への影響'],correct:3,explanation:'環境への影響には測定や調査など、別の資料が必要です。'}]}
 ]
};
export const FIELD_GUIDES = Object.fromEntries(Object.entries(ORIGINAL_GUIDES).map(([code,chapters])=>[code,[...chapters,...EXPANDED_GUIDES[code]]]));
export const getFieldGuide = code => FIELD_GUIDES[String(code||'').toLowerCase()] || [];
export const getNextFieldChapter = (chapters, completed) => chapters.findIndex(c=>!completed.includes(c.id));
export const isFieldChapterComplete = (chapter, answers) => chapter.questions.every((q,i)=>answers[i]===q.correct);
