---
name: arena
description: Build a battle arena that fuses the habitats of two creatures, with a meeting seam, hazards and stages of destruction, as arena.json plus a Blender build script. Use after both creatures are approved, or when the user says "tạo môi trường", "sân đấu", "bối cảnh đánh nhau", "arena", "battlefield".
---

# ngmthaq-fcf:arena — two creatures → one battlefield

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

Output in `arenas/<id>/`: `arena.json`, `build.py`, `preview/`. Example: the pipeline skill's `examples/arena-*.json`.

## Fuse, don't split
Two halves side by side is a weak answer. Ask what happens when the two habitats have been touching for a thousand
years, and design that place.
- `from`: at least two elements from each creature's habitat, keyed by creature id.
- `seam`: what the contact creates that neither has alone (lava + glacier: black glass, steam vents).
- `hazards`: two or more dangers born from the seam. Both fighters can use them.
- `states`: three or more, from calm to ruined to aftermath. Moves cause the changes. Over 3-5 minutes this keeps the
  picture fresh.
- `light` and `palette`: each creature must stand out from every part of the ground. Check dark on dark first.
- `ambience`: `[["sfx-id", dB], ...]`, looping sounds from `assets/audio/`.

Name it in English. Offer two or three concepts and wait for the pick.

## Build
`build.py` defines `build(state)`, making everything in the collection `ARENA`: a flat fighting area at least 18 m wide at
Z = 0, landmarks on each side so viewers keep their bearings, and a background that is simple and soft (see the
creature skill's `references/style.md`). Use CC0 skies (Poly Haven) or painted gradients. Keep it light: every frame of the
video pays for it. Heavy volumes are drawn as cards or flat shapes.

Render each state wide at 960x540 **with both creatures placed in it**, plus one low angle. Look at them: can you find
both creatures in half a second? If not, change the light or the ground, not the creatures.
Run `python3 scripts/validate.py arena <id>`. **Gate:** send the images, wait for "ok".
