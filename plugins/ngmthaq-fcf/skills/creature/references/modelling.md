# Modelling a creature with Blender Python

`creatures/<id>/build.py` defines `build(collection_name="CR_<id>")`: it makes the creature in that collection, with
the armature `RIG_<id>`, its origin on the ground between the feet, facing **+X**. It must run again without
leaving copies. Expose `power` (0-1, powered-up form) and expressions as custom properties or shape keys.

**Shape**
- Do not join boxes. Build limbs, neck and tail with the Skin modifier or metaballs, merge the body with a
  voxel remesh, smooth, then shade smooth. Only stone, ice, horn and metal have edges, and those are bevelled.
- A neck or tail starts at least half as thick as the body part it leaves; no pinched joints.
- Legs need a real thigh, knee and heel. Straight tubes look like rubber.
- Set the eyes into sockets: at most a third of the ball shows.
- If a four-legged body still looks stiff after three rounds, start from a CC0 **animal** mesh for anatomy, change
  the proportions, and add the creature's own parts. Record source and licence in `creatures/<id>/credits.json`.

**Rig**
- Skin soft parts with weights; attach stone and ice to a bone. Three bones per leg with IK for fast creatures, two
  spine bones, four tail bones, ears and jaw. Keep bone names when you rebuild, so finished shots still work.
- Test every bone alone, and a crouch and a stretch, before calling it done.

**Checks:** look at every render yourself. Faces and feet first. Budget: 40,000 triangles.
