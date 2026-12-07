# China Trip — Itinerary app

A single-page, installable trip app: **Guangzhou · Shenzhen · Hong Kong**, December 2026.

## Structure — three layers, no build step

| File | What it is | When to touch it |
|---|---|---|
| `data.js` | **Content** — the itinerary + day headings | to change plans |
| `app.js` | **Logic** — reads `data.js`, renders it | rarely |
| `styles.css` | **Looks** — all visual styling | to make it pretty |
| `index.html` | Markup shell only | rarely |

Zero dependencies. Nothing is compiled — edit a file, reload.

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

## Editing content (`data.js`)

One object per stop:

```js
{ d:"2026-12-10", t:"14:00", title:"Nantou Ancient City",
  place:"Nanshan", note:"…", q:"南头古城", c:"shenzhen", tag:"tbc" }
```

- `d` date `YYYY-MM-DD` · `t` time `HH:MM` (24h) · `title` · `place` · `note` (optional)
- `q` hidden Chinese map query → drives the Amap link + **Copy name** button
- `gm` Google Maps query instead (used for Hong Kong stops)
- `c` city key for Amap (`shenzhen` | `guangzhou`)
- `tag` badge: `halal` · `hk` · `tbc` · `train`
- Day headings live in `DAY_LABEL`

## Notes

- Times are **local (China, UTC+8)**; the app reads the phone's clock.
- Chinese strings stay **out of the UI** — they only ride inside map links and the copy button.
- Bumping `CACHE` in `sw.js` (e.g. `v2` → `v3`) forces installed phones to pick up new assets.
