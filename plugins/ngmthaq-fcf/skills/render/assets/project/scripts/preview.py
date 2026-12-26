"""Preview page for a fight: video, shots, creatures, moves, arena. View only, this computer only.
python3 scripts/preview.py <fight> [--port 8766] [--open]     Ctrl+C stops it"""
import json, mimetypes, os, re, subprocess, sys, threading, time, webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import unquote, urlparse
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.realpath(os.path.dirname(HERE)); sys.path.insert(0, HERE)
import assemble
build = {"busy": False, "error": ""}
def js(*p, default=None):
    try: return json.load(open(os.path.join(ROOT, *p)))
    except (OSError, ValueError): return default
def mt(p):
    try: return os.path.getmtime(p)
    except OSError: return 0
def url(p): return "/f/"+os.path.relpath(p, ROOT).replace(os.sep, "/")+f"?v={int(mt(p))}"
def pics(*p):
    d = os.path.join(ROOT, *p)
    try: n = sorted(x for x in os.listdir(d) if x.lower().endswith((".png", ".jpg", ".jpeg", ".webp")))
    except OSError: return []
    return [{"name": os.path.splitext(x)[0], "url": url(os.path.join(d, x))} for x in n]
def shot(F, s, start, review):
    m, q = assemble.pick(F, s, "best"); part = None
    for k in ("rough", "draft", "final"):                # a render in progress
        d = os.path.join(F, "frames", k, s["id"])
        if os.path.isdir(d):
            fr = [x for x in os.listdir(d) if re.fullmatch(r"\d{4}\.png", x)]
            if 0 < len(fr) < s["frames"] and time.time()-mt(d) < 180: part = {"quality": k, "done": len(fr)}
    ok = review.get(s["id"], {}); st = "rendering" if part else "missing" if not m else "changed" if ok.get("ok") and m > ok.get("at", 0) else "approved" if ok.get("ok") else "fix" if ok.get("note") else "review"
    mid = os.path.join(F, "frames", q, s["id"], f"{(s['frames']+1)//2:04d}.png") if m else None
    ev = js(os.path.relpath(os.path.join(F, "events", s["id"]+".json"), ROOT), default=[])
    return {**{k: s.get(k) for k in ("id", "act", "frames", "beat", "camera", "state", "moves", "hero")}, "start": start, "status": st, "quality": q, "progress": part,
            "note": ok.get("note", ""), "thumb": url(mid) if mid else None, "events": [{"frame": e["frame"], "sfx": e["sfx"], "hit": bool(e.get("hit"))} for e in ev]}
def state(slug):
    F = os.path.join(ROOT, "fights", slug); f = js("fights", slug, "fight.json"); r = js("fights", slug, "review.json", default={})
    if not f: return {"error": "fight.json"}
    n = 0; sh = []
    for s in f["shots"]: sh.append(shot(F, s, n, r)); n += s["frames"]
    cr = []
    for k in "ab":
        c = js("creatures", f[k], "creature.json", default={}); st = {x["name"]: x["url"] for x in pics("creatures", f[k], "preview", "moves")}
        cr.append({"id": f[k], **{x: c.get(x) for x in ("name", "concept", "power", "weakness", "palette")}, "images": pics("creatures", f[k], "preview"),
                   "moves": [{**{x: m.get(x) for x in ("id", "name", "role", "visual", "timing", "countered_by")}, "image": st.get(m["id"])} for m in c.get("moves", [])]})
    a = js("arenas", f["arena"], "arena.json", default={}); v = os.path.join(F, "out", slug+"-best.mp4")
    return {"title": f["title"], "story": f.get("story"), "fps": f["fps"], "frames": n, "language": f.get("language", "vi"), "shots": sh, "creatures": cr,
            "arena": {**{x: a.get(x) for x in ("name", "concept", "seam", "states", "hazards")}, "images": pics("arenas", f["arena"], "preview")},
            "video": url(v) if os.path.exists(v) else None, "building": build["busy"], "build_error": build["error"]}
