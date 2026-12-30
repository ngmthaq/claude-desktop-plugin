---
name: audio
description: Make and mix the sound of a creature fight, with synthesized effects that need no licence, placed on exact frames from the shots' event files, plus ambience and optional music. Use when the user says "thêm âm thanh", "ghép tiếng", "tiếng gầm", "sound effect", "nghe chói tai", or a sound does not fit.
---

# ngmthaq-fcf:audio — events → mix

> **Focus rules:** Before your first message, read [FOCUS_RULES](../../shared/FOCUS_RULES.md) (once per session) and follow it in every chat message: main point first, no filler, one next action at the end.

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
