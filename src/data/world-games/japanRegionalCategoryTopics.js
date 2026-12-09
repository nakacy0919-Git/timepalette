// Authored bilingual regional questions. First choice in each language is correct; runtime rotates choices together.
export const JAPAN_REGIONAL_CATEGORY_TOPICS = [
  {
    "code": "02",
    "slug": "nebuta",
    "category": "祭り・行事",
    "topic": "青森ねぶた祭",
    "topicEn": "Aomori Nebuta Festival",
    "file": "Aomori Nebuta Festival.jpg",
    "article": "Aomori Nebuta Matsuri",
    "prefectureJa": "青森県",
    "prefectureEn": "Aomori",
    "regionJa": "北海道・東北",
    "questions": [
      {
        "gradeBand": "elementary",
        "domain": "lifeCulture",
        "prompt": "この おまつりで まちを すすむ おおきな かざりは？",
        "choices": [
          "ひかる にんぎょうの だし",
          "こいのぼり",
          "ひなにんぎょう",
          "かどまつ"
        ],
        "explanation": "ねぶたは あかりを ともした おおきな だしです。",
        "en": {
          "prompt": "What large decoration moves through the streets at this festival?",
          "choices": [
            "An illuminated figure float",
            "Carp streamers",
            "Hina dolls",
            "Pine decorations"
          ],
          "explanation": "Nebuta are large illuminated floats."
        }
      },
      {
        "gradeBand": "middle",
        "domain": "time",
        "prompt": "青森ねぶた祭が例年開催される月は？",
        "choices": [
          "8月",
          "2月",
          "4月",
          "12月"
        ],
        "explanation": "青森ねぶた祭は例年8月上旬の夏祭りです。",
        "en": {
          "prompt": "In which month is Aomori Nebuta Festival usually held?",
          "choices": [
            "August",
            "February",
            "April",
            "December"
          ],
          "explanation": "The festival is traditionally held in early August."
        }
      },
      {
        "gradeBand": "high",
        "domain": "thinkConnect",
        "prompt": "ねぶたの制作と運行に地域の人々が協力することは、何の継承につながる？",
        "choices": [
          "地域の祭りの技術と文化",
          "地震予測の数値モデル",
          "農作物の品種改良",
          "海底資源の採掘技術"
        ],
        "explanation": "制作や運行への参加を通じ、地域の技術や祭り文化が次世代に受け継がれます。",
        "en": {
          "prompt": "What does community cooperation in making and parading nebuta help preserve?",
          "choices": [
            "Local festival craftsmanship and culture",
            "Earthquake prediction models",
            "Crop breeding",
            "Seabed mining techniques"
          ],
          "explanation": "Community participation passes on festival skills and traditions."
        }
      }
    ]
  },
  {
    "code": "04",
    "slug": "tanabata",
    "category": "祭り・行事",
    "topic": "仙台七夕まつり",
    "topicEn": "Sendai Tanabata Festival",
    "file": "Sendai Tanabata 2023.jpg",
    "article": "Tanabata",
    "prefectureJa": "宮城県",
    "prefectureEn": "Miyagi",
    "regionJa": "北海道・東北",
    "questions": [
      {
        "gradeBand": "elementary",
        "domain": "lifeCulture",
        "prompt": "この おまつりの かざりに よく つかわれる ものは？",
        "choices": [
          "いろがみ",
          "こおり",
          "てつの くさり",
          "レンガ"
        ],
        "explanation": "せんだいの たなばたでは いろがみなどの かざりを たのしみます。",
        "en": {
          "prompt": "What is commonly used to make these festival decorations?",
          "choices": [
            "Colored paper",
            "Ice",
            "Iron chains",
            "Bricks"
          ],
          "explanation": "Sendai Tanabata features colorful paper decorations."
        }
      },
      {
        "gradeBand": "middle",
        "domain": "time",
        "prompt": "仙台七夕まつりは例年何月に行われる？",
        "choices": [
          "8月",
          "1月",
          "3月",
          "11月"
        ],
        "explanation": "仙台では例年8月6日から8日に七夕まつりが行われます。",
        "en": {
          "prompt": "In which month is Sendai Tanabata Festival usually held?",
          "choices": [
            "August",
            "January",
            "March",
            "November"
          ],
          "explanation": "Sendai traditionally celebrates Tanabata on August 6–8."
        }
      },
      {
        "gradeBand": "high",
        "domain": "language",
        "prompt": "七夕飾りのうち、願い事を書く細長い紙を何と呼ぶ？",
        "choices": [
          "短冊",
          "絵馬",
          "折敷",
          "掛け軸"
        ],
        "explanation": "短冊に願い事を書いて笹などに飾る風習があります。",
        "en": {
          "prompt": "What is the long narrow strip of paper used to write wishes at Tanabata called?",
          "choices": [
            "Tanzaku",
            "Ema",
            "Oshiki",
            "Kakejiku"
          ],
          "explanation": "People traditionally write wishes on tanzaku and hang them on bamboo."
        }
      }
    ]
  },
  {
    "code": "05",
    "slug": "kanto",
    "category": "祭り・行事",
    "topic": "秋田竿燈まつり",
    "topicEn": "Akita Kanto Festival",
    "file": "Akita Kanto Festival 2023d.jpg",
    "article": "Kantō (festival)",
    "prefectureJa": "秋田県",
    "prefectureEn": "Akita",
    "regionJa": "北海道・東北",
    "questions": [
      {
        "gradeBand": "elementary",
        "domain": "lifeCulture",
        "prompt": "しゃしんの ながい さおに ついている あかりは？",
        "choices": [
          "ちょうちん",
          "ろうそくの ケーキ",
          "しんごうき",
          "ランプの かさ"
        ],
        "explanation": "さおには たくさんの ちょうちんが ついています。",
        "en": {
          "prompt": "What lights are attached to the long poles?",
          "choices": [
            "Paper lanterns",
            "Birthday candles",
            "Traffic signals",
            "Lampshades"
          ],
          "explanation": "Many paper lanterns are attached to the poles."
        }
      },
      {
        "gradeBand": "middle",
        "domain": "time",
        "prompt": "秋田竿燈まつりが例年行われる季節は？",
        "choices": [
          "夏",
          "冬",
          "春",
          "秋"
        ],
        "explanation": "例年8月上旬に開催されます。",
        "en": {
          "prompt": "In which season is Akita Kanto Festival usually held?",
          "choices": [
            "Summer",
            "Winter",
            "Spring",
            "Autumn"
          ],
          "explanation": "It is usually held in early August."
        }
      },
      {
        "gradeBand": "high",
        "domain": "lifeCulture",
        "prompt": "竿燈の提灯の連なりが象徴するとされる農作物は？",
        "choices": [
          "稲穂",
          "ぶどう",
          "大根",
          "茶葉"
        ],
        "explanation": "竿燈は稲穂に見立てられ、豊作への願いと結びつきます。",
        "en": {
          "prompt": "Which crop is symbolized by the arrangement of lanterns on a kanto pole?",
          "choices": [
            "Ears of rice",
            "Grapes",
            "Radishes",
            "Tea leaves"
          ],
          "explanation": "Kanto poles resemble ears of rice and are associated with hopes for a good harvest."
        }
      }
    ]
  },
  {
    "code": "09",
    "slug": "oya",
    "category": "伝統産業・資源",
    "topic": "大谷石",
    "topicEn": "Oya stone",
    "file": "Oya stone wall in Tochigi.jpg",
    "article": "Ōya stone",
    "prefectureJa": "栃木県",
    "prefectureEn": "Tochigi",
    "regionJa": "関東",
    "questions": [
      {
        "gradeBand": "elementary",
        "domain": "place",
        "prompt": "この かべは おもに なにで できている？",
        "choices": [
          "いし",
          "かみ",
          "ぬの",
          "こおり"
        ],
        "explanation": "おおやいしは とちぎけんで とれる いしです。",
        "en": {
          "prompt": "What is this wall mainly made of?",
          "choices": [
            "Stone",
            "Paper",
            "Cloth",
            "Ice"
          ],
          "explanation": "Oya stone is quarried in Tochigi."
        }
      },
      {
        "gradeBand": "middle",
        "domain": "place",
        "prompt": "大谷石は主にどのような種類の岩石か？",
        "choices": [
          "凝灰岩",
          "大理石",
          "石炭",
          "岩塩"
        ],
        "explanation": "大谷石は火山灰などが固まった凝灰岩です。",
        "en": {
          "prompt": "What type of rock is Oya stone mainly?",
          "choices": [
            "Tuff",
            "Marble",
            "Coal",
            "Rock salt"
          ],
          "explanation": "Oya stone is tuff formed from consolidated volcanic material."
        }
      },
      {
        "gradeBand": "high",
        "domain": "thinkConnect",
        "prompt": "大谷石が建築材料として利用されてきた理由の一つは？",
        "choices": [
          "比較的加工しやすい",
          "水に入れると必ず溶ける",
          "常温で液体になる",
          "電気を自ら発生させる"
        ],
        "explanation": "比較的加工しやすい性質を生かして塀や建築物などに利用されてきました。",
        "en": {
          "prompt": "What is one reason Oya stone has been used as a building material?",
          "choices": [
            "It is relatively easy to work",
            "It always dissolves in water",
            "It becomes liquid at room temperature",
            "It generates electricity by itself"
          ],
          "explanation": "Its relative workability has made it useful for walls and buildings."
        }
      }
    ]
  },
  {
    "code": "10",
    "slug": "silk",
    "category": "歴史・産業",
    "topic": "富岡製糸場",
    "topicEn": "Tomioka Silk Mill",
    "file": "Tomioka Silk Mill Machine.JPG",
    "article": "Tomioka Silk Mill",
    "prefectureJa": "群馬県",
    "prefectureEn": "Gunma",
    "regionJa": "関東",
    "questions": [
      {
        "gradeBand": "elementary",
        "domain": "lifeCulture",
        "prompt": "この きかいで むかし つくられた いとは？",
        "choices": [
          "きぬいと",
          "はりがね",
          "ビニールの ひも",
          "ゴムの ひも"
        ],
        "explanation": "かいこの まゆから きぬいとを とります。",
        "en": {
          "prompt": "What kind of thread was historically produced using machinery like this?",
          "choices": [
            "Silk thread",
            "Metal wire",
            "Plastic cord",
            "Rubber cord"
          ],
          "explanation": "Silk thread is obtained from silkworm cocoons."
        }
      },
      {
        "gradeBand": "middle",
        "domain": "time",
        "prompt": "富岡製糸場が操業を始めた1872年はどの時代？",
        "choices": [
          "明治時代",
          "江戸時代",
          "大正時代",
          "昭和時代"
        ],
        "explanation": "1872年は明治5年です。",
        "en": {
          "prompt": "In which Japanese era did Tomioka Silk Mill begin operation in 1872?",
          "choices": [
            "Meiji",
            "Edo",
            "Taisho",
            "Showa"
          ],
          "explanation": "1872 was the fifth year of the Meiji era."
        }
      },
      {
        "gradeBand": "high",
        "domain": "japanConnection",
        "prompt": "富岡製糸場の設立は明治期の日本の何と深く関係する？",
        "choices": [
          "製糸業の機械化と生糸輸出",
          "石炭火力の全面廃止",
          "航空機産業の民営化",
          "インターネットの普及"
        ],
        "explanation": "西洋の技術を取り入れた製糸場は製糸業の近代化と生糸の輸出に貢献しました。",
        "en": {
          "prompt": "What development in Meiji Japan was closely associated with the establishment of Tomioka Silk Mill?",
          "choices": [
            "Mechanized silk production and raw silk exports",
            "Ending all coal power",
            "Privatizing aircraft production",
            "Spread of the internet"
          ],
          "explanation": "The mill introduced Western technology and contributed to modernization and raw silk exports."
        }
      }
    ]
  },
  {
    "code": "15",
    "slug": "rice",
    "category": "農業・特産品",
    "topic": "コシヒカリ",
    "topicEn": "Koshihikari rice",
    "file": "Koshihikari Rice from Uonuma (left) and Niigata (right).jpg",
    "article": "Koshihikari",
    "prefectureJa": "新潟県",
    "prefectureEn": "Niigata",
    "regionJa": "中部",
    "questions": [
      {
        "gradeBand": "elementary",
        "domain": "lifeCulture",
        "prompt": "コシヒカリは なにの なかま？",
        "choices": [
          "おこめ",
          "じゃがいも",
          "りんご",
          "だいず"
        ],
        "explanation": "コシヒカリは にほんで つくられる おこめの ひんしゅです。",
        "en": {
          "prompt": "What kind of food is Koshihikari?",
          "choices": [
            "Rice",
            "Potatoes",
            "Apples",
            "Soybeans"
          ],
          "explanation": "Koshihikari is a rice variety grown in Japan."
        }
      },
      {
        "gradeBand": "middle",
        "domain": "place",
        "prompt": "魚沼産コシヒカリで知られる魚沼地域はどの県にある？",
        "choices": [
          "新潟県",
          "長崎県",
          "沖縄県",
          "香川県"
        ],
        "explanation": "魚沼地域は新潟県にあります。",
        "en": {
          "prompt": "Which prefecture contains Uonuma, known for Koshihikari rice?",
          "choices": [
            "Niigata",
            "Nagasaki",
            "Okinawa",
            "Kagawa"
          ],
          "explanation": "Uonuma is in Niigata Prefecture."
        }
      },
      {
        "gradeBand": "high",
        "domain": "thinkConnect",
        "prompt": "産地名と品種名を区別した説明として正しいものは？",
        "choices": [
          "魚沼は産地、コシヒカリは品種",
          "魚沼は品種、コシヒカリは産地",
          "両方とも産地",
          "両方とも品種"
        ],
        "explanation": "産地は生産された地域を、品種は作物の種類を表します。",
        "en": {
          "prompt": "Which distinction between a production area and a rice variety is correct?",
          "choices": [
            "Uonuma is an area; Koshihikari is a variety",
            "Uonuma is a variety; Koshihikari is an area",
            "Both are areas",
            "Both are varieties"
          ],
          "explanation": "A production area identifies where a crop was grown; a variety identifies its cultivar."
        }
      }
    ]
  },
  {
    "code": "16",
    "slug": "tulip",
    "category": "農業・特産品",
    "topic": "砺波のチューリップ",
    "topicEn": "Tonami tulips",
    "file": "Tonami Tulip Fair 2019g.jpg",
    "article": "Tonami, Toyama",
    "prefectureJa": "富山県",
    "prefectureEn": "Toyama",
    "regionJa": "中部",
    "questions": [
      {
        "gradeBand": "elementary",
        "domain": "lifeCulture",
        "prompt": "しゃしんの はなの なまえは？",
        "choices": [
          "チューリップ",
          "ひまわり",
          "あじさい",
          "さくら"
        ],
        "explanation": "となみは チューリップで ゆうめいです。",
        "en": {
          "prompt": "What flowers are shown in this photograph?",
          "choices": [
            "Tulips",
            "Sunflowers",
            "Hydrangeas",
            "Cherry blossoms"
          ],
          "explanation": "Tonami is famous for tulips."
        }
      },
      {
        "gradeBand": "middle",
        "domain": "place",
        "prompt": "チューリップの球根生産で知られる砺波市はどの県？",
        "choices": [
          "富山県",
          "秋田県",
          "奈良県",
          "佐賀県"
        ],
        "explanation": "砺波市は富山県にあります。",
        "en": {
          "prompt": "In which prefecture is Tonami, known for tulip bulb production?",
          "choices": [
            "Toyama",
            "Akita",
            "Nara",
            "Saga"
          ],
          "explanation": "Tonami is in Toyama Prefecture."
        }
      },
      {
        "gradeBand": "high",
        "domain": "thinkConnect",
        "prompt": "球根の販売は切り花の販売とどの点で異なる？",
        "choices": [
          "購入者が植えて栽培できる",
          "必ず食料として消費する",
          "花が咲いた後しか販売できない",
          "植物の生長と無関係である"
        ],
        "explanation": "球根は植え付け用の生産物として流通し、購入者の栽培につながります。",
        "en": {
          "prompt": "How does selling bulbs differ from selling cut flowers?",
          "choices": [
            "Buyers can plant and grow them",
            "They must be eaten as food",
            "They can only be sold after flowering",
            "They are unrelated to plant growth"
          ],
          "explanation": "Bulbs are planting material that buyers can grow."
        }
      }
    ]
  },
  {
    "code": "20",
    "slug": "wasabi",
    "category": "農業・特産品",
    "topic": "安曇野のわさび",
    "topicEn": "Azumino wasabi",
    "file": "Azumino Wasabi fields-2.jpg",
    "article": "Daio Wasabi Farm",
    "prefectureJa": "長野県",
    "prefectureEn": "Nagano",
    "regionJa": "中部",
    "questions": [
      {
        "gradeBand": "elementary",
        "domain": "lifeCulture",
        "prompt": "すしなどに そえる からい みどりの しょくぶつは？",
        "choices": [
          "わさび",
          "レタス",
          "メロン",
          "ほうれんそう"
        ],
        "explanation": "わさびは すりおろして りょうりに そえます。",
        "en": {
          "prompt": "What green pungent plant is served with sushi?",
          "choices": [
            "Wasabi",
            "Lettuce",
            "Melon",
            "Spinach"
          ],
          "explanation": "Wasabi is grated and served with food."
        }
      },
      {
        "gradeBand": "middle",
        "domain": "place",
        "prompt": "安曇野の水わさび栽培で利用される地域資源は？",
        "choices": [
          "豊富な湧き水",
          "海水",
          "砂漠の砂",
          "温泉の熱湯"
        ],
        "explanation": "安曇野では豊富な湧き水を利用してわさびが栽培されています。",
        "en": {
          "prompt": "What local resource supports water-grown wasabi in Azumino?",
          "choices": [
            "Abundant spring water",
            "Seawater",
            "Desert sand",
            "Boiling hot spring water"
          ],
          "explanation": "Azumino uses abundant spring water to grow wasabi."
        }
      },
      {
        "gradeBand": "high",
        "domain": "thinkConnect",
        "prompt": "水わさび栽培の環境を守る上で重要な取り組みは？",
        "choices": [
          "地下水の水質と供給量を守る",
          "水源に廃油を流す",
          "水路をすべて埋める",
          "地下水を無制限にくみ上げる"
        ],
        "explanation": "安定した水質・水量が栽培環境の維持に重要です。",
        "en": {
          "prompt": "What is important for maintaining the growing environment for water-grown wasabi?",
          "choices": [
            "Protect groundwater quality and supply",
            "Discharge waste oil into springs",
            "Fill in every water channel",
            "Pump groundwater without limit"
          ],
          "explanation": "Stable water quality and supply help maintain the growing environment."
        }
      }
    ]
  },
  {
    "code": "22",
    "slug": "tea",
    "category": "農業・特産品",
    "topic": "静岡の茶畑",
    "topicEn": "Shizuoka tea fields",
    "file": "Tea Plantation.jpg",
    "article": "Shizuoka tea",
    "prefectureJa": "静岡県",
    "prefectureEn": "Shizuoka",
    "regionJa": "中部",
    "questions": [
      {
        "gradeBand": "elementary",
        "domain": "lifeCulture",
        "prompt": "しゃしんの はっぱから おもに つくる のみものは？",
        "choices": [
          "おちゃ",
          "ぎゅうにゅう",
          "りんごジュース",
          "ココア"
        ],
        "explanation": "ちゃの はっぱを つかって おちゃを つくります。",
        "en": {
          "prompt": "What drink is mainly made from these leaves?",
          "choices": [
            "Tea",
            "Milk",
            "Apple juice",
            "Cocoa"
          ],
          "explanation": "Tea is made from tea leaves."
        }
      },
      {
        "gradeBand": "middle",
        "domain": "place",
        "prompt": "牧之原台地などに茶畑が広がる県は？",
        "choices": [
          "静岡県",
          "青森県",
          "埼玉県",
          "熊本県"
        ],
        "explanation": "牧之原台地は静岡県の代表的な茶産地です。",
        "en": {
          "prompt": "Which prefecture has tea fields on the Makinohara Plateau?",
          "choices": [
            "Shizuoka",
            "Aomori",
            "Saitama",
            "Kumamoto"
          ],
          "explanation": "Makinohara is a major tea-growing area in Shizuoka."
        }
      },
      {
        "gradeBand": "high",
        "domain": "thinkConnect",
        "prompt": "緑茶の製造で蒸す工程が持つ主な役割は？",
        "choices": [
          "葉の酸化を抑える",
          "葉を発酵させて黒くする",
          "葉に砂糖を加える",
          "葉を凍結させる"
        ],
        "explanation": "蒸しによって酵素の働きを止め、酸化を抑えて緑茶の特徴を保ちます。",
        "en": {
          "prompt": "What is a major role of steaming in Japanese green tea production?",
          "choices": [
            "Inactivate enzymes and limit oxidation",
            "Ferment the leaves until black",
            "Add sugar",
            "Freeze the leaves"
          ],
          "explanation": "Steaming inactivates enzymes and limits oxidation, preserving green tea's characteristics."
        }
      }
    ]
  },
  {
    "code": "23",
    "slug": "miso",
    "category": "郷土料理",
    "topic": "味噌カツ",
    "topicEn": "Miso katsu",
    "file": "Miso-Katsu-Teishoku-1.jpg",
    "article": "Miso katsu",
    "prefectureJa": "愛知県",
    "prefectureEn": "Aichi",
    "regionJa": "中部",
    "questions": [
      {
        "gradeBand": "elementary",
        "domain": "lifeCulture",
        "prompt": "この カツに かかっている たれは？",
        "choices": [
          "みその たれ",
          "いちごジャム",
          "はちみつだけ",
          "チョコレート"
        ],
        "explanation": "みそカツは カツに みその たれを かけた りょうりです。",
        "en": {
          "prompt": "What sauce is used on this cutlet?",
          "choices": [
            "Miso sauce",
            "Strawberry jam",
            "Honey alone",
            "Chocolate"
          ],
          "explanation": "Miso katsu is a cutlet served with miso-based sauce."
        }
      },
      {
        "gradeBand": "middle",
        "domain": "language",
        "prompt": "味噌カツの「カツ」は何の略として使われる？",
        "choices": [
          "カツレツ",
          "カスタード",
          "カステラ",
          "カツオ節"
        ],
        "explanation": "カツはカツレツの略として使われます。",
        "en": {
          "prompt": "What is katsu short for in miso katsu?",
          "choices": [
            "Katsuretsu (cutlet)",
            "Custard",
            "Castella",
            "Bonito flakes"
          ],
          "explanation": "Katsu is short for katsuretsu, meaning cutlet."
        }
      },
      {
        "gradeBand": "high",
        "domain": "lifeCulture",
        "prompt": "岡崎で伝統的に生産される八丁味噌は主にどの種類？",
        "choices": [
          "豆味噌",
          "米味噌",
          "麦味噌",
          "魚味噌"
        ],
        "explanation": "八丁味噌は大豆を主原料とする豆味噌です。",
        "en": {
          "prompt": "Which type of miso is Hatcho miso traditionally made in Okazaki?",
          "choices": [
            "Soybean miso",
            "Rice miso",
            "Barley miso",
            "Fish miso"
          ],
          "explanation": "Hatcho miso is a type of soybean miso."
        }
      }
    ]
  },
  {
    "code": "26",
    "slug": "gion",
    "category": "祭り・行事",
    "topic": "祇園祭",
    "topicEn": "Gion Matsuri",
    "file": "Yamaboko Gion.jpg",
    "article": "Gion Matsuri",
    "prefectureJa": "京都府",
    "prefectureEn": "Kyoto",
    "regionJa": "近畿",
    "questions": [
      {
        "gradeBand": "elementary",
        "domain": "lifeCulture",
        "prompt": "ぎおんまつりで まちを すすむ おおきな だしを なんと よぶ？",
        "choices": [
          "やまほこ",
          "こいのぼり",
          "ひなだん",
          "かかし"
        ],
        "explanation": "やまほこは ぎおんまつりの だしです。",
        "en": {
          "prompt": "What are the large floats paraded during Gion Matsuri called?",
          "choices": [
            "Yamahoko",
            "Carp streamers",
            "Hina doll stands",
            "Scarecrows"
          ],
          "explanation": "Yamahoko are the festival floats."
        }
      },
      {
        "gradeBand": "middle",
        "domain": "time",
        "prompt": "京都の祇園祭が行われる月は？",
        "choices": [
          "7月",
          "1月",
          "4月",
          "10月"
        ],
        "explanation": "祇園祭は7月に行われ、山鉾巡行などで知られます。",
        "en": {
          "prompt": "In which month is Kyoto's Gion Matsuri held?",
          "choices": [
            "July",
            "January",
            "April",
            "October"
          ],
          "explanation": "Gion Matsuri takes place in July and is known for its float processions."
        }
      },
      {
        "gradeBand": "high",
        "domain": "japanConnection",
        "prompt": "山鉾に海外由来の織物が用いられてきたことは、どのような歴史を示す？",
        "choices": [
          "国際交易を通した文化の交流",
          "外国との交流が一切なかったこと",
          "全ての織物が京都産であること",
          "近代以降に祭りが初めて始まったこと"
        ],
        "explanation": "山鉾を飾る海外由来の織物は交易や文化交流の歴史を伝えています。",
        "en": {
          "prompt": "What history is illustrated by imported textiles used on Gion festival floats?",
          "choices": [
            "Cultural exchange through international trade",
            "A complete absence of foreign contact",
            "All textiles being made in Kyoto",
            "The festival beginning only in modern times"
          ],
          "explanation": "Imported textiles on festival floats illustrate historical trade and cultural exchange."
        }
      }
    ]
  },
  {
    "code": "27",
    "slug": "takoyaki",
    "category": "郷土料理",
    "topic": "たこ焼き",
    "topicEn": "Takoyaki",
    "file": "Takoyaki 01.jpg",
    "article": "Takoyaki",
    "prefectureJa": "大阪府",
    "prefectureEn": "Osaka",
    "regionJa": "近畿",
    "questions": [
      {
        "gradeBand": "elementary",
        "domain": "lifeCulture",
        "prompt": "しゃしんの まるい たべものは？",
        "choices": [
          "たこやき",
          "おにぎり",
          "そば",
          "しゅうまい"
        ],
        "explanation": "たこやきは たこを いれて やく りょうりです。",
        "en": {
          "prompt": "What round food is shown?",
          "choices": [
            "Takoyaki",
            "Rice balls",
            "Soba",
            "Shumai"
          ],
          "explanation": "Takoyaki is a cooked batter snack containing octopus."
        }
      },
      {
        "gradeBand": "middle",
        "domain": "lifeCulture",
        "prompt": "たこ焼きの生地の主な材料は？",
        "choices": [
          "小麦粉",
          "小豆",
          "海苔",
          "こんにゃく"
        ],
        "explanation": "小麦粉を使った生地を丸いくぼみのある鉄板などで焼きます。",
        "en": {
          "prompt": "What is the main ingredient in takoyaki batter?",
          "choices": [
            "Wheat flour",
            "Adzuki beans",
            "Nori",
            "Konjac"
          ],
          "explanation": "Wheat-flour batter is cooked in a pan with round molds."
        }
      },
      {
        "gradeBand": "high",
        "domain": "language",
        "prompt": "英語でたこ焼きの具材のタコを説明する語は？",
        "choices": [
          "octopus",
          "squid",
          "shrimp",
          "oyster"
        ],
        "explanation": "octopusはタコを意味します。",
        "en": {
          "prompt": "Which English word names the seafood commonly used inside takoyaki?",
          "choices": [
            "octopus",
            "squid",
            "shrimp",
            "oyster"
          ],
          "explanation": "Octopus is the English word for tako."
        }
      }
    ]
  },
  {
    "code": "33",
    "slug": "bizen",
    "category": "伝統工芸",
    "topic": "備前焼",
    "topicEn": "Bizen ware",
    "file": "Bizen sake bottle MBA Lyon E554-126.jpg",
    "article": "Bizen ware",
    "prefectureJa": "岡山県",
    "prefectureEn": "Okayama",
    "regionJa": "中国",
    "questions": [
      {
        "gradeBand": "elementary",
        "domain": "lifeCulture",
        "prompt": "しゃしんの いれものは おもに なにで つくられている？",
        "choices": [
          "ねんど",
          "ぬの",
          "かみ",
          "ゴム"
        ],
        "explanation": "やきものは ねんどを かためて やいて つくります。",
        "en": {
          "prompt": "What is the vessel in the photo mainly made from?",
          "choices": [
            "Clay",
            "Cloth",
            "Paper",
            "Rubber"
          ],
          "explanation": "Pottery is made by shaping and firing clay."
        }
      },
      {
        "gradeBand": "middle",
        "domain": "place",
        "prompt": "備前焼の産地として知られる備前市はどの県？",
        "choices": [
          "岡山県",
          "栃木県",
          "長崎県",
          "山梨県"
        ],
        "explanation": "備前市は岡山県にあります。",
        "en": {
          "prompt": "In which prefecture is Bizen City, known for Bizen ware?",
          "choices": [
            "Okayama",
            "Tochigi",
            "Nagasaki",
            "Yamanashi"
          ],
          "explanation": "Bizen City is in Okayama."
        }
      },
      {
        "gradeBand": "high",
        "domain": "thinkConnect",
        "prompt": "伝統的な備前焼の表面に多様な色や模様が生じる理由として適切なのは？",
        "choices": [
          "窯の炎や灰と土の反応",
          "表面を必ずプラスチックで覆う",
          "すべて同じ色のペンキを塗る",
          "海水に浮かべるだけ"
        ],
        "explanation": "伝統的な備前焼は釉薬を用いず、炎や灰による窯変などを生かします。",
        "en": {
          "prompt": "What helps create varied colors and patterns on traditional Bizen ware?",
          "choices": [
            "Interactions of clay with kiln flames and ash",
            "Always coating it in plastic",
            "Painting every piece the same color",
            "Simply floating it in seawater"
          ],
          "explanation": "Traditional Bizen ware is unglazed and uses effects produced by flames and ash in the kiln."
        }
      }
    ]
  },
  {
    "code": "34",
    "slug": "okonomi",
    "category": "郷土料理",
    "topic": "広島風お好み焼き",
    "topicEn": "Hiroshima-style okonomiyaki",
    "file": "Okonomiyaki of Hiroshima 01.jpg",
    "article": "Okonomiyaki",
    "prefectureJa": "広島県",
    "prefectureEn": "Hiroshima",
    "regionJa": "中国",
    "questions": [
      {
        "gradeBand": "elementary",
        "domain": "lifeCulture",
        "prompt": "しゃしんの てっぱんで やく りょうりは？",
        "choices": [
          "おこのみやき",
          "すし",
          "おでん",
          "さしみ"
        ],
        "explanation": "おこのみやきは てっぱんなどで やいて つくります。",
        "en": {
          "prompt": "What griddle-cooked dish is shown?",
          "choices": [
            "Okonomiyaki",
            "Sushi",
            "Oden",
            "Sashimi"
          ],
          "explanation": "Okonomiyaki is cooked on a griddle."
        }
      },
      {
        "gradeBand": "middle",
        "domain": "lifeCulture",
        "prompt": "広島風お好み焼きに重ねることが多い具材は？",
        "choices": [
          "麺",
          "食パン",
          "餅だけ",
          "米の団子だけ"
        ],
        "explanation": "広島風では麺やキャベツなどを重ねて焼くことが多くあります。",
        "en": {
          "prompt": "Which ingredient is commonly layered into Hiroshima-style okonomiyaki?",
          "choices": [
            "Noodles",
            "Sliced bread",
            "Only mochi",
            "Only rice dumplings"
          ],
          "explanation": "Hiroshima-style okonomiyaki commonly layers noodles, cabbage and other ingredients."
        }
      },
      {
        "gradeBand": "high",
        "domain": "thinkConnect",
        "prompt": "大阪風と広島風の典型的な調理法の違いは？",
        "choices": [
          "大阪風は具を生地に混ぜ、広島風は重ねる",
          "大阪風は必ず揚げ、広島風は必ず蒸す",
          "大阪風は米だけ、広島風は魚だけ",
          "どちらも必ず生で食べる"
        ],
        "explanation": "典型的には大阪風は混ぜ焼き、広島風は重ね焼きです。",
        "en": {
          "prompt": "What is a typical cooking difference between Osaka-style and Hiroshima-style okonomiyaki?",
          "choices": [
            "Osaka style mixes ingredients into batter; Hiroshima style layers them",
            "Osaka style is always fried; Hiroshima style always steamed",
            "Osaka uses only rice; Hiroshima only fish",
            "Both are always eaten raw"
          ],
          "explanation": "Typically, Osaka style mixes the batter and ingredients, while Hiroshima style layers them."
        }
      }
    ]
  },
  {
    "code": "36",
    "slug": "awa",
    "category": "祭り・行事",
    "topic": "阿波おどり",
    "topicEn": "Awa Odori",
    "file": "Awa Odori 2007.JPG",
    "article": "Awa Dance Festival",
    "prefectureJa": "徳島県",
    "prefectureEn": "Tokushima",
    "regionJa": "四国",
    "questions": [
      {
        "gradeBand": "elementary",
        "domain": "lifeCulture",
        "prompt": "しゃしんの ひとたちは なにを している？",
        "choices": [
          "おどっている",
          "およいでいる",
          "ねている",
          "つりを している"
        ],
        "explanation": "あわおどりは とくしまの でんとうてきな おどりです。",
        "en": {
          "prompt": "What are the people in the photograph doing?",
          "choices": [
            "Dancing",
            "Swimming",
            "Sleeping",
            "Fishing"
          ],
          "explanation": "Awa Odori is a traditional dance associated with Tokushima."
        }
      },
      {
        "gradeBand": "middle",
        "domain": "time",
        "prompt": "徳島市の阿波おどりは例年どの時期に開催される？",
        "choices": [
          "8月のお盆の時期",
          "1月の正月",
          "3月のひな祭り",
          "12月の大みそか"
        ],
        "explanation": "徳島市の阿波おどりは例年8月のお盆の時期に行われます。",
        "en": {
          "prompt": "When is Tokushima City's Awa Odori usually held?",
          "choices": [
            "The August Bon period",
            "New Year in January",
            "Hina festival in March",
            "New Year's Eve"
          ],
          "explanation": "Tokushima City's Awa Odori is traditionally held in August around Bon."
        }
      },
      {
        "gradeBand": "high",
        "domain": "language",
        "prompt": "阿波おどりで踊り手などが所属するグループを何と呼ぶ？",
        "choices": [
          "連",
          "藩",
          "座敷",
          "宿場"
        ],
        "explanation": "踊り手や鳴り物などのグループを連と呼びます。",
        "en": {
          "prompt": "What is a group of Awa Odori performers called?",
          "choices": [
            "Ren",
            "Han",
            "Zashiki",
            "Shukuba"
          ],
          "explanation": "Groups of dancers and musicians are called ren."
        }
      }
    ]
  },
  {
    "code": "37",
    "slug": "udon",
    "category": "郷土料理",
    "topic": "讃岐うどん",
    "topicEn": "Sanuki udon",
    "file": "Japanese Sanuki Udon.jpg",
    "article": "Sanuki udon",
    "prefectureJa": "香川県",
    "prefectureEn": "Kagawa",
    "regionJa": "四国",
    "questions": [
      {
        "gradeBand": "elementary",
        "domain": "lifeCulture",
        "prompt": "この めんの りょうりは？",
        "choices": [
          "うどん",
          "スパゲッティ",
          "ラーメン",
          "ビーフン"
        ],
        "explanation": "うどんは こむぎこなどから つくる めんです。",
        "en": {
          "prompt": "What noodle dish is shown?",
          "choices": [
            "Udon",
            "Spaghetti",
            "Ramen",
            "Rice vermicelli"
          ],
          "explanation": "Udon is a wheat-based noodle."
        }
      },
      {
        "gradeBand": "middle",
        "domain": "language",
        "prompt": "讃岐とは現在のどの県にあたる旧国名？",
        "choices": [
          "香川県",
          "徳島県",
          "高知県",
          "愛媛県"
        ],
        "explanation": "讃岐国は現在の香川県にあたります。",
        "en": {
          "prompt": "Sanuki is the former provincial name associated with which prefecture?",
          "choices": [
            "Kagawa",
            "Tokushima",
            "Kochi",
            "Ehime"
          ],
          "explanation": "Sanuki Province corresponds to present-day Kagawa."
        }
      },
      {
        "gradeBand": "high",
        "domain": "lifeCulture",
        "prompt": "讃岐うどんの弾力のある食感を表す日本語は？",
        "choices": [
          "コシがある",
          "水っぽい",
          "粉っぽい",
          "ぱさぱさしている"
        ],
        "explanation": "麺の弾力のある食感をコシがあると表現します。",
        "en": {
          "prompt": "Which Japanese expression describes the characteristic firm, elastic texture of Sanuki udon?",
          "choices": [
            "Koshi ga aru (firm and elastic)",
            "Mizu-ppoi (watery)",
            "Kona-ppoi (powdery)",
            "Pasapasa (dry and crumbly)"
          ],
          "explanation": "Koshi ga aru describes the firm and elastic texture of noodles."
        }
      }
    ]
  },
  {
    "code": "41",
    "slug": "arita",
    "category": "伝統工芸",
    "topic": "有田焼",
    "topicEn": "Arita ware",
    "file": "Porcelain pieces Komizoue Arita 1610-1620s.JPG",
    "article": "Arita ware",
    "prefectureJa": "佐賀県",
    "prefectureEn": "Saga",
    "regionJa": "九州・沖縄",
    "questions": [
      {
        "gradeBand": "elementary",
        "domain": "lifeCulture",
        "prompt": "この かけらは なにの なかま？",
        "choices": [
          "やきもの",
          "ぬの",
          "かみ",
          "ガラスの まど"
        ],
        "explanation": "ありたやきは さがけんの やきものです。",
        "en": {
          "prompt": "What kind of objects are these fragments from?",
          "choices": [
            "Ceramic ware",
            "Cloth",
            "Paper",
            "Glass windows"
          ],
          "explanation": "Arita ware is ceramic ware associated with Saga."
        }
      },
      {
        "gradeBand": "middle",
        "domain": "time",
        "prompt": "有田で磁器の生産が始まったのは主に何世紀？",
        "choices": [
          "17世紀",
          "9世紀",
          "13世紀",
          "20世紀"
        ],
        "explanation": "有田での磁器生産は17世紀初めに始まりました。",
        "en": {
          "prompt": "In which century did porcelain production begin in Arita?",
          "choices": [
            "17th century",
            "9th century",
            "13th century",
            "20th century"
          ],
          "explanation": "Porcelain production began in Arita in the early 17th century."
        }
      },
      {
        "gradeBand": "high",
        "domain": "japanConnection",
        "prompt": "17世紀以降の有田磁器の海外輸出と関係が深い港は？",
        "choices": [
          "長崎",
          "稚内",
          "那覇",
          "八戸"
        ],
        "explanation": "有田磁器などは長崎を通じて海外へ輸出されました。",
        "en": {
          "prompt": "Which port was closely associated with overseas exports of Arita porcelain from the 17th century?",
          "choices": [
            "Nagasaki",
            "Wakkanai",
            "Naha",
            "Hachinohe"
          ],
          "explanation": "Arita porcelain and other goods were exported overseas through Nagasaki."
        }
      }
    ]
  },
  {
    "code": "47",
    "slug": "shisa",
    "category": "伝統工芸・暮らし",
    "topic": "シーサー",
    "topicEn": "Shisa",
    "file": "Shisa Okinawa.jpg",
    "article": "Shisa",
    "prefectureJa": "沖縄県",
    "prefectureEn": "Okinawa",
    "regionJa": "九州・沖縄",
    "questions": [
      {
        "gradeBand": "elementary",
        "domain": "lifeCulture",
        "prompt": "おきなわの いえなどに おく この かざりは？",
        "choices": [
          "シーサー",
          "だるま",
          "まねきねこ",
          "こけし"
        ],
        "explanation": "シーサーは まよけとして いえなどに おかれます。",
        "en": {
          "prompt": "What is this ornament found at homes in Okinawa called?",
          "choices": [
            "Shisa",
            "Daruma",
            "Maneki-neko",
            "Kokeshi"
          ],
          "explanation": "Shisa are placed at homes as protective figures."
        }
      },
      {
        "gradeBand": "middle",
        "domain": "language",
        "prompt": "シーサーの名称と関係がある日本語は？",
        "choices": [
          "獅子",
          "鹿",
          "鶴",
          "鯉"
        ],
        "explanation": "シーサーは獅子に由来する名称です。",
        "en": {
          "prompt": "Which Japanese word is related to the name shisa?",
          "choices": [
            "Shishi (lion)",
            "Shika (deer)",
            "Tsuru (crane)",
            "Koi (carp)"
          ],
          "explanation": "Shisa is a name derived from the word for lion."
        }
      },
      {
        "gradeBand": "high",
        "domain": "japanConnection",
        "prompt": "シーサーに見られる獅子の意匠は、琉球のどのような歴史と関連する？",
        "choices": [
          "中国など東アジアとの文化交流",
          "南極の探検だけ",
          "欧州の産業革命だけ",
          "アメリカの宇宙開発"
        ],
        "explanation": "獅子像の文化は中国などとの交流を通じて琉球に伝わり、独自に発展しました。",
        "en": {
          "prompt": "What aspect of Ryukyu history is reflected in the lion motif of shisa?",
          "choices": [
            "Cultural exchange with China and other parts of East Asia",
            "Only Antarctic exploration",
            "Only Europe's Industrial Revolution",
            "American space exploration"
          ],
          "explanation": "Lion-figure traditions reached Ryukyu through regional cultural exchange and developed local forms."
        }
      }
    ]
  }
];
