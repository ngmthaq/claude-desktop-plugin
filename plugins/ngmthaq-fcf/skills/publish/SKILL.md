---
name: publish
description: Prepare a finished creature fight for YouTube, with titles, description, chapters, tags, thumbnail, Shorts cuts and an upload checklist including monetization and AI disclosure. Use when the user says "đăng youtube", "viết tiêu đề", "thumbnail", "cắt short", or the final video is approved.
---

# ngmthaq-fcf:publish — video → upload kit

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

Write `fights/<slug>/out/publish.md` in English for an international audience, unless the user names another language. Add a short translation next to it when the user works in another language:
- **5 titles**, under 60 characters, using the creatures' own names or powers. Never use the name of a game, show or character in titles, tags, thumbnail or
  description to pull searches, including "like X" and "X vs".
- **Description:** two lines of story, chapters from the acts (first at 0:00, at least three, 10 seconds or longer), credits from every `credits.json`.
- **10-15 tags**, a pinned comment that asks who should fight next.
- **Thumbnail:** render one new 1280x720 still, not a video frame: both faces large, one clash of colours, at most three words. Offer three layouts.
- **On-screen text:** as little as possible. The story must be clear with the sound off and without reading.
- **Shorts:** 2-3 cuts of 20-40 seconds, 9:16. Render the hero shots again with a vertical camera when a crop loses a fighter.

**Checklist for the user** (look up the current YouTube rules first, they change):
- Inauthentic content rules cover the whole channel. Each video needs its own creatures, arena, story and ending. Templates with swapped monsters risk
  losing monetization.
- "Made for kids" is a legal choice for the user. Explain what it turns off; do not choose for them.
- Altered-content disclosure: check whether clearly animated content needs it.
- Violence: fantasy hits without gore. Look at the thumbnail with the same eye.

**Gate:** show titles, description and thumbnail. The user uploads; never upload or publish without being asked.
