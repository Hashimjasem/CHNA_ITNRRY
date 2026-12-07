/* ============================================================
   config.js — settings that are NOT the itinerary
   ------------------------------------------------------------
   The itinerary itself lives in itinerary.txt (plain text).
   This file holds city names and the "Close by" picks.
   ============================================================ */

const CITY_CN = { shenzhen:"深圳", guangzhou:"广州", hongkong:"" };

/* ---------- Close by: PRELOADED picks per area ----------
   cat = halal | matcha | dessert | seven
   q   = Amap query (mainland)  ·  gm = Google Maps query (Hong Kong) */
const AREA_BY_DATE = {
  "2026-12-07":"luohu",
  "2026-12-08":"futian",
  "2026-12-09":"nanshan",
  "2026-12-10":"hk",
  "2026-12-11":"hk",
  "2026-12-12":"luohu",
  "2026-12-13":"luohu",
  "2026-12-14":"gz-haizhu",
  "2026-12-15":"transit",
  "2026-12-16":"perth"
};
const AREA_LABEL = {
  luohu:"Luohu", futian:"Futian", nanshan:"Nanshan · OCT", guangming:"Guangming",
  hk:"Hong Kong", "gz-liwan":"Guangzhou · Liwan", "gz-haizhu":"Guangzhou · Haizhu",
  transit:"Changi · transit", perth:"Perth"
};
const CAT_LABEL = { halal:"Halal food", matcha:"Matcha", dessert:"Dessert", seven:"7-Eleven" };

/* Target bedtime shown on the Home sleep card (24h, local) */
const SLEEP = { bed: "23:00" };

const NEARBY = {
  luohu: [
    {cat:"halal",   name:"Zhongfa Yuan Halal (Chunfeng Rd)", q:"中发源清真餐厅 春风路", c:"shenzhen"},
    {cat:"matcha",  name:"90 Ye Matcha · Luohu MixC",        q:"九十叶 抹茶专门店 万象城", c:"shenzhen"},
    {cat:"dessert", name:"Yu Jin Fang HK dessert (Dongmen)", q:"芋金坊港式甜品店 东门", c:"shenzhen"},
    {cat:"seven",   name:"7-Eleven · Dongmen South Rd",      q:"7-11便利店 东门南路3047号", c:"shenzhen"}
  ],
  futian: [
    {cat:"halal",   name:"Yemen Arab Halal (Huaqiangbei)",   q:"中东也门阿拉伯餐厅 华强北", c:"shenzhen"},
    {cat:"matcha",  name:"Matcha Laboratory · Wongtee Plaza",q:"抹茶实验室 皇庭广场", c:"shenzhen"},
    {cat:"dessert", name:"Hedeji Shunde double-skin milk",   q:"合德记顺德双皮奶 华强北店", c:"shenzhen"},
    {cat:"seven",   name:"7-Eleven · Huaqiangbei",           q:"7-11便利店 华强北电子科技大厦", c:"shenzhen"}
  ],
  nanshan: [
    {cat:"halal",   name:"Doors Lounge · Sea World",         q:"Doors Lounge 海上世界", c:"shenzhen"},
    {cat:"matcha",  name:"luutosa cafe & tea · Nantou",      q:"鹿兔山 南头古城", c:"shenzhen"},
    {cat:"dessert", name:"Bin Ma Sweet Soup · Nantou",       q:"彬妈糖水 南头古城", c:"shenzhen"},
    {cat:"seven",   name:"7-Eleven · Baishizhou",            q:"7-11便利店 白石洲村西一坊32号", c:"shenzhen"}
  ],
  guangming: [
    {cat:"halal",   name:"Muslim Lanzhou noodles · Changzhen", q:"清真兰州拉面 长圳", c:"shenzhen"},
    {cat:"matcha",  name:"BEN CAFE · Shiyi Lane",            q:"本咖啡 十一巷店 长圳", c:"shenzhen"},
    {cat:"dessert", name:"Shanlaoye Xiji sweet soup",        q:"汕佬爷囍记糖水铺 长圳", c:"shenzhen"},
    {cat:"seven",   name:"7-Eleven · Guangming Ave stn",     q:"7-ELEVEN 光明大街站", c:"shenzhen"}
  ],
  hk: [
    {cat:"halal",   name:"Bushra · TST Centre, Mody Rd",     gm:"Bushra Tsim Sha Tsui Centre 66 Mody Road"},
    {cat:"matcha",  name:"THE MATCHA TOKYO · K11",           gm:"THE MATCHA TOKYO K11 Art Mall Tsim Sha Tsui"},
    {cat:"dessert", name:"Sweet House 糖堂 · Mong Kok",       gm:"Sweet House Tong Tong Mong Kok Hak Po Street"},
    {cat:"seven",   name:"7-Eleven · 80 Nathan Rd, TST",     gm:"7-Eleven 80 Nathan Road Tsim Sha Tsui"}
  ],
  "gz-liwan": [
    {cat:"halal",   name:"Otantik Halal · Liwan",            q:"Otantik 欧坦餐厅 荔湾", c:"guangzhou"},
    {cat:"matcha",  name:"C.HERE@ cafe · Yongqing Fang",     q:"C.HERE 在此咖啡 永庆坊", c:"guangzhou"},
    {cat:"dessert", name:"Nanxin milk dessert · Dìshífǔ Rd", q:"南信牛奶甜品专家 第十甫路", c:"guangzhou"},
    {cat:"seven",   name:"7-Eleven · Liwan Rd",              q:"7-11便利店 荔湾路 102号", c:"guangzhou"}
  ],
  "gz-haizhu": [
    {cat:"halal",   name:"Halal Lanzhou noodles · Zhongda",  q:"正宗兰州牛肉拉面 中大店 新港西路84号", c:"guangzhou"},
    {cat:"matcha",  name:"Blankcafe · Chigang",              q:"留白咖啡 Blankcafe 赤岗", c:"guangzhou"},
    {cat:"dessert", name:"Fenfang dessert · Tongfu E Rd",    q:"芬芳甜品 同福东路619号", c:"guangzhou"},
    {cat:"seven",   name:"7-Eleven · Xingang West Rd 40",    q:"7-11便利店 新港西路40号", c:"guangzhou"}
  ]
};

/* ---------- Amap JS API (Web端) — used ONLY by the Scan tab ----------
   Public by design: this key is meant to live in the page, and the
   Amap console locks it to hashimjasem.github.io. The Web服务 key
   used for build-time geocoding is a different key and must never
   appear here. */
const AMAP_JS = {
  key:      "d4f3422dc9c42563b6c4e984150dab1c",
  security: "98876e8387386172949043c0336fdca2"
};
