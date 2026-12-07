#!/usr/bin/env python3
"""Flag coordinates that are not within ~120 km of any city this trip visits."""
import json, math, os

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
ANCHORS = {           # city -> (lat, lon)
    "shenzhen":  (22.545, 114.06),
    "guangzhou": (23.13, 113.26),
    "hongkong":  (22.30, 114.17),
    "singapore": (1.35, 103.99),
    "perth":     (-31.94, 115.86),
}

def km(a, b):
    r = math.pi / 180
    dLa = (b[0]-a[0])*r; dLo = (b[1]-a[1])*r
    h = math.sin(dLa/2)**2 + math.cos(a[0]*r)*math.cos(b[0]*r)*math.sin(dLo/2)**2
    return 2*6371*math.asin(math.sqrt(h))

def main():
    c = json.load(open(os.path.join(ROOT, "tools", "coords.json"), encoding="utf8"))
    bad = []
    for k, v in sorted(c.items()):
        if not v:
            bad.append((k, None, "UNRESOLVED")); continue
        near = min(ANCHORS.items(), key=lambda a: km(a[1], v))
        d = km(near[1], v)
        if d > 120:
            bad.append((k, v, f"{d:,.0f} km from nearest city ({near[0]})"))
    print(f"{len(c)} coords, {len(bad)} suspect\n")
    for k, v, why in bad:
        print(f"  {k[:52]:<54} {why}")
    json.dump([k for k, _, _ in bad], open(os.path.join(ROOT, "tools", "_bad.json"), "w"), ensure_ascii=False)

if __name__ == "__main__":
    main()
