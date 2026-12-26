"""Check the project's JSON files.
python3 scripts/validate.py creature <id> | arena <id> | fight <slug>   (exit 1 on errors)"""
import json, os, re, sys
from collections import Counter
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROLES = {"basic", "dash", "ranged", "heavy", "defence", "counter", "area", "setup", "transform", "ultimate"}
MUST = {"basic", "dash", "ranged", "heavy", "defence", "ultimate"}
SOURCES = {"own_design", "real_animal", "mood_only", "text_only"}
err, warn = [], []
def read(*p):
    p = os.path.join(ROOT, *p)
    if not os.path.exists(p): sys.exit(f"missing {p}")
    return json.load(open(p))
def need(d, keys, where):
    for k in keys:
        if d.get(k) in (None, "", [], {}): err.append(f"{where}: '{k}' is empty")
def creature(cid):
    c = read("creatures", cid, "creature.json"); w = f"creature {cid}"
    need(c, ["id", "name", "kind", "must_haves", "concept", "power", "role", "silhouette", "body", "palette", "features", "weakness", "habitat", "voice", "moves", "originality"], w)
    if c.get("id") != cid: err.append(f"{w}: id does not match its folder")
    if not 3 <= len(c.get("palette", {})) <= 5: err.append(f"{w}: palette needs 3-5 named colours")
    if len(c.get("features", [])) < 3: err.append(f"{w}: needs at least 3 signature features of its own")
    o = c.get("originality", {})
    if o.get("source") not in SOURCES: err.append(f"{w}: originality.source must be one of {sorted(SOURCES)}")
    if o.get("review") != "pass": err.append(f"{w}: originality review has not passed")
    if c.get("kind_check") != "pass": err.append(f"{w}: the kind check has not passed (is it recognised as a {c.get('kind')}?)")
    m = c.get("moves", []); ids = [x.get("id") for x in m]
    if not 8 <= len(m) <= 10: err.append(f"{w}: has {len(m)} moves, needs 8-10")
    if len(set(ids)) != len(ids): err.append(f"{w}: duplicate move ids")
    for x in m:
        need(x, ["id", "name", "role", "visual", "timing", "camera", "sfx", "countered_by"], f"{w} move {x.get('id')}")
        if x.get("role") not in ROLES: err.append(f"{w} move {x.get('id')}: role must be one of {sorted(ROLES)}")
        t = x.get("timing", {})
        if not all(isinstance(t.get(k), int) and t[k] > 0 for k in ("anticipation", "active", "recovery")):
            err.append(f"{w} move {x.get('id')}: timing needs anticipation/active/recovery in frames")
    miss = MUST-{x.get("role") for x in m}
    if miss: err.append(f"{w}: no move with role {sorted(miss)}")
    return c
def arena(aid):
    a = read("arenas", aid, "arena.json"); w = f"arena {aid}"
    need(a, ["id", "name", "concept", "from", "seam", "light", "palette", "states", "hazards", "ambience"], w)
    if len(a.get("from", {})) != 2 or not all(len(v) >= 2 for v in a["from"].values()): err.append(f"{w}: 'from' needs both creatures, each giving 2+ elements")
    if len(a.get("states", [])) < 3: err.append(f"{w}: needs 3+ states so the place changes during the fight")
    if len(a.get("hazards", [])) < 2: err.append(f"{w}: needs 2+ hazards made by the two habitats meeting")
    return a
def fight(slug):
    f = read("fights", slug, "fight.json"); w = f"fight {slug}"
    need(f, ["slug", "title", "fps", "a", "b", "arena", "story", "ending", "shots"], w)
    cs = {k: creature(f[k]) for k in ("a", "b")}; ar = arena(f["arena"])
    if set(ar.get("from", {})) != {f["a"], f["b"]}: err.append(f"{w}: the arena was not made from these two creatures")
    mv = {c["id"]: {m["id"] for m in c["moves"]} for c in cs.values()}; st = {s["id"] for s in ar["states"]}
    sh = f["shots"]; sec = sum(s["frames"] for s in sh)/f["fps"]
    lo, hi = f.get("length", [180, 300])
    if not lo <= sec <= hi: err.append(f"{w}: runs {sec:.0f}s, target {lo}-{hi}s")
    if len({s["id"] for s in sh}) != len(sh): err.append(f"{w}: duplicate shot ids")
    used = {k: Counter() for k in mv}; seen = set()
    for i, s in enumerate(sh):
        x = f"shot {s.get('id')}"; need(s, ["id", "act", "frames", "beat", "camera", "state"], x)
        if not re.fullmatch(r"[a-z0-9_]+", s["id"]): err.append(f"{x}: id must be lowercase a-z 0-9 _")
        if s["state"] not in st: err.append(f"{x}: unknown arena state {s['state']}")
        seen.add(s["state"])
        if s["frames"]/f["fps"] > 8: warn.append(f"{x}: {s['frames']/f['fps']:.1f}s is long for one angle")
        for who, m in s.get("moves", []):
            if who not in mv or m not in mv[who]: err.append(f"{x}: unknown move {who}/{m}")
            else: used[who][m] += 1
        if i and s["camera"] == sh[i-1]["camera"]: warn.append(f"{x}: same camera as the shot before (jump cut)")
    for k, u in used.items():
        if len(u) < min(8, len(mv[k])): err.append(f"{w}: {k} shows only {len(u)} different moves, needs {min(8, len(mv[k]))}")
        for m, n in u.items():
            if n > 3: warn.append(f"{w}: {k}/{m} used {n} times")
    for s in st-seen: warn.append(f"{w}: arena state '{s}' never appears")
    print(f"{len(sh)} shots, {sec:.0f}s, {sum(s['frames'] for s in sh)} frames, average shot {sec/len(sh):.1f}s")
if __name__ == "__main__":
    {"creature": creature, "arena": arena, "fight": fight}[sys.argv[1]](sys.argv[2])
    for x in warn: print("warning:", x)
    for x in err: print("ERROR:", x)
    print("FAILED" if err else "OK"); sys.exit(bool(err))
