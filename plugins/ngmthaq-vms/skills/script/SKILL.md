---
name: script
description: Write the scene-by-scene script (script.json) for a vms animated explainer video — hook, narration per scene, and which built-in or custom visual each scene uses — for TikTok/Shorts (≈45–75s) or YouTube (2–8 min). Use when the user wants a video script, kịch bản video, storyboard, or wants to plan/rewrite the scenes of a vms video, and as step 1 of ngmthaq-vms:pipeline. Use it even when the user only gives a topic ("làm kịch bản về Docker").
---

# ngmthaq-vms:script — topic → script.json

Output: `public/videos/<slug>/script.json` inside the vms studio (see ngmthaq-vms:pipeline for how to
find it). Read the studio's `SCENES.md` first: it lists every scene type and its `visual` fields.

## 1. Understand the brief
From the request (ask only if genuinely unclear): topic, platform/length (default: one 60s
vertical video that also renders as 16:9), audience (default: Vietnamese developers / tech-curious
people), language (default Vietnamese), and whether there's a product to mention for affiliate.

## 2. Get the facts right
Explainers live or die on accuracy, and the channel's audience is technical — one wrong claim in
the comments kills trust. For anything that changes over time (versions, prices, market share,
statistics, "the latest X"), search the web before writing it. Never invent numbers for `stat`
scenes; if you can't source a number, use a different scene type. Note sources in the script's
`sources` array (not shown on screen — ngmthaq-vms:publish puts them in the description).

## 3. Structure
Target length: TikTok/Reels/Shorts default **50–70s** (Shorts accept up to 3 minutes, but
short and dense performs better; if the user names a hard cap, stay ≥ 2s under it). At HoaiMy
+8% the voice does ≈ 4 syllables/second, so 60s ≈ 230–240 syllables of narration. The real
length is only known after ngmthaq-vms:voice runs — expect one adjust-and-re-voice loop.

For a ~60s short:
1. **Hook (0–3s)** — `title` scene; a question, a pain, or a surprising claim. Not "Xin chào các bạn".
2. **Problem / why it matters** — 1 scene.
3. **Core explanation** — 3–5 scenes; one idea per scene. Prefer diagrams, code and comparisons
   over bullet lists: show, don't list.
4. **Payoff / takeaway** — the one sentence viewers should remember (`quote` scene).
5. **Outro** — CTA (follow, part 2, link in bio / giỏ hàng for affiliate).

Long-form YouTube: same shape, 10–30 scenes, with a mini-hook every ~60s.

Narration per scene: ~1–3 sentences (≈ 4–12 seconds). A scene longer than ~15s feels static —
split it. Write for the ear: short sentences, spoken Vietnamese, tech terms kept in English
(Docker, container, API). Abbreviations, versions and symbols that TTS may misread ("v2.3", "k8s", "8.8.8.8") → add a
`tts` field with how to say it (same sentence breaks), keep `narration` as it should appear in
captions. Leave ordinary English words alone (see ngmthaq-vms:voice).

## 4. Pick visuals
- On-screen text = keywords, narration = explanation. Don't put the narration sentence on screen.
- Vary scene types; avoid more than 2 `bullets` scenes in a short.
- At least one **custom** scene per video (see ngmthaq-vms:render `references/custom-scenes.md`) for the
  idea that most needs a bespoke animation — this is what makes the channel look original rather
  than templated, which matters for YouTube's repetitive-content policy. Describe it in `visual`
  (component name + props + a `brief` sentence of what should move) so ngmthaq-vms:render can build it.
- Respect the text limits in SCENES.md — especially headings ≤ 18 chars on 9:16. Phone screens
  are small and long headings shrink.
- For a custom scene, name in `visual` the narration words each reveal should land on (e.g.
  `"hops": [{"label": "Root", "cue": "root"}]`) — ngmthaq-vms:render syncs animation to those words.

## 5. Affiliate mentions (if any)
One natural mention near the end where the product genuinely solves the problem just explained,
plus the outro CTA. No fake urgency or claims you can't back. Put the product name/link in
`affiliate` at the top level for ngmthaq-vms:publish.

## 6. Write the file
```json
{
  "slug": "docker-60s",
  "title": "Docker là gì? Giải thích trong 60 giây",
  "language": "vi",
  "voice": "vi-VN-HoaiMyNeural",
  "rate": "+8%",
  "fps": 30,
  "sources": ["https://docs.docker.com/get-started/"],
  "affiliate": null,
  "scenes": [
    { "id": "s01", "type": "title", "narration": "…", "visual": { "heading": "…" } }
  ]
}
```
Scene ids are `s01`, `s02`… in order. Validate it parses (`node -e "JSON.parse(require('fs').readFileSync('<path>','utf8'))"`).

Then present it to the user as a compact list (id · type · narration) for approval, unless
running in automatic mode.
