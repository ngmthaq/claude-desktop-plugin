---
name: render
description: Build and render vms animated videos with Remotion (React + GSAP + Three.js) — set up the vms studio project, write custom animated scenes, preview stills, and render MP4 in 9:16 (TikTok/Reels/Shorts) and 16:9 (YouTube). Use when the user wants to render/export a vms video, set up or update the video studio, add or fix an animation/scene, change the look (colors, fonts, captions), or as step 3 of ngmthaq-vms:pipeline. Also use for "dựng video", "xuất video", "render lại", "sửa cảnh".
---

# ngmthaq-vms:render — timeline.json → MP4

## The studio
A Remotion project (template in this skill's `assets/studio/`; the skill's base directory is shown
when the skill loads). Requires Node 20+, ffmpeg, Chrome (Remotion downloads its own headless
Chrome if none is found) and, for voice, VieNeu-TTS (edge-tts as fallback). Every command in the vms skills
(`node scripts/…`, `bash scripts/…`, `npx …`) runs **inside the studio, wherever it lives**.

### Where the studio lives — pick the first that applies
The studio must live where the user can get at the MP4s, and its commands need Node, ffmpeg,
Chrome and (for voice) VieNeu-TTS — a local Python model downloaded from Hugging Face on first use
(edge-tts, the fallback, needs internet access to Microsoft's TTS service).

1. **A normal shell on the user's computer** (Claude Code):
   `bash <render skill dir>/scripts/init-studio.sh [dir]` (default `~/vms-studio`).
   `init-studio.sh <dir> --update` refreshes the engine after this skill is updated, keeping
   videos (`public/videos/`) and custom scenes (`src/custom/`).
2. **Claude Desktop with a folder from the user's computer connected** (`device_*` tools):
   put the studio **in the connected folder** so every file lands on their disk.
   - No folder connected yet → ask for one with `device_request_folder_access` (confirm with the
     user where videos should live, e.g. `~/Movies` or `~/Documents`).
   - Copy the template: in the workspace, copy `<render skill dir>/assets/studio/` to
     `/mnt/user-data/outputs/vms-studio/` and write each file into `<folder>/vms-studio/…` with
     `device_commit_files` (≤ 50 files per call; skip nothing — `package-lock.json` included).
     To update an existing studio, write only the engine files (`SCENES.md`, `src/` except
     `src/custom/`, `scripts/`, config files) and leave `public/videos/`, `src/custom/`, `out/` alone.
   - **Who runs the commands.** `device_bash` is a Linux VM on the user's machine with the folder
     mounted at `$HOME/mnt/<folder>`; its network is allow-listed and often can't reach npm, the
     Chrome download, Hugging Face or Microsoft's TTS. Try it once (`cd $HOME/mnt/<folder>/vms-studio && npm install`
     then `~/.vieneu/bin/python -c "import vieneu"`). If anything there is blocked or missing, switch the heavy steps to
     **the user's own Terminal on the Mac** for this studio — give them one command at a time and
     wait for "xong" before continuing:
     ```
     cd "<folder>/vms-studio" && npm install            # once (needs: brew install node ffmpeg uv && uv venv ~/.vieneu && uv pip install --python ~/.vieneu/bin/python vieneu)
     npm run tts -- <slug>                              # voice + timeline
     npm run stills -- <slug>                           # preview frames
     npm run render -- <slug> both                      # final MP4s
     npm run cover -- <slug>                            # cover + thumbnail
     ```
     Don't mix runners in one studio: `node_modules` installed in the Linux VM doesn't work on macOS
     and vice versa. Everything else — writing script.json, custom scenes, publish.md, fixing
     layouts — you still do yourself through the device file tools.
   - To *look at* stills or frames, stage the PNGs into the workspace with `device_stage_files` and
     Read them there.
