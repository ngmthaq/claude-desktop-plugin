# Scene catalog (vms studio)

Every scene in `script.json` has `id`, `type`, `narration` and `visual`. This file lists the
`visual` fields each built-in type accepts. Scenes are designed to work in **both** 9:16 and 16:9.

Which types suit which kind of video (for the classic look; with a style, use the types it lists):

| video kind | main scene types |
|---|---|
| tech explainer | title, bullets, code, diagram, compare, stat, quote, three, outro, custom |
| story (fairy tale, fable, kể chuyện) | **story** (scenery + SVG characters + lip-sync), image, quote, outro |
| image slideshow (ảnh + giọng đọc) | **image** (Ken Burns), title, quote, outro |
| general knowledge / chia sẻ kiến thức | **timeline, chart, ranking, map, quiz**, image, stat, three (globe) |
| 3D | **three** (model, globe, orbit + camera moves) |
| news recap / cắt báo | **news** (clippings + highlighter), timeline, chart, map, quote |
| collage explainer / cắt dán | **collage** (cut-out photos, tags, torn paper, photo timeline, camera flying over one big canvas) |

**Maps of Việt Nam — always with Hoàng Sa and Trường Sa.** Every scene that shows a map of Việt Nam
(built-in `map` and `three` globe, a `custom` scene, a collage or news clipping, a CC0 photo or an AI
image) must show the Hoàng Sa (Paracel) and Trường Sa (Spratly) archipelagos in the sea (Biển Đông) as
part of Việt Nam, labelled when the map is zoomed in enough to read them. The built-in `map` and globe
draw them automatically. A downloaded or AI-generated map image that leaves them out, or that shows
any line or label claiming them for another country, is never used: draw the map in code instead.

**Every video has one style** (`"style"` at the top of script.json — the 54 styles are in STYLES.md).
Pick it first, then use only the scene types that style lists, from the hook to the outro; the style
gives every scene the same theme, background, captions and effect, and fills in scene defaults.

Timing is automatic: a scene lasts as long as its narration audio (+0.35s). Animations inside a
scene spread themselves across that duration, so longer narration = slower reveals.

Keep on-screen text short — the narration carries the detail, the screen shows keywords.
Limits that look good on a phone (9:16 is the tight one: 838 px between its side margins):

| element | one line on 9:16 | hard max (auto-shrinks) |
|---|---|---|
| scene `heading` | ≤ 16 chars | 35 |
| title `heading` | ≤ 18 chars per line, 2 lines | 40 |
| bullet / compare point | ≤ 24 chars | 45 |
| quote `text` | — | 80 |
| code line | ≤ 32 chars | 42, ≤ 10 lines |

≤ 4 bullets, ≤ 4 nodes in a flow diagram. Text longer than the one-line size is shrunk
automatically, but shorter text always reads better. Avoid hyphenated words in headings
(they break at the hyphen).

## hook
**The default opening of every video** (ids `h01`, `h02`, with `"pad": 0.2`). Most viewers leave at
0:02 on a static title card, so the first ~7 s show the result instead. Visible from frame 0 (no
fade-in), readable inside the frame at frame 0, hard cut out.
- `mode: "shot"` — a real screenshot fills the frame (blurred, darkened, centred on `mark`
  [x, y, w, h] in image pixels), a big crisp card shows `spot` as typeset text ("Label: value"; the
  value is red), and a red rubber-stamp headline `text` (≤ ~20 chars) sits on top, tilted -4°.
  Typeset the key line in `spot` instead of upscaling small screenshot text, which turns blurry.
- `mode: "gauge"` — a score counts `from` → `to` (out of `max`, label `unit`, default "điểm") in
  about 1 s, red → green, with a green stamp headline.
```json
{ "mode": "shot", "text": "AI chấm mình 3/10 😬", "spot": "Điểm: 3/10",
  "src": "videos/<slug>/shots/03-score.jpg", "size": [1568, 703], "mark": [414, 140, 92, 28] }
{ "mode": "gauge", "text": "5 phút sau: 7,5", "from": 3, "to": 7.5, "max": 10 }
```
Check stills at frames 0, 15 and 60 of h01 and mid h02 in both 9:16 and 16:9 (in 9:16 the stamp and
card stay inside the side margins even at the punch-in of frame 0). Not every video has a
score: for other results write a custom hook in the same spirit (result first, stamp headline,
readable at frame 0) so videos don't look templated.

