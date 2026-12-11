// Expansion lessons use existing verified country photographs as context, not as proof
// of time zones, language use, or international cooperation. Stable original IDs are untouched.
const rows=[
{
 country:'jp',slug:'islands',domain:'place',stop:'miyajima',place:['宮島','Miyajima'],photo:1,
 title:['海がつなぐ島国','An island country connected by the sea'],
 observe:['写真の水面と陸地の境目を見よう。','Find the boundary between water and land.'],
 elementary:'日本は海（うみ）に囲まれた島国（しまぐに）です。宮島のような島へ船（ふね）で行くこともできます。',
 junior:'日本は複数の島からなる国です。海は陸地を隔てる一方、港や航路を通じて人や物を結びます。',
 senior:'島国の地理を理解するには、海を障壁としてだけでなく交通・物流の空間として捉える必要があります。海岸線や港の位置を地図で比較しましょう。',
 simple:'Japan is made up of islands. The sea separates land but ships can connect islands and ports.',
 english:'Japan is an island country. Seas separate land areas, yet ports and shipping routes connect communities and markets. Compare coastal geography and transport maps to understand both roles.',
 deeper:['島の間の移動手段には船や橋などがあります。距離だけでなく地形、費用、利用目的も考えてみましょう。','Island transport can involve ferries or bridges. Distance, geography, cost and purpose all matter.'],
 terms:[['島国','しまぐに','island country','島からなる国。','A country made up of islands.'],['海岸線','かいがんせん','coastline','陸と海の境界。','The boundary between land and sea.'],['航路','こうろ','shipping route','船が移動する経路。','A route followed by vessels.']],
 diagram:[['島','Island'],['航路','Sea route'],['港','Port']],
 inquiry:['海があることで便利になることと難しくなることは？','How can the sea make travel both easier and harder?'],
 source:['Natural Earth · 地図資料','https://www.naturalearthdata.com/'],
 q:[
 ['島と島の間を海上で移動する手段は？','Which means of transport travels across the sea between islands?',['地下鉄','船','自転車','徒歩'],['Subway','Ship','Bicycle','Walking'],1,'船は海上の交通を担います。','Ships provide transport across water.'],
 ['海の役割を説明する文は？','Which statement describes the role of the sea?',['陸地を隔てるだけ','すべての移動を妨げる','陸を隔てる一方で航路にもなる','国境をすべてなくす'],['It only separates land','It prevents all travel','It separates land and provides routes','It removes all borders'],2,'海には分離と接続の両面があります。','Seas both separate and connect places.']]
},
{
 country:'jp',slug:'clock',domain:'time',stop:'tokyo',place:['東京','Tokyo'],photo:null,
 title:['日本標準時と世界の時計','Japan Standard Time and world clocks'],
 observe:['下の時計の関係を読み、時差の計算をしてみよう。','Read the clock relationship and calculate the time difference.'],
 elementary:'日本の時計（とけい）は世界（せかい）の基準（きじゅん）となる時刻より9時間進んでいます。基準の朝6時は日本の午後3時です。',
 junior:'日本標準時（JST）はUTC+9です。UTCを基準にすると、異なる国の時刻を計算できます。',
 senior:'標準時は各地域が採用する社会的な時刻の基準です。経度と太陽時の関係を踏まえつつ、国の制度や日付の変化も考慮します。',
 simple:'Japan is nine hours ahead of UTC. When UTC is 6 a.m., it is 3 p.m. in Japan.',
 english:'Japan Standard Time is UTC+9. Standard time is a civil convention: geographical longitude helps explain solar time, but official time also depends on regional decisions.',
 deeper:['UTC23時に9時間を足すと、翌日の8時になります。日付も確認しましょう。','Adding nine hours to 23:00 UTC gives 08:00 on the next day. Check the date too.'],
 terms:[['標準時','ひょうじゅんじ','standard time','地域で使う共通の時刻。','A common civil time for a region.'],['時差','じさ','time difference','地域間の時刻の差。','The difference between local times.'],['翌日','よくじつ','next day','次の日。','The following day.']],
 diagram:[['UTC 06:00','UTC 06:00'],['＋9時間','+9 hours'],['日本 15:00','Japan 15:00']],
 inquiry:['UTCが23時なら、日本では何時・何日になる？','If UTC is 23:00, what is the time and date in Japan?'],
 source:['Time and Date · JST','https://www.timeanddate.com/time/zone/japan'],
 q:[
 ['UTCが06:00なら日本は？','When UTC is 06:00, what time is it in Japan?',['09:00','12:00','15:00','18:00'],['09:00','12:00','15:00','18:00'],2,'6＋9＝15時です。','6 + 9 = 15:00.'],
 ['UTCが23:00なら日本は？','When UTC is 23:00, what time is it in Japan?',['同日08:00','翌日08:00','同日14:00','翌日14:00'],['08:00 same day','08:00 next day','14:00 same day','14:00 next day'],1,'24時を越えるので翌日の8時です。','The sum crosses midnight: 08:00 next day.']]
},
{
 country:'jp',slug:'greetings',domain:'language',stop:'tokyo',place:['東京','Tokyo'],photo:null,
 title:['あいさつから始まる交流','Starting a conversation with greetings'],
 observe:['場面とあいさつの組み合わせを見よう。','Match greetings to situations.'],
 elementary:'朝（あさ）は「おはようございます」、昼（ひる）に会うときは「こんにちは」などを使います。相手（あいて）や場面（ばめん）に合わせましょう。',
 junior:'日本語のあいさつは時間帯や相手との関係によって変わります。言葉だけでなく、表情や声の調子も交流に役立ちます。',
 senior:'あいさつは社会的な関係を調整する言語行為です。同じ言語でも場面、相手、地域、個人によって表現や慣習に違いがあります。',
 simple:'Say ohayō gozaimasu in the morning and konnichiwa in many daytime situations. Choose a greeting that fits the person and situation.',
 english:'Greetings help establish social relationships. In Japanese, expressions vary with the time, situation and relationship. Avoid assuming that every speaker follows identical customs.',
 deeper:['外国から来た人に、分かりやすい日本語や身振りで伝える方法も考えましょう。','Consider how plain Japanese and gestures can help communicate with newcomers.'],
 terms:[['挨拶','あいさつ','greeting','会ったときなどに交わす言葉。','Words exchanged when meeting someone.'],['場面','ばめん','situation','言葉を使う状況。','The context in which language is used.'],['敬意','けいい','respect','相手を大切にする気持ち。','Consideration for another person.']],
 diagram:[['朝','Morning'],['おはようございます','Good morning'],['交流の始まり','Start a conversation']],
 inquiry:['日本語を初めて学ぶ人に、どんなあいさつを教えたい？','Which greeting would you teach a first-time Japanese learner?'],
 source:['Japan Foundation · First-meeting greetings','https://www.erin.jpf.go.jp/en/lesson/01/key-phrases/'],
 q:[
 ['朝の丁寧なあいさつは？','Which is a polite morning greeting?',['こんばんは','さようなら','おやすみなさい','おはようございます'],['Konbanwa','Sayōnara','Oyasuminasai','Ohayō gozaimasu'],3,'朝には「おはようございます」が使われます。','Ohayō gozaimasu is used in the morning.'],
 ['交流するときに大切なことは？','What is important in communication?',['相手や場面を考える','同じ表現しか使わない','言葉の違いを笑う','相手の話を聞かない'],['Consider the person and situation','Use only one expression','Mock language differences','Ignore the other person'],0,'相手と場面に合わせることが大切です。','Adapt communication to the person and situation.']]
},
{
 country:'jp',slug:'cooperation',domain:'japanConnection',stop:'osaka',place:['大阪','Osaka'],photo:null,
 title:['防災の経験を世界と共有する','Sharing disaster preparedness experience'],
 observe:['防災の知識が国境を越える流れを考えよう。','Consider how disaster preparedness knowledge crosses borders.'],
 elementary:'日本では地震（じしん）などに備えるため、防災（ぼうさい）を学びます。その経験（けいけん）を世界の人と分かち合う活動もあります。',
 junior:'JICAの防災研修では、日本の災害経験をもとに各国の関係者が防災や復興について学び合います。',
 senior:'国際的な防災協力では、技術移転だけでなく現地の災害リスク・制度・住民の知恵を踏まえた共同学習が重要です。',
 simple:'Japan shares disaster preparedness experience through international training. People learn together and adapt ideas to their own communities.',
 english:'JICA disaster risk reduction training draws on experience in Japan. Effective cooperation requires shared learning and adaptation to local risks, institutions and community knowledge.',
 deeper:['ある地域で役立つ方法が、別の地域でもそのまま使えるとは限りません。現地の人と一緒に工夫する必要があります。','A useful approach in one community may need adaptation in another. Work with local people.'],
 terms:[['防災','ぼうさい','disaster preparedness','災害の被害を減らす備え。','Preparation to reduce disaster harm.'],['復興','ふっこう','recovery','災害後に生活や地域を立て直すこと。','Rebuilding lives and communities after disaster.'],['協力','きょうりょく','cooperation','共通の目的のために力を合わせること。','Working together toward a shared goal.']],
 diagram:[['経験を共有','Share experience'],['現地で考える','Adapt locally'],['被害を減らす','Reduce harm']],
 inquiry:['自分の学校の防災活動を海外の学校に紹介するとしたら？','How would you introduce your school’s preparedness activities to a school abroad?'],
 source:['JICA · Disaster Reduction Learning Center','https://www.jica.go.jp/english/activities/issues/disaster/disaster.html'],
 q:[
 ['防災協力の目的は？','What is the goal of disaster preparedness cooperation?',['災害の被害を減らす','災害を増やす','学校をなくす','交流を止める'],['Reduce disaster harm','Increase disasters','Remove schools','Stop exchanges'],0,'知識を共有して被害を減らします。','Sharing knowledge helps reduce harm.'],
 ['他国で方法を活用するときは？','When applying an approach in another country, what is important?',['必ずそのまま使う','現地の人の意見を聞かない','地域の状況に合わせる','地図を使わない'],['Always copy it exactly','Ignore local views','Adapt to local conditions','Avoid maps'],2,'地域ごとの状況に合わせる必要があります。','Approaches should suit local conditions.']]
},
{
 country:'jp',slug:'heritage-future',domain:'thinkConnect',stop:'miyajima',place:['宮島','Miyajima'],photo:1,
 title:['文化遺産を未来へ残す','Protecting heritage for the future'],
 observe:['厳島神社の景観を見て、守るべきものを考えよう。','Look at the shrine landscape and consider what deserves protection.'],
 elementary:'文化遺産（ぶんかいさん）を見に来る人が増えると、地域（ちいき）の仕事につながります。しかし、建物や自然（しぜん）を守ることも大切です。',
 junior:'観光は地域経済を支える一方、混雑や環境負荷につながる場合があります。文化遺産の保存と観光の両立を考えましょう。',
 senior:'持続可能な観光では、来訪者の満足だけでなく住民の生活、文化の継承、環境への影響を評価する必要があります。',
 simple:'Visitors can support local jobs. At the same time, communities need to protect historic buildings and nature.',
 english:'Sustainable tourism considers the interests of visitors, residents, cultural heritage and the environment. Compare potential benefits and costs before proposing ways to manage tourism.',
 deeper:['来訪者数だけでは観光の成功を測れません。住民の意見や環境の状態も指標になります。','Visitor numbers alone do not measure success. Resident feedback and environmental conditions also matter.'],
 terms:[['文化遺産','ぶんかいさん','cultural heritage','未来に伝える文化的な財産。','Cultural assets passed on to future generations.'],['観光','かんこう','tourism','地域を訪れて楽しみ学ぶこと。','Visiting places for enjoyment or learning.'],['持続可能','じぞくかのう','sustainable','将来も続けられること。','Able to continue into the future.']],
 diagram:[['訪問する','Visit'],['地域を尊重','Respect communities'],['未来へ守る','Protect for the future']],
 inquiry:['観光客も住民も納得できる観光ルールを一つ提案しよう。','Propose one tourism rule that visitors and residents could accept.'],
 source:['UN · Sustainable tourism','https://sdgs.un.org/topics/sustainable-tourism'],
 q:[
 ['観光の利点の一つは？','What is one possible benefit of tourism?',['すべての自然が失われる','地域の仕事につながる','歴史がなくなる','文化交流が禁止される'],['All nature is lost','It supports local jobs','History disappears','Cultural exchange is banned'],1,'観光は地域の雇用にもつながります。','Tourism can support local employment.'],
 ['持続可能な観光で大切なのは？','What matters in sustainable tourism?',['来訪者数だけ','利益だけ','写真だけ','住民と環境の両方'],['Only visitor numbers','Only profit','Only photographs','Both residents and the environment'],3,'複数の立場と影響を考えます。','Consider multiple perspectives and impacts.']]
},
{
 country:'np',slug:'clock',domain:'time',stop:'kathmandu',place:['カトマンズ','Kathmandu'],photo:null,
 title:['45分単位の標準時を読み解く','Understanding a 45-minute time offset'],
 observe:['日本とネパールの時計の違いを計算しよう。','Calculate the difference between clocks in Nepal and Japan.'],
 elementary:'ネパールの時刻（じこく）は世界の基準（きじゅん）より5時間45分進んでいます。日本が正午（しょうご）ならネパールは朝8時45分です。',
 junior:'ネパール標準時はUTC+5:45です。日本のUTC+9と比べると、日本より3時間15分遅れています。',
 senior:'標準時の差は整数時間とは限りません。UTCを媒介に計算し、国際交流では時刻だけでなく日付も明示しましょう。',
 simple:'Nepal is 5 hours and 45 minutes ahead of UTC. When it is noon in Japan, it is 8:45 a.m. in Nepal.',
 english:'Nepal uses UTC+5:45, while Japan uses UTC+9. The difference is 3 hours and 15 minutes. International scheduling must consider fractional offsets and dates.',
 deeper:['日本21時のオンライン交流はネパール17時45分です。双方の生活時間に合うか考えましょう。','A 21:00 meeting in Japan is at 17:45 in Nepal. Consider both communities’ daily schedules.'],
 terms:[['時差','じさ','time difference','地域間の時刻の差。','The difference between local times.'],['標準時','ひょうじゅんじ','standard time','地域の共通の時刻。','A common civil time for a region.'],['正午','しょうご','noon','昼の12時。','Twelve o’clock in the daytime.']],
 diagram:[['日本 12:00','Japan 12:00'],['−3時間15分','−3 h 15 min'],['ネパール 08:45','Nepal 08:45']],
 inquiry:['日本の学校とネパールの学校が交流するなら何時がよい？','What time would suit an exchange between schools in Japan and Nepal?'],
 source:['Time and Date · Nepal','https://www.timeanddate.com/time/zone/nepal'],
 q:[
 ['日本よりネパールは何時間遅い？','How far behind Japan is Nepal?',['3時間15分','4時間','5時間45分','9時間'],['3 h 15 min','4 h','5 h 45 min','9 h'],0,'9時間−5時間45分＝3時間15分です。','9 h − 5 h 45 min = 3 h 15 min.'],
 ['日本21時はネパールの何時？','When it is 21:00 in Japan, what time is it in Nepal?',['18:00','17:45','15:15','00:15'],['18:00','17:45','15:15','00:15'],1,'21時から3時間15分引きます。','Subtract 3 hours and 15 minutes from 21:00.']]
},
{
 country:'np',slug:'languages',domain:'language',stop:'kathmandu',place:['カトマンズ','Kathmandu'],photo:null,
 title:['ナマステと多様な言葉','Namaste and linguistic diversity'],
 observe:['ネパール語の文字 नमस्ते を見てみよう。','Look at the Nepali writing नमस्ते.'],
 elementary:'ネパール語（ご）で「ナマステ（नमस्ते）」はあいさつに使います。ネパールにはほかにもさまざまな言葉（ことば）があります。',
 junior:'ネパール語はデーヴァナーガリー文字で書かれる公用語です。ネパールには複数の母語を持つ人々が暮らします。',
 senior:'ネパール憲法は国内で話される母語を国の言語として認め、デーヴァナーガリー文字によるネパール語を政府の公用語としています。多言語社会では言語へのアクセスが重要です。',
 simple:'Namaste is a greeting in Nepali. Nepal has many languages, and people may speak different languages at home.',
 english:'Nepali, written in Devanagari, is the official language for government use. The constitution also recognizes the languages spoken as mother tongues in Nepal as languages of the nation.',
 deeper:['一つの公用語があることは、全員が同じ母語を持つことを意味しません。交流では相手の希望する言語を尊重しましょう。','An official language does not mean everyone has the same mother tongue. Respect the language preferences of others.'],
 terms:[['公用語','こうようご','official language','公的な場で用いる言語。','A language used for official purposes.'],['母語','ぼご','mother tongue','幼いころから身につけた言語。','A language acquired in early childhood.'],['文字','もじ','script','言葉を書き表す記号の体系。','A system of symbols for writing.']],
 diagram:[['नमस्ते','Namaste'],['あいさつ','Greeting'],['相手を尊重','Respect others']],
 inquiry:['自分の母語以外のあいさつを覚えると交流はどう変わる？','How might learning a greeting in another language change an exchange?'],
 source:['Nepal Law Commission · Constitution','https://repository.lawcommission.gov.np/np/category/documents/prevailing-law/%E0%A4%B8%E0%A4%82%E0%A4%B5%E0%A4%BF%E0%A4%A7%E0%A4%BE%E0%A4%A8/constitution-of-nepal/'],
 q:[
 ['ナマステは何に使う？','What is Namaste used for?',['値段を数える','地図を描く','あいさつ','時間を測る'],['Counting prices','Drawing maps','Greeting','Measuring time'],2,'ナマステはあいさつの言葉です。','Namaste is a greeting.'],
 ['公用語について適切な説明は？','Which statement about an official language is accurate?',['全員の母語と必ず同じ','ほかの言語は禁止','文字が存在しない','ほかの母語もあり得る'],['It is always everyone’s mother tongue','Other languages are banned','It has no writing system','Other mother tongues can coexist'],3,'公用語と母語は同じとは限りません。','Official languages and mother tongues need not be the same.']]
},
{
 country:'np',slug:'schools',domain:'japanConnection',stop:'kathmandu',place:['カトマンズ','Kathmandu'],photo:0,
 title:['地震から学校を立て直す','Rebuilding schools after earthquakes'],
 observe:['歴史的な建物の写真を入り口に、安全な建物について考えよう。写真は学校復興の記録ではない。','Use this historic city photo to think about safe buildings. It is not a photograph of school reconstruction.'],
 elementary:'地震（じしん）で学校（がっこう）が壊れると、子どもたちの学びに影響（えいきょう）します。ネパールでは日本と協力（きょうりょく）して学校の復興（ふっこう）に取り組んできました。',
 junior:'2015年のネパール地震後、日本とJICAは学校施設の復旧・再建や教育分野の防災を支援しました。',
 senior:'学校復興では建物の耐震性と教育サービスの継続を両立させることが重要です。現地の行政・学校・地域住民と協力し、将来のリスクにも備えます。',
 simple:'After earthquakes, damaged schools need to be rebuilt. Nepal and Japan have worked together to make learning spaces safer.',
 english:'Following the 2015 Nepal earthquake, Japan and JICA supported school reconstruction and disaster risk reduction in education. Recovery combines safer facilities with continued access to learning.',
 deeper:['復興は建物だけの問題ではありません。通学、安全、授業再開なども一緒に考える必要があります。','Recovery includes more than buildings: access, safety and restarting lessons all matter.'],
 terms:[['耐震','たいしん','earthquake resistance','地震の揺れに耐える性質。','The ability to withstand earthquake shaking.'],['再建','さいけん','reconstruction','壊れたものを建て直すこと。','Rebuilding what was damaged.'],['教育','きょういく','education','学びを支える活動。','Activities supporting learning.']],
 diagram:[['被害','Damage'],['協力して再建','Rebuild together'],['安全な学び','Safer learning']],
 inquiry:['安全な学校にするために、建物以外でどんな備えが必要？','Besides buildings, what preparations make a school safer?'],
 source:['JICA · ネパール地震復興','https://www.jica.go.jp/overseas/nepal/others/recovery/index.html'],
 q:[
 ['学校復興の目的に合うものは？','Which goal fits school reconstruction?',['授業を永久に止める','学校を危険にする','交流をやめる','安全な学びを取り戻す'],['Stop lessons permanently','Make schools dangerous','End cooperation','Restore safe learning'],3,'安全に学べる環境の回復が目的です。','The goal is to restore a safe learning environment.'],
 ['復興で建物以外に考えるべきことは？','Besides buildings, what matters in recovery?',['授業の継続','国旗の形だけ','海の深さだけ','通貨の色だけ'],['Continuity of lessons','Only flag shape','Only ocean depth','Only currency color'],0,'教育の継続も大切です。','Continuing education matters too.']]
},
{
 country:'np',slug:'mountain-tourism',domain:'thinkConnect',stop:'namche',place:['ナムチェバザール','Namche Bazaar'],photo:1,
 title:['山の観光と地域の未来','Mountain tourism and local futures'],
 observe:['山あいの町の景観から、観光と暮らしの関係を考えよう。','Consider how tourism and everyday life may be connected in this mountain town.'],
 elementary:'山（やま）を訪れる人は、宿（やど）や店（みせ）を利用します。地域の仕事につながる一方で、ごみを減らし自然（しぜん）を守ることも大切です。',
 junior:'山岳観光は地域の収入を生む可能性がありますが、ごみや水の利用などの課題も生じ得ます。',
 senior:'観光の持続可能性を評価する際は、地域住民への利益配分、資源消費、廃棄物管理などを検討します。写真だけでは実際の負荷は判断できません。',
 simple:'Mountain visitors may use local shops and lodges. Tourism can support jobs, but protecting nature and reducing waste also matter.',
 english:'Mountain tourism can generate income and increase demand for resources. Assess benefits, waste management and resource use with local evidence rather than assuming impacts from a single photograph.',
 deeper:['訪問者・宿の経営者・住民それぞれの意見を聞き、環境データと合わせて考えましょう。','Listen to visitors, lodge owners and residents, and combine their views with environmental data.'],
 terms:[['観光','かんこう','tourism','地域を訪れて楽しみ学ぶこと。','Visiting places for enjoyment or learning.'],['廃棄物','はいきぶつ','waste','使われなくなり捨てられるもの。','Materials discarded after use.'],['資源','しげん','resources','生活や生産に役立つもの。','Materials or assets useful for life and production.']],
 diagram:[['観光','Tourism'],['地域の利益と負担','Local benefits and costs'],['改善策','Better practices']],
 inquiry:['山の町で観光客のごみを減らす方法を考えよう。','Suggest a way to reduce visitor waste in a mountain town.'],
 source:['UN · Sustainable tourism','https://sdgs.un.org/topics/sustainable-tourism'],
 q:[
 ['山岳観光の利点として考えられるのは？','What is a possible benefit of mountain tourism?',['全員の生活が必ず悪化する','宿や店の仕事につながる','自然が必ず消える','地域の交流がなくなる'],['Everyone’s life worsens','It supports lodges and shops','Nature always disappears','Local exchanges end'],1,'観光は地域の仕事を支える場合があります。','Tourism can support local jobs.'],
 ['環境への影響を判断するには？','How can environmental impacts be assessed?',['写真一枚だけで断定する','観光客の人数を無視する','現地データと住民の意見を調べる','地名だけで判断する'],['Decide from one photo','Ignore visitor numbers','Study local data and resident views','Decide from the place name'],2,'複数の資料と視点が必要です。','Multiple sources and perspectives are needed.']]
},
{
 country:'bo',slug:'clock',domain:'time',stop:'lapaz',place:['ラパス','La Paz'],photo:null,
 title:['13時間の時差と日付','Thirteen hours apart: dates and clocks'],
 observe:['日付をまたぐ時差の計算に挑戦しよう。','Try a time conversion that crosses midnight.'],
 elementary:'ボリビアの時刻（じこく）は世界の基準より4時間遅く、日本より13時間遅いです。日本が朝（あさ）8時ならボリビアは前（まえ）の日の夜7時です。',
 junior:'ボリビアはUTC−4、日本はUTC+9です。差は13時間なので、日付をまたぐ計算に注意します。',
 senior:'時差の計算ではUTCとの差を引き算し、24時間周期に合わせて日付を調整します。遠隔交流では双方の生活時間を考慮します。',
 simple:'Bolivia is 13 hours behind Japan. If it is 8 a.m. in Japan, it is 7 p.m. on the previous day in Bolivia.',
 english:'Bolivia uses UTC−4 and Japan uses UTC+9. The 13-hour difference often crosses a calendar boundary. Specify both local dates when arranging international meetings.',
 deeper:['日本の夜9時はボリビアの同じ日の朝8時です。学校や家庭の予定を確認して交流しましょう。','21:00 in Japan is 08:00 on the same day in Bolivia. Check school and family schedules.'],
 terms:[['時差','じさ','time difference','地域間の時刻の差。','Difference between local times.'],['前日','ぜんじつ','previous day','一日前の日。','The day before.'],['日付','ひづけ','date','暦の上の日。','A day on the calendar.']],
 diagram:[['日本 08:00','Japan 08:00'],['−13時間','−13 hours'],['ボリビア 前日19:00','Bolivia 19:00 previous day']],
 inquiry:['日本とボリビアで学校交流をするなら、どの時間帯が候補になる？','Which time windows could work for a school exchange?'],
 source:['Time and Date · Bolivia','https://www.timeanddate.com/time/zone/bolivia'],
 q:[
 ['日本よりボリビアは何時間遅い？','How far behind Japan is Bolivia?',['4時間','9時間','13時間','15時間'],['4 h','9 h','13 h','15 h'],2,'UTC+9とUTC−4の差は13時間です。','The difference between UTC+9 and UTC−4 is 13 hours.'],
 ['日本08:00はボリビアで？','When it is 08:00 in Japan, what time is it in Bolivia?',['前日19:00','同日19:00','同日08:00','前日08:00'],['19:00 previous day','19:00 same day','08:00 same day','08:00 previous day'],0,'8−13＝−5、前日の19時です。','8 − 13 = −5, or 19:00 on the previous day.']]
},
{
 country:'bo',slug:'languages',domain:'language',stop:'lapaz',place:['ラパス','La Paz'],photo:null,
 title:['スペイン語と先住民族の言葉','Spanish and Indigenous languages'],
 observe:['Hola と、ほかの言語の存在に注目しよう。','Notice Hola and the presence of other languages.'],
 elementary:'ボリビアではスペイン語（ご）の「オラ（Hola）」というあいさつが使われます。ケチュア語やアイマラ語など、ほかの言葉（ことば）も大切にされています。',
 junior:'ボリビアの憲法はスペイン語と、ケチュア語やアイマラ語を含む先住民族の言語を公用語として認めています。',
 senior:'多民族国家ボリビアの言語制度は、先住民族の言語的な権利と多様性を考える事例です。公用語の法的地位と実際の使用状況を区別しましょう。',
 simple:'Hola is a Spanish greeting. Bolivia also recognizes Indigenous languages, including Quechua and Aymara.',
 english:'Bolivia’s constitution recognizes Spanish and Indigenous languages including Quechua and Aymara as official languages. Legal recognition does not mean that all languages are used equally everywhere.',
 deeper:['言語が公的に認められていても、教育や行政で使える機会が十分とは限りません。実際の利用を調べてみましょう。','Official recognition does not guarantee equal access to education or public services in every language. Investigate actual use.'],
 terms:[['公用語','こうようご','official language','公的な場で使用する言語。','A language used for official purposes.'],['先住民族','せんじゅうみんぞく','Indigenous peoples','歴史的にその地域に根ざす民族。','Peoples with longstanding ties to a region.'],['多言語','たげんご','multilingual','複数の言語が使われること。','The use of multiple languages.']],
 diagram:[['Hola','Hello'],['スペイン語と他の言語','Spanish and other languages'],['多様性を尊重','Respect diversity']],
 inquiry:['学校のお知らせを複数の言語で届ける利点は？','What are the benefits of providing school notices in several languages?'],
 source:['Constitute · Bolivia 2009, Article 5','https://www.constituteproject.org/constitution/Bolivia_2009?lang=es'],
 q:[
 ['Holaはどの言語のあいさつ？','Hola is a greeting in which language?',['日本語','ネパール語','ドイツ語','スペイン語'],['Japanese','Nepali','German','Spanish'],3,'Holaはスペイン語です。','Hola is Spanish.'],
 ['ボリビアの公用語に含まれる言語は？','Which language is among Bolivia’s official languages?',['ケチュア語','日本語','ノルウェー語','タイ語'],['Quechua','Japanese','Norwegian','Thai'],0,'ケチュア語などの先住民族の言語も認められています。','Indigenous languages such as Quechua are recognized.']]
},
{
 country:'bo',slug:'nikkei',domain:'japanConnection',stop:'santacruz',place:['サンタクルス','Santa Cruz de la Sierra'],photo:null,
 title:['海を越えた移住と日系社会','Migration and Japanese-descended communities'],
 observe:['日本から南米への移住が地域をつなぐ過程を見よう。','Explore how migration from Japan connected communities across the Pacific.'],
 elementary:'日本からボリビアへ移住（いじゅう）した人々と、その子どもたちが暮らす地域があります。農業（のうぎょう）などを通して地域（ちいき）とつながってきました。',
 junior:'ボリビアにはコロニア・オキナワやサンフアンなどの日系社会があります。移住した人々とその子孫は農業や地域の発展に関わってきました。',
 senior:'移住の歴史は国家間の関係を人々の生活から捉える視点を与えます。日系社会の文化継承と現地社会との相互作用を、当事者の多様な経験から理解しましょう。',
 simple:'People migrated from Japan to Bolivia. Their descendants have built communities and contributed to agriculture and local life.',
 english:'Japanese migration to Bolivia created enduring community links. Colonia Okinawa and Colonia San Juan are examples of Japanese-descended communities. Their experiences include agriculture, cultural continuity and participation in Bolivian society.',
 deeper:['サンタクルスを学習拠点に、周辺地域の日系社会を調べます。移住した人や子孫の経験は一様ではありません。','Use Santa Cruz as a study hub for nearby Japanese-descended communities. Migrants and their descendants have varied experiences.'],
 terms:[['移住','いじゅう','migration','別の地域に移り住むこと。','Moving to live in another region.'],['日系','にっけい','Japanese descent','日本にルーツを持つこと。','Having roots in Japan.'],['文化継承','ぶんかけいしょう','cultural continuity','文化を次の世代へ伝えること。','Passing culture to later generations.']],
 diagram:[['日本','Japan'],['移住・交流','Migration and exchange'],['ボリビアの地域社会','Bolivian communities']],
 inquiry:['移住先で文化を受け継ぎながら、新しい地域とつながるには？','How can migrants preserve cultural traditions while connecting with a new community?'],
 source:['JICA · Bolivia Chief Representative','https://www.jica.go.jp/english/overseas/bolivia/office/about/message.html'],
 q:[
 ['ボリビアの日系移住地の例は？','Which is an example of a Japanese-descended settlement in Bolivia?',['カトマンズ','コロニア・オキナワ','姫路','ポカラ'],['Kathmandu','Colonia Okinawa','Himeji','Pokhara'],1,'コロニア・オキナワは日系社会の一例です。','Colonia Okinawa is one such community.'],
 ['日系社会の歴史を学ぶときに大切なのは？','What matters when studying Japanese-descended communities?',['全員同じ経験と決めつける','農業以外の活動を無視する','文化を一つに限定する','当事者の多様な経験を知る'],['Assume identical experiences','Ignore all activities besides farming','Limit culture to one form','Learn about diverse lived experiences'],3,'移住や文化継承の経験は人によって異なります。','Migration and cultural continuity differ among individuals.']]
},
{
 country:'bo',slug:'resources-future',domain:'thinkConnect',stop:'salar',place:['ウユニ塩湖','Salar de Uyuni'],photo:0,
 title:['資源の利用と環境を考える','Balancing resources and the environment'],
 observe:['塩原の景観を見て、資源の使い方を考えよう。','Look at the salt flat and consider how resources could be used.'],
 elementary:'ウユニのような自然（しぜん）の景色は、人々の仕事（しごと）や観光（かんこう）と関係しています。資源（しげん）を使うときは環境（かんきょう）も守る必要があります。',
 junior:'資源利用は雇用や収入につながる一方、水や生態系への影響を検討する必要があります。写真だけで影響の大きさは分かりません。',
 senior:'資源開発の評価には、経済的利益、水資源、生態系、地域住民の意思決定参加など、複数の指標と実測資料が必要です。特定の影響は調査なしに断定できません。',
 simple:'Natural resources can support jobs and tourism. Communities also need to consider water, wildlife and the environment.',
 english:'Resource use can generate income while creating environmental and social questions. Assess water use, ecosystems, employment and local participation with reliable data before making claims about impacts.',
 deeper:['異なる意見を比較するとき、誰の立場か、どの期間の測定か、根拠は何かを確認しましょう。','When comparing claims, identify whose perspective is represented, the time period and the supporting evidence.'],
 terms:[['資源','しげん','resource','生活や生産に使われるもの。','Something used for living or production.'],['生態系','せいたいけい','ecosystem','生き物と環境のつながり。','Relationships between organisms and their environment.'],['合意','ごうい','agreement','話し合って意見を合わせること。','Reaching a shared decision through discussion.']],
 diagram:[['資源の利用','Resource use'],['利益と影響を調査','Study benefits and impacts'],['話し合い','Discuss options']],
 inquiry:['資源開発の前に、地域の住民にどんな質問をしたい？','What questions would you ask local residents before a resource project?'],
 source:['UN · Sustainable Development Goals','https://sdgs.un.org/goals'],
 q:[
 ['資源利用の判断で考えるべきことは？','What should be considered when deciding how to use resources?',['利益だけ','写真の色だけ','利益・環境・住民の意見','地名だけ'],['Only profit','Only photo colors','Benefits, environment and resident views','Only place names'],2,'複数の影響と立場を考慮します。','Consider multiple impacts and perspectives.'],
 ['環境への影響を調べるために必要なのは？','What is needed to investigate environmental impacts?',['水などの測定資料','根拠のないうわさ','写真一枚からの断定','国旗の色'],['Measurements such as water data','Unsupported rumors','A conclusion from one photograph','Flag colors'],0,'実測資料などの根拠が必要です。','Evidence such as measurements is needed.']]
}
];
export const EXPANDED_GUIDES={jp:[],np:[],bo:[]};
export const EXPANDED_TEXTBOOK={};
export const EXPANDED_ANCHORS={};
for(const row of rows){
 const id=row.country+'-guide-'+row.slug;
 const [place,placeEn]=row.place;
 EXPANDED_GUIDES[row.country].push({id,domain:row.domain,place,placeEn,photo:row.photo,contextPhoto:row.photo!==null, title:row.title[0],titleEn:row.title[1],observe:row.observe[0],elementary:row.elementary,juniorHigh:row.junior,highSchoolStandard:row.senior,highSchoolAdvanced:row.english,questions:row.q.map(q=>({prompt:q[0],options:q[2],correct:q[4],explanation:q[5]}))});
 EXPANDED_TEXTBOOK[id]={observeEn:row.observe[1],reading:row.elementary,simpleEn:row.simple,deeper:row.deeper[0],deeperEn:row.deeper[1],terms:row.terms,diagram:row.diagram,inquiry:row.inquiry,source:row.source,questions:row.q.map(q=>[q[1],q[3],q[6]])};
 EXPANDED_ANCHORS[id]=row.stop==='salar'?{id:'salar',coordinates:[-67.42,-20.21]}:{id:row.stop,stop:row.stop};
}
