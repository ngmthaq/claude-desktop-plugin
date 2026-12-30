---
name: pipeline
description: End-to-end "make me a video" orchestrator for the vms (video maker skill) set — turns a topic or a story into finished animated videos (tech explainers, fairy tales/fables with talking characters and several voices, image slideshows with voiceover, general-knowledge videos with maps, charts, timelines and quizzes, 3D) in 9:16 for TikTok/Shorts and 16:9 for YouTube, with voiceover, captions and publish copy, by first asking the user for the idea, then offering at least 4 fitting styles to pick from, then running ngmthaq-vms:script → ngmthaq-vms:voice → live preview and edits in Remotion Studio (opened automatically in a browser panel) → ngmthaq-vms:render → ngmthaq-vms:publish in order. Use whenever the user asks to make, produce or render a video/clip/short/TikTok/YouTube video about a topic or story, says "làm video", "tạo video", "video giải thích", "video kể chuyện", "video truyện cổ tích", "video kiến thức", "video slideshow ảnh", "video cắt báo", "điểm tin", "/ngmthaq-vms:pipeline", or hands over a topic and expects a finished MP4 — even if they don't name the individual steps.
model: opus
---

# ngmthaq-vms:pipeline — topic → finished video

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

The vms set makes faceless animated videos entirely from code and free tools: Claude writes the
script, a free TTS voices it, Remotion (React) animates and renders it. Four kinds (they mix):
tech **explainers**, **stories** (SVG characters that talk with their own voices), image
**slideshows** (free CC0 images, the user's photos or local AI images), and general-**knowledge**
videos (timeline, chart, ranking, map, quiz, globe), and **news-clipping** ("cắt báo") recaps. Nothing in the pipeline costs money. The user should not have
to write code; your job is to drive the steps and only stop where a human decision adds value.

```
ask idea ──▶ pick style (≥4 options) ──(outline, long videos)──script──▶ script.json ──voice──▶ audio + timeline.json ──render: live Studio preview & edits──▶ MP4 (9:16, 16:9)
                                              └──publish──▶ publish.md + cover/thumbnail
```

## The order of a run

Every run goes in this order:
1. **Ask for the idea** (step A below), before anything else.
2. **Offer at least 4 styles** that fit that idea and let the user pick one (step B).
3. **Write and show the script** in the picked style (step 1), then do the rest: images, voice,
   live preview, render, publish copy (steps 1b–5).

The studio version gate (step 0) runs after the user has answered step A, before you read
`STYLES.md` for step B. Asking a question is not studio work; reading the studio is.

Track the steps in the task list (TodoWrite, or the app's plan list) so the user sees where the run is.

## Model routing

Like ngmthaq-ccs, the work is split over three model tiers. Each tier does one kind of work:

| Tier | Model | Who | Does | Never |
| --- | --- | --- | --- | --- |
| Lead | **Opus** | you (the main session) | the idea, style options, the script, every approval gate, voice/render/preview commands, the live preview, reviewing stills and screenshots, publish copy | search the web or write code itself (when sub-agents work) |
| Search | **Haiku** | `vms-researcher` ([role](./agents/vms-researcher.md)) | facts, numbers and sources; real news articles; CC0 images (`assets.mjs search/get`); CC0 3D models; library docs | write script.json, code or copy |
| Code | **Sonnet** | `vms-developer` ([role](./agents/vms-developer.md)) | custom scenes, code look changes, fixes for tsc and render errors; checks with `tsc` and stills | edit script.json, render, voice, open the preview |

- **Lead model check.** This skill sets `model: opus` when the user types `/ngmthaq-vms:pipeline`.
  If the session is not on Opus, tell the user once: *"pipeline chạy tốt nhất với Opus làm lead. Gõ
  `/model opus` rồi gửi lại, hoặc nói 'tiếp' để giữ model này."* Then do what they say.
- **Always set the `model` parameter on every Agent call** (`haiku` for the researcher, `sonnet` for
  the developer). It wins over any agent file and `CLAUDE_CODE_SUBAGENT_MODEL`.
- **How to start one:** a named agent if `vms-researcher` / `vms-developer` exists in the user's
  agents; otherwise a `general-purpose` agent whose prompt is the full role file, then the task.
- **Researcher tasks:** one narrow question per researcher (e.g. "Docker market share 2026, with
  source"), several in parallel in the same turn. Give each an id `R-01`, `R-02`… and its reference
  file `public/videos/<slug>/research/R-XX-<short-name>.md`. Image jobs for the same slug run **one
  at a time** (they share `out/<slug>/last-search.json`); give the scene id, the `--as` name, the
  brief and the keywords to try.
- **Developer tasks:** one custom scene per developer, several in parallel when they touch different
  files; only one developer edits `src/custom/index.ts` at a time (or register all scenes yourself
  after they finish — that is a one-line import, not new code). The brief: studio path, slug, scene
  id, component name, the `visual` props, which narration words each reveal lands on, the style id,
  and the path of the render skill's `references/custom-scenes.md`.
- **Read only their short results.** Then look at what matters yourself (open the stills the
  developer lists, the images the researcher got) before showing it at a gate.
- **Failures:** a developer that still fails after its 2 tries comes back to you: change the brief
  (simpler animation, a built-in scene type) and start a new developer, or ask the user.
- **No sub-agents available** (no Agent tool, e.g. some Claude Desktop chats): do the work yourself
  and say so once.

## Approval at every step

**Every step ends at an approval gate.** Show what the step made, ask for approval in the same
message, and wait. Start the next step only after a clear "ok" ("ok", "duyệt", "được", "tiếp đi").
When the user asks for changes, make them, show the result again, and wait again. Never run two
steps in a row without the user's "ok" in between.

| Step | Show at the gate | The "ok" starts |
| --- | --- | --- |
| A. Idea | your questions about the idea (the answer is the approval) | 0 + B |
| 0. Studio | only when the studio must be created or reinstalled: studio path, both versions, the backup path it will use, and that it runs `npm install` | the reinstall, then B |
| B. Style | at least 4 style options, your pick first, **each with its preview image** (`style-options.mjs`) | 1 |
| 1. Outline (long videos) | style + one line per scene (id · type · beat) | the full script |
| 1. Script | style + one line per scene (id · type · speaker · narration), the images/models it needs, the slug | 1b, or 2 when nothing must be fetched |
| 1b. Images and models | before AI generation or a long download: what and how; after: every file (paths, look at them yourself) and its credit | 2 |
| 2. Voice | engine and voice(s) used, length per scene and total, the audio file to listen to, any scene that fell back to `--silent` | 3 |
| 3. Live preview | the open Studio page; keep editing until the user says to render | 3b |
| 3b. Render | the MP4 paths, length and size per format, a few stills | 4 |
| 4. Publish copy | the titles, description, hashtags and the cover/thumbnail paths | 5 (the report) |

The gate message is short: the result, then one question, e.g. *"Kịch bản như trên. Duyệt để mình
tạo giọng đọc nhé?"* After the "ok", go on by yourself: don't tell the user to run another skill or
slash command, and don't ask a second "shall I continue?".

**Fully automatic runs.** Only when the user clearly says so ("tự làm hết", "auto", "khỏi hỏi"):
skip the content gates (B, outline, script, 1b, 2, 3, 3b, 4). Pick the recommended style yourself
and say which one in one line, look at the stills instead of the live page, and report at the end.
These are kept even then: step A when the user gave no idea, and the studio gate (0) whenever it
would back up and reinstall a studio, or install software.

## A. Ask for the idea

Start every run by asking the user about their idea, in one short message, in their language. Ask
only what they have not said yet:
- the topic or story, and the angle or message (what the viewer should take away),
- the kind: explainer, story, image slideshow, knowledge video, news clipping (they can mix),
- where it goes and how long: TikTok/Shorts (≈45–75s, 9:16) and/or YouTube (2–8 min, 16:9),
- the audience (kids, beginners, developers…), and any must-haves: images or facts they have, a
  product to mention, a look they want.

When the user already gave the topic when calling the skill, don't ask for it again: repeat it in
one line and ask only the missing details. Then wait for the answer. Don't write a script, pick a
style or touch the studio before it. If the user says to fill in the rest yourself ("tùy bạn"),
choose sensible defaults, say them in one line, and go on.

## B. Offer at least 4 styles

After the version gate (step 0), read the studio's `STYLES.md` and `SCENES.md` and think about which styles fit the
idea: the topic, the kind, the audience and the platform. Then show the user **at least 4 options**
(4–6), numbered, your pick first and marked as recommended. **Every option comes with a preview
image** — text alone is not enough for the user to picture a style. For each option give:
- the style id and its name,
- **a preview image**: the style's signature scene drawn from this idea (below),
- what the video will look like in that style (its signature scene, colors, captions, mood) in one
  line,
- why it fits this idea, in one line.

**Make the preview images** (≈ 20–40 s for 4–6 options, no voice needed):
1. Pick the slug now. Write `public/videos/<slug>/style-options.json`: `title` (the idea), `language`,
   and `options`, each `{ "style", "look", "why", "recommended", "scene" }`. `scene` is ONE scene of the
   style's **signature type** (the first type the style lists in `STYLES.md`) about this topic, with
   a short `narration` (shown as the caption) and a full `visual` from `SCENES.md`: real headings,
   items, numbers and labels from the idea, not placeholders. Fill enough fields that the frame is
   rich — an empty `visual` gives an empty picture. This is JSON data, so you write it yourself.
2. Run `node scripts/style-options.mjs <slug>` (add `--horizontal` when the video is YouTube-only).
   It renders one still per option to `out/<slug>/style-options/<n>-<style>.png`, plus `sheet.png`
   (all side by side) and `index.html` (a card per option: number, name, image, look, why).
3. **Look at `sheet.png` yourself.** An empty, broken or confusing preview (nothing drawn, text cut
   off, items off-screen or tiny) is fixed in `style-options.json` and the script run again, before
   the user sees it. A failed option is reported by the script; fix its `visual` against `SCENES.md`.
4. **Show the images to the user**, the first way that works: open `index.html` in a browser the user
   can see (Claude in Chrome, the app's browser pane: a `file://` URL); or send `sheet.png` and the
   option PNGs with a file-sending tool (e.g. SendUserFile, displayed inline); or, with neither, give
   the paths. Then write the numbered list in chat as well, so the user can answer with a number.

Footage styles (`punch-captions`, `doc-cinema`…) need the user's own clip or photos under
`public/videos/<slug>/` for their preview; without them, offer such a style only when the user has
footage, and say the preview will use their clip once they add it. When the studio can't render
here (Claude Desktop with commands in the user's Terminal), give the user the one command to run,
then show the images it made.

Make the options really different from each other (e.g. a hand-drawn one, a 3D one, a data one, a
cinematic one), not four variations of the same look. When the user already named a look ("làm kiểu
đất sét"), make the closest style option 1 and still offer at least 3 others. If no listed style
fits well, the classic look (no `style`) may be one of the options. Where an ask-the-user tool with
buttons is available, you may use it for the choice after the images are shown; otherwise let the
user answer with a number, an id or their own description. When they ask to see more styles, make
previews for the new ones the same way.

Wait for the choice (this is the step B gate). That style is fixed for the whole video: pass it to the script step, which
must use it and not pick another. If the user asks to change the style later, rewrite the script's
`style` and the scenes it affects, and tell them what changed.

## 0. Find or create the studio

All work happens in one Remotion project, the **studio** (usually a `vms-studio` folder). Look
for an existing one first (a folder with `SCENES.md` and `scripts/build-timeline.mjs`: the current
directory, `~/vms-studio`, or inside a folder connected from the user's computer). If none exists,
follow the ngmthaq-vms:render skill's "Where the studio lives" section.

**Version gate: do this before any studio work (right after step A), every run, also when a studio already exists.** Never start working
in a studio you found until this gate has passed. An old studio has old scenes, scripts and
SCENES.md, so using it breaks the newer skills.
1. Read this plugin's version: `version` in `<plugin root>/.claude-plugin/plugin.json` (the plugin
   root is two levels above this skill's base directory). Read the studio's `.vms-version` file.
   Say both versions in one line, e.g. `Studio v1.10.0, plugin v1.15.0 → reinstalling`.
   **Gate:** when the studio must be created or reinstalled, say what will happen (studio path,
   both versions, the backup path, `npm install`) and wait for "ok" before step 2 or 3. When the
   versions match, say so in one line and go on to step B without asking.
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
Produce `public/videos/<slug>/script.json` from the idea of step A, in the style the user picked in
step B (`"style"` at the top; the script skill's "Pick visuals" uses it as given).
Every fact, number and news article the script needs is searched by Haiku researchers first (see
"Model routing"); write the narration from their findings and put their URLs in `sources`.

**Outline gate (long videos only):** for long-form YouTube (2–8 min, or more than ~12
scenes), first show the style and a one-line-per-scene outline (type + beat) as the script skill's
"Outline first" describes, and wait for "ok" before writing the full narration. Shorts skip this.

**Gate:** show the user the style and the scene list — one line per scene: id · type · speaker ·
narration — and wait for "ok" or edits. Script changes are cheap now and expensive after rendering.

## 1b. Images and models — ngmthaq-vms:render, "Images and 3D models"
Only when the script uses `image` scenes or `three` models: get every file the script points to
(the user's own, free CC0 search by a Haiku researcher, a CC0 model URL found by a researcher, or local
AI generation), look at each one yourself, and confirm
`credits.json` has them. If images can't be fetched or generated here (no internet, no local Stable
Diffusion), say so and either swap those scenes for code-drawn ones (story scenery, map, chart) or
give the user the commands to run on their computer.

**Gate:** before local AI generation or a large model download, say what you will make or fetch and
wait for "ok". When the files are in, show each one (path and what it shows) with its credit, and
wait for "ok" or swaps before the voice step.

## 2. Voice — follow the ngmthaq-vms:voice skill
Run `node scripts/build-timeline.mjs <slug>` → audio + `timeline.json`. If no TTS engine works
(VieNeu-TTS not installed and edge-tts missing or offline), tell the user how to install VieNeu, and meanwhile continue with `--silent` so they can see
a preview; re-run without `--silent` once TTS works.

**Gate:** show the engine and voice(s), the length of each scene and the total, and the audio file
to listen to. Wait for "ok" or fixes (a word read wrong, pace, a different voice) before the preview.

## 3. Live preview & edit — ngmthaq-vms:render, "Live preview & editing in Remotion Studio"
Have Sonnet developers write the custom scenes (they run `npx tsc --noEmit` and check stills), look at
their stills yourself, then **open the live page automatically**. Don't render
first and ask the user to review the MP4:
`bash scripts/studio.sh <slug>`, then open the printed `VMS_LIVE_URL` in a browser the user can see:
Studio on the left, this Claude session live on the right, with a message box. Start
`node scripts/live-bridge.mjs wait` in the background so panel messages reach you. Walk through
the scenes there: seek each one, take a screenshot, fix obvious layout problems yourself, and tell
the user it's ready for their comments, in the terminal or in the panel.

**Gate:** the user reviews in the page and asks for changes, in the terminal or the
panel. You make each change — script.json and re-voicing yourself, code changes through a Sonnet
developer — and show it in the open page (hot reload, or re-voice one
scene and restart `studio.sh`), re-arming `wait` after each panel message. Repeat until they say to render.
With no browser, or in fully automatic runs, use `scripts/stills.sh <slug>` and look at the stills instead.

## 3b. Render — follow the ngmthaq-vms:render skill
`bash scripts/studio.sh stop`, then `scripts/render.sh <slug> both` (in the background for long
videos), then check the MP4 files.

**Gate:** show each MP4's path, length and size, and a few stills. Wait for "ok" before writing the
publish copy; on a fix request, go back to step 3 for it and render again.

## 4. Publish copy — follow the ngmthaq-vms:publish skill
Write `out/<slug>/publish.md` (with image/model credits from `node scripts/assets.mjs credits <slug>`)
and export cover/thumbnail with `scripts/cover.sh <slug>`.

**Gate:** show the titles, description, hashtags and the cover/thumbnail paths, and wait for "ok" or
edits before the final report.

## 5. Report
Tell the user, briefly: where the MP4s are, their length, anything you could not do (e.g. rendered
silent because TTS was offline), and anything they must do by hand (upload, affiliate link,
AI-content label). Don't recap every step.

## Batch mode
For "make 5 videos about X, Y, Z…": ask about the ideas once for all of them (step A), then offer
at least 4 styles per video in one message (step B). Then do step 1 for all topics (outlines first, together in one
gate, if any are long-form), show all scripts together in one gate, then run steps 1b–4 per video,
each step with its gate; a gate may cover the same step of all videos at once. Each video keeps the style picked for it (one style per
video, never mixed inside it; suggest different styles across videos), vary scene types and add a custom scene per video —
a channel of near-identical template videos risks YouTube's "repetitive content" demonetization.

## When something fails
- Render error naming a scene → fix that scene's `visual` yourself, or send the custom component to a
  Sonnet developer with the error; re-run stills for it.
- `tsc` errors in custom scenes → a Sonnet developer fixes them before rendering; Remotion's errors
  are harder to read.
- Don't silently drop a scene to make a render pass; tell the user what you changed.
