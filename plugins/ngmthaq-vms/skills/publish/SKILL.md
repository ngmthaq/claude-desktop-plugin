---
name: publish
description: Prepare everything needed to post a finished vms video — titles, descriptions, hashtags, pinned comment, affiliate disclosure, sources, chapters, cover/thumbnail stills, and an upload checklist for TikTok and YouTube. Use when the user wants caption/tiêu đề/mô tả/hashtag/thumbnail for a video, asks how to post or upload it, wants affiliate text, or as the last step of ngmthaq-vms:pipeline.
---

# ngmthaq-vms:publish — video → publish kit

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

Input: the studio's `public/videos/<slug>/script.json` (title, narration, sources, affiliate)
and `timeline.json` (scene durations, for chapters). Output: `out/<slug>/publish.md` plus
cover images. Write in the video's language (default Vietnamese).

## 1. Covers
`bash scripts/cover.sh <slug> [sceneId]` → `out/<slug>/<slug>-cover-9x16.png` (TikTok cover) and
`<slug>-thumb-16x9.png` (YouTube thumbnail, 1280×720), with captions hidden. Default is the script's top-level `cover` title card (kicker + heading +
subheading, the classic "X là gì?" card): it is not in the video, but it tells people browsing the
profile what the video is about, while the video itself opens hook-first. Without `cover` it uses
the first scene; pass a scene id to use a frame of that scene instead. Look at both images; if the
heading is too long to read on a small thumbnail, suggest a shorter `cover.heading` and re-render.

## 2. publish.md
Use this structure:

```markdown
# <slug>

## TikTok
**Caption** (≤ 150 chars that matter; hook first, 3–5 hashtags at the end)
**Hashtags**: niche + broad mix, e.g. #docker #laptrinh #devops #hoccode #congnghe
**Affiliate**: which product to attach to the video (giỏ hàng / product link) and the line to say in the pinned comment
**Pinned comment**: a question that invites replies + affiliate pointer if any

## YouTube Shorts
**Title** (≤ 60 chars, no clickbait the video doesn't deliver)
**Description**: 1–2 lines + hashtags (#shorts optional)

## YouTube (16:9)
**Title** options ×3 (≤ 70 chars; keyword early)
**Description**: summary paragraph · chapters (from timeline: 00:00 <scene topic>…) · sources · affiliate disclosure + links · channel CTA
**Tags**: 10–15

## Upload checklist
- [ ] …
```

Chapters: only for the 16:9 YouTube upload and only if it is **longer than 90 seconds** (not
useful on shorts). Compute start times by summing `durationInFrames / fps` per scene; group
scenes so there are ≥ 3 chapters, the first at 00:00, each ≥ 10s.

## 3. Disclosures — include them, they protect the channel
- **Affiliate**: say clearly that links are affiliate links ("Link tiếp thị liên kết — mình nhận hoa
  hồng nếu bạn mua, giá không đổi"). Required by platform rules and consumer-protection law in many
  markets; also builds trust.
- **AI content**: the voice is synthetic. TikTok asks creators to label AI-generated content
  (toggle "AI-generated content" when posting) — remind the user. YouTube's "altered or synthetic
  content" disclosure targets realistic content (real people, real-looking events); a clearly
  animated explainer usually doesn't need it, but advise ticking it if unsure. Platform rules
  change — if the user asks for specifics, check the current help pages rather than relying on this.
- **Kids**: explainers for a general audience are **not** "Made for Kids"; only mark it if the
  video is genuinely aimed at children (fewer ad options, comments off).
- Sources from script.json go in the YouTube description.
- **Image / model credits**: run `node scripts/assets.mjs credits <slug>` in the studio and put its
  lines in the YouTube description (and the TikTok caption when it says a credit is REQUIRED —
  CC BY files must be credited wherever the video is posted). CC0 / public-domain files need no
  credit, but listing them is good practice.
- **AI images**: if `credits.json` has AI-generated images (`gen-image.mjs`), the AI label is not
  optional — tell the user to switch on TikTok's "AI-generated content" and YouTube's
  "altered or synthetic content" when the images look realistic.
- **Stories for children**: a fairy tale aimed at kids may have to be marked "Made for Kids" on
  YouTube (COPPA): ask the user who the audience is rather than guessing; say what it changes
  (no personalised ads, comments off).

## 4. Hand-off
List the files (MP4s, cover, thumbnail, publish.md) — by path if the studio is on the user's
computer, or sent with `SendUserFile` if it is in Claude's workspace — and the manual steps the user must do
(upload, attach affiliate product, AI label). Don't upload or post anything yourself unless the
user explicitly asks and confirms the exact text.
