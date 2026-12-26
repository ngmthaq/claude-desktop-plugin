# Animation notes (learned on real shots)

**Motion**
- Wind-up, action, recovery. No linear keys on bodies. Head, ears, mane and tail follow 2-3 frames late.
- Speed comes from pose, few frames and motion blur. Do not stretch the mesh.
- Plant feet with IK while standing. Knockback scrapes the ground and leaves a mark.
- The hit creature must react as strongly as the attacker moves: travel, tilt, debris.

**Impact**
- White flash for **one** frame only, then drop the light at once so both bodies are visible. Hold 2-3 frames. Shake the
  camera and fade it out over about 12 frames.
- With motion blur on, a flash or a camera cut leaks into the frame before it: key it as constant, or turn blur off there.
- Keep sparks and debris hidden until the hold ends, then spread them wide.

**Camera**
- Bind cameras to timeline markers for cuts inside a shot. Fast fighters fill half the width, contact fills three quarters.
- Fast pans over a cracked or patterned floor flicker at low samples: soften the pattern or raise samples for that shot.

**Light**
- Dark creature on dark ground disappears. Use a thin rim light in each creature's own colour, linked to that creature only
  (light linking), and a soft fill on the face. Keep one sky colour across all angles of a scene.

**Blender 5.x**
- Actions are layered: `action.fcurves` may not exist; go through `layers > strips > channelbags`.
- The EEVEE engine id differs between versions; `render_shot.py` picks it. Shader to RGB (toon look) works in EEVEE only.
- `--factory-startup` keeps the user's add-ons and startup file out of the render. Close the same .blend in the app first.
