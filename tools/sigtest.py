#!/usr/bin/env python3
"""Diagnose the Amap signature: raw vs url-encoded values, ASCII vs Chinese params."""
import hashlib, json, os, subprocess, urllib.parse

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")

def env(name):
    try:
        for line in open(os.path.join(ROOT, ".env"), encoding="utf8"):
            line = line.strip()
            if line.startswith(name + "="):
                return line.split("=", 1)[1].strip()
    except OSError:
        pass
    return ""

KEY, SEC = env("AMAP_KEY"), env("AMAP_SECRET")

def sig_raw(params):
    q = "&".join(f"{k}={params[k]}" for k in sorted(params))
    return hashlib.md5((q + SEC).encode("utf8")).hexdigest()

def sig_enc(params):
    q = "&".join(f"{k}={urllib.parse.quote(str(params[k]), safe='')}" for k in sorted(params))
    return hashlib.md5((q + SEC).encode("utf8")).hexdigest()

def call(path, params, signer):
    p = dict(params)
    if signer: p["sig"] = signer(params)
    url = "https://restapi.amap.com/v3/" + path + "?" + urllib.parse.urlencode(p)
    out = subprocess.run(["curl", "-s", "--max-time", "25", url], capture_output=True, text=True).stdout
    try:
        d = json.loads(out)
    except Exception:
        return "unparsed"
    s = json.dumps(d, ensure_ascii=False)
    s = s.replace(KEY, "[KEY]").replace(SEC, "[SEC]")
    return s[:150]

# ASCII-only call
route = {"origin": "114.10026,22.55956", "destination": "114.04965,22.54229"}
# Chinese call
geo   = {"address": "华强北", "city": "深圳"}

print("secret loaded:", bool(SEC), "| key loaded:", bool(KEY))
print()
for label, signer in [("unsigned", None), ("raw values", sig_raw), ("url-encoded", sig_enc)]:
    print(f"  route  [{label:12}] {call('direction/driving', route, signer)}")
print()
for label, signer in [("unsigned", None), ("raw values", sig_raw), ("url-encoded", sig_enc)]:
    print(f"  geo    [{label:12}] {call('geocode/geo', geo, signer)}")
