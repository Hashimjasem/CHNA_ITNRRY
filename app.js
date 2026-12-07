/* ============================================================
   app.js — LOGIC
   ------------------------------------------------------------
   Static data: data.js (itinerary) + config.js (cities, nearby)
   + art.js (hero illustrations). Looks live in styles.css.
   ============================================================ */

const pad  = n => String(n).padStart(2,"0");
const dstr = x => x.getFullYear()+"-"+pad(x.getMonth()+1)+"-"+pad(x.getDate());
const hhmm = x => pad(x.getHours())+":"+pad(x.getMinutes());
const esc  = s => (s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const minutes = t => { const [a,b]=t.split(":").map(Number); return a*60+b; };
const sorted  = list => list.slice().sort((a,b)=>minutes(a.t)-minutes(b.t));

function mapUrl(it){
  if(it.gm) return "https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(it.gm);
  if(!it.q) return null;
  const city = (typeof CITY_CN!=="undefined" && CITY_CN[it.c]) || "";
  return "https://uri.amap.com/search?keyword="+encodeURIComponent(it.q)+(city?("&city="+encodeURIComponent(city)):"");
}

function tagHtml(it){
  const T = { vintage:"vintage", halal:"halal", hk:"Hong Kong", tbc:"TBC", train:"train", anchor:"anchor" };
  return ((it.tags)||[]).map(t => T[t] ? `<span class="tag ${t}">${T[t]}</span>` : "").join("");
}

function itemButtons(it){
  const u = mapUrl(it);
  const nav  = u ? `<a class="btn nav" href="${u}" target="_blank" rel="noopener">${it.gm?"Google Maps":"Amap"} ↗</a>` : "";
  const copy = it.q ? `<button class="btn" data-copy="${esc(it.q)}">Copy name</button>` : "";
  return (nav||copy) ? `<div class="row">${nav}${copy}</div>` : "";
}

function itemHtml(it,cls){
  const isAnchor = (it.tags||[]).includes("anchor");
  const c = [cls||"", isAnchor ? "anchor" : "supp"].filter(Boolean).join(" ");
  return `<div class="item ${c}">
    <div class="time">${esc(it.t)}</div>
    <div class="body">
      <div class="title">${esc(it.title)}${tagHtml(it)}</div>
      <div class="place">${esc(it.place||"")}</div>
      ${it.note?`<div class="note">${esc(it.note)}</div>`:""}
      ${itemButtons(it)}
    </div></div>`;
}

const dayBlock = date =>
  `<div class="day">${DAY_LABEL[date]||date}</div>`
  + sorted(ITEMS.filter(i=>i.d===date)).map(i=>itemHtml(i)).join("");

/* ---- activity kind → hero illustration ---- */
function kindOf(it){
  const t=(it.title||"").toLowerCase(), tags=it.tags||[];
  if(/disney/.test(t)) return "disney";
  if(/ngong ping|cable car/.test(t)) return "cablecar";
  if(/buddha|monastery/.test(t)) return "buddha";
  if(/flight|airport/.test(t)) return "flight";
  if(/sleep|nap/.test(t)) return "moon";
  if(/7-?eleven|refreshment|breakfast/.test(t)) return "food";
  if(/dinner|lunch|breakfast|restaurant|meal/.test(t) || tags.includes("halal")) return "food";
  if(/check in|check out/.test(t)) return "hotel";
  if(/didi|taxi|port\b/.test(t)) return "taxi";
  if(/train|hsr|g-train|ferry|mtr/.test(t)) return "train";
  if(tags.includes("vintage") || /market|bookstore|mall|shopping|jade|street|walk|stroll/.test(t)) return "market";
  return "landmark";
}

/* ---- close by ---- */
function dayArea(date){
  const d=date||dstr(new Date());
  const map=(typeof AREA_BY_DATE!=="undefined")?AREA_BY_DATE:{};
  if(map[d]) return map[d];
  const days=Object.keys(map).sort();
  if(!days.length) return null;
  return map[days.find(x=>x>=d)||days[days.length-1]];
}
function nearUrl(p){
  if(p.gm) return "https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(p.gm);
  if(!p.q) return null;
  const city=(typeof CITY_CN!=="undefined" && CITY_CN[p.c]) || "";
  return "https://uri.amap.com/search?keyword="+encodeURIComponent(p.q)+(city?("&city="+encodeURIComponent(city)):"");
}

/* ---- Home screen pieces ---- */
let viewIdx = null;   // null = follow the clock · a number = previewing that stop (index into ALL stops)
let homeImg = null;   // whole-page background for the Home tab (assets/<name>.webp)
let homeKind = "landmark";   // drives the pastel backdrop when there's no picture

/* every stop in the trip, in order — the up-next chain runs along this, to the last stop */
function allSorted(){
  return ITEMS.slice().sort((a,b)=> a.d===b.d ? minutes(a.t)-minutes(b.t) : (a.d<b.d ? -1 : 1));
}
function nextOf(it){
  const a=allSorted(), i=a.indexOf(it);
  return (i>=0 && i<a.length-1) ? a[i+1] : null;
}
function prevOf(it){
  const a=allSorted(), i=a.indexOf(it);
  return i>0 ? a[i-1] : null;
}
function shortDay(d){ return String(DAY_LABEL[d]||d).split("·")[0].trim(); }

function heroArt(kind){
  const a=(typeof ART!=="undefined" && ART[kind]) || (typeof ART!=="undefined" && ART.landmark) || "";
  return `<div class="hero-art">${a}</div>`;
}

function screenHero(item,label,timeText,isLive){
  const kind=kindOf(item);
  const img = (item && item.img) ? "assets/"+item.img+".webp" : null;
  homeImg = img; homeKind = kind;
  const a = allSorted(), gi = a.indexOf(item);
  const next = a[gi+1] || null, prev = a[gi-1] || null;
  const dayTag = it => `<span class="hn-day">${esc(shortDay(it.d))}</span>`;
  return `<section class="screen-hero kind-${kind}${img ? " has-img" : ""}">
    ${img ? "" : heroArt(kind)}
    ${isLive ? "" : `<button class="live-pill" data-live>Live</button>`}
    <div class="hero-k">${esc(label)}</div>
    <div class="hero-time"${isLive ? ' id="nowClock"' : ""}>${esc(timeText)}</div>
    <div class="hero-title">${esc(item.title)}${tagHtml(item)}</div>
    <div class="hero-place">${esc(item.place||"")}</div>
    <div class="hero-foot">
      ${prev ? `<div class="hero-step prev" data-prev="${gi-1}">
        <span class="hn-a">←</span>
        <span class="hn-k">Previous</span>${prev.d!==item.d ? dayTag(prev) : ""}
        <span class="hn-t">${esc(prev.t)}</span>
        <span class="hn-d">${esc(prev.title)}</span>
      </div>` : ""}
      ${next ? `<div class="hero-step next" data-next="${gi+1}">
        <span class="hn-k">Up next</span>${next.d!==item.d ? dayTag(next) : ""}
        <span class="hn-t">${esc(next.t)}</span>
        <span class="hn-d">${esc(next.title)}</span>
        <span class="hn-a">→</span>
      </div>` : ""}
      ${sleepRow()}
    </div>
  </section>`;
}

/* the rest of the trip, from wherever you've tapped to — scrollable */
function futureHtml(later){
  if(!later.length) return "";
  let html="", lastD=null;
  for(const it of later){
    if(it.d!==lastD){ html+=`<div class="day">${esc(DAY_LABEL[it.d]||it.d)}</div>`; lastD=it.d; }
    html+=itemHtml(it);
  }
  return `<div class="future">${html}</div>`;
}

function bentoHtml(date){
  const area=dayArea(date);
  const picks=(typeof NEARBY!=="undefined" && NEARBY[area]) || [];
  if(!picks.length) return "";
  const tiles=picks.map(p=>{
    const u=nearUrl(p);
    const tag=(typeof CAT_LABEL!=="undefined" && CAT_LABEL[p.cat]) || p.cat;
    return `<a class="tile c-${p.cat}"${u?` href="${u}" target="_blank" rel="noopener"`:""}>
      <span class="tile-cat">${esc(tag)}</span>
      <span class="tile-name">${esc(p.name)}</span>
    </a>`;
  }).join("");
  const label=(typeof AREA_LABEL!=="undefined" && AREA_LABEL[area]) || "";
  return `<div class="bento-wrap">
    <div class="bento-k">Close by${label ? " · "+esc(label) : ""}</div>
    <div class="bento">${tiles}</div>
  </div>`;
}

/* ---- sleep card ---- */
function nextDayFirst(){
  const today=dstr(new Date());
  const days=[...new Set(ITEMS.map(i=>i.d))].sort();
  const nd=days.find(x=>x>today);
  if(!nd) return null;
  return sorted(ITEMS.filter(i=>i.d===nd))[0] || null;
}

function sleepRow(){
  const bed=(typeof SLEEP!=="undefined" && SLEEP.bed) || "23:00";
  const mins=new Date().getHours()*60+new Date().getMinutes();
  const bedMins=minutes(bed);
  const late=mins>=bedMins;
  const nd=nextDayFirst();
  const pad2=n=>String(n).padStart(2,"0");
  let sub;
  if(nd){
    let win=minutes(nd.t)-bedMins; win=((win%1440)+1440)%1440;
    sub=`${Math.floor(win/60)}h ${pad2(win%60)}m until ${nd.t} · ${nd.place||nd.title}`;
  } else {
    sub="Last night — flight home tomorrow";
  }
  return `<div class="hero-sleep${late?" late":""}">
    <div class="hs-art">${(typeof ART!=="undefined" && ART.moon) || ""}</div>
    <div class="hs-txt">
      <div class="hs-top"><span class="hs-k">Sleep${late ? " · wind down" : ""}</span><span class="hs-main">Bed by ${esc(bed)}</span></div>
      <div class="hs-sub">${esc(sub)}</div>
    </div>
  </div>`;
}

/* ---- views ---- */

/* ---- time helpers (12-hour clock, ranges) ---- */
function fmtClock(d){
  const h=d.getHours();
  return String(h).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")+(h<12?"am":"pm");
}
function shortRange(t){ return t.replace(/^0/,""); }
function plusMin(t,n){
  const [h,m]=t.split(":").map(Number);
  const tot=(h*60+m+n+1440)%1440;
  return String(Math.floor(tot/60)).padStart(2,"0")+":"+String(tot%60).padStart(2,"0");
}
function endOf(list,i){
  if(i<0||i>=list.length) return "00:00";
  if(list[i].te) return list[i].te;                       // explicit end time
  return (i+1<list.length) ? list[i+1].t : plusMin(list[i].t,60);
}
function rangeLabel(list,i){
  if(i<0||i>=list.length) return "";
  return shortRange(list[i].t)+" \u2013 "+shortRange(endOf(list,i));
}
function pctThrough(startT,endT,nowM){
  const s=minutes(startT), e=minutes(endT);
  if(e<=s) return 100;
  if(nowM<=s) return 0;
  if(nowM>=e) return 100;
  return Math.round((nowM-s)/(e-s)*100);
}

/* ---- Home: a header (clock + Now) over an infinite list of everything else ---- */
let homeBase = 0;
let shownCount = 24;

function nowIndex(all, mins, today){
  const list = sorted(ITEMS.filter(i => i.d === today));
  if(!list.length){
    let k = all.findIndex(i => i.d >= today);
    return { base: k < 0 ? all.length-1 : k, live:false };
  }
  let k = -1;
  for(let i=0;i<list.length;i++){ if(mins >= minutes(list[i].t)) k = i; else break; }
  return { base: Math.max(0, all.indexOf(list[k >= 0 ? k : 0])), live:true };
}

/* clock and Now share one card — they are the same category */
function headHtml(all, base, isLive, nowM){
  const it  = all[base];
  const img = it.img ? "assets/"+it.img+".webp" : null;
  homeImg = null; homeKind = kindOf(it);
  const pct = isLive ? pctThrough(it.t, endOf(all, base), nowM) : 100;
  const d = new Date();
  return `<section class="head">
    ${isLive ? "" : `<button class="live-pill" data-live>Live</button>`}
    <div class="clock">
      <div class="d-time"${isLive ? ' id="nowClock"' : ""}>${esc(fmtClock(d))}</div>
      <div class="d-day">${esc(d.toLocaleDateString("en-AU",{weekday:"long"}))}</div>
      <div class="d-date">${esc(d.toLocaleDateString("en-AU",{day:"numeric",month:"long"}))}</div>
    </div>
    <div class="nowblock">
      <div class="sq"${img ? ` style="background-image:url('${img}')"` : ""}>
        ${img ? "" : heroArt(kindOf(it))}
        <span class="sq-bar"><i style="width:${pct}%"></i></span>
      </div>
      <div class="nowmeta">
        <div class="now-k">${isLive ? "Now" : esc(shortDay(it.d))}</div>
        <div class="now-title">${esc(it.title)}</div>
        <div class="now-range">${esc(rangeLabel(all, base))}</div>
        <div class="now-place">${esc(it.place||"")}${it.q ? `<button class="copybtn" data-copy="${esc(it.q)}" aria-label="copy"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 012-2h10"/></svg></button>` : ""}</div>
      </div>
    </div>
  </section>`;
}

/* ---- travel sits BETWEEN the stops as a mini marker ---- */
const HOP_LABEL = { walk:"walk", didi:"didi", train:"train", plane:"plane", ferry:"ferry" };
const isHopRow = it => (it.tags||[]).includes("hop");

/* straight-line km x a per-mode route factor — roads are not straight */
const ROUTE = { walk:1.25, didi:1.35, train:1.05, ferry:1.0, plane:1.0 };
function kmRaw(a, b){
  if(!a || !b || a.lat == null || b.lat == null) return null;
  const r=Math.PI/180, dLa=(b.lat-a.lat)*r, dLo=(b.lon-a.lon)*r;
  const h = Math.sin(dLa/2)**2 + Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin(dLo/2)**2;
  return 2*6371*Math.asin(Math.sqrt(h));
}
function directKm(km){
  if(km == null || km < 0.03) return null;
  if(km < 1)   return Math.round(km*1000)+" m";
  if(km < 100) return km.toFixed(1)+" km";
  return Math.round(km).toLocaleString()+" km";
}
/* measured: straight line x the mode's route factor. authored (km:) is taken as given. */
function fmtKm(mode, d){ return d == null ? null : directKm(d * (ROUTE[mode] || 1.3)); }

/* where a travel row is taking you: "Didi to Luohu port" -> "Luohu port" */
function hopTo(it){
  let t = (it && it.title) || "";
  if(t.includes("→")) t = t.split("→").pop();
  else {
    const via = t.match(/\bvia\s+(.+)$/i);
    const par = t.match(/\(([^)]+)\)/);
    if(via)      t = via[1];                    // "Return to X via Y" -> Y
    else if(par) t = par[1];                    // "Cross into Hong Kong (Lo Wu)" -> Lo Wu
    else         t = t.split(/[—–,]/)[0];       // drop the trailing clause
  }
  // each strip tolerates the leading space the previous one leaves behind
  t = t.replace(/^\s*(?:didi|taxi|drive|walk|hsr|g-?train|leave|head|land)\b\s*/i, "")
       .replace(/^\s*back\s+to\s+(?:the\s+)?/i, "")
       .replace(/^\s*to\s+(?:the\s+)?/i, "")
       .replace(/^\s*return\s+to\s+(?:the\s+)?/i, "")
       .replace(/[—–(].*$/, "")
       .trim();
  return t.length > 18 ? t.slice(0, 17).trim() + "…" : t;
}

function hopHtml(mode, time, km, dot, to){
  if(dot) return `<div class="hop"><span class="hp-dot"></span></div>`;
  const icon  = (typeof HOP!=="undefined" && HOP[mode]) || (typeof HOP!=="undefined" && HOP.didi) || "";
  const label = HOP_LABEL[mode] || mode;
  return `<div class="hop"><span class="hp-pill">${icon}`
       + `<em>${esc(time ? time+" · "+label : label)}</em>`
       + (to ? `<span class="hp-to">${esc(to)}</span>` : "")
       + (km ? `<span class="hp-km">${esc(km)}</span>` : "") + `</span></div>`;
}

/* the nearest stop with coordinates, walking outwards from `start` */
function coordNear(all, start, step){
  for(let i=start; i>=0 && i<all.length; i+=step){
    if(all[i] && all[i].lat != null) return all[i];
  }
  return null;
}

/* build the feed as tokens so a marker can measure the stops either side of it */
function feedTokens(all, base, count){
  const from = base+1, slice = all.slice(from, from+count), tok = [];
  let lastD=null, wasMarker=false;
  slice.forEach((it,i)=>{
    const gi = from+i;
    if(it.d !== lastD){ tok.push({t:"seam", d:it.d}); lastD=it.d; wasMarker=false; }
    if(isHopRow(it)){
      tok.push({t:"mark", gi, mode:it.via||"didi", time:it.t, hop:true});
      wasMarker = true; return;
    }
    if(it.via === "none"){ 
      tok.push({t:"mark", gi, dot:true});          // same premises -> a dot, not a pill
      wasMarker = true;
    } else if(!wasMarker){
      tok.push({t:"mark", gi, mode:it.via||"didi", time:null});
    }
    tok.push({t:"rect", gi, it});
    wasMarker = false;
  });
  return tok;
}

/* everything else is just a time and a title, in small rectangles */
function rowsInner(all, base, count){
  const tok = feedTokens(all, base, count);
  let html = "";
  tok.forEach((k, i) => {
    if(k.t === "seam"){
      // the header card already shows this date — don't repeat it directly beneath
      if(k.d !== all[base].d) html += `<div class="dayseam">${esc(DAY_LABEL[k.d] || k.d)}</div>`;
      return;
    }
    if(k.t === "mark"){
      if(k.dot){ html += hopHtml(null, null, null, true); return; }
      const prev = coordNear(all, k.gi-1, -1), own = all[k.gi];
      let to = own;
      if(k.hop){                               // a route row: its own coord may be the ORIGIN
        const d0 = kmRaw(prev, own);           // if so, measure to the next located stop instead
        if(d0 == null || d0 < 0.5) to = coordNear(all, k.gi+1, +1);
      }
      const d = kmRaw(prev, to);
      const ov = (own && own.km != null) ? own.km : null;   // an authored distance wins
      if(ov == null && d != null && d < 0.05){               // the same spot — a dot says so
        html += hopHtml(null, null, null, true); return;
      }
      let mode = k.mode;
      // an inferred hop under ~1.2 km is one you would simply walk
      if(ov == null && !k.hop && mode === "didi" && d != null && d < 1.2) mode = "walk";
      // only a travel row needs a destination — a place row's next box already names it
      html += hopHtml(mode, k.time, ov != null ? directKm(ov) : fmtKm(mode, d), false, k.hop ? hopTo(own) : "");
      return;
    }
    html += `<button class="rowb" data-jump="${k.gi}">
      <span class="rb-t">${esc(shortRange(k.it.t))}</span>
      <span class="rb-n">${esc(k.it.title)}</span></button>`;
  });
  if(base+1+count < all.length) html += `<div class="sentinel" id="more"></div>`;
  return html;
}

function renderNow(){
  const now = new Date(), today = dstr(now), mins = now.getHours()*60 + now.getMinutes();
  const all = allSorted();
  let base, isLive;
  if(viewIdx != null){ base = Math.max(0, Math.min(viewIdx, all.length-1)); isLive = false; }
  else { const n = nowIndex(all, mins, today); base = n.base; isLive = n.live; }
  homeBase = base;
  return headHtml(all, base, isLive, mins)
       + `<div class="rows">${rowsInner(all, base, shownCount)}</div>`;
}

/* infinite scroll: grow the window as the sentinel comes into view */
let sentinelObs = null;
function watchSentinel(){
  if(sentinelObs){ sentinelObs.disconnect(); sentinelObs = null; }
  const s = document.getElementById("more"), root = document.getElementById("view");
  if(!s || !root || !("IntersectionObserver" in window)) return;
  sentinelObs = new IntersectionObserver(es => {
    if(es.some(e => e.isIntersecting)){
      sentinelObs.disconnect(); sentinelObs = null;
      shownCount += 24;
      const el = document.querySelector(".rows");
      if(el){ el.innerHTML = rowsInner(allSorted(), homeBase, shownCount); watchSentinel(); }
    }
  }, { root: root, rootMargin: "320px" });
  sentinelObs.observe(s);
}

function renderToday(){
  const now=new Date(), today=dstr(now), mins=now.getHours()*60+now.getMinutes();
  const list=sorted(ITEMS.filter(i=>i.d===today));
  if(!list.length){
    return `<div class="empty">No plan for today (${today}).</div>`
      + `<h2 class="section">Trip day 1</h2>` + dayBlock(ITEMS[0].d);
  }
  const html=list.map((it,i)=>{
    const start=minutes(it.t);
    const end=(i+1<list.length)?minutes(list[i+1].t):start+60;
    const cls=(mins>=start && mins<end) ? "current" : (mins>=end ? "past" : "");
    return itemHtml(it,cls);
  }).join("");
  return `<div class="day">${esc(DAY_LABEL[today]||today)}</div>`+html;
}

/* Full tab: collapsed day accordion. Open days remembered across renders. */
const OPEN_DAYS = new Set();

function renderFull(){
  const days=[...new Set(ITEMS.map(i=>i.d))].sort();
  const groups=days.map(d=>{
    const list=sorted(ITEMS.filter(i=>i.d===d));
    if(!list.length) return "";
    const meta=list.length+" stop"+(list.length>1?"s":"")+" · "+list[0].t+"–"+list[list.length-1].t;
    return `<details class="daygrp" data-date="${d}"${OPEN_DAYS.has(d)?" open":""}>
      <summary>
        <span class="dname">${esc(DAY_LABEL[d]||d)}</span>
        <span class="dmeta">${esc(meta)}</span>
        <svg class="chev" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M8 10l4 4 4-4"/></svg>
      </summary>
      <div class="daybody">${list.map(i=>itemHtml(i)).join("")}</div>
    </details>`;
  }).join("");
  return `<div class="fullbar"><button class="btn" id="toggleAll">Expand all</button></div>`+groups;
}

/* ---- wiring ---- */

const RENDER = { now:renderNow, full:renderFull };
let tab = "now";
let lastKey = "";

function nowKey(){
  const now=new Date(), today=dstr(now), mins=now.getHours()*60+now.getMinutes();
  const list=sorted(ITEMS.filter(i=>i.d===today));
  if(!list.length) return today;
  let idx=-1;
  for(let i=0;i<list.length;i++){ if(mins>=minutes(list[i].t)) idx=i; else break; }
  return today+"|"+idx;
}

function fitScreen(){}

/* the nav highlight slides to the active icon — spring easing does the bounce */
let navIndReady = false;
function moveNavInd(){
  const nav = document.querySelector(".app-nav");
  const ind = nav && nav.querySelector(".nav-ind");
  const b   = nav && nav.querySelector("button.on");
  if(!ind || !b) return;
  const nr = nav.getBoundingClientRect(), br = b.getBoundingClientRect();
  if(!navIndReady) ind.style.transition = "none";     // no slide on first paint
  ind.style.width = br.width + "px";
  ind.style.transform = "translateX(" + Math.round(br.left - nr.left - nav.clientLeft) + "px)";
  if(!navIndReady){ void ind.offsetWidth; ind.style.transition = ""; navIndReady = true; }
}

let lastTab = null;
function paint(){
  const v = document.getElementById("view");
  const tabChanged = tab !== lastTab;
  if(tabChanged) shownCount = 24;                 // fresh window per tab
  v.innerHTML = RENDER[tab]();
  document.querySelectorAll(".app-nav button")
    .forEach(b=>b.classList.toggle("on", b.dataset.tab===tab));
  moveNavInd();
  const isHome = tab==="now";
  document.body.className = isHome ? ("tab-now kind-"+(homeKind||"landmark")) : ("tab-"+tab);
  document.documentElement.style.removeProperty("--home-img");
  if(isHome){ lastKey = nowKey(); watchSentinel(); }
  if(tabChanged) v.scrollTop = 0;
  lastTab = tab;
}

document.querySelectorAll(".app-nav button").forEach(b=>
  b.addEventListener("click",()=>{ tab=b.dataset.tab; viewIdx=null; paint(); }));

document.addEventListener("click",e=>{
  const c=e.target.closest("[data-copy]");
  if(c){
    navigator.clipboard.writeText(c.dataset.copy).then(()=>{
      const o=c.textContent; c.textContent="Copied ✓";
      setTimeout(()=>c.textContent=o,1200);
    });
    return;
  }
  // tap the previous / up-next row -> show that stop as the card
  const nx=e.target.closest("[data-next]");
  if(nx){ viewIdx=parseInt(nx.dataset.next,10); paint(); return; }
  const pv=e.target.closest("[data-prev]");
  if(pv){ viewIdx=parseInt(pv.dataset.prev,10); paint(); return; }
  // tap a row in the Home list -> show that stop in the header
  const jm=e.target.closest("[data-jump]");
  if(jm){
    viewIdx = parseInt(jm.dataset.jump,10);
    shownCount = 24;
    paint();
    const v=document.getElementById("view"); if(v) v.scrollTop = 0;
    return;
  }
  // back to following the clock
  const lv=e.target.closest("[data-live]");
  if(lv){ viewIdx=null; paint(); return; }
  const sum=e.target.closest("details.daygrp > summary");
  if(sum){
    const det=sum.parentElement;
    if(det.open) OPEN_DAYS.delete(det.dataset.date);
    else         OPEN_DAYS.add(det.dataset.date);
    return;
  }
  const ta=e.target.closest("#toggleAll");
  if(ta){
    const all=[...document.querySelectorAll("details.daygrp")];
    const expand=all.some(d=>!d.open);
    all.forEach(d=>{ d.open=expand; expand?OPEN_DAYS.add(d.dataset.date):OPEN_DAYS.delete(d.dataset.date); });
    ta.textContent=expand?"Collapse all":"Expand all";
  }
});

function tick(){
  const el=document.getElementById("nowClock");
  if(el) el.textContent = hhmm(new Date());
}

window.addEventListener("resize", moveNavInd);
window.addEventListener("orientationchange",()=>{ if(tab==="now") setTimeout(paint,250); else setTimeout(moveNavInd,250); });

tick(); paint();
setInterval(tick, 15000);
setInterval(()=>{ if(tab==="now" && nowKey()!==lastKey) paint(); }, 30000);

if("serviceWorker" in navigator){
  window.addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
}
