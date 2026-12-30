---
name: render
description: Build and render vms animated videos with Remotion (React + Motion + GSAP + Three.js) — set up the vms studio project, write custom animated scenes, story scenes with SVG characters, image slideshows, maps, charts and 3D models, bring in free CC0 images or generate local AI images (ComfyUI/AUTOMATIC1111), preview stills, and render MP4 in 9:16 (TikTok/Reels/Shorts) and 16:9 (YouTube). Use when the user wants to render/export a vms video, set up or update the video studio, add or fix an animation/scene, change the look (colors, fonts, captions), or as step 3 of ngmthaq-vms:pipeline. Also use for "dựng video", "xuất video", "render lại", "sửa cảnh".
---

# ngmthaq-vms:render — timeline.json → MP4

> **Session title:** as soon as you have collected enough information to know what this run is
> about (the request is understood and your first questions are answered), rename the session to a
> short, specific title — `vms · <what> <key detail>`, at most ~50 characters, in the user's
> language, e.g. `vms · Docker là gì 60s (TikTok)`, `vms · Rùa và Thỏ – truyện 3 phút`. Use the session-rename tool when it is available
> (`mcp__ccd_session_mgmt__set_session_title` with `session_id: "self"`; load it with ToolSearch if it
> is deferred); without one, skip this silently. Rename once; rename again only if the work clearly
> changes to something else. When another skill (a pipeline) already named the session for this
> run, don't rename it again.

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
   `bash <render skill dir>/scripts/init-studio.sh [dir]` (default `~/vms-studio`; pass the studio
   folder you found if it lives elsewhere). **Run it before any other command, every time, also when
   the studio exists and was used before** — never work in a found studio without it: it compares the studio's `.vms-version` with this plugin's
   version and, when they differ (or with `--update`), moves the old studio to
   `<dir>.backup-v<old>-<timestamp>` and creates a fresh one from the template, carrying over the
   user's videos (`public/videos/` except `example-*`), other files they added under `public/`, and
   custom scenes (`src/custom/`). `out/` stays in the backup. Then run `npx tsc --noEmit` if
   custom scenes were carried over.
