---
name: script
description: Write the scene-by-scene script (script.json) for a vms video — tech explainer, story (fairy tale/fable with talking SVG characters and several voices), image slideshow with voiceover, or general-knowledge video (timeline, chart, map, ranking, quiz) — hook, narration per scene, cast, images and which visual each scene uses, for TikTok/Shorts (≈45–75s) or YouTube (2–8 min). Use when the user wants a video script, kịch bản video, kịch bản truyện, storyboard, or wants to plan/rewrite the scenes of a vms video, and as step 1 of ngmthaq-vms:pipeline. Use it even when the user only gives a topic ("làm kịch bản về Docker", "kể truyện Rùa và Thỏ").
model: opus
---

# ngmthaq-vms:script — topic → script.json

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

Output: `public/videos/<slug>/script.json` inside the vms studio (see ngmthaq-vms:pipeline for how to
find it). Read the studio's `SCENES.md` first: it lists every scene type and its `visual` fields;
`STYLES.md` lists the 54 video styles.

## 1. Understand the brief
From the request (ask only if genuinely unclear): topic, **kind of video** (below), platform/length
(default: one 60s vertical video that also renders as 16:9), audience (default: Vietnamese
developers / tech-curious people; for stories: families and children), language (default
Vietnamese), and whether there's a product to mention for affiliate. Set `"kind"` in script.json.

| kind | when | built mostly from | section |
|---|---|---|---|
| `explainer` (default) | how a technology works | diagram, code, compare, stat, custom | 3 |
| `story` | fairy tale, fable, short story, "kể chuyện" | `story` scenes + `cast` | 3b |
| `slideshow` | places, history, people, products shown with pictures | `image` scenes | 3c |
| `knowledge` | facts, history, geography, science, top-N, quizzes | timeline, chart, ranking, map, quiz, image, three | 3d |
| `collage` | "cắt dán", documentary explainer about a person, an invention, a piece of history | `collage` scenes (+ timeline, map, chart) | 3f |
| `news` | "cắt báo": news recap, "điều gì đã xảy ra", story told through press coverage | `news` clippings + timeline, chart, map | 3e |

A video can mix kinds (a knowledge video with a short story bit, an explainer with a map).

## 2. Get the facts right
Explainers live or die on accuracy, and the channel's audience is technical — one wrong claim in
the comments kills trust. For anything that changes over time (versions, prices, market share,
statistics, "the latest X"), search the web before writing it — through Haiku researchers
(`vms-researcher`, Agent call with `model: haiku`; see ngmthaq-vms:pipeline "Model routing"), one narrow
question each, in parallel, not by searching yourself. Never invent numbers for `stat`
scenes; if you can't source a number, use a different scene type. Note sources in the script's
`sources` array (not shown on screen — ngmthaq-vms:publish puts them in the description).

## 3. Structure
Target length: TikTok/Reels/Shorts default **50–70s** (Shorts accept up to 3 minutes, but
short and dense performs better; if the user names a hard cap, stay ≥ 2s under it). At +8% the voice does ≈ 4 syllables/second, so 60s ≈ 230–240 syllables of narration. The real
length is only known after ngmthaq-vms:voice runs — expect one adjust-and-re-voice loop.

For a ~60s short:
1. **Hook-first opening (0–≈7s)** — two `hook` scenes, never a static `title` card ("X là gì?") and
   never "Xin chào các bạn". See "Hook-first opening" below.
2. **Problem / why it matters** — at most 1 scene, after the hook. Cut slow setup scenes (e.g. a
   "Tự ôn vs Thử thật" compare) that show nothing before the demo starts.
3. **Core explanation** — 3–5 scenes; one idea per scene. Prefer diagrams, code and comparisons
   over bullet lists: show, don't list.
4. **Payoff / takeaway** — the one sentence viewers should remember (`quote` scene).
5. **Outro** — CTA (follow, part 2, link in bio / giỏ hàng for affiliate).

Long-form YouTube: same shape, 10–30 scenes, with a mini-hook every ~60s.

### Outline first (long videos only)
For a long-form video (YouTube 2–8 min, or more than ~12 scenes), get the structure approved
**before** writing the full narration: a wrong structure found after a full script means rewriting
everything. Use the style the user picked (or pick one, section 4), then show the user an outline:
- the style id and why it fits,
- target length and scene count,
- one line per scene: id · type · beat (what the scene says, ≤ 12 words) — mark the mini-hooks and
  the custom scene(s),
- for slideshows and knowledge videos, the images, maps or models the outline will need, so the user
  knows early if something is hard to find.

