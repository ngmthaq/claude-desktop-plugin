"""Render time for the whole fight. python3 scripts/estimate.py <fight> [draft|final] [seconds_per_frame]"""
import json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); slug = sys.argv[1]; q = sys.argv[2] if len(sys.argv) > 2 else "final"
F = os.path.join(ROOT, "fights", slug); f = json.load(open(os.path.join(F, "fight.json"))); sp = os.path.join(F, "frames", q, "speed.json")
if len(sys.argv) > 3: s = float(sys.argv[3])
elif os.path.exists(sp): s = json.load(open(sp))["sec_per_frame"]
else: sys.exit("no timing yet: render one shot at this quality first, or pass seconds per frame")
left = sum(not os.path.exists(os.path.join(F, "frames", q, x["id"], f"{i:04d}.png")) for x in f["shots"] for i in range(1, x["frames"]+1))
tot = sum(x["frames"] for x in f["shots"]); print(f"{tot} frames, {left} left, {s:.2f}s each: {left*s/3600:.1f} hours, about {tot*(2.8 if q=='final' else .8)/1024:.1f} GB of PNG")
