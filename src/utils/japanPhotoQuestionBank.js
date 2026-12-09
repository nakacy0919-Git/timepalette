import {loadPrefecturePhotoQuestions} from './japanPrefecturePhotoQuestions.js';
// Japan-specific photo questions. All external thumbnails were viewed and source licenses checked.
export const JAPAN_PHOTO_QUESTIONS = [
  {
    "id": "tp-japan-photo-fuji-elementary",
    "country": "jp",
    "domain": "place",
    "subcategory": "富士山",
    "gradeBand": "elementary",
    "gradeReview": "curated",
    "prompt": "この やまの なまえは？",
    "choices": [
      "ふじさん",
      "つくばさん",
      "たかおさん",
      "あそさん"
    ],
    "correctIndex": 0,
    "explanation": "ふじさんは にほんで いちばん たかい やまです。",
    "translations": {
      "en": {
        "prompt": "What is the name of this mountain?",
        "choices": [
          "Mount Fuji",
          "Mount Tsukuba",
          "Mount Takao",
          "Mount Aso"
        ],
        "explanation": "Mount Fuji is Japan's highest mountain.",
        "subcategory": "Mount Fuji"
      }
    },
    "origin": "TimePalette Japan cultural and geography photo quiz",
    "sources": [
      "https://commons.wikimedia.org/wiki/File:Mount_Fuji_from_Lake_Kawaguchi_(2015-10-26).jpg"
    ],
    "photoQuestion": true,
    "requiresReading": false,
    "image": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/Mount_Fuji_from_Lake_Kawaguchi_(2015-10-26).jpg/960px-Mount_Fuji_from_Lake_Kawaguchi_(2015-10-26).jpg",
      "localAsset": false,
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Mount_Fuji_from_Lake_Kawaguchi_(2015-10-26).jpg",
      "title": "Mount Fuji from Lake Kawaguchi (2015-10-26).jpg",
      "author": "Alpsdake",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
      "altJa": "富士山",
      "altEn": "Mount Fuji",
      "stage": "question",
      "kind": "subject",
      "changes": "Resized, uncropped",
      "observationJa": "しゃしんを みて かんがえよう。",
      "observationEn": "Use the photograph and the question to choose an answer."
    }
  },
  {
    "id": "tp-japan-photo-fuji-middle",
    "country": "jp",
    "domain": "place",
    "subcategory": "富士山",
    "gradeBand": "middle",
    "gradeReview": "curated",
    "prompt": "富士山はどの2県にまたがっていますか？",
    "choices": [
      "長野県・岐阜県",
      "山梨県・静岡県",
      "愛知県・三重県",
      "群馬県・栃木県"
    ],
    "correctIndex": 1,
    "explanation": "富士山は山梨県と静岡県にまたがる火山です。",
    "translations": {
      "en": {
        "prompt": "Which two prefectures share Mount Fuji?",
        "choices": [
          "Nagano and Gifu",
          "Yamanashi and Shizuoka",
          "Aichi and Mie",
          "Gunma and Tochigi"
        ],
        "explanation": "Mount Fuji is a volcano on the border of Yamanashi and Shizuoka.",
        "subcategory": "Mount Fuji"
      }
    },
    "origin": "TimePalette Japan cultural and geography photo quiz",
    "sources": [
      "https://commons.wikimedia.org/wiki/File:Mount_Fuji_from_Lake_Kawaguchi_(2015-10-26).jpg"
    ],
    "photoQuestion": true,
    "requiresReading": false,
    "image": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/Mount_Fuji_from_Lake_Kawaguchi_(2015-10-26).jpg/960px-Mount_Fuji_from_Lake_Kawaguchi_(2015-10-26).jpg",
      "localAsset": false,
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Mount_Fuji_from_Lake_Kawaguchi_(2015-10-26).jpg",
      "title": "Mount Fuji from Lake Kawaguchi (2015-10-26).jpg",
      "author": "Alpsdake",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
      "altJa": "富士山",
      "altEn": "Mount Fuji",
      "stage": "question",
      "kind": "subject",
      "changes": "Resized, uncropped",
      "observationJa": "しゃしんを みて かんがえよう。",
      "observationEn": "Use the photograph and the question to choose an answer."
    }
  },
  {
    "id": "tp-japan-photo-fuji-high",
    "country": "jp",
    "domain": "place",
    "subcategory": "富士山",
    "gradeBand": "high",
    "gradeReview": "curated",
    "prompt": "富士山が世界文化遺産に登録された理由として適切なのは？",
    "choices": [
      "世界で最も高い山だから",
      "氷河が広く残るから",
      "信仰や芸術の対象となってきたから",
      "日本最大の湖が山頂にあるから"
    ],
    "correctIndex": 2,
    "explanation": "富士山は信仰の場であり、浮世絵など多くの芸術作品の題材でもあります。",
    "translations": {
      "en": {
        "prompt": "Why is Mount Fuji listed as a World Cultural Heritage site?",
        "choices": [
          "It is the world's highest mountain",
          "It has extensive glaciers",
          "It has inspired religious practice and art",
          "Japan's largest lake is at its summit"
        ],
        "explanation": "Mount Fuji has long inspired religious practices and artistic works, including ukiyo-e.",
        "subcategory": "Mount Fuji"
      }
    },
    "origin": "TimePalette Japan cultural and geography photo quiz",
    "sources": [
      "https://commons.wikimedia.org/wiki/File:Mount_Fuji_from_Lake_Kawaguchi_(2015-10-26).jpg"
    ],
    "photoQuestion": true,
    "requiresReading": false,
    "image": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/Mount_Fuji_from_Lake_Kawaguchi_(2015-10-26).jpg/960px-Mount_Fuji_from_Lake_Kawaguchi_(2015-10-26).jpg",
      "localAsset": false,
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Mount_Fuji_from_Lake_Kawaguchi_(2015-10-26).jpg",
      "title": "Mount Fuji from Lake Kawaguchi (2015-10-26).jpg",
      "author": "Alpsdake",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
      "altJa": "富士山",
      "altEn": "Mount Fuji",
      "stage": "question",
      "kind": "subject",
      "changes": "Resized, uncropped",
      "observationJa": "しゃしんを みて かんがえよう。",
      "observationEn": "Use the photograph and the question to choose an answer."
    }
  },
  {
    "id": "tp-japan-photo-himeji-elementary",
    "country": "jp",
    "domain": "place",
    "subcategory": "姫路城",
    "gradeBand": "elementary",
    "gradeReview": "curated",
    "prompt": "この しろは なんと よばれている？",
    "choices": [
      "くろい とりの しろ",
      "うみの しろ",
      "しらさぎじょう",
      "ほしの しろ"
    ],
    "correctIndex": 2,
    "explanation": "ひめじじょうは しろい すがたから しらさぎじょうとも よばれます。",
    "translations": {
      "en": {
        "prompt": "What is this castle's nickname?",
        "choices": [
          "Black bird castle",
          "Sea castle",
          "White Heron Castle",
          "Star castle"
        ],
        "explanation": "Himeji Castle is nicknamed White Heron Castle for its white appearance.",
        "subcategory": "Himeji Castle"
      }
    },
    "origin": "TimePalette Japan cultural and geography photo quiz",
    "sources": [
      "https://commons.wikimedia.org/wiki/File:Himeji_Castle,_Hy%C5%8Dgo_Prefecture;_August_2018_(04).jpg"
    ],
    "photoQuestion": true,
    "requiresReading": false,
    "image": {
      "url": "/geography/photos197/jp-1.jpg",
      "localAsset": true,
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Himeji_Castle,_Hy%C5%8Dgo_Prefecture;_August_2018_(04).jpg",
      "title": "Himeji Castle, Hy%C5%8Dgo Prefecture; August 2018 (04).jpg",
      "author": "_steffen",
      "license": "CC BY-SA 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
      "altJa": "姫路城",
      "altEn": "Himeji Castle",
      "stage": "question",
      "kind": "subject",
      "changes": "Resized, uncropped",
      "observationJa": "しゃしんを みて かんがえよう。",
      "observationEn": "Use the photograph and the question to choose an answer."
    }
  },
  {
    "id": "tp-japan-photo-himeji-middle",
    "country": "jp",
    "domain": "place",
    "subcategory": "姫路城",
    "gradeBand": "middle",
    "gradeReview": "curated",
    "prompt": "姫路城がある都道府県は？",
    "choices": [
      "京都府",
      "兵庫県",
      "広島県",
      "熊本県"
    ],
    "correctIndex": 1,
    "explanation": "姫路城は兵庫県姫路市にあります。",
    "translations": {
      "en": {
        "prompt": "In which prefecture is Himeji Castle?",
        "choices": [
          "Kyoto",
          "Hyogo",
          "Hiroshima",
          "Kumamoto"
        ],
        "explanation": "Himeji Castle stands in Himeji, Hyogo Prefecture.",
        "subcategory": "Himeji Castle"
      }
    },
    "origin": "TimePalette Japan cultural and geography photo quiz",
    "sources": [
      "https://commons.wikimedia.org/wiki/File:Himeji_Castle,_Hy%C5%8Dgo_Prefecture;_August_2018_(04).jpg"
    ],
    "photoQuestion": true,
    "requiresReading": false,
    "image": {
      "url": "/geography/photos197/jp-1.jpg",
      "localAsset": true,
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Himeji_Castle,_Hy%C5%8Dgo_Prefecture;_August_2018_(04).jpg",
      "title": "Himeji Castle, Hy%C5%8Dgo Prefecture; August 2018 (04).jpg",
      "author": "_steffen",
      "license": "CC BY-SA 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
      "altJa": "姫路城",
      "altEn": "Himeji Castle",
      "stage": "question",
      "kind": "subject",
      "changes": "Resized, uncropped",
      "observationJa": "しゃしんを みて かんがえよう。",
      "observationEn": "Use the photograph and the question to choose an answer."
    }
  },
  {
    "id": "tp-japan-photo-himeji-high",
    "country": "jp",
    "domain": "place",
    "subcategory": "姫路城",
    "gradeBand": "high",
    "gradeReview": "curated",
    "prompt": "姫路城で門や通路を複雑に配置した主な目的は？",
    "choices": [
      "風通しをよくする",
      "商店を増やす",
      "水田を広げる",
      "侵入者を防ぎやすくする"
    ],
    "correctIndex": 3,
    "explanation": "曲がりくねった通路や門の配置は防御に役立ちました。",
    "translations": {
      "en": {
        "prompt": "Why were the gates and routes of Himeji Castle designed to be complex?",
        "choices": [
          "To improve ventilation",
          "To add shops",
          "To expand rice fields",
          "To help defend against attackers"
        ],
        "explanation": "The winding passages and arrangement of gates helped defend the castle.",
        "subcategory": "Himeji Castle"
      }
    },
    "origin": "TimePalette Japan cultural and geography photo quiz",
    "sources": [
      "https://commons.wikimedia.org/wiki/File:Himeji_Castle,_Hy%C5%8Dgo_Prefecture;_August_2018_(04).jpg"
    ],
    "photoQuestion": true,
    "requiresReading": false,
    "image": {
      "url": "/geography/photos197/jp-1.jpg",
      "localAsset": true,
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Himeji_Castle,_Hy%C5%8Dgo_Prefecture;_August_2018_(04).jpg",
      "title": "Himeji Castle, Hy%C5%8Dgo Prefecture; August 2018 (04).jpg",
      "author": "_steffen",
      "license": "CC BY-SA 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
      "altJa": "姫路城",
      "altEn": "Himeji Castle",
      "stage": "question",
      "kind": "subject",
      "changes": "Resized, uncropped",
      "observationJa": "しゃしんを みて かんがえよう。",
      "observationEn": "Use the photograph and the question to choose an answer."
    }
  },
  {
    "id": "tp-japan-photo-itsukushima-elementary",
    "country": "jp",
    "domain": "place",
    "subcategory": "厳島神社",
    "gradeBand": "elementary",
    "gradeReview": "curated",
    "prompt": "この おおきな もんは なんと よぶ？",
    "choices": [
      "とうろう",
      "とりい",
      "たたみ",
      "のれん"
    ],
    "correctIndex": 1,
    "explanation": "とりいは じんじゃの いりぐちなどに あります。",
    "translations": {
      "en": {
        "prompt": "What is this large traditional gate called?",
        "choices": [
          "Stone lantern",
          "Torii",
          "Tatami",
          "Noren"
        ],
        "explanation": "Torii gates mark entrances to Shinto sacred spaces.",
        "subcategory": "Itsukushima Shrine"
      }
    },
    "origin": "TimePalette Japan cultural and geography photo quiz",
    "sources": [
      "https://commons.wikimedia.org/wiki/File:20190318_Itsukushima_Shrine.jpg"
    ],
    "photoQuestion": true,
    "requiresReading": false,
    "image": {
      "url": "/geography/photos197/jp-2.jpg",
      "localAsset": true,
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:20190318_Itsukushima_Shrine.jpg",
      "title": "20190318 Itsukushima Shrine.jpg",
      "author": "Balon Greyjoy",
      "license": "CC0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
      "altJa": "厳島神社",
      "altEn": "Itsukushima Shrine",
      "stage": "question",
      "kind": "subject",
      "changes": "Resized, uncropped",
      "observationJa": "しゃしんを みて かんがえよう。",
      "observationEn": "Use the photograph and the question to choose an answer."
    }
  },
  {
    "id": "tp-japan-photo-itsukushima-middle",
    "country": "jp",
    "domain": "place",
    "subcategory": "厳島神社",
    "gradeBand": "middle",
    "gradeReview": "curated",
    "prompt": "海に大鳥居が立つ厳島神社はどの県にありますか？",
    "choices": [
      "島根県",
      "香川県",
      "長崎県",
      "広島県"
    ],
    "correctIndex": 3,
    "explanation": "厳島神社は広島県の宮島にあります。",
    "translations": {
      "en": {
        "prompt": "Which prefecture is home to Itsukushima Shrine?",
        "choices": [
          "Shimane",
          "Kagawa",
          "Nagasaki",
          "Hiroshima"
        ],
        "explanation": "Itsukushima Shrine is on Miyajima in Hiroshima Prefecture.",
        "subcategory": "Itsukushima Shrine"
      }
    },
    "origin": "TimePalette Japan cultural and geography photo quiz",
    "sources": [
      "https://commons.wikimedia.org/wiki/File:20190318_Itsukushima_Shrine.jpg"
    ],
    "photoQuestion": true,
    "requiresReading": false,
    "image": {
      "url": "/geography/photos197/jp-2.jpg",
      "localAsset": true,
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:20190318_Itsukushima_Shrine.jpg",
      "title": "20190318 Itsukushima Shrine.jpg",
      "author": "Balon Greyjoy",
      "license": "CC0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
      "altJa": "厳島神社",
      "altEn": "Itsukushima Shrine",
      "stage": "question",
      "kind": "subject",
      "changes": "Resized, uncropped",
      "observationJa": "しゃしんを みて かんがえよう。",
      "observationEn": "Use the photograph and the question to choose an answer."
    }
  },
  {
    "id": "tp-japan-photo-itsukushima-high",
    "country": "jp",
    "domain": "place",
    "subcategory": "厳島神社",
    "gradeBand": "high",
    "gradeReview": "curated",
    "prompt": "この神社の大鳥居の周囲が海になったり干潟になったりする主な理由は？",
    "choices": [
      "潮の満ち引き",
      "地震の発生",
      "山からの雪解け",
      "火山の噴火"
    ],
    "correctIndex": 0,
    "explanation": "海岸の潮位が変化することで大鳥居周辺の景観も変わります。",
    "translations": {
      "en": {
        "prompt": "Why does the area around this torii alternate between seawater and exposed tidal flats?",
        "choices": [
          "The rise and fall of tides",
          "Earthquakes",
          "Melting mountain snow",
          "Volcanic eruptions"
        ],
        "explanation": "Changes in sea level due to tides alter the scenery around the gate.",
        "subcategory": "Itsukushima Shrine"
      }
    },
    "origin": "TimePalette Japan cultural and geography photo quiz",
    "sources": [
      "https://commons.wikimedia.org/wiki/File:20190318_Itsukushima_Shrine.jpg"
    ],
    "photoQuestion": true,
    "requiresReading": false,
    "image": {
      "url": "/geography/photos197/jp-2.jpg",
      "localAsset": true,
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:20190318_Itsukushima_Shrine.jpg",
      "title": "20190318 Itsukushima Shrine.jpg",
      "author": "Balon Greyjoy",
      "license": "CC0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
      "altJa": "厳島神社",
      "altEn": "Itsukushima Shrine",
      "stage": "question",
      "kind": "subject",
      "changes": "Resized, uncropped",
      "observationJa": "しゃしんを みて かんがえよう。",
      "observationEn": "Use the photograph and the question to choose an answer."
    }
  },
  {
    "id": "tp-japan-photo-shirakawa-elementary",
    "country": "jp",
    "domain": "lifeCulture",
    "subcategory": "白川郷",
    "gradeBand": "elementary",
    "gradeReview": "curated",
    "prompt": "この むらの やねが とがっているのは なぜ？",
    "choices": [
      "うみに うかぶため",
      "ほしを みるため",
      "ゆきが おちやすく なるため",
      "くるまを とめるため"
    ],
    "correctIndex": 2,
    "explanation": "ゆきの おおい ちいきでは やねを きゅうにして ゆきを おとしやすくします。",
    "translations": {
      "en": {
        "prompt": "Why are the roofs in this village steep?",
        "choices": [
          "To float on the sea",
          "To see stars",
          "To help snow slide off",
          "To park cars"
        ],
        "explanation": "Steep roofs help shed snow in snowy regions.",
        "subcategory": "Shirakawa-go"
      }
    },
    "origin": "TimePalette Japan cultural and geography photo quiz",
    "sources": [
      "https://commons.wikimedia.org/wiki/File:Shirakawa-go_Full_view.jpg"
    ],
    "photoQuestion": true,
    "requiresReading": false,
    "image": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/39/Shirakawa-go_Full_view.jpg/960px-Shirakawa-go_Full_view.jpg",
      "localAsset": false,
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Shirakawa-go_Full_view.jpg",
      "title": "Shirakawa-go Full view.jpg",
      "author": "MaedaAkihiko",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
      "altJa": "白川郷",
      "altEn": "Shirakawa-go",
      "stage": "question",
      "kind": "subject",
      "changes": "Resized, uncropped",
      "observationJa": "しゃしんを みて かんがえよう。",
      "observationEn": "Use the photograph and the question to choose an answer."
    }
  },
  {
    "id": "tp-japan-photo-shirakawa-middle",
    "country": "jp",
    "domain": "lifeCulture",
    "subcategory": "白川郷",
    "gradeBand": "middle",
    "gradeReview": "curated",
    "prompt": "白川郷の合掌造り集落は主にどの県にありますか？",
    "choices": [
      "岐阜県",
      "福岡県",
      "千葉県",
      "沖縄県"
    ],
    "correctIndex": 0,
    "explanation": "白川郷は岐阜県白川村にあります。",
    "translations": {
      "en": {
        "prompt": "Which prefecture is Shirakawa-go in?",
        "choices": [
          "Gifu",
          "Fukuoka",
          "Chiba",
          "Okinawa"
        ],
        "explanation": "Shirakawa-go is in Shirakawa Village, Gifu Prefecture.",
        "subcategory": "Shirakawa-go"
      }
    },
    "origin": "TimePalette Japan cultural and geography photo quiz",
    "sources": [
      "https://commons.wikimedia.org/wiki/File:Shirakawa-go_Full_view.jpg"
    ],
    "photoQuestion": true,
    "requiresReading": false,
    "image": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/39/Shirakawa-go_Full_view.jpg/960px-Shirakawa-go_Full_view.jpg",
      "localAsset": false,
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Shirakawa-go_Full_view.jpg",
      "title": "Shirakawa-go Full view.jpg",
      "author": "MaedaAkihiko",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
      "altJa": "白川郷",
      "altEn": "Shirakawa-go",
      "stage": "question",
      "kind": "subject",
      "changes": "Resized, uncropped",
      "observationJa": "しゃしんを みて かんがえよう。",
      "observationEn": "Use the photograph and the question to choose an answer."
    }
  },
  {
    "id": "tp-japan-photo-shirakawa-high",
    "country": "jp",
    "domain": "lifeCulture",
    "subcategory": "白川郷",
    "gradeBand": "high",
    "gradeReview": "curated",
    "prompt": "合掌造りの茅葺き屋根を維持するための伝統的な相互扶助は何と呼ばれる？",
    "choices": [
      "参勤交代",
      "結",
      "年貢",
      "座"
    ],
    "correctIndex": 1,
    "explanation": "結（ゆい）と呼ばれる住民同士の助け合いが、屋根の葺き替えなどを支えてきました。",
    "translations": {
      "en": {
        "prompt": "What is the traditional mutual-help practice used to maintain thatched roofs in Shirakawa-go?",
        "choices": [
          "Sankin-kotai",
          "Yui",
          "Nengu",
          "Za"
        ],
        "explanation": "Yui is a tradition of mutual assistance that has supported tasks such as rethatching roofs.",
        "subcategory": "Shirakawa-go"
      }
    },
    "origin": "TimePalette Japan cultural and geography photo quiz",
    "sources": [
      "https://commons.wikimedia.org/wiki/File:Shirakawa-go_Full_view.jpg"
    ],
    "photoQuestion": true,
    "requiresReading": false,
    "image": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/39/Shirakawa-go_Full_view.jpg/960px-Shirakawa-go_Full_view.jpg",
      "localAsset": false,
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Shirakawa-go_Full_view.jpg",
      "title": "Shirakawa-go Full view.jpg",
      "author": "MaedaAkihiko",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
      "altJa": "白川郷",
      "altEn": "Shirakawa-go",
      "stage": "question",
      "kind": "subject",
      "changes": "Resized, uncropped",
      "observationJa": "しゃしんを みて かんがえよう。",
      "observationEn": "Use the photograph and the question to choose an answer."
    }
  },
  {
    "id": "tp-japan-photo-sushi-elementary",
    "country": "jp",
    "domain": "lifeCulture",
    "subcategory": "寿司",
    "gradeBand": "elementary",
    "gradeReview": "curated",
    "prompt": "この にほんの たべものは なに？",
    "choices": [
      "うどん",
      "すし",
      "カレー",
      "てんぷら"
    ],
    "correctIndex": 1,
    "explanation": "すしは すを つかった ごはんに さかななどを あわせます。",
    "translations": {
      "en": {
        "prompt": "What Japanese food is shown?",
        "choices": [
          "Udon",
          "Sushi",
          "Curry",
          "Tempura"
        ],
        "explanation": "Sushi combines vinegared rice with ingredients such as seafood.",
        "subcategory": "Sushi"
      }
    },
    "origin": "TimePalette Japan cultural and geography photo quiz",
    "sources": [
      "https://commons.wikimedia.org/wiki/File:SUSHI.jpg"
    ],
    "photoQuestion": true,
    "requiresReading": false,
    "image": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8b/SUSHI.jpg/960px-SUSHI.jpg",
      "localAsset": false,
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:SUSHI.jpg",
      "title": "SUSHI.jpg",
      "author": "Takeshi Hiramatsu",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "altJa": "寿司",
      "altEn": "Sushi",
      "stage": "question",
      "kind": "subject",
      "changes": "Resized, uncropped",
      "observationJa": "しゃしんを みて かんがえよう。",
      "observationEn": "Use the photograph and the question to choose an answer."
    }
  },
  {
    "id": "tp-japan-photo-sushi-middle",
    "country": "jp",
    "domain": "lifeCulture",
    "subcategory": "寿司",
    "gradeBand": "middle",
    "gradeReview": "curated",
    "prompt": "寿司のシャリに特徴的な調味料は？",
    "choices": [
      "みそ",
      "ごま油",
      "酢",
      "しょうゆだけ"
    ],
    "correctIndex": 2,
    "explanation": "シャリは酢などで味付けしたご飯です。",
    "translations": {
      "en": {
        "prompt": "Which seasoning is characteristic of sushi rice?",
        "choices": [
          "Miso",
          "Sesame oil",
          "Vinegar",
          "Soy sauce alone"
        ],
        "explanation": "Sushi rice is seasoned with vinegar and other ingredients.",
        "subcategory": "Sushi"
      }
    },
    "origin": "TimePalette Japan cultural and geography photo quiz",
    "sources": [
      "https://commons.wikimedia.org/wiki/File:SUSHI.jpg"
    ],
    "photoQuestion": true,
    "requiresReading": false,
    "image": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8b/SUSHI.jpg/960px-SUSHI.jpg",
      "localAsset": false,
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:SUSHI.jpg",
      "title": "SUSHI.jpg",
      "author": "Takeshi Hiramatsu",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "altJa": "寿司",
      "altEn": "Sushi",
      "stage": "question",
      "kind": "subject",
      "changes": "Resized, uncropped",
      "observationJa": "しゃしんを みて かんがえよう。",
      "observationEn": "Use the photograph and the question to choose an answer."
    }
  },
  {
    "id": "tp-japan-photo-sushi-high",
    "country": "jp",
    "domain": "lifeCulture",
    "subcategory": "寿司",
    "gradeBand": "high",
    "gradeReview": "curated",
    "prompt": "江戸時代に広まった握り寿司の特徴として適切なのは？",
    "choices": [
      "必ず長期間発酵させた",
      "主食はパンだった",
      "すべて温かい汁に入れた",
      "酢飯と魚介を組み合わせ手早く提供できた"
    ],
    "correctIndex": 3,
    "explanation": "江戸前の握り寿司は屋台などで手早く提供される料理として発展しました。",
    "translations": {
      "en": {
        "prompt": "Which feature helped nigiri sushi become popular in Edo?",
        "choices": [
          "It always required long fermentation",
          "It used bread as its staple",
          "It was always served in hot broth",
          "Vinegared rice and seafood could be served quickly"
        ],
        "explanation": "Edo-style nigiri developed as a food that could be served quickly, including at food stalls.",
        "subcategory": "Sushi"
      }
    },
    "origin": "TimePalette Japan cultural and geography photo quiz",
    "sources": [
      "https://commons.wikimedia.org/wiki/File:SUSHI.jpg"
    ],
    "photoQuestion": true,
    "requiresReading": false,
    "image": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8b/SUSHI.jpg/960px-SUSHI.jpg",
      "localAsset": false,
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:SUSHI.jpg",
      "title": "SUSHI.jpg",
      "author": "Takeshi Hiramatsu",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "altJa": "寿司",
      "altEn": "Sushi",
      "stage": "question",
      "kind": "subject",
      "changes": "Resized, uncropped",
      "observationJa": "しゃしんを みて かんがえよう。",
      "observationEn": "Use the photograph and the question to choose an answer."
    }
  },
  {
    "id": "tp-japan-photo-tea-elementary",
    "country": "jp",
    "domain": "lifeCulture",
    "subcategory": "茶道",
    "gradeBand": "elementary",
    "gradeReview": "curated",
    "prompt": "この ひとは なにを している？",
    "choices": [
      "おちゃを たてている",
      "えを かいている",
      "ほんを よんでいる",
      "うたを うたっている"
    ],
    "correctIndex": 0,
    "explanation": "さどうでは おちゃを たてて おきゃくさんを もてなします。",
    "translations": {
      "en": {
        "prompt": "What is this person doing?",
        "choices": [
          "Preparing tea",
          "Drawing a picture",
          "Reading a book",
          "Singing"
        ],
        "explanation": "In the tea ceremony, tea is prepared to welcome guests.",
        "subcategory": "Japanese tea ceremony"
      }
    },
    "origin": "TimePalette Japan cultural and geography photo quiz",
    "sources": [
      "https://commons.wikimedia.org/wiki/File:Japanese_Tea_Ceremony_(277099735).jpg"
    ],
    "photoQuestion": true,
    "requiresReading": false,
    "image": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8a/Japanese_Tea_Ceremony_(277099735).jpg/250px-Japanese_Tea_Ceremony_(277099735).jpg",
      "localAsset": false,
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Japanese_Tea_Ceremony_(277099735).jpg",
      "title": "Japanese Tea Ceremony (277099735).jpg",
      "author": "Hideyuki KAMON",
      "license": "CC BY-SA 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
      "altJa": "茶道",
      "altEn": "Japanese tea ceremony",
      "stage": "question",
      "kind": "subject",
      "changes": "Resized, uncropped",
      "observationJa": "しゃしんを みて かんがえよう。",
      "observationEn": "Use the photograph and the question to choose an answer."
    }
  },
  {
    "id": "tp-japan-photo-tea-middle",
    "country": "jp",
    "domain": "lifeCulture",
    "subcategory": "茶道",
    "gradeBand": "middle",
    "gradeReview": "curated",
    "prompt": "茶道で抹茶を混ぜるための竹の道具は？",
    "choices": [
      "しゃもじ",
      "茶筅",
      "おたま",
      "すりこぎ"
    ],
    "correctIndex": 1,
    "explanation": "茶筅（ちゃせん）は抹茶と湯を混ぜる竹製の道具です。",
    "translations": {
      "en": {
        "prompt": "What is the bamboo whisk used to mix matcha called?",
        "choices": [
          "Shamoji",
          "Chasen",
          "Ladle",
          "Pestle"
        ],
        "explanation": "A chasen is a bamboo whisk used to mix matcha and hot water.",
        "subcategory": "Japanese tea ceremony"
      }
    },
    "origin": "TimePalette Japan cultural and geography photo quiz",
    "sources": [
      "https://commons.wikimedia.org/wiki/File:Japanese_Tea_Ceremony_(277099735).jpg"
    ],
    "photoQuestion": true,
    "requiresReading": false,
    "image": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8a/Japanese_Tea_Ceremony_(277099735).jpg/250px-Japanese_Tea_Ceremony_(277099735).jpg",
      "localAsset": false,
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Japanese_Tea_Ceremony_(277099735).jpg",
      "title": "Japanese Tea Ceremony (277099735).jpg",
      "author": "Hideyuki KAMON",
      "license": "CC BY-SA 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
      "altJa": "茶道",
      "altEn": "Japanese tea ceremony",
      "stage": "question",
      "kind": "subject",
      "changes": "Resized, uncropped",
      "observationJa": "しゃしんを みて かんがえよう。",
      "observationEn": "Use the photograph and the question to choose an answer."
    }
  },
  {
    "id": "tp-japan-photo-tea-high",
    "country": "jp",
    "domain": "lifeCulture",
    "subcategory": "茶道",
    "gradeBand": "high",
    "gradeReview": "curated",
    "prompt": "茶道の「和敬清寂」のうち、相手を尊重する心に最も直接対応する字は？",
    "choices": [
      "和",
      "清",
      "敬",
      "寂"
    ],
    "correctIndex": 2,
    "explanation": "敬は互いを敬う心を表します。茶道は飲むことだけでなく人への配慮も大切にします。",
    "translations": {
      "en": {
        "prompt": "In the tea ceremony principle wa-kei-sei-jaku, which term directly expresses respect for others?",
        "choices": [
          "Wa",
          "Sei",
          "Kei",
          "Jaku"
        ],
        "explanation": "Kei means respect. The tea ceremony emphasizes consideration for others.",
        "subcategory": "Japanese tea ceremony"
      }
    },
    "origin": "TimePalette Japan cultural and geography photo quiz",
    "sources": [
      "https://commons.wikimedia.org/wiki/File:Japanese_Tea_Ceremony_(277099735).jpg"
    ],
    "photoQuestion": true,
    "requiresReading": false,
    "image": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8a/Japanese_Tea_Ceremony_(277099735).jpg/250px-Japanese_Tea_Ceremony_(277099735).jpg",
      "localAsset": false,
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Japanese_Tea_Ceremony_(277099735).jpg",
      "title": "Japanese Tea Ceremony (277099735).jpg",
      "author": "Hideyuki KAMON",
      "license": "CC BY-SA 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
      "altJa": "茶道",
      "altEn": "Japanese tea ceremony",
      "stage": "question",
      "kind": "subject",
      "changes": "Resized, uncropped",
      "observationJa": "しゃしんを みて かんがえよう。",
      "observationEn": "Use the photograph and the question to choose an answer."
    }
  },
  {
    "id": "tp-japan-photo-kimono-elementary",
    "country": "jp",
    "domain": "lifeCulture",
    "subcategory": "着物",
    "gradeBand": "elementary",
    "gradeReview": "curated",
    "prompt": "しゃしんの にほんの でんとうてきな ふくは？",
    "choices": [
      "スーツ",
      "サリー",
      "ポンチョ",
      "きもの"
    ],
    "correctIndex": 3,
    "explanation": "きものは にほんの でんとうてきな ふくです。",
    "translations": {
      "en": {
        "prompt": "What traditional Japanese clothing is shown?",
        "choices": [
          "Suit",
          "Sari",
          "Poncho",
          "Kimono"
        ],
        "explanation": "Kimono is traditional Japanese clothing.",
        "subcategory": "Kimono"
      }
    },
    "origin": "TimePalette Japan cultural and geography photo quiz",
    "sources": [
      "https://commons.wikimedia.org/wiki/File:Local_Japanese_in_their_traditional_kimono_(49494989943).jpg"
    ],
    "photoQuestion": true,
    "requiresReading": false,
    "image": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cb/Local_Japanese_in_their_traditional_kimono_(49494989943).jpg/960px-Local_Japanese_in_their_traditional_kimono_(49494989943).jpg",
      "localAsset": false,
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Local_Japanese_in_their_traditional_kimono_(49494989943).jpg",
      "title": "Local Japanese in their traditional kimono (49494989943).jpg",
      "author": "shankar s.",
      "license": "CC BY 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/2.0/",
      "altJa": "着物",
      "altEn": "Kimono",
      "stage": "question",
      "kind": "subject",
      "changes": "Resized, uncropped",
      "observationJa": "しゃしんを みて かんがえよう。",
      "observationEn": "Use the photograph and the question to choose an answer."
    }
  },
  {
    "id": "tp-japan-photo-kimono-middle",
    "country": "jp",
    "domain": "lifeCulture",
    "subcategory": "着物",
    "gradeBand": "middle",
    "gradeReview": "curated",
    "prompt": "着物の腰に巻く幅の広い布は何ですか？",
    "choices": [
      "帯",
      "足袋",
      "羽織",
      "草履"
    ],
    "correctIndex": 0,
    "explanation": "帯（おび）は着物を整えて腰に結ぶ布です。",
    "translations": {
      "en": {
        "prompt": "What is the wide sash worn around a kimono called?",
        "choices": [
          "Obi",
          "Tabi",
          "Haori",
          "Zori"
        ],
        "explanation": "An obi is a wide sash tied around the waist over a kimono.",
        "subcategory": "Kimono"
      }
    },
    "origin": "TimePalette Japan cultural and geography photo quiz",
    "sources": [
      "https://commons.wikimedia.org/wiki/File:Local_Japanese_in_their_traditional_kimono_(49494989943).jpg"
    ],
    "photoQuestion": true,
    "requiresReading": false,
    "image": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cb/Local_Japanese_in_their_traditional_kimono_(49494989943).jpg/960px-Local_Japanese_in_their_traditional_kimono_(49494989943).jpg",
      "localAsset": false,
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Local_Japanese_in_their_traditional_kimono_(49494989943).jpg",
      "title": "Local Japanese in their traditional kimono (49494989943).jpg",
      "author": "shankar s.",
      "license": "CC BY 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/2.0/",
      "altJa": "着物",
      "altEn": "Kimono",
      "stage": "question",
      "kind": "subject",
      "changes": "Resized, uncropped",
      "observationJa": "しゃしんを みて かんがえよう。",
      "observationEn": "Use the photograph and the question to choose an answer."
    }
  },
  {
    "id": "tp-japan-photo-kimono-high",
    "country": "jp",
    "domain": "lifeCulture",
    "subcategory": "着物",
    "gradeBand": "high",
    "gradeReview": "curated",
    "prompt": "着物の模様や素材を季節・行事に合わせて選ぶことは何を示していますか？",
    "choices": [
      "すべての着物が制服であること",
      "衣服と季節感や礼儀の結び付き",
      "布が必ず同じ産地であること",
      "洋服の着用が禁止されていること"
    ],
    "correctIndex": 1,
    "explanation": "季節の草花や場面に合わせた装いは、日本の服飾文化の一つの特徴です。",
    "translations": {
      "en": {
        "prompt": "What does choosing kimono patterns and fabrics to suit the season and occasion illustrate?",
        "choices": [
          "All kimono are uniforms",
          "Links between clothing, seasonality and etiquette",
          "All fabric has the same origin",
          "Western clothing is prohibited"
        ],
        "explanation": "Seasonal motifs and occasion-appropriate dress reflect aspects of Japanese clothing culture.",
        "subcategory": "Kimono"
      }
    },
    "origin": "TimePalette Japan cultural and geography photo quiz",
    "sources": [
      "https://commons.wikimedia.org/wiki/File:Local_Japanese_in_their_traditional_kimono_(49494989943).jpg"
    ],
    "photoQuestion": true,
    "requiresReading": false,
    "image": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cb/Local_Japanese_in_their_traditional_kimono_(49494989943).jpg/960px-Local_Japanese_in_their_traditional_kimono_(49494989943).jpg",
      "localAsset": false,
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Local_Japanese_in_their_traditional_kimono_(49494989943).jpg",
      "title": "Local Japanese in their traditional kimono (49494989943).jpg",
      "author": "shankar s.",
      "license": "CC BY 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/2.0/",
      "altJa": "着物",
      "altEn": "Kimono",
      "stage": "question",
      "kind": "subject",
      "changes": "Resized, uncropped",
      "observationJa": "しゃしんを みて かんがえよう。",
      "observationEn": "Use the photograph and the question to choose an answer."
    }
  },
  {
    "id": "tp-japan-photo-rail-elementary",
    "country": "jp",
    "domain": "japanConnection",
    "subcategory": "新幹線",
    "gradeBand": "elementary",
    "gradeReview": "curated",
    "prompt": "この はやい でんしゃは なに？",
    "choices": [
      "しんかんせん",
      "ろめんでんしゃ",
      "モノレール",
      "ケーブルカー"
    ],
    "correctIndex": 0,
    "explanation": "しんかんせんは おおきな まちを むすぶ こうそくてつどうです。",
    "translations": {
      "en": {
        "prompt": "What is this high-speed train called?",
        "choices": [
          "Shinkansen",
          "Tram",
          "Monorail",
          "Cable car"
        ],
        "explanation": "The Shinkansen is a high-speed railway connecting major cities.",
        "subcategory": "Shinkansen"
      }
    },
    "origin": "TimePalette Japan cultural and geography photo quiz",
    "sources": [
      "https://commons.wikimedia.org/wiki/File:JR-Central-Tokyo-STA_Shinkansen-Home_N700.jpg"
    ],
    "photoQuestion": true,
    "requiresReading": false,
    "image": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6b/JR-Central-Tokyo-STA_Shinkansen-Home_N700.jpg/960px-JR-Central-Tokyo-STA_Shinkansen-Home_N700.jpg",
      "localAsset": false,
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:JR-Central-Tokyo-STA_Shinkansen-Home_N700.jpg",
      "title": "JR-Central-Tokyo-STA Shinkansen-Home N700.jpg",
      "author": "MaedaAkihiko",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
      "altJa": "新幹線",
      "altEn": "Shinkansen",
      "stage": "question",
      "kind": "subject",
      "changes": "Resized, uncropped",
      "observationJa": "しゃしんを みて かんがえよう。",
      "observationEn": "Use the photograph and the question to choose an answer."
    }
  },
  {
    "id": "tp-japan-photo-rail-middle",
    "country": "jp",
    "domain": "japanConnection",
    "subcategory": "新幹線",
    "gradeBand": "middle",
    "gradeReview": "curated",
    "prompt": "1964年に開業した東海道新幹線はどの都市間を結びましたか？",
    "choices": [
      "東京・仙台",
      "東京・新大阪",
      "新大阪・博多",
      "上野・新潟"
    ],
    "correctIndex": 1,
    "explanation": "東海道新幹線は東京と新大阪を結んで開業しました。",
    "translations": {
      "en": {
        "prompt": "Which cities did the Tokaido Shinkansen connect when it opened in 1964?",
        "choices": [
          "Tokyo and Sendai",
          "Tokyo and Shin-Osaka",
          "Shin-Osaka and Hakata",
          "Ueno and Niigata"
        ],
        "explanation": "The Tokaido Shinkansen opened between Tokyo and Shin-Osaka.",
        "subcategory": "Shinkansen"
      }
    },
    "origin": "TimePalette Japan cultural and geography photo quiz",
    "sources": [
      "https://commons.wikimedia.org/wiki/File:JR-Central-Tokyo-STA_Shinkansen-Home_N700.jpg"
    ],
    "photoQuestion": true,
    "requiresReading": false,
    "image": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6b/JR-Central-Tokyo-STA_Shinkansen-Home_N700.jpg/960px-JR-Central-Tokyo-STA_Shinkansen-Home_N700.jpg",
      "localAsset": false,
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:JR-Central-Tokyo-STA_Shinkansen-Home_N700.jpg",
      "title": "JR-Central-Tokyo-STA Shinkansen-Home N700.jpg",
      "author": "MaedaAkihiko",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
      "altJa": "新幹線",
      "altEn": "Shinkansen",
      "stage": "question",
      "kind": "subject",
      "changes": "Resized, uncropped",
      "observationJa": "しゃしんを みて かんがえよう。",
      "observationEn": "Use the photograph and the question to choose an answer."
    }
  },
  {
    "id": "tp-japan-photo-rail-high",
    "country": "jp",
    "domain": "japanConnection",
    "subcategory": "新幹線",
    "gradeBand": "high",
    "gradeReview": "curated",
    "prompt": "新幹線の高速走行を支える専用線の特徴として適切なのは？",
    "choices": [
      "道路と同じ車線を走る",
      "踏切を増やす",
      "一般道路との平面交差を避ける",
      "駅ごとに軌間を変える"
    ],
    "correctIndex": 2,
    "explanation": "東海道新幹線は道路との平面交差を避けた専用の高速鉄道路線です。",
    "translations": {
      "en": {
        "prompt": "Which feature of dedicated Shinkansen tracks supports high-speed operation?",
        "choices": [
          "Sharing road lanes",
          "Adding level crossings",
          "Avoiding at-grade crossings with roads",
          "Changing track gauge at each station"
        ],
        "explanation": "Dedicated Tokaido Shinkansen tracks avoid at-grade road crossings.",
        "subcategory": "Shinkansen"
      }
    },
    "origin": "TimePalette Japan cultural and geography photo quiz",
    "sources": [
      "https://commons.wikimedia.org/wiki/File:JR-Central-Tokyo-STA_Shinkansen-Home_N700.jpg"
    ],
    "photoQuestion": true,
    "requiresReading": false,
    "image": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6b/JR-Central-Tokyo-STA_Shinkansen-Home_N700.jpg/960px-JR-Central-Tokyo-STA_Shinkansen-Home_N700.jpg",
      "localAsset": false,
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:JR-Central-Tokyo-STA_Shinkansen-Home_N700.jpg",
      "title": "JR-Central-Tokyo-STA Shinkansen-Home N700.jpg",
      "author": "MaedaAkihiko",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
      "altJa": "新幹線",
      "altEn": "Shinkansen",
      "stage": "question",
      "kind": "subject",
      "changes": "Resized, uncropped",
      "observationJa": "しゃしんを みて かんがえよう。",
      "observationEn": "Use the photograph and the question to choose an answer."
    }
  },
  {
    "id": "tp-japan-photo-peace-elementary",
    "country": "jp",
    "domain": "thinkConnect",
    "subcategory": "原爆ドーム",
    "gradeBand": "elementary",
    "gradeReview": "curated",
    "prompt": "この たてものを のこしている おもな りゆうは？",
    "choices": [
      "おまつりの ため",
      "へいわの たいせつさを つたえるため",
      "しょくじを するため",
      "でんしゃに のるため"
    ],
    "correctIndex": 1,
    "explanation": "げんばくドームは せんそうの ひがいと へいわの たいせつさを つたえます。",
    "translations": {
      "en": {
        "prompt": "Why is this building preserved?",
        "choices": [
          "To hold festivals",
          "To teach the importance of peace",
          "To serve meals",
          "To board trains"
        ],
        "explanation": "The Atomic Bomb Dome reminds people of wartime suffering and the importance of peace.",
        "subcategory": "Hiroshima Peace Memorial"
      }
    },
    "origin": "TimePalette Japan cultural and geography photo quiz",
    "sources": [
      "https://commons.wikimedia.org/wiki/File:Hiroshima_Peace_Memorial_(Genbaku_Dome),_Japan.jpg"
    ],
    "photoQuestion": true,
    "requiresReading": false,
    "image": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c6/Hiroshima_Peace_Memorial_(Genbaku_Dome),_Japan.jpg/960px-Hiroshima_Peace_Memorial_(Genbaku_Dome),_Japan.jpg",
      "localAsset": false,
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Hiroshima_Peace_Memorial_(Genbaku_Dome),_Japan.jpg",
      "title": "Hiroshima Peace Memorial (Genbaku Dome), Japan.jpg",
      "author": "Uhooep",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
      "altJa": "原爆ドーム",
      "altEn": "Hiroshima Peace Memorial",
      "stage": "question",
      "kind": "subject",
      "changes": "Resized, uncropped",
      "observationJa": "しゃしんを みて かんがえよう。",
      "observationEn": "Use the photograph and the question to choose an answer."
    }
  },
  {
    "id": "tp-japan-photo-peace-middle",
    "country": "jp",
    "domain": "thinkConnect",
    "subcategory": "原爆ドーム",
    "gradeBand": "middle",
    "gradeReview": "curated",
    "prompt": "原爆ドームはどの都市にありますか？",
    "choices": [
      "長崎市",
      "神戸市",
      "広島市",
      "福岡市"
    ],
    "correctIndex": 2,
    "explanation": "原爆ドームは広島市の平和記念公園付近にあります。",
    "translations": {
      "en": {
        "prompt": "In which city is the Atomic Bomb Dome?",
        "choices": [
          "Nagasaki",
          "Kobe",
          "Hiroshima",
          "Fukuoka"
        ],
        "explanation": "The Atomic Bomb Dome is near Hiroshima Peace Memorial Park.",
        "subcategory": "Hiroshima Peace Memorial"
      }
    },
    "origin": "TimePalette Japan cultural and geography photo quiz",
    "sources": [
      "https://commons.wikimedia.org/wiki/File:Hiroshima_Peace_Memorial_(Genbaku_Dome),_Japan.jpg"
    ],
    "photoQuestion": true,
    "requiresReading": false,
    "image": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c6/Hiroshima_Peace_Memorial_(Genbaku_Dome),_Japan.jpg/960px-Hiroshima_Peace_Memorial_(Genbaku_Dome),_Japan.jpg",
      "localAsset": false,
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Hiroshima_Peace_Memorial_(Genbaku_Dome),_Japan.jpg",
      "title": "Hiroshima Peace Memorial (Genbaku Dome), Japan.jpg",
      "author": "Uhooep",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
      "altJa": "原爆ドーム",
      "altEn": "Hiroshima Peace Memorial",
      "stage": "question",
      "kind": "subject",
      "changes": "Resized, uncropped",
      "observationJa": "しゃしんを みて かんがえよう。",
      "observationEn": "Use the photograph and the question to choose an answer."
    }
  },
  {
    "id": "tp-japan-photo-peace-high",
    "country": "jp",
    "domain": "thinkConnect",
    "subcategory": "原爆ドーム",
    "gradeBand": "high",
    "gradeReview": "curated",
    "prompt": "原爆ドームの保存を通じて国際社会に伝える意義は？",
    "choices": [
      "被害の記憶を消す",
      "軍備拡大を祝う",
      "観光だけを目的とする",
      "被害の記憶を継承し核兵器廃絶と平和について考える"
    ],
    "correctIndex": 3,
    "explanation": "被爆の記憶を次世代へ伝え、核兵器のない平和な世界について考える契機となります。",
    "translations": {
      "en": {
        "prompt": "What is an international purpose of preserving the Atomic Bomb Dome?",
        "choices": [
          "Erasing memories of harm",
          "Celebrating military expansion",
          "Promoting tourism alone",
          "Preserving memory and encouraging reflection on nuclear disarmament and peace"
        ],
        "explanation": "It preserves the memory of the bombing and encourages reflection on peace and nuclear disarmament.",
        "subcategory": "Hiroshima Peace Memorial"
      }
    },
    "origin": "TimePalette Japan cultural and geography photo quiz",
    "sources": [
      "https://commons.wikimedia.org/wiki/File:Hiroshima_Peace_Memorial_(Genbaku_Dome),_Japan.jpg"
    ],
    "photoQuestion": true,
    "requiresReading": false,
    "image": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c6/Hiroshima_Peace_Memorial_(Genbaku_Dome),_Japan.jpg/960px-Hiroshima_Peace_Memorial_(Genbaku_Dome),_Japan.jpg",
      "localAsset": false,
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Hiroshima_Peace_Memorial_(Genbaku_Dome),_Japan.jpg",
      "title": "Hiroshima Peace Memorial (Genbaku Dome), Japan.jpg",
      "author": "Uhooep",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
      "altJa": "原爆ドーム",
      "altEn": "Hiroshima Peace Memorial",
      "stage": "question",
      "kind": "subject",
      "changes": "Resized, uncropped",
      "observationJa": "しゃしんを みて かんがえよう。",
      "observationEn": "Use the photograph and the question to choose an answer."
    }
  },
  {
    "id": "tp-japan-photo-sakura-elementary",
    "country": "jp",
    "domain": "lifeCulture",
    "subcategory": "桜・花見",
    "gradeBand": "elementary",
    "gradeReview": "curated",
    "prompt": "この はなが さく きせつは いつ？",
    "choices": [
      "はる",
      "なつ",
      "あき",
      "ふゆ"
    ],
    "correctIndex": 0,
    "explanation": "さくらは にほんの おおくの ちいきで はるに さきます。",
    "translations": {
      "en": {
        "prompt": "In which season do these flowers usually bloom in much of Japan?",
        "choices": [
          "Spring",
          "Summer",
          "Autumn",
          "Winter"
        ],
        "explanation": "Cherry blossoms bloom in spring in much of Japan.",
        "subcategory": "Cherry blossoms"
      }
    },
    "origin": "TimePalette Japan cultural and geography photo quiz",
    "sources": [
      "https://commons.wikimedia.org/wiki/File:Hanami_at_Kasuga_Park,_Fukuoka_Prefecture;_April_2017_(49).jpg"
    ],
    "photoQuestion": true,
    "requiresReading": false,
    "image": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6b/Hanami_at_Kasuga_Park,_Fukuoka_Prefecture;_April_2017_(49).jpg/960px-Hanami_at_Kasuga_Park,_Fukuoka_Prefecture;_April_2017_(49).jpg",
      "localAsset": false,
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Hanami_at_Kasuga_Park,_Fukuoka_Prefecture;_April_2017_(49).jpg",
      "title": "Hanami at Kasuga Park, Fukuoka Prefecture; April 2017 (49).jpg",
      "author": "yuki5287",
      "license": "CC BY 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/2.0/",
      "altJa": "桜・花見",
      "altEn": "Cherry blossoms",
      "stage": "question",
      "kind": "subject",
      "changes": "Resized, uncropped",
      "observationJa": "しゃしんを みて かんがえよう。",
      "observationEn": "Use the photograph and the question to choose an answer."
    }
  },
  {
    "id": "tp-japan-photo-sakura-middle",
    "country": "jp",
    "domain": "lifeCulture",
    "subcategory": "桜・花見",
    "gradeBand": "middle",
    "gradeReview": "curated",
    "prompt": "桜などの花を眺めて楽しむ日本の風習は？",
    "choices": [
      "月見",
      "花見",
      "豆まき",
      "七夕"
    ],
    "correctIndex": 1,
    "explanation": "花見は春に桜などの花を眺めて楽しむ風習です。",
    "translations": {
      "en": {
        "prompt": "What is the Japanese custom of enjoying blossoms called?",
        "choices": [
          "Tsukimi",
          "Hanami",
          "Mamemaki",
          "Tanabata"
        ],
        "explanation": "Hanami is the custom of enjoying blossoms such as cherry blossoms.",
        "subcategory": "Cherry blossoms"
      }
    },
    "origin": "TimePalette Japan cultural and geography photo quiz",
    "sources": [
      "https://commons.wikimedia.org/wiki/File:Hanami_at_Kasuga_Park,_Fukuoka_Prefecture;_April_2017_(49).jpg"
    ],
    "photoQuestion": true,
    "requiresReading": false,
    "image": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6b/Hanami_at_Kasuga_Park,_Fukuoka_Prefecture;_April_2017_(49).jpg/960px-Hanami_at_Kasuga_Park,_Fukuoka_Prefecture;_April_2017_(49).jpg",
      "localAsset": false,
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Hanami_at_Kasuga_Park,_Fukuoka_Prefecture;_April_2017_(49).jpg",
      "title": "Hanami at Kasuga Park, Fukuoka Prefecture; April 2017 (49).jpg",
      "author": "yuki5287",
      "license": "CC BY 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/2.0/",
      "altJa": "桜・花見",
      "altEn": "Cherry blossoms",
      "stage": "question",
      "kind": "subject",
      "changes": "Resized, uncropped",
      "observationJa": "しゃしんを みて かんがえよう。",
      "observationEn": "Use the photograph and the question to choose an answer."
    }
  },
  {
    "id": "tp-japan-photo-sakura-high",
    "country": "jp",
    "domain": "lifeCulture",
    "subcategory": "桜・花見",
    "gradeBand": "high",
    "gradeReview": "curated",
    "prompt": "日本で桜の開花時期が地域によって違う主な理由は？",
    "choices": [
      "すべての地域で同じ日を選ぶため",
      "経度だけで決まるため",
      "気温や品種などの条件が異なるため",
      "時差が数時間あるため"
    ],
    "correctIndex": 2,
    "explanation": "気温の推移や桜の品種などによって開花時期は異なります。",
    "translations": {
      "en": {
        "prompt": "Why do cherry blossom dates vary across Japan?",
        "choices": [
          "All regions select one common date",
          "Longitude alone determines them",
          "Temperatures and varieties differ",
          "There are several hours of domestic time difference"
        ],
        "explanation": "Blooming dates vary with temperature patterns and cherry varieties.",
        "subcategory": "Cherry blossoms"
      }
    },
    "origin": "TimePalette Japan cultural and geography photo quiz",
    "sources": [
      "https://commons.wikimedia.org/wiki/File:Hanami_at_Kasuga_Park,_Fukuoka_Prefecture;_April_2017_(49).jpg"
    ],
    "photoQuestion": true,
    "requiresReading": false,
    "image": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6b/Hanami_at_Kasuga_Park,_Fukuoka_Prefecture;_April_2017_(49).jpg/960px-Hanami_at_Kasuga_Park,_Fukuoka_Prefecture;_April_2017_(49).jpg",
      "localAsset": false,
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Hanami_at_Kasuga_Park,_Fukuoka_Prefecture;_April_2017_(49).jpg",
      "title": "Hanami at Kasuga Park, Fukuoka Prefecture; April 2017 (49).jpg",
      "author": "yuki5287",
      "license": "CC BY 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/2.0/",
      "altJa": "桜・花見",
      "altEn": "Cherry blossoms",
      "stage": "question",
      "kind": "subject",
      "changes": "Resized, uncropped",
      "observationJa": "しゃしんを みて かんがえよう。",
      "observationEn": "Use the photograph and the question to choose an answer."
    }
  },
  {
    "id": "tp-japan-photo-okinawa-elementary",
    "country": "jp",
    "domain": "place",
    "subcategory": "沖縄のサンゴ礁",
    "gradeBand": "elementary",
    "gradeReview": "curated",
    "prompt": "この あたたかい うみが みられる にほんの けんは？",
    "choices": [
      "あおもりけん",
      "おきなわけん",
      "とちぎけん",
      "ながのけん"
    ],
    "correctIndex": 1,
    "explanation": "おきなわけんには あたたかい うみと サンゴしょうが あります。",
    "translations": {
      "en": {
        "prompt": "Which Japanese prefecture is known for warm seas like this?",
        "choices": [
          "Aomori",
          "Okinawa",
          "Tochigi",
          "Nagano"
        ],
        "explanation": "Okinawa has warm seas and coral reefs.",
        "subcategory": "Coral reefs of Okinawa"
      }
    },
    "origin": "TimePalette Japan cultural and geography photo quiz",
    "sources": [
      "https://commons.wikimedia.org/wiki/File:Coral_reef_of_Tonaki_Island_202407.jpg"
    ],
    "photoQuestion": true,
    "requiresReading": false,
    "image": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b2/Coral_reef_of_Tonaki_Island_202407.jpg/960px-Coral_reef_of_Tonaki_Island_202407.jpg",
      "localAsset": false,
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Coral_reef_of_Tonaki_Island_202407.jpg",
      "title": "Coral reef of Tonaki Island 202407.jpg",
      "author": "Kugel~commonswiki",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
      "altJa": "沖縄のサンゴ礁",
      "altEn": "Coral reefs of Okinawa",
      "stage": "question",
      "kind": "subject",
      "changes": "Resized, uncropped",
      "observationJa": "しゃしんを みて かんがえよう。",
      "observationEn": "Use the photograph and the question to choose an answer."
    }
  },
  {
    "id": "tp-japan-photo-okinawa-middle",
    "country": "jp",
    "domain": "place",
    "subcategory": "沖縄のサンゴ礁",
    "gradeBand": "middle",
    "gradeReview": "curated",
    "prompt": "沖縄の島々にサンゴ礁が発達しやすい条件は？",
    "choices": [
      "一年中凍る海",
      "深い淡水湖",
      "暖かく光が届く浅い海",
      "砂漠の地下水"
    ],
    "correctIndex": 2,
    "explanation": "多くの造礁サンゴは暖かく日光の届く浅い海で育ちます。",
    "translations": {
      "en": {
        "prompt": "Which conditions favor coral reefs around Okinawa?",
        "choices": [
          "Seas frozen year-round",
          "Deep freshwater lakes",
          "Warm, shallow, sunlit seas",
          "Underground desert water"
        ],
        "explanation": "Many reef-building corals thrive in warm, shallow seas with sunlight.",
        "subcategory": "Coral reefs of Okinawa"
      }
    },
    "origin": "TimePalette Japan cultural and geography photo quiz",
    "sources": [
      "https://commons.wikimedia.org/wiki/File:Coral_reef_of_Tonaki_Island_202407.jpg"
    ],
    "photoQuestion": true,
    "requiresReading": false,
    "image": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b2/Coral_reef_of_Tonaki_Island_202407.jpg/960px-Coral_reef_of_Tonaki_Island_202407.jpg",
      "localAsset": false,
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Coral_reef_of_Tonaki_Island_202407.jpg",
      "title": "Coral reef of Tonaki Island 202407.jpg",
      "author": "Kugel~commonswiki",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
      "altJa": "沖縄のサンゴ礁",
      "altEn": "Coral reefs of Okinawa",
      "stage": "question",
      "kind": "subject",
      "changes": "Resized, uncropped",
      "observationJa": "しゃしんを みて かんがえよう。",
      "observationEn": "Use the photograph and the question to choose an answer."
    }
  },
  {
    "id": "tp-japan-photo-okinawa-high",
    "country": "jp",
    "domain": "place",
    "subcategory": "沖縄のサンゴ礁",
    "gradeBand": "high",
    "gradeReview": "curated",
    "prompt": "沖縄のサンゴ礁を守るために有効な行動は？",
    "choices": [
      "サンゴを踏む",
      "海にごみを捨てる",
      "海水温上昇を促す",
      "海への汚染流出を減らしサンゴに触れない"
    ],
    "correctIndex": 3,
    "explanation": "陸からの汚染流出を減らし、サンゴを傷つけないことは保全に役立ちます。",
    "translations": {
      "en": {
        "prompt": "Which action helps protect Okinawa's coral reefs?",
        "choices": [
          "Stepping on coral",
          "Throwing rubbish into the sea",
          "Encouraging ocean warming",
          "Reducing pollution runoff and avoiding contact with coral"
        ],
        "explanation": "Reducing pollution runoff and avoiding physical damage help conserve reefs.",
        "subcategory": "Coral reefs of Okinawa"
      }
    },
    "origin": "TimePalette Japan cultural and geography photo quiz",
    "sources": [
      "https://commons.wikimedia.org/wiki/File:Coral_reef_of_Tonaki_Island_202407.jpg"
    ],
    "photoQuestion": true,
    "requiresReading": false,
    "image": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b2/Coral_reef_of_Tonaki_Island_202407.jpg/960px-Coral_reef_of_Tonaki_Island_202407.jpg",
      "localAsset": false,
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Coral_reef_of_Tonaki_Island_202407.jpg",
      "title": "Coral reef of Tonaki Island 202407.jpg",
      "author": "Kugel~commonswiki",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
      "altJa": "沖縄のサンゴ礁",
      "altEn": "Coral reefs of Okinawa",
      "stage": "question",
      "kind": "subject",
      "changes": "Resized, uncropped",
      "observationJa": "しゃしんを みて かんがえよう。",
      "observationEn": "Use the photograph and the question to choose an answer."
    }
  }
];

