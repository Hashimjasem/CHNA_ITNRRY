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

/* ---- the Home card stack: date \u00b7 now \u00b7 up next \u00b7 then ---- */
function cardStack(all, base, isLive, nowM){
  const nowIt = all[base];
  const nextIt = all[base+1] || null;
  const thenIt = all[base+2] || null;
  const img = (nowIt && nowIt.img) ? "assets/"+nowIt.img+".webp" : null;
  homeImg = null; homeKind = nowIt ? kindOf(nowIt) : "landmark";
  const pct = isLive ? pctThrough(nowIt.t, endOf(all, base), nowM) : 100;
  const d = new Date();

  const dateCard = `<section class="cardglass datecard">
      <div class="d-time"${isLive ? ' id="nowClock"' : ""}>${esc(fmtClock(d))}</div>
      <div class="d-day">${esc(d.toLocaleDateString("en-AU",{weekday:"long"}))}</div>
      <div class="d-date">${esc(d.toLocaleDateString("en-AU",{day:"numeric",month:"long"}))}</div>
    </section>`;

  const nowCard = `<section class="cardglass nowcard">
      <div class="nc-label">${isLive ? "Now" : esc(shortDay(nowIt.d))}</div>
      <div class="nc-img"${img ? ` style="background-image:url('${img}')"` : ""}>${img ? "" : heroArt(kindOf(nowIt))}</div>
      <div class="nc-title">${esc(nowIt.title)}${tagHtml(nowIt)}</div>
      <div class="nc-bar"><i style="width:${pct}%"></i></div>
    </section>`;

  const step = (it, label, idx) => !it ? "" : `<section class="cardglass stepcard" data-next="${idx}">
      <div class="sc-label">${label}</div>
      <div class="sc-range">${esc(rangeLabel(all, idx))}</div>
      <div class="sc-title">${esc(it.title)}${tagHtml(it)}</div>
      ${it.place ? `<div class="sc-place">${esc(it.place)}${it.q ? `<button class="copybtn" data-copy="${esc(it.q)}" aria-label="copy"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 012-2h10"/></svg></button>` : ""}</div>` : ""}
    </section>`;

  return dateCard + nowCard + step(nextIt, "Up Next", base+1) + step(thenIt, "Then", base+2);
}

function renderNow(){
  const now = new Date(), today = dstr(now), mins = now.getHours()*60+now.getMinutes();
  const all = allSorted();

  if(viewIdx != null){                                   // previewing: walks the whole trip
    const base = Math.max(0, Math.min(viewIdx, all.length-1));
    return cardStack(all, base, false, mins)
         + futureHtml(all.slice(base+1));
  }

  const list = sorted(ITEMS.filter(i => i.d === today));
  if(!list.length){                                      // between days
    let base = 0;
    for(let i=0;i<all.length;i++){ if(all[i].d >= today){ base = i; break; } }
    return cardStack(all, base, false, mins);
  }

  let k = -1;
  for(let i=0;i<list.length;i++){ if(mins >= minutes(list[i].t)) k = i; else break; }
  const shown = list[k >= 0 ? k : 0];
  const base = Math.max(0, all.indexOf(shown));
  return cardStack(all, base, true, mins);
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

const RENDER = { now:renderNow, today:renderToday, full:renderFull };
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

function paint(){
  document.getElementById("view").innerHTML = RENDER[tab]();
  document.querySelectorAll(".app-nav button")
    .forEach(b=>b.classList.toggle("on", b.dataset.tab===tab));
  moveNavInd();
  const isHome = tab==="now";
  const isPreview = isHome && viewIdx!=null;
  document.body.className = isHome
    ? ("tab-now kind-"+(homeKind||"landmark")+(homeImg?" has-img":"")+(isPreview?" preview":""))
    : ("tab-"+tab);
  if(isHome && homeImg) document.documentElement.style.setProperty("--home-img", 'url("'+homeImg+'")');
  else document.documentElement.style.removeProperty("--home-img");
  if(tab==="now") lastKey = nowKey();
  const m=document.getElementById("view");
  if(m) m.scrollTop = 0;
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
