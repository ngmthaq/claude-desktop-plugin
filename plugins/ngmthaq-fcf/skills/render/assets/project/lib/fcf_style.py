"""House look: anime creature style. Flat colour in 2-3 clean tones, dark coloured outline, soft coloured rim light.
from lib.fcf_style import toon, outline, eye, view, lights"""
import bpy
def _rgba(c):
    """'#rrggbb' (sRGB) or linear tuple -> linear rgba"""
    if isinstance(c, str):
        v = [int(c.lstrip('#')[i:i+2], 16)/255 for i in (0, 2, 4)]
        return tuple(x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in v)+(1,)
    return tuple(c)[:3]+(1,)
def toon(name, base, shadow, light=None, glow=None, glow_strength=0.0, edge=.45):
    """Cel material (EEVEE): shadow below `edge`, base above it, optional light tone. `glow` adds emission; animate the 'Glow' value node."""
    old = bpy.data.materials.get(name)
    if old: return old
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); n = t.nodes.new; L = t.links.new
    out = n("ShaderNodeOutputMaterial"); d = n("ShaderNodeBsdfDiffuse"); s = n("ShaderNodeShaderToRGB"); r = n("ShaderNodeValToRGB"); e = n("ShaderNodeEmission")
    d.inputs["Color"].default_value = (1, 1, 1, 1); L(d.outputs[0], s.inputs[0]); L(s.outputs["Color"], r.inputs["Fac"])
    cr = r.color_ramp; cr.interpolation = "CONSTANT"; cr.elements[0].position = 0; cr.elements[0].color = _rgba(shadow)
    cr.elements[1].position = edge; cr.elements[1].color = _rgba(base)
    if light: x = cr.elements.new(.92); x.color = _rgba(light)
    L(r.outputs["Color"], e.inputs["Color"]); last = e
    if glow:
        g = n("ShaderNodeEmission"); g.inputs["Color"].default_value = _rgba(glow); v = n("ShaderNodeValue"); v.name = v.label = "Glow"; v.outputs[0].default_value = glow_strength
        L(v.outputs[0], g.inputs["Strength"]); a = n("ShaderNodeAddShader"); L(e.outputs[0], a.inputs[0]); L(g.outputs[0], a.inputs[1]); last = a
    L(last.outputs[0], out.inputs["Surface"]); m.diffuse_color = _rgba(base); return m
def outline(ob, color="#1b1420", width=.012):
    """Ink line made from a flipped shell. Give each creature a dark tint of its own main colour, not pure black."""
    name = f"INK_{color}"; m = bpy.data.materials.get(name)
    if not m:
        m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); e = t.nodes.new("ShaderNodeEmission"); o = t.nodes.new("ShaderNodeOutputMaterial")
        e.inputs["Color"].default_value = _rgba(color); t.links.new(e.outputs[0], o.inputs["Surface"]); m.use_backface_culling = True; m.diffuse_color = _rgba(color)
        if hasattr(m, "use_backface_culling_shadow"): m.use_backface_culling_shadow = True
    if ob.modifiers.get("Ink"): return ob
    if not ob.data.materials: raise ValueError(f"{ob.name}: add its material before the outline")
    k = len(ob.data.materials); ob.data.materials.append(m); s = ob.modifiers.new("Ink", "SOLIDIFY")
    s.thickness = width; s.offset = 1; s.use_flip_normals = True; s.use_rim = False; s.material_offset = k; return ob
def eye(name, iris, iris_dark, pupil="#120c14", white="#f6f4ef"):
    """Four flat eye materials: white, iris, lower iris, pupil. Model them as shallow stacked discs, with 1-2 white highlight discs on top."""
    f = lambda k, c: toon(f"{name}_{k}", c, c)
    return dict(white=f("white", white), iris=f("iris", iris), iris_dark=f("iris_dark", iris_dark), pupil=f("pupil", pupil), shine=f("shine", "#ffffff"))
def view(scene):
    """Keep the palette as designed: AgX/Filmic would grey the flat colours."""
    scene.view_settings.view_transform = "Standard"; scene.view_settings.look = "None"; scene.view_settings.exposure = 0; scene.view_settings.gamma = 1
def lights(scene, sky="#c65a8a", ambient=.12, key=2.9, angle=(.75, .45, 0)):
    """Balanced for toon(): the ramp reads brightness, so a stronger key or sky moves the shadow edge. The visible sky keeps full colour."""
    l = bpy.data.objects.get("KEY") or bpy.data.objects.new("KEY", bpy.data.lights.new("KEY", "SUN"))
    if l.name not in scene.collection.objects: scene.collection.objects.link(l)
    l.data.energy = key; l.data.color = (1, 1, 1); l.data.angle = 0; l.rotation_euler = angle
    w = bpy.data.worlds.get("FCF_SKY") or bpy.data.worlds.new("FCF_SKY"); scene.world = w; w.use_nodes = True; t = w.node_tree; t.nodes.clear(); n = t.nodes.new; L = t.links.new
    a, b, m, p, o = n("ShaderNodeBackground"), n("ShaderNodeBackground"), n("ShaderNodeMixShader"), n("ShaderNodeLightPath"), n("ShaderNodeOutputWorld")
    a.inputs[0].default_value = (1, 1, 1, 1); a.inputs[1].default_value = ambient; b.inputs[0].default_value = _rgba(sky); b.inputs[1].default_value = 1
    L(p.outputs["Is Camera Ray"], m.inputs[0]); L(a.outputs[0], m.inputs[1]); L(b.outputs[0], m.inputs[2]); L(m.outputs[0], o.inputs["Surface"]); return l
