# Scene catalog (vms studio)

Every scene in `script.json` has `id`, `type`, `narration` and `visual`. This file lists the
`visual` fields each built-in type accepts. Scenes are designed to work in **both** 9:16 and 16:9.

Timing is automatic: a scene lasts as long as its narration audio (+0.35s). Animations inside a
scene spread themselves across that duration, so longer narration = slower reveals.

Keep on-screen text short — the narration carries the detail, the screen shows keywords.
Limits that look good on a phone (9:16 is the tight one):

| element | one line on 9:16 | hard max (auto-shrinks) |
|---|---|---|
| scene `heading` | ≤ 18 chars | 35 |
| title `heading` | ≤ 20 chars per line, 2 lines | 40 |
| bullet / compare point | ≤ 30 chars | 45 |
| quote `text` | — | 80 |
| code line | ≤ 40 chars | 50, ≤ 10 lines |

≤ 4 bullets, ≤ 4 nodes in a flow diagram. Text longer than the one-line size is shrunk
automatically, but shorter text always reads better. Avoid hyphenated words in headings
(they break at the hyphen).

## title
Opening hook card.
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
3D object (Three.js via @remotion/three), slowly rotating.
`shape`: `cube` | `sphere` (wireframe) | `torus` | `network` (nodes + links — good for "internet",
"AI", "distributed") | `stack` (layers dropping in — give `layers` bottom→top).
```json
{ "heading": "Image gồm nhiều lớp", "shape": "stack", "layers": ["base", "deps", "code"], "caption": "optional" }
```

## outro
Closing line + pulsing call-to-action pill.
```json
{ "heading": "Phần tiếp: Docker Compose", "cta": "Theo dõi ngay" }
```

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
  "theme": { "accent": "#4f8cff", "accent2": "#ffb547" },   // optional overrides (see src/theme.ts)
  "music": { "src": "music/lofi.mp3", "volume": 0.08 },      // optional, file in public/
  "scenes": [ ... ]
}
```
Per-scene optional fields: `tts` (what the voice should actually say, e.g. phonetic spelling —
captions still show `narration`), `voice`, `rate`, `seconds` (minimum duration, e.g. for a silent beat).