Wait for "ok" or edits, then write the full script from the approved outline. Skip this for shorts
(≤ ~75s): their single script checkpoint is enough. Skip it too when running fully automatically
or when the user asks to go straight to the full script.

### Hook-first opening (every video)
TikTok analytics on the channel showed most viewers leaving at **0:02** when a video opened on a
static title card. The first 2 seconds must show a result and start talking.
- **h01 (≈0–3.5s) — the result as proof.** Open on the most striking outcome of the video (a real
  demo screenshot when there is one), visible from frame 0. Narration starts at 0.0s, first person,
  a pain or a surprise: "Mình vừa để Claude phỏng vấn mình. Và nó chấm mình ba điểm." The stamp
  `text` says the same in ≤ ~20 characters: "AI chấm mình 3/10 😬".
- **h02 (≈3.5–7s) — open loop / twist.** Tease the payoff, then promise the how: "Năm phút sau,
  mình lên bảy rưỡi. Đây là cách làm." Keep the full payoff scene later, so viewers stay for it.
- Both `"type": "hook"` (see SCENES.md: `mode: "shot"` with `spot`, or `mode: "gauge"`) with
  `"pad": 0.2` instead of the usual scene padding. When the result isn't a score, write a custom
  hook scene in the same spirit (result first, stamp headline, readable at frame 0) and vary it
  between videos so the channel doesn't look templated.
- Any "X là gì" definition moves after the hook.
- The classic title card lives on as the **cover only**: set a top-level `"cover": { "kicker":
  "CLAUDE", "heading": "Phỏng vấn thử với Claude", "subheading": "Chấm điểm từng câu" }`. It is not
  shown in the video; `scripts/cover.sh` renders it as the TikTok cover and YouTube thumbnail, so
  people browsing the profile know what each video does.
- Prefer outcome framing in the title and hook ("Claude tự làm slide cho mình") over concept names
  ("Artifact là gì").
- Story, knowledge, news and collage videos keep their own shapes below, but the same rule applies:
  frame 0 shows the most striking image or claim and the voice starts at once, with no slow title.

Narration per scene: ~1–3 sentences (≈ 4–12 seconds). A scene longer than ~15s feels static —
split it. Write for the ear: short sentences, spoken Vietnamese, tech terms kept in English
(Docker, container, API). Abbreviations, versions and symbols that TTS may misread ("v2.3", "k8s", "8.8.8.8") → add a
`tts` field with how to say it (same sentence breaks), keep `narration` as it should appear in
captions. Leave ordinary English words alone (see ngmthaq-vms:voice).

## 3b. Story videos (`kind: "story"`)
Use public-domain tales (Aesop, Grimm, Andersen, Vietnamese folk tales such as Thánh Gióng, Sự tích
cây khế, Cây tre trăm đốt) or the user's own story. Don't retell copyrighted modern stories or use
known characters (Disney, Doraemon…): the kit draws generic animals and people only.

1. **Cast** — top-level `cast`: one entry per character plus an off-screen narrator
   (`"kind": "none"`). Each has `name`, `kind` (rabbit, tortoise, fox, cat, dog, bear, mouse, bird,
   lion, frog, human), optional `color`/`color2`/`accessory`/`hair`, and a **distinct voice**
   (see ngmthaq-vms:voice for names — e.g. narrator Mai Anh, a child-like character Ngọc Huyền
   at +10%, a slow old character Hải Đăng at −5%).
2. **Shape** (~60–90s short): title shot (story scene with `title`) → setup (who, where) →
   conflict → 2–4 beats → turn → ending + the moral (`quote` scene) → outro. Long-form: 3–8 min,
   same shape with more beats.
3. **One speaker per scene.** Every `story` scene has `"speaker"`: the narrator for narration, a
   character id for dialogue. A back-and-forth exchange = one scene per line. Dialogue lines are
   short (≤ 2 sentences) and spoken; narration carries the action.
4. **Staging** — per scene: `bg` + `time` (keep the same place across consecutive scenes, change it
   to mark a new place or time), characters with `x`, `facing` (towards whoever they talk to),
   `mood` and an `action` that matches the narration (walk when travelling, jump when excited,
   sleep, shake when refusing…). `camera: "focus"` on dialogue, `"pan"` on travel. A `bubble` with
   2–4 words for the punchline lines only.
5. **Look** — top-level `"storyStyle"`: `cinematic` (default: cel-shaded, painterly, letterboxed,
   natural-looking animals in profile — the channel's style) or `cute` (bright storybook for small
   children; the user doesn't make kids' content for now, so only on request). The natural profile
   drawings exist for `rabbit` and `tortoise`; prefer stories with those, other kinds fall back to
   round figures. Profiles are wide: on 9:16 put two animals at about x 0.25 and 0.75. In
   cinematic, plan shots like a film: `push` for slow tension, `dutch` for doubt, `low` for a
   heroic decision, `shake` for impact, `grade: "noir"` for a flashback.