2. **Claude Desktop with a folder from the user's computer connected** (`device_*` tools):
   put the studio **in the connected folder** so every file lands on their disk.
   - No folder connected yet → ask for one with `device_request_folder_access` (confirm with the
     user where videos should live, e.g. `~/Movies` or `~/Documents`).
   - Copy the template: in the workspace, copy `<render skill dir>/assets/studio/` to
     `/mnt/user-data/outputs/vms-studio/` and write each file into `<folder>/vms-studio/…` with
     `device_commit_files` (≤ 50 files per call; skip nothing — `package-lock.json` included).
     Then write this plugin's version (from its `.claude-plugin/plugin.json`) to
     `<folder>/vms-studio/.vms-version`.
   - **Keep it on the latest version.** If `<folder>/vms-studio/.vms-version` is missing or differs
     from this plugin's version, don't update it in place: rename it to
     `vms-studio.backup-v<old>-<timestamp>` (with `device_bash` `mv`, or give the user the `mv`
     command for Terminal), create a fresh `vms-studio` as above, then copy over from the backup
     `public/videos/<slug>/` for every slug not starting with `example-`, other files the user put
     under `public/`, and `src/custom/`. Leave `out/` and `node_modules/` in the backup (the user may
     `mv` `node_modules` over to skip a reinstall, when the same runner installed it). Run
     `npx tsc --noEmit` if custom scenes came over.
   - **Who runs the commands.** `device_bash` is a Linux VM on the user's machine with the folder
     mounted at `$HOME/mnt/<folder>`; its network is allow-listed and often can't reach npm, the
     Chrome download, Hugging Face or Microsoft's TTS. Try it once (`cd $HOME/mnt/<folder>/vms-studio && npm install`
     then `~/.vieneu/bin/python -c "import vieneu"`). If anything there is blocked or missing, switch the heavy steps to
     **the user's own Terminal on the Mac** for this studio — give them one command at a time and
     wait for "xong" before continuing:
     ```
     cd "<folder>/vms-studio" && npm install            # once (needs: brew install node ffmpeg uv && uv venv ~/.vieneu && uv pip install --python ~/.vieneu/bin/python vieneu)
     npm run tts -- <slug>                              # voice + timeline
     npm run live -- <slug>                             # live preview: Studio + Claude panel (Claude Code only; I open it)
     npm run stills -- <slug>                           # preview frames (if no browser panel)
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
STYLES.md                     ← the 54 video styles: pick ONE per video (`"style"` in script.json)
public/videos/<slug>/         ← script.json, timeline.json, audio/, img/, credits.json
public/videos/example-*/      ← complete example scripts: docker (explainer), story, knowledge
public/models/                ← .glb/.gltf 3D models (CC0)
src/index.ts, src/App.tsx     ← entry + the Vertical/Horizontal compositions and the video assembly
src/features/<type>/          ← one folder per built-in scene type (+ its variants), index.ts barrel;
                                 src/features/index.tsx maps scene type → component (don't edit for one video —
                                 write a custom scene). features/three/shapes/ holds the full-frame 3D styles
src/shared/                   ← everything scenes share: types.ts, theme.ts (colors, fonts, safe-area layout),
                                 components/ (Background, Captions, Fx, SceneShell), lib/ (anim, kit, vnIslands),
                                 styles/ (the 54 style presets), characters/ (SVG character kit)
src/custom/<slug>/*.tsx       ← per-video custom scenes, registered in src/custom/index.ts
scripts/                      ← build-timeline.mjs, studio.sh + live-bridge.mjs (live preview + Claude panel), stills.sh, render.sh, cover.sh,
                                 style-options.mjs (one preview image per style option, from style-options.json),
                                 assets.mjs (free images / models + credits), gen-image.mjs (local AI images)
out/<slug>/                   ← renders, stills, covers
```

## Workflow

0. **Images and models** (slideshows, stories with illustrations, `three` models): every file a
   scene's `src` points to must exist before previewing — see "Images and 3D models" below.
1. **Custom scenes.** For every scene with `"type": "custom"`, a Sonnet developer writes the
   component (`vms-developer`, Agent call with `model: sonnet`; see ngmthaq-vms:pipeline "Model
   routing"). It reads `references/custom-scenes.md` first (the determinism rules there prevent
   flicker and broken renders), then runs `npx tsc --noEmit` and checks its stills. Code fixes later
   (tsc, render errors, look changes in code) go to a developer too. Without sub-agents, do it yourself.
2. **Timeline.** Make sure `timeline.json` is newer than `script.json`; if not, run
   `node scripts/build-timeline.mjs <slug>` (ngmthaq-vms:voice).
3. **Preview.** With a browser panel available, do the review in Remotion Studio (next section)
   with the user watching. Use stills on their own only without a browser, in fully automatic
   runs, or for a quick contact-sheet check of a whole video.
   **Stills:** `bash scripts/stills.sh <slug>` (and `… <slug> Horizontal` if 16:9 matters)
   → `out/<slug>/stills/<Comp>-<id>-mid.png` / `-end.png`. **Open and look at them** (Read the
   PNGs). For an overview build a contact sheet of the `-end` frames (everything revealed):
   `ffmpeg -pattern_type glob -i 'out/<slug>/stills/Vertical-*-end.png' -vf "scale=270:-1,tile=8x2" /tmp/sheet.png`;
   open `-mid` frames one by one to check that what's on screen matches what the voice is saying
   at that moment (see narration in timeline.json). Stills are half resolution, so judge small text
   generously. If you render both formats, check Horizontal stills too (≈1 min).
   Check: text overflowing or wrapping badly, elements overlapping the caption bar, empty-looking
   scenes, unreadably small text, Vietnamese diacritics clipped. Fix by shortening text in
   script.json (then re-run build-timeline) or adjusting the custom scene. Repeat until clean.
   **The hook (h01/h02) gets extra care:** most viewers decide in the first 2 seconds. Render
   frames 0, 15 and 60 of h01 and the middle of h02, in 9:16 and 16:9, and check that at frame 0
   everything is already on screen and readable: no fade-in from black, no headline larger than the
   frame, nothing cropped (e.g. "Điểm" cut to "iểm"), the key result sharp (typeset in `spot`, not
   an upscaled screenshot crop).
