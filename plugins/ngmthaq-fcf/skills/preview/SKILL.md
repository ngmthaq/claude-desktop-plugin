---
name: preview
description: Open a browser page that previews a creature fight while it is being made, with the whole video and sound, a shot timeline with status, creature designs, move sheets and arena stages, updating by itself as shots finish. Use when the user says "xem trước", "preview", "mở trang xem", "xem trận đấu", "live preview", or at the review gates of a fight.
---

# ngmthaq-fcf:preview — watch the fight while it is made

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

View only: the page has no chat and no input. The user watches there and answers in this session.

## Start
In the project folder, as a **background** command: `python3 scripts/preview.py <slug>`. It prints `FCF_PREVIEW_URL=…` (this computer only).
Open that URL in a browser the user can see (Claude in Chrome, the app's browser pane), or add `--open` to use their default browser. Without a shell on the
user's computer, give them the command. Keep one server per fight; leave it running during the work and stop it at the end.

## What it shows
- **Video:** the newest finished version of every shot (rough, draft or final), with sound; grey where nothing is rendered yet. It is joined again within
  seconds after a shot finishes or its sound events change, and keeps the user's place.
- **Timeline and shot cards:** coloured by status, white ticks on big hits. Keys: space, ← → one frame, [ ] one shot. Loop a shot, 0.25x and 0.5x speed.
- **Copy position** copies e.g. `a2_s07 khung 46`. Ask the user to paste it with their comment: it names the exact shot and frame.
- **Creatures and arena:** pictures from their `preview/` folders, all moves with their stills (`preview/moves/<move-id>.png`), arena stages.

## Keep the status true
Statuses come from the frames on disk plus `fights/<slug>/review.json`, which **you** write after the user has spoken:
```json
{"a2_s07": {"ok": true, "at": 1798290000}, "a2_s08": {"note": "tail clips the pillar at frame 46"}}
```
- User approves: `ok: true` and `at` = the current Unix time. If the shot renders again later, the page shows it as changed, so it gets looked at again.
- User wants a change: `note` in one line. Remove the note when it is fixed.
Never mark a shot approved because it looks fine to you.

## A review round
1. Make the change, render only those shots (`rough` for motion and camera, `draft` for light and effects). Speeds differ widely; tell the user which one they see.
2. Look at the frames yourself first, then say which shots are ready and what changed.
3. The user watches, pastes positions, you fix. Repeat until every shot in the act is approved.

It is not instant like a web animation: each change has to render before it appears. If the page shows an error next to the title, it is from the sound mix or
the video join: read it and fix that first.
