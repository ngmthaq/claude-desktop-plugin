---
name: render
description: Set up the fcf Blender project, animate the shots of a fight, render drafts and finals that can be stopped and resumed, check frames, and assemble the 3-5 minute video. Use when fight.json is approved, or when the user says "render trận đấu", "dựng cảnh", "làm animation", "xuất video", "render bị lỗi", "render lâu quá".
---

# ngmthaq-fcf:render — shot list → video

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

## The project
Run on the user's own computer (Claude Code), since Blender needs its GPU:
`bash <this skill>/scripts/init-project.sh`, from **the folder the user has open**: that folder becomes the project. Pass another path only when
the user names one; never pick a different place yourself. Run it at the start of every run: it sets the project up, or updates `scripts/` when the
plugin is newer, keeping the old scripts as a backup and all the user's work. When it prints `STOP` (home folder, a plugin repository, or a folder
with its own `scripts`, `lib`…), show the reason, offer a new subfolder such as `./<slug>`, and wait for the answer. Needs Blender 4.2+,
ffmpeg, git, Python 3 with numpy and scipy. Ask before installing any of them.
Without a shell on the user's computer, write the files into a connected folder and give the user the commands to run.

```
creatures/<id>/   creature.json build.py moves.py refs/ preview/
arenas/<id>/      arena.json build.py preview/
fights/<slug>/    fight.json shots/<id>.py events/<id>.json frames/<quality>/<id>/ out/
lib/              fcf_style.py + helpers shared by shots       assets/audio|hdri|models
```

## Writing a shot
`fights/<slug>/shots/<id>.py` defines `build(ctx)`; `ctx` has `root, fight, shot, quality`. Clear the default scene, build the arena in the shot's
state and both creatures, set `scene.camera`, animate, and **return the sound events**
(`[{"sfx": "slam", "frame": 27, "db": 0, "pan": -0.2, "hit": true}]`). See [references/animation.md](references/animation.md) first.
Put anything used twice in `lib/`. One Sonnet developer per shot, in parallel only when they touch different files.

## Order of work
1. **Test shot.** Take one hero shot to draft, fix it, then render 5 frames of it in `final`. Everything learned goes into `lib/` before
   the rest are written.
2. **Tell the user the render time:** `python3 scripts/estimate.py <slug> final <seconds per frame>`. Four minutes is 5,760 frames: at 13 s each,
   about 21 hours. Offer: fewer samples, 720p, a shorter fight, or several nights. **Gate.**
3. **Blockout.** Start the page of ngmthaq-fcf:preview. All shots with simple poses, then `bash scripts/render.sh <slug> rough`: viewport look, no lights or effects,
   for judging motion, timing and camera in a fraction of the draft time. Creatures and arena need `diffuse_color` on their materials (`toon` sets it). **Gate.**
4. **Animate act by act.** Motion fixes in `rough`, then `bash scripts/render.sh <slug> draft a2_s01 a2_s02`, `bash scripts/sheet.sh <slug> draft a2_s01`, look at the sheet, fix, then
   the user watches the act with sound on the preview page. **Gate per act.**
5. **Final:** `bash scripts/render.sh <slug> final`. It keeps finished frames, so it can be stopped and restarted. Editing a creature, arena, `lib/`
   file or shot makes its frames render again: finish all changes first. Commit before starting.
6. Sound with ngmthaq-fcf:audio, then `python3 scripts/assemble.py <slug> final`. Check length, size and three frames of the MP4.

`blender -b --factory-startup -P scripts/render_shot.py -- --fight S --shot ID --check` builds a shot, writes its events and reports any
`visible` creature that leaves the frame. Add `--frames 1,24,46` instead to render only those frames.

## Look before you report
Open the sheet of every shot. Check: contact frames show both bodies, feet neither slide nor sink, faces are lit, creatures
stand out from the ground, the first frame matches the last shot's `handoff`. Say plainly what is still weak.