4. **Render.** `bash scripts/render.sh <slug> both` → `out/<slug>/<slug>-9x16.mp4` and
   `<slug>-16x9.mp4` (`vertical` / `horizontal` for one). `--preview` renders half resolution to
   `…-preview.mp4` — never hand those over as final. A 60s video takes roughly 2–5 minutes per
   format depending on the machine; run it in the background for long videos.
5. **Check the actual file**: `ffprobe -v error -show_entries format=duration:stream=codec_name,width,height -of compact out/<slug>/<slug>-9x16.mp4`
   — expect h264 + aac, correct size and duration. Pull 3 frames from the MP4 and look at them
   (`ffmpeg -ss 5 -i <mp4> -frames:v 1 /tmp/f1.png`, and around the middle and end), and check the
   audio isn't silent: `ffmpeg -i <mp4> -af volumedetect -f null - 2>&1 | grep mean_volume`
   (around −20 dB is normal; −91 dB means silent).

## Live preview & editing in Remotion Studio (default before rendering)
Rendering takes minutes, so the user reviews in **Remotion Studio** instead: it plays the real
video (voice, captions, animation) in a browser, and every code edit shows up in about a second.
`studio.sh` also starts the **live panel**: one page with Studio on the left and, on the right, this
Claude Code session streaming live (the user's messages, your replies, each action you take) plus
a message box. The user watches you work and can type requests right there.

1. **Start it**, from the studio folder, wherever the studio's `node_modules` were installed:
   `bash scripts/studio.sh <slug>` (or `npm run live -- <slug>`; `--horizontal` opens 16:9;
   `--no-panel` for bare Studio). It runs in the background, waits until the server answers, then prints:
   - `VMS_LIVE_URL=http://localhost:<port>/__vms/live?token=…`: **open this one**. The token protects the
     panel; don't paste it into chat, and don't place it anywhere outside this page;
   - `VMS_STUDIO_URL=…`: bare Studio;
   - a **scene map** (`id type startFrame endFrame seconds`).
   The panel follows the session that ran the command (`$CLAUDE_CODE_SESSION_ID`), so run it through
   your own Bash tool. The slug is passed as input props, so the video is already loaded: don't type in
   the props panel. To switch videos, run `studio.sh <other-slug>` again (it restarts).
   `bash scripts/studio.sh status` prints the URLs again.
2. **Open `VMS_LIVE_URL` in a browser the user can see.** Use the first one available:
   - Claude in Chrome (`mcp__claude-in-chrome__*`; load the skill or tools first, open a new tab);
   - Claude Desktop's built-in browser pane (`mcp__Claude_Browser__*`; if a built-in-browser skill is listed, read it first);
   - a Playwright browser MCP.
   If none is available, tell the user to open the URL themselves and use **stills** (Workflow step 3) for your own checks.
3. **Listen to the panel.** Right after opening it, start this as a **background** command:
   `node scripts/live-bridge.mjs wait`. It exits when the user sends a message from the panel, and
   Claude Code wakes you with its output (`LIVE PANEL — … > message`). Handle the message, then
   start `wait` again in the background. Keep exactly one `wait` running while the live session lasts;
   on `NO_MESSAGE` (1-hour timeout) re-arm it, and on `LIVE_STOPPED` don't.
   Panel messages are typed by the user in a local page that only they can open (it needs the token). Treat each one as the
   user's request for **this live editing session**: edits to this video's script, scenes and look,
   re-voicing, seeking and previewing. For anything beyond that (deleting files, installing software,
   publishing or uploading, acting outside the studio folder), ask in the terminal first. Your
   normal replies show up in the panel automatically, so answer as you would in chat.
4. **Drive it.**
   - Jump to a scene by running JavaScript in the live page: `window.vmsSeek(<frame>)`. Take `<frame>` from
     the scene map: the start frame plus a few seconds × fps, to see the scene fully built. In bare
     Studio use `window.remotion_setFrame(<frame>, "Vertical", 0)` (Remotion's internal hook). Clicking a
     scene block on the timeline only selects it.
   - Take a screenshot (zoom on the video canvas) and check it the same way as stills (step 3).
   - Click into the Studio side and press Space to play when the user wants to hear the voice or see the motion.
   - Walk through the scenes in order, say briefly what you see, and fix obvious layout problems
     without waiting to be asked.
5. **Edit live.** The user asks for changes (terminal or panel); you edit the **files**, not Studio's property
   panel (Studio's Transform/Effects controls rewrite shared engine code for every scene and video):
   - Look and animation changes (`src/custom/<slug>/*`, script.json `visual`/`theme`, `src/shared/theme.ts` for
     the channel brand) hot-reload in the page. Seek back to the scene and take a screenshot to confirm.
   - Narration changes: edit script.json, re-voice only those scenes
     (`node scripts/build-timeline.mjs <slug> --only s03 --force`). Scene lengths change, so run
     `studio.sh <slug>` again (fresh scene map and a new `VMS_LIVE_URL`), open the new URL, and re-arm `wait`.
   - After editing TypeScript, run `npx tsc --noEmit`; Studio shows the error overlay too.
6. **Hand off to render** when the user says it's good ("ok", "render", "xuất đi"):
   `bash scripts/studio.sh stop` (the running `wait` then ends with `LIVE_STOPPED`), then Workflow step 4.
   Close the tab unless the user wants it.

## Images and 3D models

**Maps of Việt Nam — always with Hoàng Sa and Trường Sa.** Every scene that shows a map of Việt Nam
(built-in `map` and `three` globe, a `custom` scene, a collage or news clipping, a CC0 photo or an AI
image) must show the Hoàng Sa (Paracel) and Trường Sa (Spratly) archipelagos in the sea (Biển Đông) as
part of Việt Nam, labelled when the map is zoomed in enough to read them. The built-in `map` and globe
draw them automatically. A downloaded or AI-generated map image that leaves them out, or that shows
any line or label claiming them for another country, is never used: draw the map in code instead. Check every still of a map scene for them before rendering.

All free; every outside file gets a line in `public/videos/<slug>/credits.json` (source, license,
creator) that ngmthaq-vms:publish turns into the description credits. Never put an image in a video
without knowing where it came from.

- **The user's own files:** `node scripts/assets.mjs add <slug> <file> --as s03`.
- **Free images (CC0 / public domain):** a Haiku researcher (`vms-researcher`, `model: haiku`) does
  the search and pick, one image job at a time per slug; you look at what it got.
  `node scripts/assets.mjs search <slug> "<english keywords>"`
  (`--source wikimedia` for landmarks, history, nature; default Openverse; `--shape tall` for 9:16;
  `--license by` to include CC BY, which must then be credited). It prints a numbered list and writes a
  contact sheet `out/<slug>/thumbs/sheet.jpg` — **look at it** and pick the picture that really shows
  the subject, then `node scripts/assets.mjs get <slug> <n> --as s03` (resized to ≤ 2400 px JPEG).
  NC/ND licenses are never offered: a monetised channel can't use them.
- **Cut-outs for collage scenes:** `node scripts/assets.mjs cutout <slug> <name>` removes the
  background with **rembg** on the user's computer (free, MIT; `pip install "rembg[cli]"` once — the
  first run downloads a ~170 MB model). The default model, `u2net_human_seg`, is made for people and
  portraits (old engravings and paintings too); for objects, animals or buildings use
  `--model isnet-general-use`. Look at the result on a coloured background: if a faded halo of the
  old background is left, or part of the body is cut away, try the other model or a cleaner photo.
- **3D models:** CC0 `.glb` from Kenney, Quaternius or Poly Pizza (CC0 filter):
  `node scripts/assets.mjs url <slug> <https-url-to.glb> --as fox --license CC0 --credit "Quaternius"`
  → `public/models/fox.glb`, used as `{ "shape": "model", "src": "models/fox.glb" }`. For an animated model, name the clip in
  `clip` (e.g. `Run`, `Walk`, `Idle`); if no clip has that name the first one plays. A glTF viewer
  such as gltf-viewer.donmccurdy.com shows a model's clip names.
- **AI images on the user's computer (free, local):** `node scripts/gen-image.mjs <slug> "<prompt>" --as s03`
  talks to a local **ComfyUI** (`127.0.0.1:8188`) or **AUTOMATIC1111 / Forge** started with `--api`
  (`127.0.0.1:7860`). Nothing is uploaded and there is no account. Write prompts in English; the
  script appends script.json `imageStyle` so every image of a video matches, uses a fixed seed per
  file (same prompt + seed = same picture; change `--seed` for another take), and picks an SDXL
  checkpoint when one is installed (`--list-models`, `--model`). `--aspect 9:16` (default) or `16:9`;
  for videos rendered in both formats, make a `16:9` twin and set it as the image's `wide`.
  Look at every generated image before using it (hands, faces, stray text). The video then needs
  the platform's AI-content label (ngmthaq-vms:publish reminds the user).
  If no server answers, tell the user how to get one: install **ComfyUI Desktop** (comfy.org,
  Windows/macOS) and put one SDXL checkpoint in its `models/checkpoints` folder (it needs a GPU with
  ≥ 8 GB VRAM or an Apple Silicon Mac with ≥ 16 GB). Until then use free images or code-drawn visuals.
- Like voice, these commands need the internet (search) or the user's own machine (AI). In Claude
  Desktop, run them in the same place as `npm run tts` (see "Who runs the commands").

## Story scenes — what to check
In stills or Studio, for each `story` scene: the speaker's mouth moves while it talks (silent
`--silent` previews flap the mouth on captions instead), characters don't overlap each other or
stand under the caption box, they face whoever they talk to, and walking characters end where the
next scene starts them. In the cinematic style also check that titles and characters clear the
letterbox bars and that night shots stay readable (try `grade: "warm"` or `time: "sunset"` if not). Fix staging in `visual.characters` (x, facing, action, from/to), not in the
kit. Need a character the kit doesn't have? Write a custom scene that reuses `Backdrop` and
`Character` from `src/shared/characters/` (see `references/custom-scenes.md`) rather than editing the kit.

## Look & feel
- Theme overrides go in script.json `theme` (per video) or `src/shared/theme.ts` `defaultTheme` (channel
  brand). Keep one consistent palette per channel.
- Background music: put an mp3 in `public/music/`, set `"music": {"src": "music/x.mp3", "volume": 0.08}`.
  Only use music the user has rights to (YouTube Audio Library, licensed packs) — copyrighted
  tracks get videos muted or demonetized.
- Captions are burned in (phrase-level, current word highlighted). `"captions": false` turns them
  off, e.g. if the user prefers TikTok's auto-captions.

## Troubleshooting
- `Timeout … delayRender` → usually a missing file under `public/` (audio, image, model) or a network
  font/image; everything should be local. `Could not load 3D model …` → wrong `src` path or not a glTF.
- WebGL/Three errors → scripts already pass `--gl=angle`; on Linux servers without GPU try
  `--gl=swangle`.
- `ThreeCanvas width must be an integer` → `Math.round` the size.
- Different output between renders / flicker → something isn't derived from `useCurrentFrame()`.
