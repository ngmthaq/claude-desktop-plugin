---
name: pipeline
description: End-to-end "make me a video" orchestrator for the vms (video maker skill) set — turns a topic or a story into finished animated videos (tech explainers, fairy tales/fables with talking characters and several voices, image slideshows with voiceover, general-knowledge videos with maps, charts, timelines and quizzes, 3D) in 9:16 for TikTok/Shorts and 16:9 for YouTube, with voiceover, captions and publish copy, by running ngmthaq-vms:script → ngmthaq-vms:voice → live preview and edits in Remotion Studio (opened automatically in a browser panel) → ngmthaq-vms:render → ngmthaq-vms:publish in order. Use whenever the user asks to make, produce or render a video/clip/short/TikTok/YouTube video about a topic or story, says "làm video", "tạo video", "video giải thích", "video kể chuyện", "video truyện cổ tích", "video kiến thức", "video slideshow ảnh", "video cắt báo", "điểm tin", "/ngmthaq-vms:pipeline", or hands over a topic and expects a finished MP4 — even if they don't name the individual steps.
---

# ngmthaq-vms:pipeline — topic → finished video

The vms set makes faceless animated videos entirely from code and free tools: Claude writes the
script, a free TTS voices it, Remotion (React) animates and renders it. Four kinds (they mix):
tech **explainers**, **stories** (SVG characters that talk with their own voices), image
**slideshows** (free CC0 images, the user's photos or local AI images), and general-**knowledge**
videos (timeline, chart, ranking, map, quiz, globe), and **news-clipping** ("cắt báo") recaps. Nothing in the pipeline costs money. The user should not have
to write code; your job is to drive the steps and only stop where a human decision adds value.

```
topic ──(outline, long videos)──script──▶ script.json ──voice──▶ audio + timeline.json ──render: live Studio preview & edits──▶ MP4 (9:16, 16:9)
                                                    └──publish──▶ publish.md + cover/thumbnail
```

## 0. Find or create the studio

All work happens in one Remotion project, the **studio** (usually a `vms-studio` folder). Look
for an existing one first (a folder with `SCENES.md` and `scripts/build-timeline.mjs`: the current
directory, `~/vms-studio`, or inside a folder connected from the user's computer). If none exists,
follow the ngmthaq-vms:render skill's "Where the studio lives" section.

**Version gate: do this first, every run, also when a studio already exists.** Never start working
in a studio you found until this gate has passed. An old studio has old scenes, scripts and
SCENES.md, so using it breaks the newer skills.
1. Read this plugin's version: `version` in `<plugin root>/.claude-plugin/plugin.json` (the plugin
   root is two levels above this skill's base directory). Read the studio's `.vms-version` file.
   Say both versions in one line, e.g. `Studio v1.10.0, plugin v1.11.1 → reinstalling`.
2. **Shell available (Claude Code, or a workspace shell):** run
   `bash <plugin root>/skills/render/scripts/init-studio.sh <studio dir>`, passing the folder you
   found, not the default. It does nothing when the versions match. When they differ, or
   `.vms-version` is missing, it moves the old studio to `<dir>.backup-v<old>-<timestamp>`, builds
   a fresh studio from the template, carries the user's videos, `public/` files and `src/custom/`
   over, and runs `npm install`. Read its output. If it does not end with `Studio v<version> ready`
   or `is up to date`, stop and fix that before you go on.
3. **Claude Desktop with a connected folder:** follow "Keep it on the latest version" in the render
   skill: rename the old studio to the backup name, copy a fresh template, copy the user's work over,
   and write `.vms-version`.
4. If the versions differed, tell the user the backup path and that old renders are in its `out/`.
   Then check `.vms-version` again: it must equal the plugin's version. Run `npx tsc --noEmit` if
   custom scenes came over.

Don't edit an outdated studio in place, and don't skip the gate because the studio "looks fine" or
was used earlier in the conversation. Only `--update` forces a rebuild at the same version. In Claude Desktop the studio
goes in a connected folder on the user's computer, and the heavy commands (npm install, voice,
render) may have to run in the user's own Terminal — that section explains when and how.
Read `SCENES.md` in the studio once — it is the contract between the steps.
`STYLES.md` lists the video styles: every video uses one style from start to end.

Each video lives in `public/videos/<slug>/` (slug: short, lowercase, ascii, e.g. `docker-60s`).
Outputs go to `out/<slug>/`.

## 1. Script — follow the ngmthaq-vms:script skill
Produce `public/videos/<slug>/script.json`.

**Outline checkpoint (long videos only):** for long-form YouTube (2–8 min, or more than ~12
scenes), first show the style and a one-line-per-scene outline (type + beat) as the script skill's
"Outline first" describes, and wait for "ok" before writing the full narration. Shorts skip this.

**Checkpoint (default):** show the user the style and the scene list — one line per scene: type + narration —
and wait for "ok" or edits. Script changes are cheap now and expensive after rendering. Skip the
checkpoint only if the user said to run fully automatically ("tự làm hết", "auto", "khỏi hỏi").

## 1b. Images and models — ngmthaq-vms:render, "Images and 3D models"
Only when the script uses `image` scenes or `three` models: get every file the script points to
(the user's own, free CC0 search, or local AI generation), look at each one, and confirm
`credits.json` has them. If images can't be fetched or generated here (no internet, no local Stable
Diffusion), say so and either swap those scenes for code-drawn ones (story scenery, map, chart) or
give the user the commands to run on their computer.

## 2. Voice — follow the ngmthaq-vms:voice skill
Run `node scripts/build-timeline.mjs <slug>` → audio + `timeline.json`. If no TTS engine works
(VieNeu-TTS not installed and edge-tts missing or offline), tell the user how to install VieNeu, and meanwhile continue with `--silent` so they can see
a preview; re-run without `--silent` once TTS works.

## 3. Live preview & edit — ngmthaq-vms:render, "Live preview & editing in Remotion Studio"
Write any custom scenes (`npx tsc --noEmit`), then **open the live page automatically**. Don't render
first and ask the user to review the MP4:
`bash scripts/studio.sh <slug>`, then open the printed `VMS_LIVE_URL` in a browser the user can see:
Studio on the left, this Claude session live on the right, with a message box. Start
`node scripts/live-bridge.mjs wait` in the background so panel messages reach you. Walk through
the scenes there: seek each one, take a screenshot, fix obvious layout problems yourself, and tell
the user it's ready for their comments, in the terminal or in the panel.

**Checkpoint (default):** the user reviews in the page and asks for changes, in the terminal or the
panel. You make each change in the files and show it in the open page (hot reload, or re-voice one
scene and restart `studio.sh`), re-arming `wait` after each panel message. Repeat until they say to render.
With no browser, or in fully automatic runs, use `scripts/stills.sh <slug>` and look at the stills instead.

## 3b. Render — follow the ngmthaq-vms:render skill
`bash scripts/studio.sh stop`, then `scripts/render.sh <slug> both` (in the background for long
videos), then check the MP4 files.

## 4. Publish copy — follow the ngmthaq-vms:publish skill
Write `out/<slug>/publish.md` (with image/model credits from `node scripts/assets.mjs credits <slug>`)
and export cover/thumbnail with `scripts/cover.sh <slug>`.

## 5. Report
Tell the user, briefly: where the MP4s are, their length, anything you could not do (e.g. rendered
silent because TTS was offline), and anything they must do by hand (upload, affiliate link,
AI-content label). Don't recap every step.

## Batch mode
For "make 5 videos about X, Y, Z…": do step 1 for all topics (outlines first, together in one
checkpoint, if any are long-form), show all scripts together in one checkpoint, then run steps 2–4 per video. Give each video its own fitting style (one style per
video, never mixed inside it), vary scene types and add a custom scene per video —
a channel of near-identical template videos risks YouTube's "repetitive content" demonetization.

## When something fails
- Render error naming a scene → fix that scene's `visual` or custom component, re-run stills for it.
- `tsc` errors in custom scenes → fix before rendering; Remotion's errors are harder to read.
- Don't silently drop a scene to make a render pass; tell the user what you changed.
