---
name: voice
description: Generate the voiceover and caption timing for a vms video — runs VieNeu-TTS (free local Vietnamese model, voices like Mai Anh / Hải Đăng) on each scene of script.json, with Microsoft Edge TTS (edge-tts) for other languages or as fallback, measures durations and writes timeline.json that drives the Remotion render. Use when the user wants to create or redo the giọng đọc / voiceover / lồng tiếng, change voice or speed, fix a mispronounced word, or as step 2 of ngmthaq-vms:pipeline.
---

# ngmthaq-vms:voice — script.json → audio + timeline.json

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

Run inside the vms studio (wherever it lives — see ngmthaq-vms:render; in Claude Desktop this may be
the user's own Terminal, where the command is `npm run tts -- <slug> [flags]`):

```bash
node scripts/build-timeline.mjs <slug>                 # all scenes (skips ones already voiced)
node scripts/build-timeline.mjs <slug> --force         # re-voice everything
node scripts/build-timeline.mjs <slug> --only s03,s05 --force   # re-voice some scenes
node scripts/build-timeline.mjs <slug> --voice "Hải Đăng" --rate +10%
node scripts/build-timeline.mjs <slug> --engine edge   # force edge-tts (vieneu forces VieNeu; default auto)
node scripts/build-timeline.mjs <slug> --silent        # no TTS: estimate durations (preview only)
node scripts/build-timeline.mjs <slug> --retries 12    # edge-tts: more tries per scene when the service is flaky (default 8)
```

It writes `public/videos/<slug>/audio/<id>.mp3` (+ `.vtt`) and `timeline.json` (scene durations in
frames = audio length + 0.35s, plus phrase-level captions). **Re-run it after any change to
script.json** — the renderer only reads timeline.json. It's cheap: unchanged scenes are not re-voiced.

## Engines
`--engine auto` (default, or `"engine"` in script.json) uses **VieNeu-TTS** for Vietnamese when it is
installed and **edge-tts** for other languages (`"language"` ≠ `vi`, or an edge voice such as
`en-US-AvaNeural`) — and for Vietnamese too when VieNeu is missing (it prints a note).

### VieNeu-TTS (Vietnamese, preferred)
[VieNeu-TTS](https://github.com/pnnbao97/VieNeu-TTS) (Apache-2.0) runs the model on the user's own
computer — CPU is fine (≈ 0.6× real time; Apple Silicon works), no account, no text leaves the
machine. Install once (Python 3.10+):
```bash
uv venv ~/.vieneu && uv pip install --python ~/.vieneu/bin/python vieneu
```
The script looks for Python in `--python PATH`, `$VIENEU_PYTHON`, `~/.vieneu/bin/python`, then
`python3`. The first run downloads the model from Hugging Face (a few hundred MB); after that it
works offline. All scenes are voiced in one Python run (the model loads once, ~15–20 s), each
sentence separately, so caption timing is per-sentence exact. VieNeu Turbo has no speed knob — the
`rate` is applied afterwards with ffmpeg `atempo`. `"vieneuMode": "v3nano"` in script.json picks
the smaller, faster Nano model (fewer voices). Claude's cloud workspace usually can't install it or
download the model — voice on the user's computer.

### edge-tts (other languages, fallback)
A free Python CLI that calls Microsoft's online TTS (needs internet, no API key):
`pipx install edge-tts` (or `pip install --user edge-tts`). Claude's cloud workspace usually can't
reach that service either.

If neither engine is available or both fail, tell the user the install command and continue with
`--silent` so the rest of the pipeline can be previewed.

The edge-tts Vietnamese voices sometimes fail in short bursts with `NoAudioReceived` (an empty file), even
for text that works a minute later — it is not the text and not the network. The script retries each
scene up to 8 times with growing waits (2s … 30s) and keeps the scenes it already voiced. If it still
stops, wait a minute and run the same command again; do not rewrite the narration to dodge it.

## Several voices (stories)
In a story, `script.json` has a `cast` and every scene a `speaker`. The script voices each scene
with that cast member's `voice` and `rate` (a scene's own `voice`/`rate` still win). An unknown
speaker id stops the script with the list of ids. Pick voices that are easy to tell apart: vary
gender, region and speed — e.g. narrator `Mai Anh` +5%, a quick young character `Ngọc Huyền` +10%,
a slow old character `Hải Đăng` −5%, a villain `Thái Sơn` (Southern male). With edge-tts there are
only two Vietnamese voices (HoaiMy, NamMinh), so give the others different rates. Re-voice one
character's lines after changing their voice: `--only <their scene ids> --force`.

## Voices
VieNeu (Turbo) — set `"voice"` to the name, exactly with diacritics:
- `Mai Anh` — female, Northern, news style; **default**.
- `Hải Đăng` — male, Northern, natural.
- Others: Trúc Ly, Ngọc Huyền, Đoan Trang, Ngọc Linh (female, Northern); Thiện Minh, Minh Đức,
  Quốc Tuấn (male, Northern); Quang Sơn / Ngọc Trân (Central); Thùy Dung, Mỹ Duyên, Thái Sơn,
  Minh Triết (Southern) … An unknown name fails with the full list.
- Old scripts with `vi-VN-HoaiMyNeural` / `vi-VN-NamMinhNeural` map to Mai Anh / Hải Đăng (and back
  on edge-tts), so they keep working.

edge-tts: `vi-VN-HoaiMyNeural` (female), `vi-VN-NamMinhNeural` (male);
`edge-tts --list-voices | grep vi-VN`; English: `en-US-AndrewNeural`, `en-US-AvaNeural`…
Speed `+5%`–`+12%` suits short-form; keep one voice per channel for recognisability.

## Fixing pronunciation
Add a `tts` field to the scene with how it should be *said*; captions keep showing `narration`.
Re-run with `--only <id> --force`.
```json
{ "id": "s04", "narration": "Kubernetes (k8s) v1.31…", "tts": "Ku-bơ-nét-tít, phiên bản một chấm ba mốt…" }
```
Write `tts` with the same sentence breaks as `narration` (same number of `.`/`!`/`?`) so
caption timing stays word-accurate.

Default: **don't** pre-emptively respell ordinary English tech words (Google, Docker, server,
API) — the Vietnamese neural voices usually read them acceptably, and phonetic respellings can
sound worse. Do add `tts` up front for things that are reliably wrong: abbreviations read as
letters vs words (k8s, CI/CD → "xi ai xi đi", SQL), version numbers ("v1.31"), symbols (`/`, `&`,
`→`, `.com` → "chấm com"), and numbers with units ("8.8.8.8" → "tám chấm tám chấm tám chấm tám").
Then ask the user to listen to the hook scene (s01) — the first 3 seconds decide whether viewers
stay — and fix anything else they flag.

## Check the length — and loop
The script prints the total length. Compare it with the target from ngmthaq-vms:script:
- too long → shorten narration (cut words, merge scenes) and re-run; speeding the voice past
  ~+12% hurts clarity.
- too short → add a concrete example or a beat to the weakest scene.
Re-run with `--only <ids>` for the scenes you changed. Measured with HoaiMy at +8%: ≈ 4 syllables
per second, so 60s ≈ 230–240 syllables of narration; VieNeu runs at a similar pace — trust the
printed total, not the estimate.
