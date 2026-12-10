// Approved TimePalette world-culture character collection.
export const MASCOTS = [
  {
    "id": "piratto",
    "label": "ピラット"
  },
  {
    "id": "sakuran",
    "label": "サクラン"
  },
  {
    "id": "romano",
    "label": "ロマーノ"
  },
  {
    "id": "machu",
    "label": "マチュ"
  },
  {
    "id": "kareen",
    "label": "カリーン"
  },
  {
    "id": "sagrada",
    "label": "サグラダくん"
  },
  {
    "id": "aurora",
    "label": "オーロラ"
  },
  {
    "id": "burger",
    "label": "バーガーJr."
  },
  {
    "id": "santorini",
    "label": "サントリーニ"
  },
  {
    "id": "tantan",
    "label": "タンタン"
  },
  {
    "id": "safari",
    "label": "サファリくん"
  },
  {
    "id": "globie",
    "label": "グロービー"
  },
  {
    "id": "mayan",
    "label": "マヤン"
  },
  {
    "id": "moai",
    "label": "モアイくん",
    "size": 200
  },
  {
    "id": "gyeongbok",
    "label": "キョンポク",
    "size": 222
  },
  {
    "id": "bolicchi",
    "label": "ボリっち",
    "size": 168
  },
  {
    "id": "neparun",
    "label": "ネパるん",
    "size": 226
  },
  {
    "id": "iceko",
    "label": "アイス子",
    "size": 200
  },
  {
    "id": "samba",
    "label": "サンバくん",
    "size": 204
  },
  {
    "id": "maple",
    "label": "メープル",
    "size": 184
  },
  {
    "id": "ayasu",
    "label": "アヤス",
    "size": 236
  },
  {
    "id": "uyunin",
    "label": "ウユニん",
    "size": 236
  },
  {
    "id": "fjord",
    "label": "フィヨルド",
    "size": 184
  },
  {
    "id": "spicy",
    "label": "スパイシー",
    "size": 240
  }
];
// Previously saved presets and older relay clients remain readable.
export const LEGACY_MASCOTS = {panda:'piratto',cat:'sakuran',rabbit:'romano',penguin:'machu',fox:'kareen',bear:'sagrada',koala:'aurora',lion:'burger'};
export const validMascotId = id => typeof id === 'string' && (MASCOTS.some(m=>m.id===id)||Object.hasOwn(LEGACY_MASCOTS,id));
export const mascotFor = (id,index=0) => MASCOTS.find(m=>m.id===(Object.hasOwn(LEGACY_MASCOTS,id)?LEGACY_MASCOTS[id]:id)) || MASCOTS[((Number.isInteger(index)?index:0)%MASCOTS.length+MASCOTS.length)%MASCOTS.length];
