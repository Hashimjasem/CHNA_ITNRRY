/* ============================================================
   app.js — LOGIC
   ------------------------------------------------------------
   Reads the itinerary from data.js (ITEMS, DAY_LABEL, CITY_CN,
   CLOSE_BY) and renders it. Visual styling lives in styles.css.
   ============================================================ */

const pad  = n => String(n).padStart(2,"0");
const dstr = x => x.getFullYear()+"-"+pad(x.getMonth()+1)+"-"+pad(x.getDate());
const hhmm = x => pad(x.getHours())+":"+pad(x.getMinutes());
const esc  = s => (s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const minutes = t => { const [a,b]=t.split(":").map(Number); return a*60+b; };
const sorted  = list => list.slice().sort((a,b)=>minutes(a.t)-minutes(b.t));

/* ---- itinerary.txt is the source of truth; parse it at load ---- */
let ITEMS = [], DAY_LABEL = {};

function parseTxt(text){
  const items = [], labels = {};
  let date = null, city = "shenzhen";
  for (const raw of text.split(/\r?\n/)){
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;          // blank / comment
    const body = line.split("//")[0].trim();              // strip trailing comment
    if (!body) continue;
    if (body.startsWith("==")){                           // day header
      const p = body.replace(/^=+\s*/, "").split("|").map(s=>s.trim());
      date = p[0]; labels[date] = p[1] || date; city = p[2] || "shenzhen";
      continue;
    }
    if (!date || !body.includes("|")) continue;
    const tags = (body.match(/#[a-z]+/gi) || []).map(t => t.slice(1).toLowerCase());
    const f = body.replace(/#[a-z]+/gi, "").split("|").map(s=>s.trim());
    const it = { d:date, t:f[0], title:f[1]||"", place:f[2]||"", note:f[3]||"" };
    if (!/^\d{1,2}:\d{2}$/.test(it.t)) continue;          // skip malformed rows
    if (tags.includes("tbc"))        it.tag = "tbc";
    else if (tags.includes("hk"))    it.tag = "hk";
    else if (tags.includes("halal")) it.tag = "halal";
    else if (tags.includes("train")) it.tag = "train";
    const map = f[4] || "";
    if (map){
      if (/^gm:/i.test(map)) it.gm = map.replace(/^gm:/i,"").trim();
      else {
        let q = map, c = city;
        if (map.includes("@")){ const p = map.split("@").map(s=>s.trim()); q = p[0]; c = p[1]; }
        it.q = q; it.c = c;
      }
    }
    items.push(it);
  }
  return { items, labels };
}

async function loadItinerary(){
  const res = await fetch("itinerary.txt", { cache:"no-cache" });
  if (!res.ok) throw new Error("itinerary.txt — HTTP " + res.status);
  const parsed = parseTxt(await res.text());
  ITEMS = parsed.items; DAY_LABEL = parsed.labels;
}

function mapUrl(it){
  if(it.gm) return "https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(it.gm);
  if(!it.q) return null;
  const city = (typeof CITY_CN!=="undefined" && CITY_CN[it.c]) || "";
  return "https://uri.amap.com/search?keyword="+encodeURIComponent(it.q)+(city?("&city="+encodeURIComponent(city)):"");
}

function tagHtml(it){
  let h="";
  if(it.tag==="halal") h+='<span class="tag halal">halal</span>';
  if(it.tag==="hk")    h+='<span class="tag hk">Hong Kong</span>';
  if(it.tag==="tbc")   h+='<span class="tag tbc">TBC</span>';
  if(it.tag==="train") h+='<span class="tag">train</span>';
  return h;
}

function itemButtons(it){
  const u = mapUrl(it);
  const nav  = u ? `<a class="btn nav" href="${u}" target="_blank" rel="noopener">${it.gm?"Google Maps":"Amap"} ↗</a>` : "";
  const copy = it.q ? `<button class="btn" data-copy="${esc(it.q)}">Copy name</button>` : "";
  return (nav||copy) ? `<div class="row">${nav}${copy}</div>` : "";
}

function itemHtml(it,cls){
  return `<div class="item ${cls||""}">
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

/* ---- close-by quick searches ---- */

function dayArea(){
  const today=dstr(new Date());
  const map=(typeof AREA_BY_DATE!=="undefined")?AREA_BY_DATE:{};
  if(map[today]) return map[today];
  const days=Object.keys(map).sort();
  if(!days.length) return null;
  const d=days.find(x=>x>=today)||days[days.length-1];
  return map[d];
}

function nearUrl(p){
  if(p.gm) return "https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(p.gm);
  if(!p.q) return null;
  const city=(typeof CITY_CN!=="undefined" && CITY_CN[p.c]) || "";
  return "https://uri.amap.com/search?keyword="+encodeURIComponent(p.q)+(city?("&city="+encodeURIComponent(city)):"");
}

function nearbyHtml(){
  const area=dayArea();
  const picks=(typeof NEARBY!=="undefined" && NEARBY[area]) || [];
  if(!picks.length) return "";
  const cells=picks.map(p=>{
    const u=nearUrl(p);
    const tag=(typeof CAT_LABEL!=="undefined" && CAT_LABEL[p.cat]) || p.cat;
    return `<a class="near c-${p.cat}"${u?` href="${u}" target="_blank" rel="noopener"`:""}>`
      + `<span class="near-cat">${esc(tag)}</span>`
      + `<span class="near-name">${esc(p.name)}</span>`
      + (u?`<span class="near-go">${p.gm?"Google Maps":"Amap"} ↗</span>`:"")
      + `</a>`;
  }).join("");
  const label=(typeof AREA_LABEL!=="undefined" && AREA_LABEL[area]) || "";
  return `<h2 class="section">Close by${label?" · "+esc(label):""}</h2><div class="nearby">${cells}</div>`;
}

/* ---- the "now" panel ---- */

function nowBlock(item,isCur,wait){
  const n=new Date();
  const dateStr=n.toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"short"});
  return `<section class="now">
    <div class="now-top">
      <span class="now-time" id="nowClock">${hhmm(n)}</span>
      <span class="now-date">${dateStr}</span>
    </div>
    <div class="now-k">${isCur ? "Right now" : "Up next in "+wait+" min"}</div>
    <div class="now-title">${esc(item.title)}${tagHtml(item)}</div>
    <div class="now-place">${esc(item.place||"")}</div>
    ${item.note?`<div class="now-note">${esc(item.note)}</div>`:""}
    ${itemButtons(item)}
  </section>`;
}

/* ---- the four views ---- */

function renderNow(){
  const now=new Date(), today=dstr(now), mins=now.getHours()*60+now.getMinutes();
  const list=sorted(ITEMS.filter(i=>i.d===today));
  const first=ITEMS[0].d, last=ITEMS[ITEMS.length-1].d;

  if(today<first){
    const day1=sorted(ITEMS.filter(i=>i.d===first))[0];
    return nowBlock(day1,false,0)+dayBlock(first)+nearbyHtml();
  }
  if(today>last)  return `<div class="empty">Trip complete — safe travels home.</div>`;
  if(!list.length) return `<div class="empty">Nothing scheduled today.</div>`+nearbyHtml();

  let idx=-1;
  for(let i=0;i<list.length;i++){ if(mins>=minutes(list[i].t)) idx=i; else break; }
  const cur      = idx>=0 ? list[idx] : null;
  const upcoming = idx>=0 ? list.slice(idx+1) : list.slice();
  const focus    = cur || upcoming[0];
  const rest     = cur ? upcoming.slice(0,2) : upcoming.slice(1,3);
  const wait     = cur ? 0 : minutes(focus.t)-mins;

  return nowBlock(focus, !!cur, wait)
    + (rest[0] ? `<h2 class="section">Up next</h2>`+itemHtml(rest[0]) : "")
    + nearbyHtml()
    + (rest[1] ? `<h2 class="section">After that</h2>`+itemHtml(rest[1]) : "");
}

function renderNext(){
  const now=new Date(), today=dstr(now), mins=now.getHours()*60+now.getMinutes();
  const days=[...new Set(ITEMS.map(i=>i.d))];
  let upcoming=[];
  for(const d of days){
    for(const it of sorted(ITEMS.filter(i=>i.d===d))){
      if(d>today || (d===today && minutes(it.t)>mins)) upcoming.push(it);
    }
    if(upcoming.length>=5) break;
  }
  if(!upcoming.length) return `<div class="empty">Nothing left — enjoy the last evening.</div>`;
  let html=`<h2 class="section">Up next</h2>`, lastDay=null;
  for(const it of upcoming.slice(0,5)){
    if(it.d!==lastDay){ html+=`<div class="day">${DAY_LABEL[it.d]||it.d}</div>`; lastDay=it.d; }
    html+=itemHtml(it);
  }
  return html;
}

function renderToday(){
  const today=dstr(new Date());
  if(!ITEMS.some(i=>i.d===today)){
    return `<div class="empty">No plan for today (${today}).</div>`
      + `<h2 class="section">Today = trip day 1?</h2>` + dayBlock(ITEMS[0].d);
  }
  return dayBlock(today);
}

/* Full tab: collapsed day accordion. Open days are remembered across renders. */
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

const RENDER = { now:renderNow, next:renderNext, today:renderToday, full:renderFull };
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

function paint(){
  document.getElementById("view").innerHTML = RENDER[tab]();
  document.querySelectorAll(".app-nav button")
    .forEach(b=>b.classList.toggle("on", b.dataset.tab===tab));
  if(tab==="now") lastKey = nowKey();
  window.scrollTo({top:0});
}

document.querySelectorAll(".app-nav button").forEach(b=>
  b.addEventListener("click",()=>{ tab=b.dataset.tab; paint(); }));

document.addEventListener("click",e=>{
  const c=e.target.closest("[data-copy]");
  if(c){
    navigator.clipboard.writeText(c.dataset.copy).then(()=>{
      const o=c.textContent; c.textContent="Copied ✓";
      setTimeout(()=>c.textContent=o,1200);
    });
    return;
  }
  // remember open/closed day accordions (Full tab)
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

tick();
loadItinerary().then(paint).catch(err=>{
  document.getElementById("view").innerHTML =
    '<div class="empty">Could not load itinerary.txt<br>' + esc(String(err && err.message || err)) + '</div>';
});
setInterval(tick, 15000);
setInterval(()=>{ if(tab==="now" && nowKey()!==lastKey) paint(); }, 30000);

if("serviceWorker" in navigator){
  window.addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
}