// Replace the legacy Japan game pool only; other countries and source archives remain untouched.
export function replaceJapanGameQuestions(bank, available=JAPAN_PHOTO_QUESTIONS){
 return [...bank.filter(q=>q.country!=='jp'),...available];
}

// Preload once per URL before including questions; no unrelated photo substitutions.
let pendingJapanPhotos;
export function loadJapanPhotoQuestions(){
 if(typeof Image==='undefined')return Promise.resolve(JAPAN_PHOTO_QUESTIONS);
 if(!pendingJapanPhotos)pendingJapanPhotos=loadAvailableJapanPhotos().catch(()=>{pendingJapanPhotos=null;return [];});
 return pendingJapanPhotos;
}
async function loadAvailableJapanPhotos(){
 const regional=await loadPrefecturePhotoQuestions().catch(()=>[]);
 const candidates=[...JAPAN_PHOTO_QUESTIONS,...regional];
 const photos=[...new Map(candidates.map(q=>[q.image.url,q.image])).values()];
 const checks=await Promise.all(photos.map(photo=>new Promise(resolve=>{
  const image=new Image(); let finished=false;
  const finish=ok=>{if(finished)return;finished=true;clearTimeout(timer);image.onload=null;image.onerror=null;resolve([photo.url,ok]);};
  const timer=setTimeout(()=>finish(false),8000);
  image.referrerPolicy='no-referrer';image.onload=()=>finish(image.naturalWidth>0);image.onerror=()=>finish(false);
  image.src=photo.localAsset?import.meta.env.BASE_URL+photo.url.slice(1):photo.url;
 })));
 const loaded=new Set(checks.filter(([,ok])=>ok).map(([url])=>url));
 return candidates.filter(q=>loaded.has(q.image.url));
}
