"""Join rendered shots and the mix into one MP4.
python3 scripts/assemble.py <fight> [rough|draft|final|best] [--allow-missing] [--silent]
best: for each shot the most recently finished version of any quality, at 960x540 (used by the preview page).
--allow-missing puts a grey card where a shot is not rendered yet."""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SIZE = {"rough": (640, 360), "draft": (960, 540), "final": (1920, 1080), "best": (960, 540)}
def finished(F, s, q):
    """mtime of the newest frame when the shot is complete at this quality, else None"""
    d = os.path.join(F, "frames", q, s["id"])
    try: return max(os.path.getmtime(os.path.join(d, f"{i:04d}.png")) for i in range(1, s["frames"]+1))
    except OSError: return None
def pick(F, s, q):
    v = [(m, k) for k in (("rough", "draft", "final") if q == "best" else (q,)) if (m := finished(F, s, k))]
    return max(v) if v else (None, None)
def main(slug, q="draft", missing=False, silent=False):
    F = os.path.join(ROOT, "fights", slug); fight = json.load(open(os.path.join(F, "fight.json"))); fps = str(fight["fps"]); W, H = SIZE[q]
    tmp = os.path.join(F, "out", "clips-"+q); os.makedirs(tmp, exist_ok=True); lst = []; miss = []
    enc = ["-vf", f"scale={W}:{H}", "-c:v", "libx264", "-preset", "veryfast" if q in ("best", "rough") else "medium", "-crf", "16" if q == "final" else "20", "-g", fps, "-pix_fmt", "yuv420p", "-r", fps]
    run = lambda c: subprocess.run(["ffmpeg", "-v", "error", "-y"]+c, check=True)
    for s in fight["shots"]:
        m, k = pick(F, s, q)
        if m:
            clip = os.path.join(tmp, f"{s['id']}-{k}.mp4")
            if not os.path.exists(clip) or os.path.getmtime(clip) < m:
                run(["-framerate", fps, "-start_number", "1", "-i", os.path.join(F, "frames", k, s["id"], "%04d.png"), "-frames:v", str(s["frames"])]+enc+[clip])
        else:
            miss.append(s["id"]); clip = os.path.join(tmp, f"card-{s['frames']}.mp4")
            if missing and not os.path.exists(clip): run(["-f", "lavfi", "-i", f"color=0x303030:s={W}x{H}:r={fps}", "-frames:v", str(s["frames"])]+enc+[clip])
        lst.append(clip)
    if miss and not missing: sys.exit("not fully rendered: "+", ".join(miss))
    L = os.path.join(tmp, "list.txt"); open(L, "w").write("".join("file '"+c.replace("'", "'\\''")+"'\n" for c in lst))
    out = os.path.join(F, "out", f"{slug}-{q}.mp4"); wav = os.path.join(F, "out", "mix.wav"); snd = not silent
    if snd and not os.path.exists(wav): sys.exit("no out/mix.wav: run scripts/mix.py first, or use --silent")
    run(["-f", "concat", "-safe", "0", "-i", L]+(["-i", wav, "-map", "0:v", "-map", "1:a", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "256k"] if snd else [])+["-c:v", "copy", "-movflags", "+faststart", out+".part.mp4"])
    os.replace(out+".part.mp4", out); print(out, "| missing:", ", ".join(miss) or "none"); return out
if __name__ == "__main__":
    a = [x for x in sys.argv[1:] if not x.startswith("--")]
    main(a[0], a[1] if len(a) > 1 else "draft", "--allow-missing" in sys.argv, "--silent" in sys.argv)
