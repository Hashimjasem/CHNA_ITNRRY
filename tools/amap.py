#!/usr/bin/env python3
"""
tools/amap.py — Amap (高德) client for the trip app.

Credentials are read from OUTSIDE the repo:
    ~/.config/amap.key      the Web服务 API key
    ~/.config/amap.secret   the 数字签名/安全密钥 (optional; signs each request)

Nothing here is ever written into the repo, and no secret is ever printed.
Usage:  python3 tools/amap.py probe
"""
import hashlib, json, os, subprocess, sys, urllib.parse

ROOT        = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
ENV_FILE    = os.path.join(ROOT, ".env")               # project root, gitignored
KEY_FILE    = os.path.expanduser("~/.config/amap.key")  # fallback
SECRET_FILE = os.path.expanduser("~/.config/amap.secret")
BASE = "https://restapi.amap.com/v3"
PLACEHOLDER = "PASTE_"

def _read(path):
    try:
        v = open(path, encoding="utf8").read().strip()
    except OSError:
        return None
    if not v or PLACEHOLDER in v:
        return None
    return v

def _from_env(name):
    try:
        for line in open(ENV_FILE, encoding="utf8"):
            line = line.strip()
            if line.startswith(name + "="):
                v = line.split("=", 1)[1].strip().strip('"').strip("'")
                return v if v and PLACEHOLDER not in v else None
    except OSError:
        pass
    return None

def key():    return _from_env("AMAP_KEY")    or _read(KEY_FILE)
def secret(): return _from_env("AMAP_SECRET") or _read(SECRET_FILE)

def sign(params, sec):
    """Amap: sort params by name, join as k=v&..., append the private key, MD5."""
    q = "&".join(f"{k}={params[k]}" for k in sorted(params))
    return hashlib.md5((q + sec).encode("utf8")).hexdigest()

def call(path, params, sec, signed=True):
    p = dict(params)
    if signed and sec:
        p["sig"] = sign(params, sec)          # sig is computed over the params WITHOUT sig
    url = f"{BASE}/{path}?" + urllib.parse.urlencode(p)
    out = subprocess.run(["curl", "-s", "--max-time", "25", url],
                         capture_output=True, text=True).stdout
    try:
        return json.loads(out)
    except Exception:
        return {"_unparsed": out[:200]}

def clean(obj, *secrets):
    """Never let a credential reach stdout."""
    s = json.dumps(obj, ensure_ascii=False)
    for v in secrets:
        if v:
            s = s.replace(v, "[REDACTED]")
    return s

def probe():
    k, sec = key(), secret()
    print(f"key file:    {'loaded, ' + str(len(k)) + ' chars' if k else 'MISSING/placeholder'}")
    print(f"secret file: {'loaded, ' + str(len(sec)) + ' chars' if sec else 'absent (unsigned will be used)'}")
    if not k:
        print("STOP: no key."); return

    for label, params in [
        ("geocode 华强北", {"address": "华强北", "city": "深圳"}),
        ("geocode 中民时代广场", {"address": "中民时代广场", "city": "深圳"}),
    ]:
        r = call("geocode/geo", dict(params, key=k), sec, signed=True)
        used = "signed"
        if r.get("status") != "1" and sec:
            r = call("geocode/geo", dict(params, key=k), sec, signed=False)
            used = "unsigned (signature rejected or not enabled)"
        print(f"\n[{label}] {used}")
        print("  " + clean(r, k, sec)[:600])

if __name__ == "__main__":
    (probe() if (len(sys.argv) > 1 and sys.argv[1] == "probe")
     else print(__doc__))
