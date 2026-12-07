/* ============================================================
   scan.js — the Scan tab: what is actually near you right now.
   ------------------------------------------------------------
   This is the ONE part of the app that talks to the network at
   runtime. Home, Today and Full stay fully static and fetch
   nothing; the Amap JS API is loaded lazily, only the first time
   this tab is opened.

   The key used here is a Web端(JS API) key. It is public by
   design — the domain whitelist in the Amap console (limited to
   hashimjasem.github.io) is what protects it. The build-time
   Web服务 key is a different key and never ships.
   ============================================================ */

const SCAN_CATS = [
  { id:"halal",   label:"Halal",    kw:"清真餐厅" },
  { id:"matcha",  label:"Matcha",   kw:"抹茶" },
  { id:"dessert", label:"Dessert",  kw:"甜品" },
  { id:"seven",   label:"7-Eleven", kw:"7-11便利店" }
];

let scanCat   = "halal";
let scanItems = [];
let scanState = "idle";     // idle | locating | searching | ready | cached | denied | offline | error
let scanMsg   = "";
let scanPos   = null;       // GCJ-02 { lat, lng }
let amapLoad  = null;

/* ---------- WGS-84 -> GCJ-02: the offset Chinese maps use ---------- */
function _tfLat(x,y){ let r=-100+2*x+3*y+.2*y*y+.1*x*y+.2*Math.sqrt(Math.abs(x));
  r+=(20*Math.sin(6*x*Math.PI)+20*Math.sin(2*x*Math.PI))*2/3;
  r+=(20*Math.sin(y*Math.PI)+40*Math.sin(y/3*Math.PI))*2/3;
  r+=(160*Math.sin(y/12*Math.PI)+320*Math.sin(y*Math.PI/30))*2/3; return r; }
function _tfLng(x,y){ let r=300+x+2*y+.1*x*x+.1*x*y+.1*Math.sqrt(Math.abs(x));
  r+=(20*Math.sin(6*x*Math.PI)+20*Math.sin(2*x*Math.PI))*2/3;
  r+=(20*Math.sin(x*Math.PI)+40*Math.sin(x/3*Math.PI))*2/3;
  r+=(150*Math.sin(x/12*Math.PI)+300*Math.sin(x/30*Math.PI))*2/3; return r; }
function wgs2gcj(lat, lng){
  if(lat < .8293 || lat > 55.8271 || lng < 72.004 || lng > 137.8347) return { lat, lng };  // outside China
  const a = 6378245.0, ee = 0.00669342162296594323;
  const dLat = _tfLat(lng-105, lat-35), dLng = _tfLng(lng-105, lat-35);
  const rad = lat/180*Math.PI; let m = Math.sin(rad); m = 1 - ee*m*m;
  const sm = Math.sqrt(m);
  return { lat: lat + (dLat*180)/((a*(1-ee))/(m*sm)*Math.PI),
           lng: lng + (dLng*180)/(a/sm*Math.cos(rad)*Math.PI) };
}

/* ---------- the Amap JS API, loaded only on first use ---------- */
function loadAmap(){
  if(amapLoad) return amapLoad;
  amapLoad = new Promise((res, rej)=>{
    if(typeof AMAP !== "undefined") return res();
    if(typeof AMAP_JS === "undefined" || !AMAP_JS.key) return rej(new Error("no key configured"));
    window._AMapSecurityConfig = { securityJsCode: AMAP_JS.security || "" };
    const s = document.createElement("script");
    s.src = "https://webapi.amap.com/maps?v=2.0&key=" + encodeURIComponent(AMAP_JS.key)
          + "&plugin=AMap.PlaceSearch";
    // the loader script returns before AMAP exists — wait for it
    s.onload = ()=>{
      let n = 0;
      const t = setInterval(()=>{
        if(typeof AMAP !== "undefined"){ clearInterval(t); res(); }
        else if(++n > 120){ clearInterval(t); rej(new Error("Amap did not initialise")); }
      }, 100);
    };
    s.onerror = ()=> rej(new Error("Amap failed to load"));
    document.head.appendChild(s);
  });
  return amapLoad;
}

function locate(){
  return new Promise((res, rej)=>{
    if(!navigator.geolocation) return rej({ code:-1 });
    navigator.geolocation.getCurrentPosition(
      p => res(wgs2gcj(p.coords.latitude, p.coords.longitude)),
      e => rej(e),
      { enableHighAccuracy:true, timeout:12000, maximumAge:60000 });
  });
}

function searchHere(cat, pos){
  return new Promise((res)=>{
    const c = SCAN_CATS.find(c => c.id === cat) || SCAN_CATS[0];
    const ps = new AMAP.PlaceSearch({ pageSize:12, pageIndex:1, extensions:"all" });
    ps.searchNearBy(c.kw, [pos.lng, pos.lat], 2500, (status, result)=>{
      if(status !== "complete" || !result || !result.poiList){
        if(status === "no_data") return res({ items: [] });
        return res({ items: [], error: (result && (result.info || result.message)) || status || "search failed" });
      }
      res({ items: (result.poiList.pois || []).map(p => ({
        name: p.name || "",
        addr: p.address || "",
        tel:  p.tel || "",
        dist: (p.distance != null && p.distance !== "") ? +p.distance : null,
        lng:  p.location ? p.location.lng : null,
        lat:  p.location ? p.location.lat : null
      })) });
    });
  });
}

