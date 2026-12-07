// tools/export-txt.js  —  generate itinerary.txt from data.js (one-off / re-sync helper)
// run:  node tools/export-txt.js
const fs   = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const src  = fs.readFileSync(path.join(root, "data.js"), "utf8");
const api  = new Function(src + "\n;return {ITEMS, DAY_LABEL};")();
const { ITEMS, DAY_LABEL } = api;

const dates = [...new Set(ITEMS.map(i => i.d))].sort();

const out = [];
out.push("# ============================================================");
out.push("# China Trip - itinerary   (THIS IS THE FILE TO EDIT)");
out.push("# ============================================================");
out.push("#   Day header :  == YYYY-MM-DD | Day heading | city");
out.push("#   Stop line  :  TIME | Title | Place | Note | Map");
out.push("#     Map  : a Chinese place name  -> Amap");
out.push("#            \"gm:English name\"      -> Google Maps");
out.push("#            add  @guangzhou  (or @shenzhen) to force a stop's city");
out.push("#     Tags : add #halal #hk #tbc #train anywhere on the line");
out.push("#     Notes: text after // is ignored; lines starting with # are comments");
out.push("#   Times are local (China, UTC+8).");
out.push("# ============================================================");
out.push("");

for (const d of dates) {
  const list = ITEMS.filter(i => i.d === d).sort((a, b) => a.t.localeCompare(b.t));
  const counts = {};
  list.forEach(i => { if (i.c) counts[i.c] = (counts[i.c] || 0) + 1; });
  const def = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0] || "shenzhen";

  out.push(`== ${d} | ${DAY_LABEL[d] || d} | ${def}`);
  for (const it of list) {
    const map = it.gm ? "gm:" + it.gm
              : it.q  ? it.q + (it.c && it.c !== def ? "@" + it.c : "")
              : "";
    const tag = it.tag ? " #" + it.tag : "";
    const fields = [it.t, it.title, it.place || "", it.note || "", map];
    while (fields.length > 2 && fields[fields.length - 1] === "") fields.pop();
    out.push(fields.join(" | ") + tag);
  }
  out.push("");
}

fs.writeFileSync(path.join(root, "itinerary.txt"), out.join("\n"));
console.log(`wrote itinerary.txt — ${ITEMS.length} stops, ${dates.length} days`);