## title
Title card. Not as the opening of a video (use `hook`); fine for a chapter break in long videos.
The same card, from the top-level `cover` field, is the default cover/thumbnail (`scripts/cover.sh`).
```json
{ "kicker": "60 GIÂY", "heading": "Docker là gì?", "subheading": "Hết cảnh 'máy tôi chạy được mà'" }
```

## bullets
Numbered points that appear one by one (GSAP timeline seeked by frame).
```json
{ "heading": "Vấn đề", "items": ["Môi trường dev và server khác nhau", "Cài đặt mất cả buổi"] }
```

## code
Code types itself in over ~60% of the scene, then `highlight` lines light up.
```json
{ "heading": "Dockerfile", "filename": "Dockerfile", "code": "FROM node:22-alpine\nCMD [\"node\",\"server.js\"]", "highlight": [2] }
```

## diagram
Boxes pop in, arrows draw between them. `layout: "flow"` (default) is a line — vertical on 9:16,
horizontal on 16:9. `layout: "hub"` puts the first node in the middle and the rest around it.
`edges` is optional (default: chain in order for flow, hub→each for hub).
```json
{ "heading": "Quy trình",
  "nodes": [{ "id": "a", "label": "Dockerfile", "note": "công thức" }, { "id": "b", "label": "Image" }],
  "edges": [{ "from": "a", "to": "b", "label": "build" }],
  "layout": "flow" }
```

## compare
Two cards (side by side on 16:9, stacked on 9:16); points alternate left/right.
```json
{ "heading": "Container vs VM",
  "left":  { "title": "Container", "points": ["Dùng chung kernel", "Khởi động vài giây"] },
  "right": { "title": "Máy ảo",    "points": ["Hệ điều hành riêng", "Khởi động vài phút"] } }
```

## stat
Big number that counts up (prefix/suffix kept: "$1.2B", "80%", "3x"). Only use real, sourced numbers.
`source` is a small grey line under the label; `heading` (optional) is the big scene title.
```json
{ "value": "13", "label": "tên root server, từ A đến M", "source": "Nguồn: root-servers.org" }
```

## quote
The payoff / "remember this" sentence. Words fade in; wrap key words in `*asterisks*` to highlight.
```json
{ "label": "Ghi nhớ", "text": "*Image* là bản đóng gói, *container* là bản đang chạy." }
```

## three
3D (Three.js via @remotion/three).
`shape`: `cube` | `sphere` (wireframe) | `torus` | `network` (nodes + links — good for "internet",
"AI", "distributed") | `stack` (layers dropping in — give `layers` bottom→top) |
`globe` (Earth with country borders, Hoàng Sa and Trường Sa always marked; turns to face the first of `pins`) |
`orbit` (a sun with `bodies` circling it — atoms, planets, "everything revolves around X") |
`model` (a .glb/.gltf file under `public/`; its animation `clip` plays in sync with the frame).

