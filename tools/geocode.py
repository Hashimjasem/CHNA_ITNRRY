#!/usr/bin/env python3
"""
tools/geocode.py — resolve one coordinate per itinerary stop, cached in tools/coords.json.

Key = the stop's Chinese map query, else its Google-Maps name, else its place text.
Re-run after editing itinerary.txt:  python3 tools/geocode.py
Only new keys are queried, so unchanged stops are never re-geocoded.
Coordinates are straight-line anchor points; the app turns them into hop distances.
"""
import json, os, re, subprocess, time, urllib.parse

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
UA = "trip-itinerary/1.0 (personal trip planning)"

def nominatim(q):
    url = "https://nominatim.openstreetmap.org/search?" + urllib.parse.urlencode(
        {"q": q, "format": "json", "limit": 1})
    try:
        out = subprocess.run(["curl", "-s", "--max-time", "20", "-H", "User-Agent: " + UA, url],
                             capture_output=True, text=True).stdout
        d = json.loads(out) if out.strip() else []
        if d:
            return [round(float(d[0]["lat"]), 5), round(float(d[0]["lon"]), 5)]
    except Exception:
        pass
    return None

def items():
    src = open(os.path.join(ROOT, "data.js"), encoding="utf8").read()
    m = re.search(r"const ITEMS\s*=\s*(\[[\s\S]*?\]);", src)
    body = m.group(1) if m else "[]"
    body = re.sub(r"([{,]\s*)([A-Za-z_]+):", r'\1"\2":', body)
    body = re.sub(r",(\s*[\]}])", r"\1", body)
    return json.loads(body)

def keyof(it):
    return it.get("q") or it.get("gm") or it.get("place") or it.get("title") or ""

TRIES = ["", " 深圳市", " 广州市", " 香港", " Shenzhen China", " Guangzhou China"]

def main():
    path = os.path.join(ROOT, "tools", "coords.json")
    cache = json.load(open(path, encoding="utf8")) if os.path.exists(path) else {}

    keys = []
    for it in items():
        k = keyof(it)
        if k and k not in keys:
            keys.append(k)

    todo = [k for k in keys if k not in cache]
    print(f"{len(keys)} unique stops, {len(todo)} to geocode")
    for k in todo:
        c = None
        for suffix in TRIES:
            c = nominatim(k + suffix)
            if c:
                break
            time.sleep(0.4)
        cache[k] = c
        print(("  OK   " if c else "  MISS ") + k[:64], c if c else "")
        time.sleep(0.9)

    json.dump(cache, open(path, "w", encoding="utf8"),
              ensure_ascii=False, indent=0, sort_keys=True)
    ok = sum(1 for v in cache.values() if v)
    print(f"wrote tools/coords.json — {ok}/{len(cache)} resolved")
    for k, v in cache.items():
        if not v:
            print("  unresolved:", k)

if __name__ == "__main__":
    main()
