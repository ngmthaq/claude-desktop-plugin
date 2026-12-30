---
name: pipeline
description: End-to-end orchestrator for creature fight videos. Turns two reference images or ideas into two original creatures, 8-10 drawn moves each, an arena fused from both habitats, and a 3-5 minute 3D fight for YouTube, by running ngmthaq-fcf creature, moves, arena, fight, render, preview, audio and publish in order with approval gates. Use when the user says "làm video quái vật đánh nhau", "tạo trận đấu", "fictional creatures fighting", "fcf", or sends creature images and expects a video.
model: opus
---

# ngmthaq-fcf:pipeline — two ideas → fight video

> **Session title:** once the request is clear, rename the session `fcf · <A> vs <B>` if a rename tool exists. Skip silently otherwise.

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

```
ideas ─▶ creature A + B ─▶ moves ─▶ arena ─▶ fight.json ─▶ test shot + time estimate ─▶ blockout ─▶ acts ─▶ sound ─▶ final ─▶ publish
```

## Start
1. Ask only for what is missing: the two ideas or images, whose images they are, the mood (epic, cute, dark), length (default 4 minutes),
   and which computer renders. One short message.
2. Say these once, before work starts:
   - Images of existing characters set the mood only; both creatures will be new designs.
   - A 4-minute fight is about 5,760 frames. The final render usually takes one or more nights, and the whole project several sessions. Offer
     a 45-60 second pilot first (`"length": [40, 65]` in fight.json) and recommend it for a first video.
3. Names, moves, titles and upload text are in English for international viewers. Talk to the user in their own language.
4. Set up the project in the folder the user has open (ngmthaq-fcf:render, "The project"). If it already is one, read its files and continue from the first step that is not approved.

## Steps and gates
Every step ends with a gate: show the result, ask one question, wait for a clear "ok". After it, go on without asking again.

| Step | Skill | Show at the gate |
| --- | --- | --- |
| 1. Concepts | creature | three strong concepts per creature, already scored, one recommended |
| 2. Design | creature | three silhouettes each to pick from, then colour views, faces, pair image |
| 3. Moves | moves | the move tables, then both drawn sheets |
| 4. Arena | arena | concepts, then every state with both creatures in it |
| 5. Story and shots | fight | story in five lines, shot table, length |
| 6. Test shot | render + preview | one finished hero shot with sound, render-time estimate |
| 7. Blockout | render + preview | the whole fight in simple poses, `rough` quality, on the preview page |
| 8. Acts | render + audio + preview | each act in draft, with sound, on the preview page |
| 9. Final | render | the MP4 |
| 10. Upload kit | publish | titles, description, thumbnail |

"Tự làm hết" / "auto" skips gates 1, 3, 4, 7 and 8. Gates 2, 5, 6 and 9 always stay: they are the expensive ones. The kind check and the originality and appeal
reviews in step 2 are never skipped, by any request.

Keep `fights/<slug>/STATUS.md` with the approved steps, open problems and the next action, so a new session can continue. Commit after every gate.

## Who does what
| Tier | Model | Does |
| --- | --- | --- |
| Lead | Opus (you) | ideas, design decisions, story, gates, looking at every image |
| Developer | Sonnet, [role](agents/fcf-developer.md) | Blender Python for creatures, arenas, shots |
| Researcher | Haiku, [role](agents/fcf-researcher.md) | CC0 assets, licences, name checks, YouTube rules |
| Reviewer | Sonnet, fresh, no context | the originality review |

Set `model` on every Agent call. Give the developer the file paths, the JSON entry, the reference files to read and what "done" looks like. Without
sub-agents do the work yourself and say so once.

## When something is wrong
- The user dislikes a creature: find out whether it is face, shape or colour, and fix that. Do not answer by moving towards an existing character.
- A shot fails twice: simplify it (closer camera, fewer things moving) and say so.
- A validator error is fixed in the JSON, never by loosening the validator.
