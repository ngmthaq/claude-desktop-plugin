---
name: moves
description: Give a creature 8-10 original fighting moves and draw each one, as timed entries in creature.json plus one Blender still per move and a move sheet. Use after a creature design is approved, or when the user says "vẽ kĩ năng", "tạo chiêu thức", "thêm skill cho nhân vật", "move set", "chiêu cuối".
---

# ngmthaq-fcf:moves — creature → 8-10 drawn moves

> **Focus rules:** Before your first message, read [FOCUS_RULES](../../shared/FOCUS_RULES.md) (once per session) and follow it in every chat message: main point first, no filler, one next action at the end.

## Write the set
Read `creatures/<id>/creature.json`. Every move must grow from the creature's own features, power or weight: if
another creature could use it unchanged, rewrite it. Invent the names in English, 1-3 plain words that hint at the picture ("Pillar March"); search any name that sounds familiar, and
do not reuse named attacks from games or shows.

Cover these roles: `basic`, `dash`, `ranged`, `heavy`, `defence`, `ultimate`. Fill the rest from `counter`, `area`, `setup`,
`transform`. Fields for each move:
- `id`, `name`, `role`
- `timing`: `anticipation`, `active`, `recovery` in frames at 24 fps. Weight lives here: heavy moves wind up for 16-30
  frames, quick ones 4-10. An ultimate winds up for 40 or more.
- `visual`: the shapes on screen, in one sentence. `camera`: the angle that sells it.
- `sfx`: ids from `assets/audio/`. `countered_by`: how the other creature can answer it.

Plan both creatures together: each one's strongest move needs an answer from the other, or the fight has no turns.
At least two moves per creature should change the arena.

**Gate:** show both move lists as a table and wait for "ok" before drawing.

## Draw them
Write `creatures/<id>/moves.py` with `pose(move_id, phase)` for `anticipation`, `active`, `recovery`, so shots reuse the same poses
and effects. Render one 960x540 still of the active moment per move, against a plain backdrop in the creature's
colours, to `preview/moves/<move-id>.png`. Then make `preview/moves/sheet.png`: a grid with the move's name and role
under each picture. Look at every still: the pose must read as a silhouette, and no two moves may look alike.

Run `python3 scripts/validate.py creature <id>`. **Gate:** send both sheets. Wait for "ok" or changes.
