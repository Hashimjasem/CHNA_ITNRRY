/* ============================================================
   app.js — LOGIC
   ------------------------------------------------------------
   Reads the itinerary from data.js (ITEMS, DAY_LABEL, CITY_CN)
   and renders it. Visual styling lives entirely in styles.css.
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
  let h="";
  if(it.tag==="halal") h+='<span class="tag halal">halal</span>';
  if(it.tag==="hk")    h+='<span class="tag hk">Hong Kong</span>';
  if(it.tag==="tbc")   h+='<span class="tag tbc">TBC</span>';
  if(it.tag==="train") h+='<span class="tag">train</span>';
  return h;
}

function itemHtml(it,cls){
  const u = mapUrl(it);
  const copy = it.q ? `<button class="btn" data-copy="${esc(it.q)}">Copy name</button>` : "";
  const nav  = u ? `<a class="btn nav" href="${u}" target="_blank" rel="noopener">${it.gm?"Google Maps":"Amap"} ↗</a>` : "";
  const buttons = (nav||copy) ? `<div class="row">${nav}${copy}</div>` : "";
  return `<div class="item ${cls||""}">
    <div class="time">${esc(it.t)}</div>
    <div class="body">
      <div class="title">${esc(it.title)}${tagHtml(it)}</div>
      <div class="place">${esc(it.place||"")}</div>
      ${it.note?`<div class="note">${esc(it.note)}</div>`:""}
      ${buttons}
    </div></div>`;
}

const hero = (k,big,m)=>
  `<div class="hero"><div class="k">${esc(k)}</div><div class="big">${esc(big)}</div><div class="m">${esc(m||"")}</div></div>`;

const dayBlock = date =>
  `<div class="day">${DAY_LABEL[date]||date}</div>`
  + sorted(ITEMS.filter(i=>i.d===date)).map(i=>itemHtml(i)).join("");

/* ---- the four views ---- */

function renderNow(){
  const now=new Date(), today=dstr(now), mins=now.getHours()*60+now.getMinutes();
  const list=sorted(ITEMS.filter(i=>i.d===today));
  const first=ITEMS[0].d, last=ITEMS[ITEMS.length-1].d;
  if(today<first) return hero("Before the trip","Starts "+first,"Here's Day 1.")+dayBlock(first);
  if(today>last)  return `<div class="empty">Trip complete — safe travels home.</div>`;
  if(!list.length) return `<div class="empty">Nothing scheduled today. See Full itinerary.</div>`;

  let cur=null, nxt=null;
  for(let i=0;i<list.length;i++){
    const start=minutes(list[i].t);
    const end=(i+1<list.length)?minutes(list[i+1].t):start+60;
    if(mins>=start&&mins<end){ cur=list[i]; nxt=list[i+1]||null; break; }
    if(mins<start){ nxt=list[i]; break; }
  }
  if(cur){
    return hero("Happening now",cur.title,cur.place+" · from "+cur.t)
      + itemHtml(cur,"now")
      + (nxt?`<h2 class="section">Up next</h2>${itemHtml(nxt)}`:"");
  }
  if(nxt){
    const wait=minutes(nxt.t)-mins;
    return hero("Next up in "+wait+" min",nxt.title,DAY_LABEL[today]||today)
      + itemHtml(nxt)
      + `<h2 class="section">Rest of today</h2>`
      + list.slice(list.indexOf(nxt)+1).map(i=>itemHtml(i)).join("");
  }
  return hero("Day's done","Nothing left on the schedule","See Up Next for tomorrow.")+dayBlock(today);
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

function renderFull(){
  return [...new Set(ITEMS.map(i=>i.d))].sort().map(dayBlock).join("");
}

/* ---- wiring ---- */

const RENDER = { now:renderNow, next:renderNext, today:renderToday, full:renderFull };
let tab = "now";

function paint(){
  document.getElementById("view").innerHTML = RENDER[tab]();
  document.querySelectorAll(".app-nav button")
    .forEach(b=>b.classList.toggle("on", b.dataset.tab===tab));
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
  }
});

function tick(){
  const n=new Date();
  document.getElementById("clock").textContent = hhmm(n);
  document.getElementById("clockDate").textContent =
    n.toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"short"});
}

tick(); paint();
setInterval(tick, 15000);
setInterval(()=>{ if(tab==="now") paint(); }, 60000);

if("serviceWorker" in navigator){
  window.addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
}
