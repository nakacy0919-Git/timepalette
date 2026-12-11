import {EXPANDED_TEXTBOOK} from './adventureCurriculumExpansion.js';
// Supplemental textbook content. Chapter IDs and original answer indices remain stable.
// Concept diagrams are explanatory models, not geographic or architectural survey drawings.
export const TEXTBOOK = {
 ...EXPANDED_TEXTBOOK,
 'jp-guide-himeji':{
  observeEn:'Look at the white walls, overlapping roofs and arrangement of buildings.',
  reading:'姫路城（ひめじじょう）は丘（おか）の上に建つ城（しろ）です。高い場所から周りを見渡（みわた）しやすく、建物（たてもの）をつなぐ道や壁（かべ）には城を守（まも）る工夫（くふう）がありました。写真（しゃしん）から見える形と、資料（しりょう）で調べる必要（ひつよう）があることを分けて考えましょう。',
  simpleEn:'Himeji Castle stands on a hill. Its connected buildings and walls helped protect the castle. A photo shows the outside, but a map of the buildings can tell us more.',
  deeper:'外観から防衛の目的を推測できますが、実際の防御の仕組みを検証するには平面図や歴史資料が必要です。美しい外観と建築の機能を両方考えましょう。',
  deeperEn:'A photograph suggests defensive functions. Floor plans and historical records help us test that interpretation.',
  terms:[['城郭','じょうかく','castle complex','城とその周囲の防御施設。','A castle and its surrounding defenses.'],['防御','ぼうぎょ','defense','攻撃から守るための工夫。','Measures to protect against attack.'],['平面図','へいめんず','floor plan','建物を上から見た配置の図。','A drawing showing the arrangement of a building from above.']],
  diagram:[['丘の上','Hilltop'],['周囲を見渡す','View surroundings'],['防衛に活用','Support defense']],
  inquiry:['写真と平面図では、どのような情報が違うだろう？','What different information can a photograph and a floor plan provide?'],
  source:['UNESCO · Himeji-jo','https://whc.unesco.org/en/list/661/'],
  questions:[['Where does Himeji Castle stand?',['In the sea','On a hill','At the bottom of a lake','On a flat beach'],'It is a hilltop castle complex.'],['What cannot be confirmed from an exterior photograph alone?',['Roof shapes','Wall colors','The entire interior layout','The exterior appearance'],'A floor plan or other evidence is needed to understand the interior.']]
 },
 'jp-guide-itsukushima':{
  observeEn:'Look at the base of the gate and the water around it.',
  reading:'厳島神社（いつくしまじんじゃ）の大鳥居（おおとりい）は海の近くに立っています。潮（しお）が満（み）ちると水面（すいめん）が高くなり、潮が引くと低くなります。同じ場所（ばしょ）でも時間（じかん）によって見える景色（けしき）が変わります。',
  simpleEn:'The great gate of Itsukushima Shrine stands by the sea. At high tide the water rises, and at low tide it falls. The same place looks different at different times.',
  deeper:'潮汐は主に月と太陽の引力によって起こります。海岸の地形も水位の変化に関係するため、現地の潮位表と時刻の異なる写真を比較してみましょう。',
  deeperEn:'Tides are driven mainly by the gravitational effects of the Moon and Sun. Local coastal geography also affects water levels. Compare tide tables and photographs from different times.',
  terms:[['潮汐','ちょうせき','tides','海面が周期的に上下する現象。','The regular rise and fall of sea level.'],['満潮','まんちょう','high tide','潮位が高くなる時。','The time when the tide reaches a high level.'],['干潮','かんちょう','low tide','潮位が低くなる時。','The time when the tide reaches a low level.']],
  diagram:[['干潮','Low tide'],['水位の変化','Water level changes'],['満潮','High tide']],
  inquiry:['同じ鳥居を朝と夕方に撮影したら、何が違う可能性がある？','What might change in photos of the same gate taken at different times?'],
  source:['UNESCO · Itsukushima Shinto Shrine','https://whc.unesco.org/en/list/776/'],
  questions:[['Which natural process mainly changes the water level around the gate?',['Volcanic activity','Earthquakes','Tides','Solar eclipses'],'Tides cause the water level to change.'],['Which evidence helps investigate the water level changes?',['Photos from different times','Copies of the same photo','A castle floor plan','Only the height of a mountain'],'Comparing photos from different times reveals water level changes.']]
 },
 'np-guide-kathmandu':{
  observeEn:'Observe the roofs and buildings around the square.',
  reading:'カトマンズはネパールの首都（しゅと）です。ダルバール広場（ひろば）には歴史（れきし）のある建物（たてもの）が集まっています。建物の形から文化（ぶんか）を学べますが、一枚（いちまい）の写真（しゃしん）だけで国全体（くにぜんたい）の生活（せいかつ）は分かりません。',
  simpleEn:'Kathmandu is the capital of Nepal. Durbar Square has historic buildings. Their shapes can teach us about culture, but one photo cannot show how everyone in the country lives.',
  deeper:'都市の広場は歴史・宗教・公共空間が重なる場所です。建築の意味を理解するには、現地の人々の説明や歴史資料も参照し、多様な生活を尊重しましょう。',
  deeperEn:'A city square connects history, religion and public space. Local perspectives and historical records help us understand architecture without generalizing about an entire population.',
  terms:[['首都','しゅと','capital','国の政治の中心となる都市。','A city serving as the political center of a country.'],['寺院','じいん','temple','宗教的な活動に使われる建物。','A building used for religious activities.'],['公共空間','こうきょうくうかん','public space','人々が利用する場所。','A space used by the public.']],
  diagram:[['写真を観察','Observe a photo'],['別の資料と比較','Compare sources'],['多様な文化を理解','Understand diversity']],
  inquiry:['自分の町の一枚の写真だけで、日本全体を説明できるだろうか？','Can one photograph of your town explain all of Japan?'],
  source:['UNESCO · Kathmandu Valley','https://whc.unesco.org/en/list/121/'],
  questions:[['Which capital city is home to this square?',['Pokhara','Lumbini','Namche Bazaar','Kathmandu'],'This Durbar Square is in Kathmandu.'],['How should we interpret this photograph?',['Assume all houses in Nepal look alike','Treat it as a view of one particular square','Infer the climate of the whole country','Infer the religion of every resident'],'One photograph cannot represent an entire country.']]
 },
 'np-guide-namche':{
  observeEn:'Notice the mountain slopes and where the buildings are located.',
  reading:'ナムチェバザールは山あいの町です。斜面（しゃめん）に建物（たてもの）が並び、場所（ばしょ）によって高さが違（ちが）います。坂道（さかみち）が多いと、歩く道や物（もの）を運（はこ）ぶ方法（ほうほう）にも工夫（くふう）が必要（ひつよう）です。',
  simpleEn:'Namche Bazaar is a mountain town. Buildings stand on slopes at different heights. Steep paths can affect how people walk and carry goods.',
  deeper:'山地では傾斜や標高差が移動の負担に関係します。ただし交通手段は地形だけで決まりません。道路・歩道・航空路などの資料も比較して考えましょう。',
  deeperEn:'Slopes and elevation differences affect travel in mountainous regions. Geography alone does not determine transport options; compare maps of roads, trails and air routes.',
  terms:[['斜面','しゃめん','slope','傾いている地面。','An inclined surface of land.'],['標高','ひょうこう','elevation','平均海面を基準とする土地の高さ。','Height above mean sea level.'],['地形図','ちけいず','topographic map','土地の起伏や高さを表す地図。','A map showing the shape and height of land.']],
  diagram:[['山の斜面','Mountain slope'],['高低差','Elevation difference'],['移動への影響','Effects on travel']],
  inquiry:['平らな町と山あいの町では、荷物を運ぶ方法にどんな違いがあるだろう？','How might carrying goods differ between flat and mountainous towns?'],
  source:['UNESCO · Sagarmatha National Park','https://whc.unesco.org/en/list/120/'],
  questions:[['What kind of terrain surrounds the town in the photo?',['Mountain slopes','A flat coast','The middle of sand dunes','A low coral island'],'The buildings are arranged along mountain slopes.'],['What helps investigate paths and elevation differences?',['Flag colors','A food photograph','A topographic map','National anthem lyrics'],'A topographic map helps us examine elevation and slopes.']]
 },
 'bo-guide-uyuni':{
  observeEn:'Notice the white surface and the distant horizon.',
  reading:'ウユニ塩湖（えんこ）には広い塩（しお）の大地（だいち）が広がっています。水（みず）にとけた塩は、水が蒸発（じょうはつ）すると残ります。水の流（なが）れや地形（ちけい）と、白い景色（けしき）のつながりを考えましょう。',
  simpleEn:'Salar de Uyuni is a vast salt flat. When water evaporates, dissolved salts remain. The white landscape is connected to water and the shape of the land.',
  deeper:'水が外部に流出しにくい盆地では、蒸発に伴って溶存物質が濃縮されます。長期の気候変化と地質の記録を組み合わせれば、塩原形成の歴史をより深く調べられます。',
  deeperEn:'In a basin with limited drainage, evaporation concentrates dissolved substances. Geological evidence and long-term climate records help reconstruct the history of a salt flat.',
  terms:[['塩原','えんげん','salt flat','塩類が堆積した平らな地形。','A flat area covered by salt deposits.'],['蒸発','じょうはつ','evaporation','液体の水が気体になること。','The change of liquid water into vapor.'],['盆地','ぼんち','basin','周囲より低い土地。','An area of land lower than its surroundings.']],
  diagram:[['塩が溶けた水','Water with dissolved salts'],['水が蒸発','Water evaporates'],['塩が残る','Salt remains']],
  inquiry:['塩水を皿に入れて水だけが蒸発すると、何が残るだろう？','What remains if only the water in a dish of salt water evaporates?'],
  source:['NASA Earth Observatory · Image archive','https://earthobservatory.nasa.gov/'],
  questions:[['What is the main substance on the white surface of Uyuni?',['Snow','Limestone powder','Salt','Coral sand'],'Uyuni is a salt flat made of salt deposits.'],['Which process is most closely related to salt remaining?',['Water evaporation','Lunar eclipses','Ocean waves','Volcanic eruptions'],'Dissolved salts remain when water evaporates.']]
 },
 'bo-guide-salt':{
  observeEn:'Find the small mounds gathered on the ground.',
  reading:'写真（しゃしん）にはウユニ塩湖で集めた塩（しお）の山が写っています。塩は自然（しぜん）の資源（しげん）の一つです。集めた塩を運（はこ）ぶ仕事（しごと）や加工（かこう）する仕事も、自然と人々（ひとびと）の生活（せいかつ）のつながりです。',
  simpleEn:'The photograph shows mounds of salt at Salar de Uyuni. Salt is a natural resource. Gathering, transporting and processing it connects nature with people’s work.',
  deeper:'この写真は塩の採取方法の一例であり、現在の産業全体を代表するとは限りません。資源利用の利益と環境への影響を考えるには、時期や対象を明確にした資料が必要です。',
  deeperEn:'The photograph records one method of salt harvesting. It does not necessarily represent the whole industry today. Assessing benefits and environmental impacts requires evidence with clear dates and scope.',
  terms:[['資源','しげん','resource','人々の生活や生産に利用されるもの。','Something used for living or production.'],['採取','さいしゅ','harvesting','自然から物を取り集めること。','Collecting materials from nature.'],['流通','りゅうつう','distribution','物が生産者から利用者へ届く仕組み。','The system that moves goods from producers to users.']],
  diagram:[['塩の採取','Salt harvesting'],['加工・運搬','Processing and transport'],['利用','Use']],
  inquiry:['塩を集める仕事の環境への影響を調べるには、どんな資料が必要だろう？','What evidence would help investigate the environmental effects of salt harvesting?'],
  source:['Wikimedia Commons · photograph and description','https://commons.wikimedia.org/wiki/File:Piles_of_Salt_Salar_de_Uyuni_Bolivia_Luca_Galuzzi_2006_a.jpg'],
  questions:[['What material is gathered in the small mounds?',['Wood','Salt','Coal','Ice'],'The photo shows mounds of collected salt.'],['What cannot be determined from this photograph alone?',['The shape of the mounds','The color of the ground','The presence of several mounds','The environmental impact of the whole industry'],'Environmental impact requires additional measurements and studies.']]
 }
};
export const getTextbook = id => TEXTBOOK[id] || null;
export function textbookRuby(text){
 const result=[];let cursor=0;
 for(const m of String(text).matchAll(/([\p{Script=Han}々]+)（([ぁ-ゖー]+)）/gu)){
  if(m.index>cursor)result.push({text:text.slice(cursor,m.index)});
  result.push({text:m[1],reading:m[2]});cursor=m.index+m[0].length;
 }
 if(cursor<text.length)result.push({text:text.slice(cursor)});
 return result;
}
export const plainTextbookReading = text => textbookRuby(text).map(s=>s.text).join('');
export function textbookReading(chapter,level,lang){
 const t=getTextbook(chapter.id);
 if(lang==='en')return level==='elementary'||level==='juniorHigh'?t?.simpleEn||chapter.highSchoolAdvanced:chapter.highSchoolAdvanced;
 if(level==='elementary')return t?.reading||chapter.elementary;
 return level==='highSchoolAdvanced'?chapter.highSchoolStandard:chapter[level]||chapter.juniorHigh;
}
export function textbookQuestion(chapter,index,lang){
 const q=chapter.questions[index];const en=getTextbook(chapter.id)?.questions[index];
 return lang==='en'&&en?{...q,prompt:en[0],options:en[1],explanation:en[2]}:q;
}
