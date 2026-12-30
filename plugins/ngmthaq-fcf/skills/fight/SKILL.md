---
name: fight
description: Choreograph a 3-5 minute fight between two approved creatures as a story in fight.json, with acts, turning points, a shot list and cameras. Use after the creatures, moves and arena exist, or when the user says "kịch bản đánh nhau", "dàn cảnh", "storyboard trận đấu", "choreography", or wants the fight longer, shorter or with a different winner.
---

# ngmthaq-fcf:fight — creatures + arena → shot list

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

Output: `fights/<slug>/fight.json`.

## Story first
Four minutes of hits is noise. Agree on these with the user before any shot list:
- why they fight, in one line without words (territory, a wounded cub, a last spring of water),
- who is winning at each quarter, and the three moments when that flips,
- the ending: winner, draw, or something bigger than both.

| Act | Share | What happens |
| --- | --- | --- |
| 1. Meeting | 12% | Place, entrances, staring. The first blow lands before 0:15. Open with a 3-second flash of the best moment. |
| 2. Testing | 25% | Basic moves, each learns the other. First arena change. |
| 3. Pressure | 28% | One dominates. The other finds the weakness. Heavy and area moves. |
| 4. Breaking point | 25% | Powered-up forms, then both ultimates. Arena ruined. |
| 5. Aftermath | 10% | Quiet, result, one last image worth remembering. |

Put a rest of 2-4 seconds after each big exchange. Impact needs silence before it.

## Shot list
24 fps. 45-90 shots, mostly 2-5 seconds. Each entry:
```json
{"id": "a2_s07", "act": 2, "frames": 84, "beat": "Calderok's pillars chase Hoarvane", "moves": [["calderok", "columns"]],
 "camera": "dolly along the columns, low", "state": "calm", "visible": ["hoarvane"], "handoff": "hoarvane on the highest column, facing left"}
```
- `visible`: creatures that must be in frame for the whole shot (checked by the renderer). `handoff`: positions the next shot starts from.
- Keep one creature on the left and one on the right. Cross the line only in a shot that shows the crossing.
- Change size and angle at every cut. A similar angle twice reads as a glitch.
- A big hit is 3 beats: wind-up, contact (one white frame, 2-3 frames held, both bodies visible), result.
- Each creature shows at least 8 different moves; no move more than 3 times, and never twice from the same angle.
- Mark 5-8 `"hero": true` shots that get the most work. Cheaper shots: faces, eyes, feet, charging, landscape, slow motion.

All text a viewer may see (title, names, story lines) is in English. Notes for the user may be in their language.

Top level: `slug, title, fps, a, b, arena, story, ending, ambience, shots`, optional `music {file, db}` and `length [min, max]` in seconds
(default 180-300). `a` is on the left.

Run `python3 scripts/validate.py fight <slug>` until it says OK, and read the warnings.
**Gate:** show the story in five lines, then the shot table by act with total length. Wait for "ok". Then show the
render-time estimate from ngmthaq-fcf:render, since it may change how long the user wants the video.