Full-frame 3D for the 3D styles (the style sets `shape`; all take `heading` (2nd line after `\n` in the
accent colour), `tag`, `value` + `valueLabel` (big counting number), `labels`: `{ text, sub, at: [x, y, z], cue }`):
`clay` (`items`: `{ kind: tree|house|mountain|volcano|rock|cloud|lake|person, x, z, scale, color }`, `ground`) ·
`bio` (`count`, `speed`) · `scale` (`bodies`: `{ name, radius, color, star, sub, cue }` small → big; the camera pulls back) ·
`exploded` (`layers`: `{ label, color, sub, cue }` bottom → top, `focus` index, `answer`: `{ kicker, text, cue }`) ·
`lowpoly` (`route`: `[[x, z]…]` in −1…1, `pins`: `{ at: [x, z], text, cue }`, `routeColor`) ·
`lineup` (`items`: `{ name, size (m), shape: human|car|whale|tower|tree|ball|box, color, sub, cue }` small → big) ·
`city` (`data`: `{ label, value, cue }` ≤ 8, `unit`, `highlight`, `badge`: `{ text, sub, cue }`) ·
`glass` (`icons`: `{ symbol, color, label, sub }`, the first is the hero) ·
`cutaway` (`floors`: `{ label, sub, color, cue }` bottom → top, ≤ 5) ·
`arcs` (`routes`: `{ from: [lon, lat], to: [lon, lat], cue }`, `pins`: `{ lon, lat, label, cue }`; Hoàng Sa and Trường Sa always drawn) ·
`toybox` (domino chain, no fields) ·
`depth` (`layers`: `{ label, depth (m), color, sub }`, `target`: `{ depth, label }` — a probe dives, a counter follows) ·
`synth` (`title`, `items`: `{ text, cue }`) ·
`turntable` (`product`, `tagline`, `color`, `src` (.glb instead of the drawn bottle), `callouts`: `{ text, sub, at, cue }`).
`camera`: `spin` (object turns — default for the classic shapes) | `orbit` (camera circles — default
for `model`) | `dolly` (camera moves in) | `flyby` (camera slides past) | `static`.
```json
{ "heading": "Image gồm nhiều lớp", "shape": "stack", "layers": ["base", "deps", "code"], "caption": "optional" }
{ "heading": "Việt Nam", "shape": "globe", "pins": [{ "lat": 16, "lon": 107, "label": "Việt Nam" }] }
{ "heading": "Nguyên tử", "shape": "orbit", "camera": "dolly", "bodies": [{ "distance": 1.3 }, { "distance": 2.1, "size": 0.18, "color": "#ff6b8b" }] }
{ "heading": "Cáo đỏ", "shape": "model", "src": "models/fox.glb", "clip": "Run", "camera": "orbit", "rotateY": 30 }
```
Models: only files you may use commercially — CC0 sources: Kenney (kenney.nl), Quaternius
(quaternius.com), Poly Pizza (filter CC0). Bring one in with `node scripts/assets.mjs url <slug> <url> --as fox --license CC0`.

## outro
Closing line + pulsing call-to-action pill.
```json
{ "heading": "Phần tiếp: Docker Compose", "cta": "Theo dõi ngay" }
```

## story
A storybook shot: SVG scenery + SVG characters drawn in code (no image files). The character listed
as the scene's `speaker` moves its mouth with the voice (lip-sync from the audio volume), everyone
blinks and breathes, and the caption shows the speaker's name. Characters come from the top-level
`cast` (look + voice); reference them by id.

- `bg`: `meadow` | `forest` | `village` | `river` | `mountain` | `beach` | `room` | `city` | `castle` | `desert` | `sky`
- `time`: `day` | `sunset` | `night`
- `characters[]`: `id` (cast id), `x` (0 left … 1 right), `facing` (`left`|`right`|`front`),
  `mood` (`neutral`|`happy`|`sad`|`angry`|`surprised`|`sleepy`),
  `action` (`idle`|`walk` with `from`/`to`|`enter`|`exit`|`jump`|`bounce`|`nod`|`shake`|`wave`|`sleep`), `scale`
- `camera`: `static` | `pan` | `zoom` | `focus` (slow zoom towards the speaker) | `push` (slow push-in;
  default in cinematic style) | `dutch` (tilted — tension, doubt) | `low` (heroic low angle) | `shake` (impact, celebration)
- `style`: `cute` | `cinematic` — overrides the video's `storyStyle` for this shot
- `grade` (cinematic only): `warm` | `cool` | `noir` (default: warm by day, cool at night)
- `title` / `subtitle`: big title card text over the scenery (story opening, "Hết")
- `bubble`: a short speech bubble over the speaker (≤ 24 chars; captions still carry the full line)

**Two looks** (top-level `"storyStyle"`):
- `cinematic` (default): a prestige-animation look — cel-shaded characters lit from the sun/moon with hard
  shadow tones and a rim light, bold ink silhouettes, painterly posterised scenery, light rays and
  haze, colour grade, film grain, vignette, letterbox bars, condensed gold title cards and film-style
  subtitles. Characters are drawn as **natural animals in profile** (`look: "real"`) — so far the
  rabbit and the tortoise; other kinds use the round figure until they get one. "front" makes a
  profile animal turn towards the middle of the frame.
