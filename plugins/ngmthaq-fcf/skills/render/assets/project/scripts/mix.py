"""Mix a fight's sound from its event files. python3 scripts/mix.py <fight-slug>
Event: {"sfx": id, "frame": n (1-based, in the shot), "db": -6, "pan": 0, "speed": 1, "cut": secs, "hit": true}
"hit": true ducks ambience and music just before the blow so it lands harder."""
import json, os, sys
import numpy as np
from scipy.io import wavfile
SR = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUD = os.path.join(ROOT, "assets", "audio")
def load(path, cache={}):
    if path not in cache:
        sr, x = wavfile.read(path)
        if sr != SR: sys.exit(f"{path}: need 48 kHz (ffmpeg -i in -ar 48000 -ac 2 -c:a pcm_s16le out.wav)")
        if x.dtype != np.int16: sys.exit(f"{path}: need 16-bit PCM")
        x = x.astype(np.float32)/32768
        cache[path] = np.stack([x, x], 1) if x.ndim == 1 else x[:, :2]
    return cache[path]
def main(slug):
    F = os.path.join(ROOT, "fights", slug); fight = json.load(open(os.path.join(F, "fight.json")))
    fps = fight["fps"]; N = int(sum(s["frames"] for s in fight["shots"])/fps*SR)
    bus = np.zeros((N, 2), np.float32); bed = np.zeros((N, 2), np.float32); t0 = 0; hits = []; silent = []
    for s in fight["shots"]:
        p = os.path.join(F, "events", s["id"]+".json")
        ev = json.load(open(p)) if os.path.exists(p) else []
        if not ev: silent.append(s["id"])
        for e in ev:
            if not 1 <= e["frame"] <= s["frames"]: sys.exit(f"{s['id']}: event frame {e['frame']} outside the shot")
            x = load(os.path.join(AUD, e["sfx"]+".wav")); sp = e.get("speed", 1)
            if sp != 1:
                q = np.arange(0, len(x)-1, sp); i = np.arange(len(x)); x = np.stack([np.interp(q, i, x[:, c]) for c in (0, 1)], 1)
            cut = e.get("cut")
            if cut and len(x) > cut*SR:
                x = x[:int(cut*SR)].copy(); k = min(len(x), int(.25*SR)); x[-k:] *= np.linspace(1, 0, k)[:, None]**2
            t = t0+(e["frame"]-1)/fps; i = int(t*SR); x = x[:N-i]; pan = e.get("pan", 0)
            bus[i:i+len(x)] += x*10**(e.get("db", -6)/20)*np.array([min(1, 1-pan), min(1, 1+pan)])
            if e.get("hit"): hits.append(t)
        t0 += s["frames"]/fps
    for name, db in fight.get("ambience", []):
        x = load(os.path.join(AUD, name+".wav")); bed += np.tile(x, (N//len(x)+1, 1))[:N]*10**(db/20)
    if fight.get("music"):
        x = load(os.path.join(ROOT, fight["music"]["file"]))[:N]; bed[:len(x)] += x*10**(fight["music"].get("db", -16)/20)
    for h in hits:                                      # only touch the samples around the hit
        a, b = max(0, int((h-.18)*SR)), min(N, int((h+1.4)*SR)); t = np.arange(a, b)/SR
        bed[a:b] *= np.interp(t, [h-.18, h-.05, h+.6, h+1.4], [1, .12, .35, 1])[:, None]
    mix = np.tanh(1.25*(bus+bed)); k = int(.4*SR); mix[-k:] *= np.linspace(1, 0, k)[:, None]
    mix *= 10**(-1/20)/(np.abs(mix).max()+1e-9)
    os.makedirs(os.path.join(F, "out"), exist_ok=True); out = os.path.join(F, "out", "mix.wav")
    wavfile.write(out, SR, (mix*32767).astype(np.int16)); print(out, f"{N/SR:.1f}s, {len(hits)} hits")
    if silent: print("no events:", ", ".join(silent))
if __name__ == "__main__": main(sys.argv[1])
