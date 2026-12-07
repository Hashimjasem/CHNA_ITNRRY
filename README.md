# China Trip — Itinerary app

A single-page, installable trip app: **Guangzhou · Shenzhen · Hong Kong**, December 2026.

## What it is
Static HTML + a PWA manifest and service worker. No build step, no dependencies.

- **Now** — what's happening right now, plus a glance at what's next
- **Up Next** — the next few stops
- **Today** — the full day
- **Full** — the whole itinerary, day by day

Each stop has a **nav button** (Amap on the mainland, Google Maps for Hong Kong) and a **copy-name** button for cases where you need to show a driver the Chinese place name.

## Run locally
Open `index.html` in a browser, or serve the folder:

```
python3 -m http.server 8080
```

## Deploy
Hosted on GitHub Pages from `main` (root). Push to `main` and it publishes at:

`https://hashimjasem.github.io/CHNA_ITNRRY/`

## Install on a phone
Open the URL in the phone browser → **Add to Home Screen**. It then opens full-screen like a native app and loads offline.

## Editing the itinerary
All content lives in the `ITEMS` array near the top of the `<script>` in `index.html` — one object per stop (`d` date, `t` time, `title`, `place`, `note`, `q` hidden Chinese map query, `c` city key, `tag`). Day headings come from `DAY_LABEL`.

## Notes
- Times are **local (China, UTC+8)**; the app compares against the phone's clock.
- Chinese strings are kept **out of the UI** — they only ride inside map links and the copy button.
