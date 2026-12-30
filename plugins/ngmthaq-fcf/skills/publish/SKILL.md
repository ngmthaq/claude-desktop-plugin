---
name: publish
description: Prepare a finished creature fight for YouTube, with titles, description, chapters, tags, thumbnail, Shorts cuts and an upload checklist including monetization and AI disclosure. Use when the user says "đăng youtube", "viết tiêu đề", "thumbnail", "cắt short", or the final video is approved.
---

# ngmthaq-fcf:publish — video → upload kit

> **Focus rules:** Before your first message, read [FOCUS_RULES](../../shared/FOCUS_RULES.md) (once per session) and follow it in every chat message: main point first, no filler, one next action at the end.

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