6. **What-if retellings** ("Nếu như…?"): take a well-known public-domain tale, change one moment
   (the divergence point), and follow the consequences to a new ending and a new lesson. Shape:
   cold open with the question as a title card (`title: "Nếu như…"`, `subtitle`: the change) →
   the familiar beginning, briefly → the divergence moment, slowed down (dutch/low camera) → the
   new consequences → a twist or new moral → ask viewers which world to show next (drives
   comments, and is the series hook). A calm, deep narrator voice suits it (e.g. Hải Đăng at −3%).
   The look is our own take on prestige cel-shaded animation: never use Marvel's (or any studio's)
   characters, logos, title design or the "What If…?" wordmark, and no observer/narrator character
   copied from a show. Write the title in your own words ("Nếu như…", "Điều gì xảy ra nếu…").
7. Optionally an `image` scene with an AI illustration for a big moment (see 3c) — keep the style
   consistent with `imageStyle`.

## 3c. Slideshow videos (`kind: "slideshow"`)
Every `image` scene needs pictures that exist before rendering. Plan them in the script: for each
image write in `visual` the `src` it will have (`videos/<slug>/img/s03.jpg`) and a `brief` (what
it must show). Where they come from, in order of preference:
1. **The user's own photos** (`scripts/assets.mjs add`) — always fine.
2. **Free images, CC0 / public domain** (`scripts/assets.mjs search` on Openverse or Wikimedia
   Commons; English keywords work best). Look at the contact sheet and pick the image that actually
   shows the thing — never use a picture of something else as if it were the real place/person.
   `--license by` adds CC BY images, which then MUST be credited in the description.
3. **AI images on the user's computer** (`scripts/gen-image.mjs`, local ComfyUI/AUTOMATIC1111) —
   for stories, illustrations and concepts, never to fake a real place, event or person. Set a
   top-level `imageStyle` so all images match. AI images mean the video must carry the AI label.
4. **Code-drawn visuals** (story scenery, diagrams, maps) when nothing else fits.
2–3 images per scene, each 3–6 s on screen; `caption` = 2–5 keywords, not the narration.

## 3d. Knowledge videos (`kind: "knowledge"`)
Hook with a surprising fact or a quiz question, then one idea per scene with the visual that fits
the data: dates → `timeline`; quantities → `chart` (bar for comparing, line for change over time,
donut for shares); top-N → `ranking` (countdown builds suspense); places → `map` (or a `three`
globe for a dramatic opener); "did you know" → `quiz` near the start or the end (it drives comments).
Facts and numbers must be checked with a web search and listed in `sources`; chart and stat
numbers need a `source` line on screen.

**Maps of Việt Nam — always with Hoàng Sa and Trường Sa.** Every scene that shows a map of Việt Nam
(built-in `map` and `three` globe, a `custom` scene, a collage or news clipping, a CC0 photo or an AI
image) must show the Hoàng Sa (Paracel) and Trường Sa (Spratly) archipelagos in the sea (Biển Đông) as
part of Việt Nam, labelled when the map is zoomed in enough to read them. The built-in `map` and globe
draw them automatically. A downloaded or AI-generated map image that leaves them out, or that shows
any line or label claiming them for another country, is never used: draw the map in code instead. In the script, prefer the built-in `map` for Việt Nam; when a scene needs a
map picture, write in its `brief` that Hoàng Sa and Trường Sa must be on it.