/* ---------- cache the last scan so it survives losing signal ---------- */
const SCAN_KEY = "scan-cache-v1";
function saveCache(){
  try{
    localStorage.setItem(SCAN_KEY, JSON.stringify({ cat:scanCat, at:Date.now(), items:scanItems.slice(0,12) }));
  }catch(e){}
}
function loadCache(){
  try{
    const j = JSON.parse(localStorage.getItem(SCAN_KEY) || "null");
    if(j && j.items && j.items.length){
      scanCat = j.cat || scanCat; scanItems = j.items; scanState = "cached";
      scanMsg = "Last scan · " + timeAgo(j.at);
    }
  }catch(e){}
}
function timeAgo(t){
  const m = Math.round((Date.now()-t)/60000);
  if(m < 1) return "just now";
  if(m < 60) return m + " min ago";
  const h = Math.round(m/60);
  return h < 24 ? h + " h ago" : Math.round(h/24) + " d ago";
}

const distLabel = m => m == null ? "" : (m < 1000 ? Math.round(m) + " m" : (m/1000).toFixed(1) + " km");

function amapLink(it){
  if(it.lng && it.lat)
    return "https://uri.amap.com/marker?position=" + it.lng + "," + it.lat
         + "&name=" + encodeURIComponent(it.name);
  return "https://uri.amap.com/search?keyword=" + encodeURIComponent(it.name);
}

/* ---------- render ---------- */
function renderScan(){
  const cat   = SCAN_CATS.find(c => c.id === scanCat) || SCAN_CATS[0];
  const chips = SCAN_CATS.map(c =>
    `<button class="scan-chip${c.id===scanCat ? " on" : ""}" data-scan-cat="${c.id}">${esc(c.label)}</button>`).join("");

  let rows = "";
  if(scanState === "ready" || scanState === "cached"){
    rows = scanItems.length
      ? scanItems.map(it => `<a class="rowb scan-row" href="${esc(amapLink(it))}" target="_blank" rel="noopener">
          <span class="rb-t">${esc(distLabel(it.dist))}</span>
          <span class="rb-n">${esc(it.name)}${it.addr ? `<i>${esc(it.addr)}</i>` : ""}</span></a>`).join("")
      : `<div class="scan-note">Nothing within 2.5 km.</div>`;
  }

  const status =
    scanState === "locating"  ? "Finding you…" :
    scanState === "searching" ? "Looking for " + cat.label.toLowerCase() + "…" :
    scanState === "denied"    ? "Location is off for this app. Turn it on in Settings, or use the Close by picks on Home." :
    scanState === "offline"   ? "No signal — showing " + (scanMsg || "nothing yet") + "." :
    scanState === "error"     ? (scanMsg || "Something went wrong.") :
    (scanMsg || "Tap Scan here to look around you.");

  return `<section class="head scan-head">
    <div class="clock">
      <div class="d-time scan-title">Scan</div>
      <div class="d-day">Halal · Matcha · Dessert · 7-Eleven</div>
    </div>
    <div class="scan-chips">${chips}</div>
    <button class="scan-go" data-scan-go${scanState==="locating"||scanState==="searching" ? " disabled" : ""}>
      ${scanState==="locating"||scanState==="searching" ? "Scanning…" : "Scan here"}</button>
    <div class="scan-status">${esc(status)}</div>
  </section>
  <div class="rows">${rows}</div>`;
}

/* ---------- actions ---------- */
async function runScan(){
  scanState = "locating"; scanMsg = ""; paint();
  try{
    await loadAmap();
  }catch(e){
    scanState = navigator.onLine ? "error" : "offline";
    scanMsg = navigator.onLine ? "Amap could not be reached." : "";
    paint(); return;
  }
  let pos;
  try{
    pos = scanPos || await locate();
    scanPos = pos;
  }catch(e){
    scanState = (e && e.code === 1) ? "denied" : "offline";
    scanMsg = ""; paint(); return;
  }
  scanState = "searching"; paint();
  try{
    const r = await searchHere(scanCat, pos);
    scanItems = r.items || [];
    if(r.error){
      scanState = "error";
      scanMsg = "Amap said: " + r.error;          // a rejected key should be visible, not empty
    }else{
      scanState = "ready";
      scanMsg = scanItems.length ? ("Near you now · " + distLabel(scanItems[0].dist) + " to the closest") : "";
      saveCache();
    }
  }catch(e){
    scanState = navigator.onLine ? "error" : "offline"; scanMsg = "";
  }
  paint();
}

document.addEventListener("click", e => {
  const chip = e.target.closest("[data-scan-cat]");
  if(chip){
    scanCat = chip.dataset.scanCat;
    if(scanPos && scanState === "ready") runScan(); else { scanMsg = ""; paint(); }
    return;
  }
  const go = e.target.closest("[data-scan-go]");
  if(go){ runScan(); return; }
});

/* first visit to the tab: show the last scan if there is one */
(function(){
  const orig = RENDER.now;
  RENDER.scan = renderScan;
  loadCache();
  window.addEventListener("offline", ()=>{ if(scanState==="ready"){ scanState="cached"; paint(); } });
})();
