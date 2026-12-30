---
name: moves
description: Give a creature 8-10 original fighting moves and draw each one, as timed entries in creature.json plus one Blender still per move and a move sheet. Use after a creature design is approved, or when the user says "vẽ kĩ năng", "tạo chiêu thức", "thêm skill cho nhân vật", "move set", "chiêu cuối".
---

# ngmthaq-fcf:moves — creature → 8-10 drawn moves

> **Focus rules (every chat message in this run):** long replies hide the main point from the user.
>
> 1. Start with the answer, the result, or the one thing the user must do. No preamble, no recap, no closing pleasantries.
> 2. One topic per message. Finish the main issue first, then offer a side issue in one line.
> 3. Number multi-step instructions: one action per step, the fewest steps that work. Keep lists to 5 items, most important first, and say how many more there are.
> 4. In long work, give one status line, such as `Step 3 of 5 done: login works`. Do not narrate tool calls.
> 5. For an error, give the cause, then the fix. Give time as a number ("about 10 minutes"), not "some time".
> 6. End with the one next action, or the questions you need answered. If there is none, stop.
>
> **Never cut:** what the user must approve or choose from (plans, test cases, comment lists, dry-runs, scripts), failures, risks and warnings, and any exact output format this skill sets. Files you write keep their full content. If the user asks you to explain, explain in full. "normal mode" turns these rules off.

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