- `cute`: flat, bright storybook with round chibi figures (children's content).
Per character, `"look": "real" | "toon"` (in `cast` or a scene's `characters[]`) overrides the default.

Keep ≤ 3 characters per shot (≤ 2 on 9:16 reads best). One line of dialogue per scene: that is
what makes the right mouth move and the right voice speak.
```json
{ "id": "s02", "type": "story", "speaker": "tho", "narration": "Này Rùa, có dám chạy thi không?",
  "visual": { "bg": "meadow", "camera": "focus", "bubble": "Chạy thi không?",
    "characters": [ { "id": "tho", "x": 0.3, "facing": "right", "action": "jump", "mood": "happy" },
                    { "id": "rua", "x": 0.72, "facing": "left" } ] } }
```
Character kinds (`cast[].kind`): `rabbit` `tortoise` `fox` `cat` `dog` `bear` `mouse` `bird` `lion`
`frog` `human` — or `none` for an off-screen narrator. Options: `color`, `color2` (belly / shell /
hair / mane), `accessory` (`hat`|`bow`|`glasses`|`scarf`|`crown`), `hair` (human: `short`|`long`|`bun`|`bald`).
A story can still use any other scene type (e.g. `image` for an AI illustration, `quote` for the moral).

## image
Photo/illustration slideshow with a slow Ken Burns move; several images cross-fade within one scene.
`src` is a file under `public/` (get files with `scripts/assets.mjs` or `scripts/gen-image.mjs`) or a URL.
```json
{ "heading": "Vịnh Hạ Long", "caption": "1.969 hòn đảo",
  "images": [ { "src": "videos/<slug>/img/s03a.jpg", "move": "zoom-in", "focus": [0.5, 0.4], "credit": "Ảnh: Wikimedia / CC0" },
              { "src": "videos/<slug>/img/s03b.jpg", "wide": "videos/<slug>/img/s03b-wide.jpg", "caption": "Di sản UNESCO" } ] }
```
`move`: `zoom-in` | `zoom-out` | `pan-left` | `pan-right` | `pan-up` | `pan-down` | `still` (default: varies).
`focus` [x, y] 0…1 keeps that point in frame. `wide`: a landscape version used for 16:9.
`style`: `full` (default, edge to edge) | `card` (framed photo over the background).
Shorthand for one image: `{ "src": "…", "move": "pan-left", "caption": "…" }`. `credit` shows a small
line top-right — required on screen only if the license asks for it, but always nice.

## timeline
Events along a line that draws itself (vertical on 9:16, horizontal on 16:9). ≤ 6 events (≤ 4 on 16:9 reads best).
```json
{ "heading": "Lịch sử Internet", "events": [ { "label": "1969", "text": "ARPANET ra đời", "cue": "1969" },
                                            { "label": "1991", "text": "World Wide Web", "cue": "1991" } ] }
```

## chart
`kind`: `bar` (default) | `line` | `donut`. Values count up; `highlight` (index) colours one item.
Only real, sourced numbers — put the source in `source`.
```json
{ "heading": "Người dùng (triệu)", "kind": "bar", "unit": " tr", "highlight": 2, "source": "Nguồn: …",
  "data": [ { "label": "2021", "value": 72 }, { "label": "2022", "value": 77.9 }, { "label": "2023", "value": 79 } ] }
```

## ranking
Top-N list (≤ 6). `items[0]` is #1. `order`: `countdown` (default: last place first, #1 lands big) | `top-down`.
Numeric `value`s also draw proportional bars.
```json
{ "heading": "Núi cao nhất VN", "unit": " m", "items": [ { "name": "Fansipan", "value": 3143, "note": "Lào Cai" }, … ] }
```

## map
World map (Natural Earth data, bundled offline) that flies from the whole world to what matters.
`highlight`: country names (English Natural Earth names, or common Vietnamese ones: "Việt Nam",
"Trung Quốc", "Mỹ", "Nhật Bản"…), or `{ "name", "color", "cue" }`. `pins`: `{ lon, lat, label, cue }`.
`routes`: `{ "from": [lon, lat], "to": [lon, lat] }` (great-circle arc that draws itself).
`focus`: `auto` (default) | `world` | `{ "lon", "lat", "zoom" }`.
Hoàng Sa and Trường Sa are **always** drawn in the sea as part of Việt Nam (same colour as Việt Nam
when it is highlighted) and cannot be turned off. The camera keeps them in frame whenever Việt Nam is
highlighted or a pin/route is in Việt Nam; `"vnIslands": true` forces that for other framings.
```json
{ "heading": "Hà Nội → Tokyo", "highlight": ["Việt Nam", "Nhật Bản"],
  "pins": [ { "lon": 105.85, "lat": 21.03, "label": "Hà Nội" }, { "lon": 139.69, "lat": 35.69, "label": "Tokyo" } ],
  "routes": [ { "from": [105.85, 21.03], "to": [139.69, 35.69] } ] }
```

## quiz
Question + 2–4 options + countdown ring; the correct answer lights up when the narration says the
`reveal` word (default: at 65% of the scene). Write the narration as: question → pause words → "Đáp án là …".
```json
{ "question": "Thủ đô của Úc?", "options": ["Sydney", "Canberra", "Melbourne"], "answer": 1,
  "reveal": "đáp án", "explain": "Canberra được chọn để dung hoà Sydney và Melbourne." }
```

## news
"Cắt báo": newspaper clippings land on a desk or cork board one after another (older ones slide
back), a yellow highlighter runs across a phrase exactly when the narration says it, a red pen
circles a number, a rubber stamp slams down. All drawn in code — no screenshots of real articles.
```json
{ "board": "desk", "stamp": { "text": "Đã xác nhận", "cue": "xác nhận" },
  "clips": [ { "outlet": "Reuters", "section": "KINH TẾ", "date": "05/12/2026", "style": "paper",
               "headline": "Tiêu đề viết lại bằng lời của bạn",
               "dek": "Một câu tóm tắt.", "body": ["Tối đa 1–3 đoạn ngắn, diễn đạt lại."],
               "image": "videos/<slug>/img/s02.jpg", "imageCaption": "Ảnh: … / CC0",
               "highlight": ["cụm từ được đọc"], "circle": ["499 USD"], "cue": "cụm từ khi mẩu báo xuất hiện",
               "note": "Tóm tắt theo Reuters — không phải nguyên văn" } ] }
```
- `style`: `paper` (old newsprint, torn edges, default) | `web` (online article card) | `tabloid` (red masthead).
- `board`: `desk` (default) | `cork` (pins instead of tape) | `dark`.
- ≤ 5 clips per scene; `highlight`/`circle` phrases must appear in the clip's text **and** in the
  narration (that's what times them); `cue` on a clip times its landing.
- `outlet` is plain text (no logos), `note` makes clear it's a summary. Write headlines in your
  own words, quote at most one short sentence, and put the article links in `sources`.

## collage
Cut-and-paste collage on a big paper canvas ("hoạt hình cắt dán", documentary-explainer style):
black-and-white cut-out photos with a white sticker border and a coloured offset outline, condensed
tags on tape, a big red headline strip, torn paper sheets, a photo timeline with big red years,
red marker arrows and circles. The camera flies between `camera` stops as the narration reaches
their `cue`; items with a `cue` pop in at that phrase (items without one are there from the start —
always have something on screen in the first second).
```json
{ "camera": [ { "x": 0.32, "y": 0.4, "zoom": 1.7 }, { "x": 0.6, "y": 0.5, "zoom": 1.3, "cue": "năm 1821" } ],
  "items": [
    { "type": "paper", "x": 0.32, "y": 0.42, "w": 0.52, "h": 0.42, "rotate": -1.5 },
    { "type": "photo", "src": "videos/<slug>/img/braille.png", "cutout": true, "w": 0.4, "x": 0.32, "y": 0.42,
      "label": "Louis Braille", "sub": "Sinh ở Pháp" },
    { "type": "tag", "text": "Năm 1809", "style": "black", "x": 0.18, "y": 0.18, "rotate": -3 },
    { "type": "tag", "text": "Xong lúc mới 15 tuổi", "style": "red", "x": 0.55, "y": 0.2, "cue": "15 tuổi" },
    { "type": "timeline", "x": 0.5, "y": 0.75, "w": 0.82, "events": [ { "year": "1821", "text": "Biết bộ mã 12 chấm", "src": "…", "cue": "1821" } ] },
    { "type": "text", "text": "mất dần thị lực", "x": 0.73, "y": 0.42, "cue": "mất dần" },
    { "type": "arrow", "x": 0.55, "y": 0.5, "to": [0.68, 0.44], "cue": "mất dần" },
    { "type": "circle", "x": 0.77, "y": 0.6, "w": 0.3, "h": 0.2, "cue": "15 tuổi" } ] }
```
- Canvas: `canvas` `{ "w": 1.8, "h": 2.6 }` (default) in units of the frame's short side — the
  same layout for 9:16 and 16:9; x, y, w, h of items are fractions of it.
- Camera `zoom`: ≤ 1 shows the whole canvas; 1.3–2 frames one group of items. 16:9 sees wider
  around the same point. Keep the subject above y ≈ 0.75 of the view (captions sit below).
  In 9:16 the camera is the only thing that frames a collage: at every stop keep the photo, tags and text
  that matter within the middle 3/4 of the view and below its top 1/7, or phones cut them off.
- `photo`: `cutout: true` for a PNG with a transparent background (make one with
  `node scripts/assets.mjs cutout <slug> <name>`), otherwise it's a torn print. Black-and-white by
  default (`color: true` keeps colour), `outline` colour, `label` / `sub` tags.
- `tag` styles: `black` (default), `white` and `yellow` (tape), `red` (big headline strip); `size` multiplier.
- A missing image file shows a striped "thiếu ảnh" placeholder instead of failing the render.
- Captions on collage scenes use dark ink text with no box automatically.

## Style scenes
The signature scenes of the video styles (see STYLES.md: pick the style first, then use its scenes).
Each one lists only its own fields; the style already fills in its look.

### footage
Your own clip or photo under the graphics (`video` or `src`, file under `public/`), or with neither, a
drawn `presenter` in front of a blurred room. `kit` (from the style) picks the overlays:
`breaking` (`channel`, `tag`, `headline`, `ticker`[]), `lowerThird` (`name`, `role`, `handle`),
`callout` (`callouts`: `{ type: circle|arrow|box, x, y, w, h, label, cue }`, fractions of the frame),
`headline` (`article`: `{ outlet, headline, mark }`, `reaction`), `stack` (split screen: `bottom`
sand|rainbow|marble|waves, `topText`), `sticker` (`stickers`: `{ text|icon, x, y, rotate, cue }`),
`podcast` (`show`, `episode`, `host`, `guest`, `talking`: host|guest). `videoVolume` (default 0),
`videoStart` (s), `push` (slow push-in, default true). Only footage the user owns or may use.
```json
{ "video": "videos/my-vlog/clip1.mp4", "kit": ["lowerThird"], "name": "Minh Anh", "role": "Kỹ sư phần mềm" }
```

### chat
A phone chat that types itself out. `contact`, `status`, `avatar` (emoji or 1–2 letters),
`messages`: `{ from: me|them, text, emoji, cue }` (≤ 6 per scene), `keep`: messages already on screen
from the previous scene. Use with captions `"none"` (the chat-story style does): the bubbles are the text.

### tierlist
`heading`, `tiers` (default S A B C D), `items`: `{ name, tier, icon|image, cue }` placed in order,
`placed`: items already on the board from earlier scenes.

### versus
`left` / `right`: `{ name, icon|image }`, `stats` (≤ 4 on 9:16): `{ label, left, right, winner: left|right|tie, cue }`,
`score` ("1 – 2"), `verdict`, `scoreCue`.

### mythfact
`claim` (≤ ~60 chars), `verdict`: myth|fact, `stamp` (e.g. "SAI"/"ĐÚNG"), `reveal` (phrase that slams the stamp), `explain`, `kicker`.

### recipe
`title`, `ingredients` (≤ 5 chips) and `used` (the ones lit in this step), `step`: `{ n, total, text }`,
`stepLabel` (default "BƯỚC"), `timer` (s), `dish`: pan|pot|bowl|plate|board, `fill` (colour inside),
`add`: `{ icon, cue }` dropping into the dish.

### terminal
`title` (typed headline, `\n` for 2 lines), `window`, `prompt`, `lines`: `{ cmd }` (typed) | `{ out, tone: ok|warn|err|dim }` |
`{ table: [[header…], [row…]] }` (cells starting with ✓/✗ are coloured).

### pixel
8-bit platformer. `title`, `facts` (≤ 3): `{ text, cue }` — the hero jumps for a coin at each, `score`, `lives`,
`world`: grass|desert|snow|night, `hero` (colour).

### sketch
`style`: marker (whiteboard) | blueprint. `heading` (second line after `\n` in the accent colour), `steps` (≤ 5):
`{ text, cue, note }`, `shape`: flow|funnel, `highlight` (index circled in red) + `highlightCue`, `footer`, `table` (blueprint spec table).

### swiss
Swiss-grid poster. `number` (counts up, e.g. "73%"), `text` (≤ ~40 chars), `small`, `kicker`, `page`, `footer` ("a / b / c"),
`block`: red|blue|black, `mark`: circle|square|none.

### math
`formula` (write `^(…)` superscripts and `_(…)` subscripts: "A = P(1 + r/n)^(nt)"), `note` (`[[word]]` gets a gold box),
`curves`: `{ points: [[x,y]…] }` or `{ kind: exp|linear|quadratic|sine|log, a, b }` plus `color`, `label`, `cue`;
`xMax`, `yMax`, `xTicks`, `yTicks`.

### tactics
Football pitch board. `title`, `clock`, `players`: `{ team: red|blue, x, y (0…1, y 0 = top goal), n, run: [x, y], cue }`,
`ball`: path of `[x, y]`, `banner` ("BÀN THẮNG") + `bannerCue`.

### market
Trading screen. `title` (after `\n` red, or green on a rally), `closes` (real prices — only for a real asset, with
`source`) or `trend`: rally|crash|pump-dump|chop (illustrative, no real numbers), `badge` ("-28%") + `badgeCue`, `ticker`[]. Never a buy/sell call.

### isotype
Pictogram grid. `big` ("1 IN 3"), `text` (after `\n` red), `total` (≤ 60), `highlight`, `icon` (default person; or an emoji),
`cols`, `highlightCue`, `legend` ("1 biểu tượng = 1 triệu người").

### comic
`title`, `panels` (1–4): `{ caption, sfx ("BÙM!"), bubble, icon|image, cue }`.

### zine
`title` (ransom-note letters, ≤ ~22 chars), `image` or `icon` (halftone cut-out), `tagline`, `notes`: `{ text, cue }`.

### evidence
Cork board. `title`, `items`: `{ type: photo|note|card, text, icon|image, x, y, cue }`, `links`: `[[0, 2], …]` (red string),
`stamp` + `stampCue`.

### storybook
Watercolour picture-book page. `text` (short printed line), `time`: day|dusk|night, `character`: `{ kind, color, color2, mood, accessory }`
(kit character) or `icon` / `image`, `page`.

### papercraft
Layered cut paper. `step` (card on top), `items`: `{ shape: flower|tree|house|sun|cloud|hive|bee|emoji, icon, x, y, size, color, cue }`,
`time`: day|sunset.

### popinfo
Flat infographic. `place`: store|street|office|room|park, `person`: `{ hair, color, color2, outfit, mood, accessory }`,
`stat`: `{ icon, value (counts up), label }`, `cue` (when the bubble pops), `heading`.

### novel
Visual-novel scene (captions look "novel" draws the name box + text). `room`: bedroom|classroom|cafe|street|night,
`character` / `other`: `{ hair, hairStyle: long|short|twin|bob, eyes, outfit, skin, expression: smile|happy|neutral|surprised|sad|angry }`,
`position`: left|center|right.

## Variants of the classic scenes
Set by the style's defaults (or by hand with `visual.style`):
- `quiz` `"style": "countdown"` — big number, the answer drops at `reveal`.
- `ranking` `"style": "countdown"` — one item per beat, #1 last and biggest. Items may have `icon` / `image`.
- `timeline` `"style": "rail"` — a rail with icons. Events may have `icon`.
- `quote` `"style": "cinema"` — letterboxed film line.
- `map` `"style": "parchment"` — the same map inside an antique parchment frame (Hoàng Sa and Trường Sa still drawn).
- `story` `"style"`: cute | cinematic | **shadow** (shadow-puppet silhouettes on rods) | **rubberhose** (1930s bouncing cartoon; the style adds the film1930 effect).

## custom
A one-off component written for this video, in `src/custom/<slug>/<Name>.tsx` and registered in
`src/custom/index.ts`. The whole `visual` object is passed as the `visual` prop.
```json
{ "component": "PacketJourney", "hops": ["Laptop", "Router", "DNS", "Server"] }
```

## Top-level script.json fields
```json
{
  "slug": "docker-60s",            // folder name under public/videos/  (comments here are explanatory — real JSON has none)
  "title": "Docker là gì?",
  "language": "vi",
  "voice": "Mai Anh",              // VieNeu voice (or "Hải Đăng"…); edge voices like en-US-AvaNeural use edge-tts
  "rate": "+8%",                   // TTS speed
  "engine": "auto",                // optional: auto | vieneu | edge
  "fps": 30,
  "captions": true,                // false to hide burned-in captions
  "theme": { "accent": "#4f8cff", "accent2": "#ffb547" },   // optional overrides (see src/shared/theme.ts)
  "music": { "src": "music/lofi.mp3", "volume": 0.08 },      // optional, file in public/
  "cover": { "kicker": "CLAUDE", "heading": "Docker là gì?", "subheading": "…" },  // cover/thumbnail title card, not in the video
  "kind": "explainer",             // explainer | story | slideshow | knowledge — informs the other skills, not the renderer
  "cast": {                        // story videos: who speaks (voice) and how they look (kit character)
    "narrator": { "name": "Người kể", "kind": "none", "voice": "Mai Anh" },
    "tho": { "name": "Thỏ", "kind": "rabbit", "voice": "Ngọc Huyền", "rate": "+10%", "accessory": "bow" }
  },
  "style": "clay-diorama",         // ONE video style for the whole video (STYLES.md)
  "captionStyle": "punch",         // optional: override the style's captions (box light punch karaoke paper cinematic terminal hand comic pixel novel none)
  "fx": "grain",                   // optional: override the style's effect (glitch vhs doc film1930 grain)
  "storyStyle": "cinematic",       // story scenes: cinematic (default) | cute
  "imageStyle": "children's storybook watercolor, soft light",   // appended to every gen-image.mjs prompt
  "imageNegative": "text, watermark, photo",                     // optional negative prompt for gen-image.mjs
  "scenes": [ ... ]
}
```
Per-scene optional fields: `tts` (what the voice should actually say, e.g. phonetic spelling —
captions still show `narration`), `voice`, `rate`, `seconds` (minimum duration, e.g. for a silent beat),
`speaker` (a `cast` id: that character's voice and rate are used, its mouth moves in `story` scenes and
its name shows above the caption).

## Assets (images, 3D models) — `public/videos/<slug>/credits.json`
Every outside file is recorded with its license so the publish step can credit it:
```bash
node scripts/assets.mjs search <slug> "ha long bay" [--source openverse|wikimedia] [--license free|by] [--shape tall|wide]
node scripts/assets.mjs get <slug> 3 --as s04                 # → public/videos/<slug>/img/s04.jpg
node scripts/assets.mjs add <slug> ~/Pictures/me.jpg --as s05 # the user's own file
node scripts/assets.mjs url <slug> <https-url> --as fox --license CC0 --credit "Quaternius"   # .glb → public/models/
node scripts/gen-image.mjs <slug> "a tortoise crossing a finish line" --as s07 [--aspect 16:9]  # local Stable Diffusion
node scripts/assets.mjs credits <slug>                        # lines for the video description
```
