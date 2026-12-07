# China Trip — Itinerary app

A single-page, installable trip app: **Guangzhou · Shenzhen · Hong Kong**, December 2026.

## Structure — no build step

| File | What it is | When to touch it |
|---|---|---|
| **`itinerary.txt`** | **The itinerary** — plain text, the source of truth | **to change plans** |
| `config.js` | City names + the "Close by" picks per area | to change nearby suggestions |
| `styles.css` | All visual styling | to make it pretty |
| `app.js` | Logic — fetches + parses `itinerary.txt` | rarely |
| `index.html` | Markup shell only | rarely |

Zero dependencies, no build. The app **fetches and parses `itinerary.txt` at load**, so editing the `.txt` and reloading is all it takes.

## Making it pretty

Open **`styles.css`**. Everything you'd want to change sits in the **`:root` token block at the top**:

```css
--bg: #0b0f14;        /* page background   */
--card: #141b23;      /* card background   */
--accent: #f5a524;    /* Now highlight + active tab */
--accent-2: #2dd4bf;  /* times + clock     */
--radius: 16px;       /* corner rounding   */
--max-w: 720px;       /* column width on desktop */
```

Change those and the whole app re-themes. For deeper changes: `.hero` (the banner), `.item` (each stop card), `.tag`, `a.btn`, `.app-nav` (bottom bar).

## Run locally

```bash
python3 -m http.server 8080    # then open http://localhost:8080
```

(Opening `index.html` directly works too — it's plain scripts, no modules.)

## Deploy

GitHub Pages from `main` (root). Push and it publishes at:

`https://hashimjasem.github.io/CHNA_ITNRRY/`

## Install on a phone

Open the URL in the phone browser → **Add to Home Screen**. Opens full-screen like an app and works offline.

## Editing the itinerary — `itinerary.txt`

```
== 2026-12-10 | Thu 10 Dec · Nanshan | shenzhen
14:00 | Nantou Ancient City | Nanshan | Restored old town | 南头古城 #tbc
```

- **Day header:** `== YYYY-MM-DD | Day heading | city`
- **Stop:** `TIME | Title | Place | Note | Map` (last fields optional)
- **Map:** a Chinese place name → Amap · `gm:English name` → Google Maps · add `@guangzhou` to force a stop's city
- **Tags:** `#halal` · `#hk` · `#tbc` · `#train`
- **Comments:** lines starting with `#`, or text after `//`

Malformed lines are skipped, so a typo costs one row, not the app.

## Notes

- Times are **local (China, UTC+8)**; the app reads the phone's clock.
- Chinese strings stay **out of the UI** — they only ride inside map links and the copy button.
- Bumping `CACHE` in `sw.js` (e.g. `v2` → `v3`) forces installed phones to pick up new assets.
