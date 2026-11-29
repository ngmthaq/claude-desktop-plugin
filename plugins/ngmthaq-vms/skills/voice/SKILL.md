---
name: voice
description: Generate the voiceover and caption timing for a vms video — runs free Microsoft Edge TTS (edge-tts, Vietnamese voices HoaiMy/NamMinh) on each scene of script.json, measures durations and writes timeline.json that drives the Remotion render. Use when the user wants to create or redo the giọng đọc / voiceover / lồng tiếng, change voice or speed, fix a mispronounced word, or as step 2 of ngmthaq-vms:pipeline.
---

# ngmthaq-vms:voice — script.json → audio + timeline.json

Run inside the vms studio (wherever it lives — see ngmthaq-vms:render; in Claude Desktop this may be
the user's own Terminal, where the command is `npm run tts -- <slug> [flags]`):

```bash
node scripts/build-timeline.mjs <slug>                 # all scenes (skips ones already voiced)
node scripts/build-timeline.mjs <slug> --force         # re-voice everything
node scripts/build-timeline.mjs <slug> --only s03,s05 --force   # re-voice some scenes
node scripts/build-timeline.mjs <slug> --voice vi-VN-NamMinhNeural --rate +10%
node scripts/build-timeline.mjs <slug> --silent        # no TTS: estimate durations (preview only)
node scripts/build-timeline.mjs <slug> --retries 12    # more tries per scene when the service is flaky (default 8)
```

It writes `public/videos/<slug>/audio/<id>.mp3` (+ `.vtt`) and `timeline.json` (scene durations in
frames = audio length + 0.35s, plus phrase-level captions). **Re-run it after any change to
script.json** — the renderer only reads timeline.json. It's cheap: unchanged scenes are not re-voiced.

## Setup
edge-tts is a free Python CLI that calls Microsoft's online TTS (needs internet, no API key):
`pipx install edge-tts` (or `pip install --user edge-tts`). Claude's cloud workspace usually can't
reach that service — voice on the user's computer. If it's missing or fails, tell the user
the install command and continue with `--silent` so the rest of the pipeline can be previewed.

The Vietnamese voices sometimes fail in short bursts with `NoAudioReceived` (an empty file), even
for text that works a minute later — it is not the text and not the network. The script retries each
scene up to 8 times with growing waits (2s … 30s) and keeps the scenes it already voiced. If it still
stops, wait a minute and run the same command again; do not rewrite the narration to dodge it.

## Voices
- `vi-VN-HoaiMyNeural` — female, warm; default, good for explainers.
- `vi-VN-NamMinhNeural` — male, calmer.
- `edge-tts --list-voices | grep vi-VN` to check; English: `en-US-AndrewNeural`, `en-US-AvaNeural`…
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
per second, so 60s ≈ 230–240 syllables of narration.
