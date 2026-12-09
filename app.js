/* ============================================================
   app.js — LOGIC
   ------------------------------------------------------------
   Static data: data.js (itinerary) + config.js (cities, nearby)
   + art.js (hero illustrations). Looks live in styles.css.
   ============================================================ */

const pad  = n => String(n).padStart(2,"0");
const dstr = x => x.getFullYear()+"-"+pad(x.getMonth()+1)+"-"+pad(x.getDate());
const addDay = d => { const [y,m,dd]=d.split("-").map(Number); return dstr(new Date(y,m-1,dd+1)); };
const hhmm = x => pad(x.getHours())+":"+pad(x.getMinutes());
const esc  = s => (s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const minutes = t => { const [a,b]=t.split(":").map(Number); return a*60+b; };
const sorted  = list => list.slice().sort((a,b)=>minutes(a.t)-minutes(b.t));

function tagHtml(it){
  const T = { vintage:"vintage", halal:"halal", hk:"Hong Kong", tbc:"TBC", train:"train", anchor:"anchor" };
  return ((it.tags)||[]).map(t => T[t] ? `<span class="tag ${t}">${T[t]}</span>` : "").join("");
}

/* a routine / spine card has nowhere to navigate to — no map link */
const NO_MAP = /^(sleep|wake up|morning routine|night routine|nap\b|back to the hotel|check out)/i;

function itemButtons(it){
  if(NO_MAP.test((it.title||"").trim())) return "";
  const copy = it.q ? `<button class="btn" data-copy="${esc(it.q)}">Copy name</button>` : "";
  return copy ? `<div class="row">${copy}</div>` : "";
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
  const nx = list[i+1];
  if(!nx) return plusMin(list[i].t,60);
  // the day's last stop runs past midnight — it ends when the next day
  // opens, at the morning the carry-over sleep hands over to (the wake)
  if(nx.d !== list[i].d) return (nx.t === "00:00" && nx.te) ? nx.te : nx.t;   // night ends when the next day's plan starts
  return nx.t;
}
function rangeLabel(list,i){
  if(i<0||i>=list.length) return "";
  return shortRange(list[i].t)+" \u2013 "+shortRange(endOf(list,i));
}
function pctThrough(startT,endT,nowM){
  let s=minutes(startT), e=minutes(endT);
  if(e<=s){ e+=1440; if(nowM<s) nowM+=1440; }             // range runs past midnight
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

/* the card's contents — time range · progress · Now + title + picture · notes.
   Swapped in place on scroll, so the sticky card always shows the covered stop. */
/* the four copy rows: name · Chinese name · address · Chinese address (values only) */
function cardRows(it){
  const rows = [it.title, it.q, it.addr, it.zh].filter(Boolean);
  if(!rows.length) return "";
  return `<div class="crows">` + rows.map(v =>
    `<div class="cr"><span class="cr-v">${esc(v)}</span>` +
    `<button class="cr-b" data-copy="${esc(v)}" aria-label="Copy">⧉</button></div>`).join("") + `</div>`;
}

function headInner(all, base, isLive, nowM, which){
  const it  = all[base];
  if(!it) return "";
  const img = it.img ? "assets/"+it.img+".webp" : null;
  if(which !== "next") homeKind = kindOf(it);
  const start = it.t, end = endOf(all, base);
  const wraps = minutes(end) <= minutes(start);           // the stop runs past midnight
  const pct   = (isLive && which !== "next") ? pctThrough(start, end, nowM) : 0;
  const mins  = m => m >= 60 ? Math.floor(m/60)+"h "+pad(m%60)+"m" : m+" mins";
  let left = minutes(end) - nowM; if(left < 0 && wraps) left += 1440; if(left < 0) left = 0;
  let dur  = minutes(end) - minutes(start); if(dur < 0) dur += 1440;
  const label = which === "next"
    ? `<span class="hc-next">next</span><span class="hc-left">${esc(shortDay(it.d))}</span>`
    : (isLive
        ? `<span class="hc-now">Now</span><span class="hc-left">${esc(mins(left))} left</span>`
        : `<button class="hc-live" data-live>${esc(shortDay(it.d))}</button><span class="hc-left">${esc(mins(dur))}</span>`);
  const dmy  = d => { const [y,m,dd] = d.split("-"); return dd+"/"+m+"/"+y.slice(2); };
  return `
    <div class="hc-times">
      <div class="hc-t"><span class="hc-hh">${esc(start)}</span><span class="hc-d">${esc(dmy(it.d))}</span></div>
      <span class="hc-dash">–</span>
      <div class="hc-t hc-t-end"><span class="hc-hh">${esc(end)}</span><span class="hc-d">${esc(dmy(wraps ? addDay(it.d) : it.d))}</span></div>
    </div>
    <div class="hc-bar"><i style="width:${pct}%"></i></div>
    <div class="hc-row">
      <div class="hc-main">
        <div class="hc-label">${label}</div>
        <div class="hc-title">${esc(it.title)}</div>
      </div>
      <div class="hc-img"${img ? ` style="background-image:url('${img}')"` : ""}>${img ? "" : heroArt(kindOf(it))}</div>
    </div>
    ${which === "next" ? "" : cardRows(it)}`;
}

/* the sticky info-centre card: pinned to the top, showing whichever stop the
   feed has just scrolled under it. */
function headHtml(all, base, isLive, nowM){
  homeImg = null; homeKind = kindOf(all[base]);
  return `<div class="headwrap">
    <section class="head" data-base="${base}">${headInner(all, base, isLive, nowM, "now")}</section>
    <section class="head nextcard" id="nextcard">${headInner(all, base+1, false, 0, "next")}</section>
  </div>`;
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

function hopHtml(mode, time, km){
  const icon  = (typeof HOP!=="undefined" && HOP[mode]) || (typeof HOP!=="undefined" && HOP.didi) || "";
  const label = HOP_LABEL[mode] || mode;
  return `<div class="hop"><span class="hp-pill">${icon}<em>${esc(time ? time+" · "+label : label)}</em>`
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

/* feed rows: each stop's box is as tall as the time it takes. Clamped so
   10-minute hops stay tappable and the 8-hour sleep doesn't run off the page. */
const ROW_MIN = 40, ROW_PXPM = 1.2, ROW_MAX = 160;
const rowH = mins => Math.round(Math.max(ROW_MIN, Math.min(ROW_MAX, mins * ROW_PXPM)));

/* everything else is just a time and a title, in small rectangles */
function rowsInner(all, base, count){
  const tok = feedTokens(all, base, count);

  // pass 1 — keep the travel pills; for a same-location pair drop the marker
  // entirely and pull the two cards together instead (no dot)
  tok.forEach((k, i) => {
    if(k.t !== "mark") return;
    let d = null, ov = null, mode = k.mode;
    if(!k.dot){
      const prev = coordNear(all, k.gi-1, -1), own = all[k.gi];
      let to = own;
      if(k.hop){ const d0 = kmRaw(prev, own); if(d0 == null || d0 < 0.5) to = coordNear(all, k.gi+1, +1); }
      d  = kmRaw(prev, to);
      ov = (own && own.km != null) ? own.km : null;
      if(ov == null && !k.hop && mode === "didi" && d != null && d < 1.2) mode = "walk";
    }
    if(ov == null && (k.dot || (d != null && d < 0.05))){
      k.drop = true;
      for(let j = i+1; j < tok.length; j++){ if(tok[j].t === "rect"){ tok[j].tight = true; break; } }
      return;
    }
    k.mode = mode;
    k.km   = ov != null ? directKm(ov) : fmtKm(mode, d);
  });

  // pass 2 — render
  let html = "";
  tok.forEach(k => {
    if(k.drop) return;
    if(k.t === "seam"){
      if(k.d !== all[base].d) html += `<div class="dayseam">${esc(DAY_LABEL[k.d] || k.d)}</div>`;
      return;
    }
    if(k.t === "mark"){ html += hopHtml(k.mode, k.time, k.km); return; }
    const dur = (minutes(endOf(all, k.gi)) - minutes(k.it.t) + 1440) % 1440;
    html += `<button class="rowb${k.tight ? " tight" : ""}" data-jump="${k.gi}" style="--rowh:${rowH(dur)}px">
      <span class="rb-t">${esc(shortRange(k.it.t))}</span>
      <span class="rb-n">${esc(k.it.title)}</span></button>`;
  });
  if(base+1+count < all.length) html += `<div class="sentinel" id="more"></div>`;
  return html;
}

/* ---- home: a vertical carousel of stop cards — two to a screen, snapping one
   card at a time. Only the Now card carries the timeline. Tap a card for details. ---- */
function cardLabel(all, i){
  if(i === liveBase)   return { cls:"now",  text:"Now" };
  if(i === liveBase+1) return { cls:"next", text:"next" };
  return { cls:"", text: shortDay(all[i].d) };
}
function cardHtml(all, i){
  const it = all[i], end = endOf(all, i);
  const isNow = i === liveBase;
  const img = it.img ? "assets/"+it.img+".webp" : null;
  const wraps = minutes(end) <= minutes(it.t);
  const dmy = d => { const [y,m,dd] = d.split("-"); return dd+"/"+m+"/"+y.slice(2); };
  const lab = cardLabel(all, i);
  const pct = isNow ? pctThrough(it.t, end, nowMins()) : 0;
  return `<article class="pcard${isNow?" is-now":""}" data-card="${i}"${img?` style="background-image:url('${img}')"`:""}>
    ${img?"":`<div class="pc-art">${heroArt(kindOf(it))}</div>`}
    <div class="pc-tint"></div>
    <div class="pc-body">
      <div class="pc-lab ${lab.cls}">${esc(lab.text)}</div>
      <h2 class="pc-title">${esc(it.title)}</h2>
      <div class="pc-time"><b>${esc(it.t)}</b> – ${esc(end)}<span class="pc-d">${esc(dmy(wraps?addDay(it.d):it.d))}</span></div>
      ${isNow?`<div class="pc-bar"><i style="width:${pct}%"></i></div>`:""}
    </div>
  </article>`;
}
function nowMins(){ const n=new Date(); return n.getHours()*60 + n.getMinutes(); }

function renderNow(){
  const now = new Date(), today = dstr(now), mins = now.getHours()*60 + now.getMinutes();
  const all = allSorted();
  const n = nowIndex(all, mins, today);
  liveBase = n.base; homeBase = n.base;
  /* past stops drop off the carousel entirely — they live in the Full tab */
  const from = Math.max(0, liveBase);
  return `<div class="carousel" id="carousel">`
       + all.slice(from).map((it,k)=>cardHtml(all, from+k)).join("")
       + `</div>`;
}

/* tap a card -> a tinted info card in the middle of the page */
function infoHtml(it){
  const rows = [it.title, it.q, it.addr, it.zh].filter(Boolean);
  const dmy = d => { const [y,m,dd] = d.split("-"); return dd+"/"+m+"/"+y.slice(2); };
  const lab = it.title === (allSorted()[liveBase]||{}).title ? "Now" : shortDay(it.d);
  return `<div class="infowrap" data-info-close>
    <div class="info-card" data-info-stop>
      <div class="info-head">
        <span class="info-lab">${esc(lab)}</span>
        <span class="info-day">${esc(dmy(it.d))}</span>
      </div>
      <h3 class="info-title">${esc(it.title)}</h3>
      ${it.place?`<div class="info-place">${esc(it.place)}</div>`:""}
      ${it.note?`<p class="info-note">${esc(it.note)}</p>`:""}
      ${rows.length?`<div class="crows">`+rows.map(v=>
        `<div class="cr"><span class="cr-v">${esc(v)}</span>`+
        `<button class="cr-b" data-copy="${esc(v)}" aria-label="Copy">⧉</button></div>`).join("")+`</div>`:""}
      ${it.q?`<div class="info-links"><a class="info-link" href="https://map.baidu.com/search/${encodeURIComponent(it.q)}" target="_blank" rel="noopener">Baidu Maps ↗</a></div>`:""}
      <button class="info-close" data-info-x>Close</button>
    </div>
  </div>`;
}
function openInfo(it){
  closeInfo();
  const d = document.createElement("div");
  d.innerHTML = infoHtml(it);
  document.body.appendChild(d.firstElementChild);
}
function closeInfo(){
  const el = document.querySelector(".infowrap");
  if(el) el.remove();
}

/* ---- scroll-spy: the card is the info centre — it shows whichever stop the
   feed has most recently scrolled under it. ---- */
let liveBase = 0;      // the stop the clock is actually on
let spyBase  = null;   // the stop the card is currently showing
let spyRaf   = null;

function cardEdge(){
  const h = document.querySelector(".headwrap") || document.querySelector(".head");
  return h ? h.getBoundingClientRect().bottom + 1 : 0;
}
/* the last row FULLY covered by the card — its bottom has passed the card's
   bottom edge, not just its top */
function coveredBase(){
  const edge = cardEdge();
  let gi = null;
  for(const r of document.querySelectorAll(".rows .rowb, .rows .nextcard")){
    if(r.getBoundingClientRect().bottom <= edge){ const j = r.dataset.jump; if(j != null) gi = parseInt(j,10); }
    else break;
  }
  return gi;
}
/* swap the card's contents in place — never re-render the list, so scroll holds */
function updateCard(base){
  const all = allSorted();
  const isLive = base === liveBase;
  const nowM = new Date().getHours()*60 + new Date().getMinutes();
  const head = document.querySelector(".head");
  const nxt  = document.getElementById("nextcard");
  if(head){ head.dataset.base = base; head.innerHTML = headInner(all, base, isLive, nowM, "now"); }
  if(nxt) nxt.innerHTML = headInner(all, base+1, false, 0, "next");
}
/* the carousel: no sticky card, so no scroll-spy needed */
function onScroll(){}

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
  if(isHome){ lastKey = nowKey(); }
  if(tabChanged){
    v.scrollTop = 0;
    const nc = document.querySelector(".pcard.is-now");
    if(nc) nc.scrollIntoView({ block:"start" });
  }
  lastTab = tab;
}

document.querySelectorAll(".app-nav button").forEach(b=>
  b.addEventListener("click",()=>{ tab=b.dataset.tab; paint(); }));

document.addEventListener("click",e=>{
  // tap a card -> the tinted info card
  const card=e.target.closest("[data-card]");
  if(card && !e.target.closest("[data-copy]")){
    const it = allSorted()[parseInt(card.dataset.card,10)];
    if(it) openInfo(it);
    return;
  }
  if(e.target.closest("[data-info-x]") || (e.target.classList && e.target.classList.contains("infowrap"))){
    closeInfo(); return;
  }
  const c=e.target.closest("[data-copy]");
  if(c){
    navigator.clipboard.writeText(c.dataset.copy).then(()=>{
      const o=c.textContent; c.textContent="Copied ✓";
      setTimeout(()=>c.textContent=o,1200);
    });
    return;
  }
  // tap a row -> glide it up under the card (the card then shows it)
  const jm=e.target.closest("[data-jump]");
  if(jm){
    const v=document.getElementById("view"), head=document.querySelector(".head");
    if(v && head){
      const delta = jm.getBoundingClientRect().top - head.getBoundingClientRect().bottom;
      v.scrollBy({ top: delta, behavior: "smooth" });
    }
    return;
  }
  // Live -> back to the top, following the clock
  const lv=e.target.closest("[data-live]");
  if(lv){
    const v=document.getElementById("view");
    if(v) v.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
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

/* the feed scrolls; the card follows whatever goes under it */
document.getElementById("view").addEventListener("scroll", onScroll, { passive:true });

window.addEventListener("resize", moveNavInd);
window.addEventListener("orientationchange",()=>{ if(tab==="now") setTimeout(paint,250); else setTimeout(moveNavInd,250); });

tick(); paint();
setInterval(tick, 15000);
/* advance the live stop without yanking a view the user has scrolled */
setInterval(()=>{
  if(tab !== "now" || nowKey() === lastKey) return;
  const c = document.getElementById("carousel");
  if(c && c.scrollTop > 2) return;         // the carousel is the scroller, not #view
  paint();
}, 30000);

if("serviceWorker" in navigator){
  window.addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
}
