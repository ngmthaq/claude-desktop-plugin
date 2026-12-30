---
name: audio
description: Make and mix the sound of a creature fight, with synthesized effects that need no licence, placed on exact frames from the shots' event files, plus ambience and optional music. Use when the user says "thêm âm thanh", "ghép tiếng", "tiếng gầm", "sound effect", "nghe chói tai", or a sound does not fit.
---

# ngmthaq-fcf:audio — events → mix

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

`python3 scripts/make_sfx.py assets/audio` writes the library (48 kHz WAV). `python3 scripts/mix.py <slug>` mixes `fights/<slug>/events/*.json` into `out/mix.wav`.

**Library:** `amb_lava amb_wind` (loops) · `heavy_breath heavy_growl heavy_roar fast_growl fast_shriek` · `dash swish heavy_swing slide land` ·
`impact_big slam shockwave` · `rock_debris rock_rise ice_shatter ice_trail sparks` · `lava_burst blizzard charge steam_explosion steam_hiss`

**Events:** `sfx, frame, db, pan (-1..1), speed (0.5 lower and slower, 1.5 higher and faster), cut (seconds), hit (true ducks the background)`.
- Give each creature its own voice: one voice family at a fixed `speed`.
- Repeats need variety: change `speed` by 5-10% and `pan` with the picture.
- Loud needs quiet. Use `hit: true` for the 10-15 biggest blows only.

**New sounds:** add a function to `make_sfx.py` with **its own random generator**, so approved sounds stay the same.
- Whoosh: wide-band noise getting louder and brighter. A narrow band sliding up in pitch sounds like a person howling.
- Harsh: energy above 2.5 kHz. Keep whooshes mostly below 2.6 kHz and thin ice or spark layers at -16 dB or lower.
- Voices are the weakest synthesized sounds. A recording of the user's own growl, pitched down and layered, is better.

**Music** (`fight.json` → `music`): only a file the user has rights to, 48 kHz 16-bit WAV, about -16 dB. Never lift a game or film theme.

You cannot hear the result. Say so, check it by numbers (no clipping, hits on the right frames, length equals the video), and ask the user to
listen on headphones and a phone. **Gate:** heavy enough, real enough, anything harsh?