def builder(slug):
    """Rebuild the video when a shot is finished or its sound events change."""
    F = os.path.join(ROOT, "fights", slug); last = None
    while True:
        f = js("fights", slug, "fight.json")
        if f:
            sig = (mt(os.path.join(F, "fight.json")), tuple((assemble.pick(F, s, "best"), mt(os.path.join(F, "events", s["id"]+".json"))) for s in f["shots"]))
            if sig != last and any(x[0][0] for x in sig[1]):
                build["busy"] = True; build["error"] = ""
                mix = subprocess.run([sys.executable, os.path.join(HERE, "mix.py"), slug], capture_output=True, text=True)
                if mix.returncode: build["error"] = "mix: "+(mix.stderr.strip().splitlines() or ["?"])[-1]
                c = subprocess.run([sys.executable, os.path.join(HERE, "assemble.py"), slug, "best", "--allow-missing"]+(["--silent"] if mix.returncode else []), capture_output=True, text=True)
                if c.returncode: build["error"] = "video: "+(c.stderr.strip().splitlines() or ["?"])[-1]
                build["busy"] = False
            last = sig
        time.sleep(3)
def handler(slug, port):
    ok_path = re.compile(rf"(creatures/[^/]+/preview/|arenas/[^/]+/preview/|fights/{re.escape(slug)}/(frames|out)/).+\.(png|jpe?g|webp|mp4)$")
    class H(BaseHTTPRequestHandler):
        protocol_version = "HTTP/1.1"
        def log_message(self, *a): pass
        def send(self, code, body=b"", kind="text/plain", extra=()):
            self.send_response(code); self.send_header("Content-Type", kind); self.send_header("Content-Length", str(len(body))); self.send_header("Cache-Control", "no-store")
            for k, v in extra: self.send_header(k, v)
            self.end_headers(); self.wfile.write(body)
        def do_GET(self):
            try: self.route()
            except (BrokenPipeError, ConnectionResetError): pass
        def route(self):
            if self.headers.get("Host") not in (f"127.0.0.1:{port}", f"localhost:{port}"): return self.send(403)
            p = unquote(urlparse(self.path).path)
            if p == "/": return self.send(200, open(os.path.join(HERE, "preview.html"), "rb").read(), "text/html; charset=utf-8")
            if p == "/state": return self.send(200, json.dumps(state(slug), ensure_ascii=False).encode(), "application/json")
            r = p[3:]; full = os.path.realpath(os.path.join(ROOT, r))
            if not p.startswith("/f/") or not ok_path.fullmatch(r) or not ok_path.fullmatch(os.path.relpath(full, ROOT).replace(os.sep, "/")) or not os.path.isfile(full): return self.send(404)
            kind = mimetypes.guess_type(full)[0]; size = os.path.getsize(full); a, b, code = 0, size-1, 200
            m = re.fullmatch(r"bytes=(\d*)-(\d*)", self.headers.get("Range", ""))
            if m and (m[1] or m[2]):
                a = int(m[1]) if m[1] else max(0, size-int(m[2])); b = min(size-1, int(m[2])) if m[1] and m[2] else size-1; code = 206
                if a > b: return self.send(416, extra=[("Content-Range", f"bytes */{size}")])
            self.send_response(code); self.send_header("Content-Type", kind); self.send_header("Accept-Ranges", "bytes"); self.send_header("Content-Length", str(b-a+1)); self.send_header("Cache-Control", "max-age=3600")
            if code == 206: self.send_header("Content-Range", f"bytes {a}-{b}/{size}")
            self.end_headers(); left = b-a+1
            with open(full, "rb") as f:
                f.seek(a)
                while left and (d := f.read(min(1 << 18, left))): self.wfile.write(d); left -= len(d)
    return H
if __name__ == "__main__":
    slug = sys.argv[1]; port = int(sys.argv[sys.argv.index("--port")+1]) if "--port" in sys.argv else 8766
    if not js("fights", slug, "fight.json"): sys.exit(f"no readable fights/{slug}/fight.json")
    for port in range(port, port+20):
        try: srv = ThreadingHTTPServer(("127.0.0.1", port), handler(slug, port)); break
        except OSError: continue
    else: sys.exit("no free port")
    threading.Thread(target=builder, args=(slug,), daemon=True).start(); print(f"FCF_PREVIEW_URL=http://127.0.0.1:{port}/", flush=True)
    if "--open" in sys.argv: webbrowser.open(f"http://127.0.0.1:{port}/")
    try: srv.serve_forever()
    except KeyboardInterrupt: pass