3. **No computer connected** (claude.ai or Desktop without a folder): run `init-studio.sh` in the
   workspace's working directory. Rendering works, but the workspace usually can't reach
   Microsoft's TTS, so voice with `--silent` and say plainly that the video has no voice yet
   (offer: connect a folder via the desktop app's "Add folder" and voice it on the Mac). Send the
   MP4s, covers and publish.md with `SendUserFile`.

```
SCENES.md                     ← scene types + script.json fields (read this)
public/videos/<slug>/         ← script.json, timeline.json, audio/, img/
src/scenes/*                  ← built-in scene types (don't edit for one video — write a custom scene)
src/custom/<slug>/*.tsx       ← per-video custom scenes, registered in src/custom/index.ts
src/theme.ts                  ← colors, fonts (Be Vietnam Pro, bundled offline), safe-area layout
scripts/                      ← build-timeline.mjs, stills.sh, render.sh, cover.sh
out/<slug>/                   ← renders, stills, covers
```

## Workflow

1. **Custom scenes.** For every scene with `"type": "custom"`, write the component — read
   `references/custom-scenes.md` first (the determinism rules there prevent flicker and broken
   renders). Then `npx tsc --noEmit`.
2. **Timeline.** Make sure `timeline.json` is newer than `script.json`; if not, run
   `node scripts/build-timeline.mjs <slug>` (ngmthaq-vms:voice).
3. **Preview stills.** `bash scripts/stills.sh <slug>` (and `… <slug> Horizontal` if 16:9 matters)
   → `out/<slug>/stills/<Comp>-<id>-mid.png` / `-end.png`. **Open and look at them** (Read the
   PNGs). For an overview build a contact sheet of the `-end` frames (everything revealed):
   `ffmpeg -pattern_type glob -i 'out/<slug>/stills/Vertical-*-end.png' -vf "scale=270:-1,tile=8x2" /tmp/sheet.png`;
   open `-mid` frames one by one to check that what's on screen matches what the voice is saying
   at that moment (see narration in timeline.json). Stills are half resolution, so judge small text
   generously. If you render both formats, check Horizontal stills too (≈1 min).
   Check: text overflowing or wrapping badly, elements overlapping the caption bar, empty-looking
   scenes, unreadably small text, Vietnamese diacritics clipped. Fix by shortening text in
   script.json (then re-run build-timeline) or adjusting the custom scene. Repeat until clean.
4. **Render.** `bash scripts/render.sh <slug> both` → `out/<slug>/<slug>-9x16.mp4` and
   `<slug>-16x9.mp4` (`vertical` / `horizontal` for one). `--preview` renders half resolution to
   `…-preview.mp4` — never hand those over as final. A 60s video takes roughly 2–5 minutes per
   format depending on the machine; run it in the background for long videos.
5. **Check the actual file**: `ffprobe -v error -show_entries format=duration:stream=codec_name,width,height -of compact out/<slug>/<slug>-9x16.mp4`
   — expect h264 + aac, correct size and duration. Pull 3 frames from the MP4 and look at them
   (`ffmpeg -ss 5 -i <mp4> -frames:v 1 /tmp/f1.png`, and around the middle and end), and check the
   audio isn't silent: `ffmpeg -i <mp4> -af volumedetect -f null - 2>&1 | grep mean_volume`
   (around −20 dB is normal; −91 dB means silent).

For live tweaking the user can run `npm run studio` (Remotion Studio in the browser, pick the
slug in the props panel).

## Look & feel
- Theme overrides go in script.json `theme` (per video) or `src/theme.ts` `defaultTheme` (channel
  brand). Keep one consistent palette per channel.
- Background music: put an mp3 in `public/music/`, set `"music": {"src": "music/x.mp3", "volume": 0.08}`.
  Only use music the user has rights to (YouTube Audio Library, licensed packs) — copyrighted
  tracks get videos muted or demonetized.
- Captions are burned in (phrase-level, current word highlighted). `"captions": false` turns them
  off, e.g. if the user prefers TikTok's auto-captions.

## Troubleshooting
- `Timeout … delayRender` → usually a missing file under `public/` (audio, image) or a network
  font/image; everything should be local.
- WebGL/Three errors → scripts already pass `--gl=angle`; on Linux servers without GPU try
  `--gl=swangle`.
- `ThreeCanvas width must be an integer` → `Math.round` the size.
- Different output between renders / flicker → something isn't derived from `useCurrentFrame()`.
