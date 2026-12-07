/* ============================================================
   data.js — CONTENT ONLY
   ------------------------------------------------------------
   This is the itinerary. Edit here for content; it has nothing
   to do with how the app looks.

   Each stop:
     d     date, "YYYY-MM-DD"
     t     start time, "HH:MM" (24h, local China time)
     title heading
     place short location line
     note  optional detail line
     q     hidden Chinese map query (drives the Amap link + Copy name)
     gm    Google Maps query instead of Amap (used for Hong Kong)
     c     city key for Amap (shenzhen | guangzhou)
     tag   optional badge: halal | hk | tbc | train

   Day headings -> DAY_LABEL below.
   ============================================================ */

const CITY_CN = { shenzhen:"深圳", guangzhou:"广州", hongkong:"" };

/* ---------- Close by: PRELOADED picks per area (no live location) ----------
   cat  = halal | matcha | dessert | seven
   q    = Amap query (mainland)  ·  gm = Google Maps query (Hong Kong)
   Edit the lists under NEARBY to change what shows for each area. */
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

const ITEMS = [
  // ---- Mon 7 Dec : arrive Shenzhen
  {d:"2026-12-07",t:"14:00",title:"Check out — Guangzhou hotel",place:"Guangzhou",note:"Head to a mainline station (Guangzhou East / Guangzhou Station)."},
  {d:"2026-12-07",t:"14:30",title:"Train to Shenzhen (Luohu)",place:"Guangzhou → Shenzhen",note:"Intercity, ¥72, ~57–87 min. Passport is your ticket; use the staffed gate lane.",q:"深圳站",c:"shenzhen",tag:"train"},
  {d:"2026-12-07",t:"16:15",title:"Arrive Shenzhen — Didi to hotel",place:"Shenzhen Station (Luohu) → Sungang",note:"~5 km, 10–15 min. Follow signs to the ride-hailing pickup zone.",q:"深圳站",c:"shenzhen"},
  {d:"2026-12-07",t:"17:00",title:"Check in — drop bags",place:"Zhongmin Shidai Plaza A, Sungang East Rd, Luohu",note:"Nearest metro: Yuanling (Line 9), Exit D — ~3 min walk.",q:"中民时代广场",c:"shenzhen"},
  {d:"2026-12-07",t:"18:30",title:"Dinner — Shenzhen Muslim Hotel Restaurant",place:"Wenjin Rd, Luohu",note:"Halal. ~¥150–260 for two. Line 9 from Yuanling → Wenjin.",q:"穆斯林宾馆清真餐厅",c:"shenzhen",tag:"halal"},
  {d:"2026-12-07",t:"20:00",title:"Dongmen pedestrian street (stroll)",place:"Dongmen, Luohu",note:"1.3 km from hotel — walkable, no Didi needed.",q:"东门步行街",c:"shenzhen"},

  // ---- Tue 8 Dec : Futian
  {d:"2026-12-08",t:"09:30",title:"Huaqiangbei electronics market",place:"Futian",note:"GPU repair drop-off here — expect ¥150–700, done same/next day.",q:"华强北",c:"shenzhen"},
  {d:"2026-12-08",t:"12:30",title:"Lunch — halal (Futian)",place:"Meilin / Huaqiangbei cluster",note:"e.g. SULTAN (Pakistani) or the Meilin cluster. Pick up the GPU if ready.",q:"上梅林",c:"shenzhen",tag:"halal"},
  {d:"2026-12-08",t:"14:00",title:"One Avenue mall",place:"Futian",q:"卓悦中心",c:"shenzhen"},
  {d:"2026-12-08",t:"16:00",title:"Book City (bookstore)",place:"Futian",note:"Shenzhen Book City Central — the big one.",q:"深圳书城中心城",c:"shenzhen"},
  {d:"2026-12-08",t:"18:00",title:"Lianhuashan Park / Ping An Free Sky",place:"Futian",note:"Sunset skyline. Free park; Free Sky 116F is ticketed.",q:"莲花山公园",c:"shenzhen"},
  {d:"2026-12-08",t:"19:30",title:"Dinner — halal (Futian)",place:"Futian",q:"上梅林",c:"shenzhen",tag:"halal"},

  // ---- Wed 9 Dec : Hong Kong 1 (explore/shop)
  {d:"2026-12-09",t:"06:45",title:"Didi to Luohu port",place:"Luohu, Shenzhen",note:"Port open 06:30–24:00.",q:"罗湖口岸",c:"shenzhen",tag:"hk"},
  {d:"2026-12-09",t:"07:00",title:"Cross into Hong Kong (Lo Wu)",place:"Shenzhen → Hong Kong",note:"East Rail Line, HK$52.20, ~45–55 min. Passport only — no visa needed.",gm:"Lo Wu Control Point",tag:"hk"},
  {d:"2026-12-09",t:"08:30",title:"Tsim Sha Tsui",place:"Kowloon",note:"Harbourfront, museums, Star Ferry.",gm:"Tsim Sha Tsui",tag:"hk"},
  {d:"2026-12-09",t:"10:30",title:"Mong Kok — shopping",place:"Kowloon",note:"Ladies' Market, sneaker & gadget streets.",gm:"Mong Kok",tag:"hk"},
  {d:"2026-12-09",t:"13:00",title:"Lunch",place:"Kowloon",note:"Judged on ingredients — halal options in TST/Kowloon.",gm:"Mong Kok",tag:"hk"},
  {d:"2026-12-09",t:"14:30",title:"Central",place:"Hong Kong Island",note:"Mid-Levels escalator, IFC, harbour views.",gm:"Central Hong Kong",tag:"hk"},
  {d:"2026-12-09",t:"16:00",title:"Sheung Wan",place:"Hong Kong Island",note:"PMQ, antiques lanes, cafés.",gm:"Sheung Wan",tag:"hk"},
  {d:"2026-12-09",t:"19:00",title:"Return to Shenzhen via Luohu port",place:"Hong Kong → Shenzhen",note:"Port closes 24:00 — plenty of time.",q:"罗湖口岸",c:"shenzhen",tag:"hk"},

  // ---- Thu 10 Dec : Nanshan
  {d:"2026-12-10",t:"09:30",title:"Window of the World",place:"Nanshan / OCT",note:"Theme park of world landmarks. Splendid China is next door — doing both is too much.",q:"世界之窗",c:"shenzhen"},
  {d:"2026-12-10",t:"12:30",title:"Lunch",place:"OCT area",q:"世界之窗",c:"shenzhen"},
  {d:"2026-12-10",t:"14:00",title:"Nantou Ancient City",place:"Nanshan",note:"Restored old town, lanes and shops.",q:"南头古城",c:"shenzhen"},
  {d:"2026-12-10",t:"16:00",title:"Shenzhen Talent Park",place:"Shenzhen Bay, Nanshan",note:"Waterfront, skyline views. Free.",q:"人才公园",c:"shenzhen"},
  {d:"2026-12-10",t:"17:30",title:"MixC World",place:"Nanshan",note:"Mall + dining + the Bay area.",q:"万象天地",c:"shenzhen"},
  {d:"2026-12-10",t:"19:00",title:"Dinner — 1001 Western Region @ OCT Harbour",place:"OCT Harbour, Nanshan",note:"Halal Uyghur; waterfront.",q:"欢乐海岸",c:"shenzhen",tag:"halal"},

  // ---- Fri 11 Dec : TBC
  {d:"2026-12-11",t:"09:30",title:"TBC — Gankeng Hakka Townlet  OR  Yunhai Angel Bay",place:"Gankeng (Longgang) or Yunhai (Dapeng)",note:"Decide: restored Hakka village (half-day, closer) vs new coastal resort + cliffside capsule train (full day, ~2 h each way).",q:"甘坑客家小镇",c:"shenzhen",tag:"tbc"},
  {d:"2026-12-11",t:"12:00",title:"Halal dim sum — N-power Park (TBC slot)",place:"N-power Park, L4-30/39/40, Changzhen, Guangming",note:"Rare halal Cantonese morning tea. Level 4, near Line 6 Changzhen Station Exit A. ~45–60 min Didi from hotel — a detour; day not fixed yet.",q:"光明N次方公园",c:"shenzhen",tag:"tbc"},

  // ---- Sat 12 Dec : Hong Kong 2 (Disneyland)
  {d:"2026-12-12",t:"07:00",title:"HSR: Futian → West Kowloon",place:"Shenzhen → Hong Kong",note:"~14 min, ¥68. Book ahead — peak trains sell out.",q:"福田站",c:"shenzhen",tag:"hk"},
  {d:"2026-12-12",t:"08:30",title:"MTR to Disneyland Resort",place:"West Kowloon → Sunny Bay → Disneyland",note:"Tung Chung Line → Sunny Bay → Disneyland Resort Line.",gm:"Hong Kong Disneyland",tag:"hk"},
  {d:"2026-12-12",t:"10:00",title:"Hong Kong Disneyland",place:"Lantau",note:"~10:00–20:30. Tickets HK$669–939; buy on hongkongdisneyland.com. One day is enough.",gm:"Hong Kong Disneyland",tag:"hk"},
  {d:"2026-12-12",t:"21:00",title:"Return — HSR to Futian",place:"Hong Kong → Shenzhen",note:"Last HSR ~23:30.",gm:"West Kowloon Station",tag:"hk"},

  // ---- Sun 13 Dec : Shenzhen → Guangzhou
  {d:"2026-12-13",t:"09:30",title:"Luohu — last shopping (Dongmen)",place:"Dongmen, Luohu",q:"东门步行街",c:"shenzhen"},
  {d:"2026-12-13",t:"12:00",title:"Halal lunch near hotel",place:"Luohu",q:"穆斯林宾馆清真餐厅",c:"shenzhen",tag:"halal"},
  {d:"2026-12-13",t:"13:55",title:"Check out — Shenzhen hotel",place:"Sungang, Luohu"},
  {d:"2026-12-13",t:"14:20",title:"Didi to Futian station",place:"Luohu → Futian",note:"~20 min — Futian is near; no need for Shenzhen North.",q:"福田站",c:"shenzhen"},
  {d:"2026-12-13",t:"14:45",title:"G-train → Guangzhou South",place:"Shenzhen → Guangzhou",note:"~35 min. Confirm your train leaves from Futian.",q:"广州南站",c:"guangzhou"},
  {d:"2026-12-13",t:"15:30",title:"Arrive Guangzhou South",place:"Panyu, Guangzhou",q:"广州南站",c:"guangzhou"},
  {d:"2026-12-13",t:"16:00",title:"TBC — Baomo Garden + Shawan Ancient Town",place:"Shawan, Panyu",note:"~25 min from Guangzhou South. Deciding whether to fit this here.",q:"沙湾古镇",c:"guangzhou",tag:"tbc"},
  {d:"2026-12-13",t:"17:30",title:"Check in — hotel near Yongqing Fang",place:"Liwan, Guangzhou",q:"永庆坊",c:"guangzhou"},
  {d:"2026-12-13",t:"18:30",title:"Yongqing Fang",place:"Liwan",note:"Restored old-quarter lanes.",q:"永庆坊",c:"guangzhou"},
  {d:"2026-12-13",t:"19:30",title:"Lizhiwan Canal — lights + dinner",place:"Liwan",q:"荔枝湾",c:"guangzhou"},

  // ---- Mon 14 Dec : Guangzhou (business)
  {d:"2026-12-14",t:"08:30",title:"Didi to Zhongda fabric market",place:"Liwan → Haizhu",note:"~25 min.",q:"广州中大门",c:"guangzhou"},
  {d:"2026-12-14",t:"09:00",title:"Fabric supplier tour",place:"Zhongda market, 82 Xingang West Rd, 5F",note:"Men's suiting fabric zone, 5th floor (whole floor).",q:"广州中大门",c:"guangzhou"},
  {d:"2026-12-14",t:"10:40",title:"Hop to Kecun (Line 8)",place:"Zhongda → Kecun",note:"2 stops (~6 min) or short Didi.",q:"客村",c:"guangzhou"},
  {d:"2026-12-14",t:"11:00",title:"Agent meeting",place:"Caizhi Mansion, 448 Guangzhou Ave South, Haizhu",note:"Nearest metro: Kecun (Lines 3/8) / Lujiang (Line 8).",q:"财智大厦",c:"guangzhou"},
  {d:"2026-12-14",t:"12:30",title:"Lunch",place:"Haizhu",q:"客村",c:"guangzhou"},
  {d:"2026-12-14",t:"14:00",title:"Canton Tower (or back to Liwan)",place:"Haizhu",note:"1.4 km from the agent.",q:"广州塔",c:"guangzhou"},
  {d:"2026-12-14",t:"19:00",title:"Canton Tower light show — final evening",place:"Haizhu / Liwan",note:"Last usable evening before the flight.",q:"广州塔",c:"guangzhou"},

  // ---- Tue 15 Dec : fly home
  {d:"2026-12-15",t:"06:15",title:"Leave hotel → Baiyun Airport",place:"Liwan → Guangzhou Baiyun (CAN)",note:"~50–70 min. Leave 2 h+ before an international flight.",q:"广州白云国际机场",c:"guangzhou"},
  {d:"2026-12-15",t:"10:15",title:"Flight home to Perth",place:"Guangzhou Baiyun (CAN)"},
];

const DAY_LABEL = {
  "2026-12-07":"Mon 7 Dec · Arrive Shenzhen",
  "2026-12-08":"Tue 8 Dec · Futian",
  "2026-12-09":"Wed 9 Dec · Hong Kong #1",
  "2026-12-10":"Thu 10 Dec · Nanshan",
  "2026-12-11":"Fri 11 Dec · TBC",
  "2026-12-12":"Sat 12 Dec · Hong Kong #2 (Disney)",
  "2026-12-13":"Sun 13 Dec · Shenzhen → Guangzhou",
  "2026-12-14":"Mon 14 Dec · Guangzhou (business)",
  "2026-12-15":"Tue 15 Dec · Fly home"
};
