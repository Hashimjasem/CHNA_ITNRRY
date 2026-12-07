#!/usr/bin/env python3
"""Geocode itinerary stops via Nominatim (curl, so macOS certs are used),
then compute straight-line distances and cache them for the trip app."""
import json, subprocess, sys, time, urllib.parse, math, os

UA = "trip-itinerary/1.0 (personal trip planning)"

def geocode(q):
    url = "https://nominatim.openstreetmap.org/search?" + urllib.parse.urlencode(
        {"q": q, "format": "json", "limit": 1})
    try:
        out = subprocess.run(["curl", "-s", "--max-time", "20", "-H", "User-Agent: " + UA, url],
                             capture_output=True, text=True).stdout
        d = json.loads(out) if out.strip() else []
        if not d:
            return None
        return (float(d[0]["lat"]), float(d[0]["lon"]), d[0]["display_name"])
    except Exception as e:
        return None

def haversine(a, b):
    R = 6371.0
    la1, lo1 = math.radians(a[0]), math.radians(a[1])
    la2, lo2 = math.radians(b[0]), math.radians(b[1])
    h = math.sin((la2 - la1) / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin((lo2 - lo1) / 2) ** 2
    return 2 * R * math.asin(math.sqrt(h))

if __name__ == "__main__":
    for q in sys.argv[1:]:
        print(q, "->", geocode(q))
        time.sleep(1.2)
