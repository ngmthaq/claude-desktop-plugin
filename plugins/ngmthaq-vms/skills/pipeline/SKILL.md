---
name: pipeline
description: End-to-end "make me a video" orchestrator for the vms (video maker skill) set — turns a topic into finished animated explainer videos (9:16 for TikTok/Shorts, 16:9 for YouTube) with voiceover, captions and publish copy, by running ngmthaq-vms:script → ngmthaq-vms:voice → ngmthaq-vms:render → ngmthaq-vms:publish in order. Use whenever the user asks to make, produce or render a video/clip/short/TikTok/YouTube video about a topic, says "làm video", "tạo video", "video giải thích", "/ngmthaq-vms:pipeline", or hands over a topic and expects a finished MP4 — even if they don't name the individual steps.
---

# ngmthaq-vms:pipeline — topic → finished video

The vms set makes faceless animated explainer videos entirely from code: Claude writes the
script, a free TTS voices it, Remotion (React) animates and renders it. The user should not have
to write code; your job is to drive the steps and only stop where a human decision adds value.

```
topic ──ngmthaq-vms:script──▶ script.json ──ngmthaq-vms:voice──▶ audio + timeline.json ──ngmthaq-vms:render──▶ MP4 (9:16, 16:9)
                                                                           └──ngmthaq-vms:publish──▶ publish.md + cover/thumbnail
```

## 0. Find or create the studio

All work happens in one Remotion project, the **studio** (usually a `vms-studio` folder). Look
for an existing one first (a folder with `SCENES.md` and `scripts/build-timeline.mjs`: the current
directory, `~/vms-studio`, or inside a folder connected from the user's computer). If none exists,
follow the ngmthaq-vms:render skill's "Where the studio lives" section. In Claude Desktop the studio
goes in a connected folder on the user's computer, and the heavy commands (npm install, voice,
render) may have to run in the user's own Terminal — that section explains when and how.
Read `SCENES.md` in the studio once — it is the contract between the steps.

Each video lives in `public/videos/<slug>/` (slug: short, lowercase, ascii, e.g. `docker-60s`).
Outputs go to `out/<slug>/`.

## 1. Script — follow the ngmthaq-vms:script skill
Produce `public/videos/<slug>/script.json`.

**Checkpoint (default):** show the user the scene list — one line per scene: type + narration —
and wait for "ok" or edits. Script changes are cheap now and expensive after rendering. Skip the
checkpoint only if the user said to run fully automatically ("tự làm hết", "auto", "khỏi hỏi").

## 2. Voice — follow the ngmthaq-vms:voice skill
Run `node scripts/build-timeline.mjs <slug>` → audio + `timeline.json`. If no TTS engine works
(VieNeu-TTS not installed and edge-tts missing or offline), tell the user how to install VieNeu, and meanwhile continue with `--silent` so they can see
a preview; re-run without `--silent` once TTS works.

## 3. Render — follow the ngmthaq-vms:render skill
Write any custom scenes, run `scripts/stills.sh <slug>`, **look at the stills** and fix layout
problems, then `scripts/render.sh <slug> both`.

## 4. Publish copy — follow the ngmthaq-vms:publish skill
Write `out/<slug>/publish.md` and export cover/thumbnail with `scripts/cover.sh <slug>`.

## 5. Report
Tell the user, briefly: where the MP4s are, their length, anything you could not do (e.g. rendered
silent because TTS was offline), and anything they must do by hand (upload, affiliate link,
AI-content label). Don't recap every step.

## Batch mode
For "make 5 videos about X, Y, Z…": do step 1 for all topics, show all scripts together in one
checkpoint, then run steps 2–4 per video. Vary scene types and add a custom scene per video —
a channel of near-identical template videos risks YouTube's "repetitive content" demonetization.

## When something fails
- Render error naming a scene → fix that scene's `visual` or custom component, re-run stills for it.
- `tsc` errors in custom scenes → fix before rendering; Remotion's errors are harder to read.
- Don't silently drop a scene to make a render pass; tell the user what you changed.
