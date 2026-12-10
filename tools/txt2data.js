// tools/txt2data.js — sync itinerary.txt (the editable document) into data.js (what the app uses)
// run:  node tools/txt2data.js
const fs   = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");

let COORDS = {};
try { COORDS = JSON.parse(fs.readFileSync(path.join(root, "tools", "coords.json"), "utf8")); } catch (e) {}

const text = fs.readFileSync(path.join(root, "itinerary.txt"), "utf8");
const items = [], labels = {};
let date = null, city = "shenzhen";

for (const raw of text.split(/\r?\n/)) {
  const line = raw.trim();
  if (!line || line.startsWith("#")) continue;
  const body = line.split("//")[0].trim();
  if (!body) continue;
  if (body.startsWith("==")) {
    const p = body.replace(/^=+\s*/, "").split("|").map(s => s.trim());
    date = p[0]; labels[date] = p[1] || date; city = p[2] || "shenzhen";
    continue;
  }
  if (!date || !body.includes("|")) continue;
  const tags = (body.match(/#[a-z]+/gi) || []).map(t => t.slice(1).toLowerCase());
  const via = (body.match(/via:([a-z]+)/i) || [])[1];
  const kmo = (body.match(/km:([0-9.]+)/i) || [])[1];
  const imt = (body.match(/img:([A-Za-z0-9_-]+)/i) || [])[1];
  const f = body.replace(/#[a-z]+/gi, "").replace(/via:[a-z]+/gi, "")
                 .replace(/km:[0-9.]+/gi, "").replace(/img:[A-Za-z0-9_-]+/gi, "")
                 .split("|").map(s => s.trim());
  const tm = f[0].match(/^(\d{1,2}:\d{2})(?:\s*[-\u2013]\s*(\d{1,2}:\d{2}))?$/);
  if (!tm) continue;
  const t = tm[1];
  const it = { d: date, t, title: f[1] || "", place: f[2] || "", note: f[3] || "" };
  if (tm[2]) it.te = tm[2];
  if (via) it.via = via.toLowerCase();
  if (kmo) it.km = parseFloat(kmo);
  const KEEP = ["vintage","halal","hk","tbc","train","anchor","hop"];
  const ts = tags.filter(x => KEEP.includes(x));
  if (ts.length) it.tags = ts;
  const map = f[4] || "";
  if (map) {
    if (/^gm:/i.test(map)) it.gm = map.replace(/^gm:/i, "").trim();
    else {
      let q = map, c = city;
      if (map.includes("@")) { const p = map.split("@").map(s => s.trim()); q = p[0]; c = p[1]; }
      it.q = q; it.c = c;
    }
  }
  let img = imt || "";
  if (!img && f[5] && !/^(addr|zh):/i.test(f[5])) img = f[5].replace(/^img:/i, "").trim();
  if (img) it.img = img;
  // addr: / zh: pipe fields (may sit anywhere after the image) — free text, so kept as fields not tokens
  for (const x of f) {
    if (/^addr:/i.test(x)) it.addr = x.replace(/^addr:/i, "").trim();
    else if (/^zh:/i.test(x)) it.zh = x.replace(/^zh:/i, "").trim();
  }
  // coords resolve LAST — it.q / it.gm only exist once the map field is parsed
  const co = COORDS[it.q || it.gm || it.place || it.title || ""];
  if (co && co.length === 2) { it.lat = co[0]; it.lon = co[1]; }

  items.push(it);
}

const q = s => JSON.stringify(s);
let out  = "/* data.js — GENERATED from itinerary.txt. Do not hand-edit.\n";
out     += "   Edit itinerary.txt, then run:  node tools/txt2data.js  */\n\n";
out     += "const ITEMS = [\n";
for (const it of items) {
  const p = [`d:${q(it.d)}`, `t:${q(it.t)}`, `title:${q(it.title)}`];
  if (it.place) p.push(`place:${q(it.place)}`);
  if (it.note)  p.push(`note:${q(it.note)}`);
  if (it.q)     p.push(`q:${q(it.q)}`);
  if (it.c)     p.push(`c:${q(it.c)}`);
  if (it.gm)    p.push(`gm:${q(it.gm)}`);
  if (it.img)   p.push(`img:${q(it.img)}`);
  if (it.addr)  p.push(`addr:${q(it.addr)}`);
  if (it.zh)    p.push(`zh:${q(it.zh)}`);
  if (it.te)    p.push(`te:${q(it.te)}`);
  if (it.via)   p.push(`via:${q(it.via)}`);
  if (it.km !== undefined) p.push(`km:${it.km}`);
  if (it.lat !== undefined) { p.push(`lat:${it.lat}`, `lon:${it.lon}`); }
  if (it.tags)   p.push(`tags:${JSON.stringify(it.tags)}`);
  out += "  {" + p.join(", ") + "},\n";
}
out += "];\n\nconst DAY_LABEL = {\n";
for (const d of Object.keys(labels)) out += `  ${q(d)}: ${q(labels[d])},\n`;
out += "};\n";

fs.writeFileSync(path.join(root, "data.js"), out);
console.log(`wrote data.js — ${items.length} stops, ${Object.keys(labels).length} days`);
