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
  "2026-12-07":"luohu",  "2026-12-08":"futian", "2026-12-09":"hk",
  "2026-12-10":"nanshan","2026-12-11":"guangming","2026-12-12":"hk",
  "2026-12-13":"luohu",  "2026-12-14":"gz-haizhu","2026-12-15":"gz-liwan"
};
const AREA_LABEL = {
  luohu:"Luohu", futian:"Futian", nanshan:"Nanshan · OCT", guangming:"Guangming",
  hk:"Hong Kong", "gz-liwan":"Guangzhou · Liwan", "gz-haizhu":"Guangzhou · Haizhu"
};
const CAT_LABEL = { halal:"Halal food", matcha:"Matcha", dessert:"Dessert", seven:"7-Eleven" };

const NEARBY = {
  luohu: [
    {cat:"halal", name:"Shenzhen Muslim Hotel Restaurant", q:"穆斯林宾馆清真餐厅", c:"shenzhen"}
  ],
  futian: [
    {cat:"halal", name:"Shangmeilin halal cluster", q:"上梅林清真餐厅", c:"shenzhen"}
  ],
  nanshan: [
    {cat:"halal", name:"1001 Western Region · OCT Harbour", q:"欢乐海岸", c:"shenzhen"}
  ],
  guangming: [
    {cat:"halal", name:"Halal dim sum · N-power Park L4", q:"光明N次方公园", c:"shenzhen"}
  ],
  hk: [],
  "gz-liwan": [
    {cat:"halal", name:"Huimin Restaurant (halal Cantonese)", q:"回民饭店 光塔路", c:"guangzhou"}
  ],
  "gz-haizhu": []
};
