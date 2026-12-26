"""Build, check and render one shot. Run through scripts/render.sh, or:
blender -b --factory-startup -P scripts/render_shot.py -- --fight S --shot ID [--quality rough|draft|final] [--frames 1,20,46] [--check]
The shot file fights/<slug>/shots/<id>.py defines build(ctx) and returns its sound events (list of dicts).
Frames already on disk are kept, so a stopped render continues; they are redone when the sources change."""
import argparse, glob, hashlib, importlib.util, json, os, sys, time
import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
Q = {"rough": (640, 360, 1), "draft": (960, 540, 16), "final": (1920, 1080, 64)}
def load(path):
    s = importlib.util.spec_from_file_location(os.path.basename(path)[:-3], path); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
def in_view(scene, ctx):
    """Creatures live in collections CR_<id>; report when one that should be seen is out of frame."""
    dg = bpy.context.evaluated_depsgraph_get(); out = []
    for cid in ctx["shot"].get("visible", []):
        col = bpy.data.collections.get("CR_"+cid)
        if not col: out.append(f"no collection CR_{cid}"); continue
        pts = [world_to_camera_view(scene, scene.camera, o.evaluated_get(dg).matrix_world @ Vector(c)) for o in col.all_objects if o.type == "MESH" for c in o.bound_box]
        if not any(p.z > 0 and 0 < p.x < 1 and 0 < p.y < 1 for p in pts): out.append(f"{cid} out of frame")
    return out
def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--fight", required=True); ap.add_argument("--shot", required=True)
    ap.add_argument("--quality", default="draft", choices=Q); ap.add_argument("--frames"); ap.add_argument("--check", action="store_true")
    a = ap.parse_args(sys.argv[sys.argv.index("--")+1:]); F = os.path.join(ROOT, "fights", a.fight)
    fight = json.load(open(os.path.join(F, "fight.json"))); shot = next(s for s in fight["shots"] if s["id"] == a.shot)
    src = os.path.join(F, "shots", a.shot+".py"); ctx = dict(root=ROOT, fight=fight, shot=shot, quality=a.quality)
    sc = bpy.context.scene; sc.frame_start, sc.frame_end = 1, shot["frames"]; sc.render.fps = fight["fps"]
    events = load(src).build(ctx) or []; sc = bpy.context.scene
    os.makedirs(os.path.join(F, "events"), exist_ok=True); json.dump(events, open(os.path.join(F, "events", a.shot+".json"), "w"), indent=1, ensure_ascii=False)
    if not sc.camera: sys.exit("shot has no camera")
    if a.check:
        bad = 0
        for f in range(1, shot["frames"]+1, 4):
            sc.frame_set(f)
            for p in in_view(sc, ctx): bad += 1; print(f"CHECK frame {f}: {p}")
        print("CHECK", "FAILED" if bad else "OK"); sys.exit(bool(bad))
    w, h, spp = Q[a.quality]; r = sc.render; r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, 100
    r.image_settings.file_format = "PNG"
    r.engine = next(e for e in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT") if e in [i.identifier for i in r.bl_rna.properties["engine"].enum_items]) if os.environ.get("FCF_ENGINE") is None else os.environ["FCF_ENGINE"]
    if a.quality == "rough":                            # viewport look: motion and camera only, no lights or glow
        r.engine = "BLENDER_WORKBENCH"; r.use_motion_blur = False; sh = sc.display.shading; sc.display.render_aa = "FXAA"
        sh.light = "STUDIO"; sh.color_type = "MATERIAL"; sh.show_backface_culling = True
        sh.background_type = "VIEWPORT"; sh.background_color = (.45, .42, .48)
    if hasattr(sc.eevee, "taa_render_samples"): sc.eevee.taa_render_samples = spp
    if r.engine == "CYCLES": sc.cycles.samples = 4
    out = os.path.join(F, "frames", a.quality, a.shot); os.makedirs(out, exist_ok=True); stamp = os.path.join(out, ".stamp")
    deps = [src]+sorted(glob.glob(os.path.join(ROOT, "lib", "*.py")))+[os.path.join(ROOT, "creatures", fight[k], "build.py") for k in "ab"]+[os.path.join(ROOT, "arenas", fight["arena"], "build.py")]
    hsh = hashlib.sha1(b"".join(open(p, "rb").read() for p in deps if os.path.exists(p))+str(shot["frames"]).encode()).hexdigest()
    if not (os.path.exists(stamp) and open(stamp).read() == hsh):
        old = glob.glob(os.path.join(out, "*.png"))
        for p in old: os.remove(p)
        if old: print(f"sources changed: {len(old)} old frames dropped")
        open(stamp, "w").write(hsh)
    todo = [int(x) for x in a.frames.split(",")] if a.frames else range(1, shot["frames"]+1); n = 0; t0 = time.time()
    for f in todo:
        p = os.path.join(out, f"{f:04d}.png")
        if os.path.exists(p): continue
        sc.frame_set(f); r.filepath = os.path.join(out, "part.png"); bpy.ops.render.render(write_still=True); os.replace(os.path.join(out, "part.png"), p); n += 1
    if n:
        s = (time.time()-t0)/n; print(f"RENDERED {a.shot} {a.quality}: {n} frames, {s:.2f}s each")
        json.dump({"sec_per_frame": s}, open(os.path.join(F, "frames", a.quality, "speed.json"), "w"))
    else: print(f"UP TO DATE {a.shot} {a.quality}")
main()