## 3e. News-clipping videos (`kind: "news"`, "cắt báo")
1. **Research first**: find the real articles with a web search (Haiku researchers, as in section 2); every clipping must match a real
   article (outlet, date, what it reported). List each URL in `sources`. Prefer the original source
   (the company's announcement, an official body, a major outlet). For recent or disputed news, use
   two outlets and say so when they differ.
2. **Clippings are summaries, not copies**: headline in your own words, a one-sentence `dek`,
   0–2 short paraphrased paragraphs, at most one short quote (≤ 15 words) per video, and a `note`
   such as "Tóm tắt theo <outlet> — không phải nguyên văn". Outlet names as plain text; never
   imitate an outlet's logo or layout, never invent an article, a quote or a date.
3. **Shape** (~60–90 s): hook (the most striking clipping + a question) → clippings in time order,
   one or two per scene, each read briefly → what it means (chart / map / timeline from the same
   sources) → takeaway + question to viewers. 
4. **Sync**: put the phrase the narration stresses in `highlight` (or `circle` for a number),
   written exactly as in the narration; give later clippings a `cue`. A `stamp` ("ĐÃ XÁC NHẬN",
   "BÁC BỎ", "1 TRIỆU MÁY") for the punchline.
5. Images inside clippings follow 3c (own, CC0, or none) — not photos taken from the article.
6. Sensitive news (accidents, crime, politics, health): stick to what the sources say, no
   speculation, no names of private people, and avoid sensational framing.

## 3f. Collage videos (`kind: "collage"`, "cắt dán")
One idea per scene, each scene one canvas the camera explores. Per scene:
1. **Layout first**: sketch the canvas — a torn `paper` sheet under each group, one hero `photo`
   (cut-out portrait or object) with `label`/`sub`, 1–3 `tag`s (black for dates/places, yellow for
   a key fact, `red` for the scene's punchline), and the supporting `timeline` / `text` / `arrow` /
   `circle`. Keep groups apart (≥ 0.15 of the canvas) so the camera can frame each one.
2. **Camera**: start framed on the hero (zoom 1.5–2) with the hero visible from frame 0, then one
   stop per new idea, cued on the phrase that introduces it; end wider (zoom 1–1.2) if the scene
   sums up. 2–4 stops per scene; never move faster than every ~2 s.
3. **Cues**: tags, arrows, circles and timeline events pop in on the exact phrase that mentions
   them — write the cue exactly as in the narration.
4. **Images**: real people and objects → public-domain or CC0 photos (old portraits on Wikimedia
   Commons are usually public domain; check each), then `cutout` for a transparent PNG. List every
   file the script needs in a top-level `images` map (`"img/x.png": "what it shows, where from"`)
   so they can be fetched before rendering. Don't use photos of living private people; for living
   public figures prefer CC-licensed photos and credit them.
5. Big red numbers and short tags carry the facts on screen; the narration carries the story.

## 4. Pick visuals
**Pick one style first, and keep it from the hook to the outro.** When the user already picked a
style (ngmthaq-vms:pipeline offers at least 4 options before the script), use that one as given and
skip choosing. Otherwise choose an id from the studio's
`STYLES.md` that fits the topic (space → `cosmic-scale`, a product → `product-turntable`, history →
`parchment-map`, a children's tale → `storybook`…), set `"style"` at the top of script.json, and use
only the scene types that style lists — mostly its signature scene (the first one), with its plain
types (hook, title, stat, quote, outro…) for the rest. The style gives every scene the same look, so
never mix scene types from other styles; when the user names a look ("làm kiểu đất sét", "giống
truyện tranh"), that is the style. With no fitting style, leave `style` out for the classic look.
If the user asks for a specific style the topic can't carry (no data for `data-city`), say so and
offer the closest one. The style's `defaults` fill in scene fields, so write only what changes.
- On-screen text = keywords, narration = explanation. Don't put the narration sentence on screen.
- Vary scene types; avoid more than 2 `bullets` scenes in a short.
- At least one **custom** scene per explainer video (see ngmthaq-vms:render `references/custom-scenes.md`) for the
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
  "voice": "Mai Anh",
  "rate": "+8%",
  "fps": 30,
  "sources": ["https://docs.docker.com/get-started/"],
  "affiliate": null,
  "cover": { "kicker": "…", "heading": "…", "subheading": "…" },
  "style": "marker-board",
  "scenes": [
    { "id": "h01", "type": "hook", "pad": 0.2, "narration": "…", "visual": { "mode": "shot", "text": "…", "spot": "…", "src": "…", "size": [0, 0], "mark": [0, 0, 0, 0] } },
    { "id": "h02", "type": "hook", "pad": 0.2, "narration": "…", "visual": { "mode": "gauge", "text": "…", "from": 3, "to": 7.5 } },
    { "id": "s01", "type": "diagram", "narration": "…", "visual": { "heading": "…" } }
  ]
}
```
For a story, also `"kind": "story"`, `"cast": {…}`, and `"speaker"` on every scene (see 3b and
the studio's `SCENES.md`; `public/videos/example-story/` and `example-knowledge/` in the studio are
complete examples). Hook scene ids are `h01`, `h02`; the rest are `s01`, `s02`… in order. Validate it parses (`node -e "JSON.parse(require('fs').readFileSync('<path>','utf8'))"`).

Then present it to the user as the chosen style plus a compact list (id · type · speaker · narration) for approval,
plus, for slideshows, the list of images to find or generate, unless running in automatic mode.
