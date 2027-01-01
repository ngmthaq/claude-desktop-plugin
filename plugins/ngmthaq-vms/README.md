# VMS Video Maker

Video maker skills for Claude. Give it a topic or a story and it produces an animated video: Claude writes the script, a free local TTS ([VieNeu-TTS](https://github.com/pnnbao97/VieNeu-TTS)) reads it in Vietnamese, and Remotion (React + Motion + GSAP + Three.js) animates and renders MP4 in 9:16 (TikTok, Reels, Shorts) and 16:9 (YouTube). No coding needed from you, and nothing to pay for.

Kinds of video (they mix):

| Kind | What you get |
|---|---|
| Tech explainer | diagrams, code, comparisons, stats, 3D, custom animations |
| Story (cổ tích, ngụ ngôn) | scenery and characters drawn in code (rabbit, tortoise, fox, cat, dog, bear, mouse, bird, lion, frog, people), each with its own voice; the speaker's mouth moves with the voice, plus blinking, walking, jumping, moods, speech bubbles and camera moves. Default look: cinematic cel-shaded style (natural-looking animals in profile, painterly scenery, dramatic light, film framing), good for "what if" retellings; a bright storybook look is available too |
| Image slideshow | photos with slow Ken Burns zoom/pan and captions, from your own photos, free CC0 / public-domain images (Openverse, Wikimedia Commons) or AI images made on your own computer (ComfyUI / AUTOMATIC1111) |
| General knowledge | timelines, bar/line/donut charts, top-N countdowns, world maps with pins and routes (Hoàng Sa and Trường Sa drawn as part of Việt Nam), quizzes with a countdown |
| Collage explainer (cắt dán) | a big paper canvas with black-and-white cut-out photos (sticker border + coloured outline), condensed tags on tape, red headline strips, torn paper, photo timelines and marker arrows; the camera flies between them with the narration; free local background removal with rembg |
| News clippings (cắt báo) | paper, web and tabloid clippings dropped on a desk or cork board, a highlighter and red pen that follow the voice, rubber stamps; headlines are written as summaries with the source named |
| 3D | free CC0 `.glb` models with their animations, a globe with country borders, orbits, camera fly-throughs |

Every video opens **hook-first**: the first ~7 seconds show the result (a real screenshot behind a big result card and a stamp headline, or a score gauge jumping), with the voice starting at 0:00, instead of a static title card. Viewers decide in the first 2 seconds whether to keep watching.

Vertical videos keep text, boxes and characters inside a **phone-safe area** (at least 120 px from both sides, 260 px from the top, captions clear of TikTok's buttons), because tall phones cut off the sides of a 9:16 video. The preview stills come with a phone-crop version to check it.

## Skills

| Skill | What it does |
|---|---|
| `ngmthaq-vms:pipeline` | Topic → finished video. Asks about your idea, offers at least 4 styles to pick from, then runs script → voice → live preview → render → publish, stopping for your approval after every step. Opens a live page: Remotion Studio on the left, your Claude session streaming on the right (what Claude says and does, plus a box to send it messages). Claude makes your changes live before anything is rendered. Start here. |
| `ngmthaq-vms:script` | Writes the scene-by-scene `script.json`: hook, narration, cast of characters, images to find, which animation each scene uses. Checks facts and sets the length. |
| `ngmthaq-vms:voice` | Voices each scene with VieNeu-TTS (Mai Anh / Hải Đăng…; edge-tts for other languages or as fallback) — a different voice per character in stories — measures timing and builds `timeline.json` with captions. |
| `ngmthaq-vms:render` | Sets up the Remotion studio, finds free images or generates local AI images, writes custom animated scenes, opens and drives Remotion Studio for live preview and editing (`npm run live -- <slug>`), and renders the MP4s. |
| `ngmthaq-vms:publish` | Captions, titles, descriptions, hashtags, image credits, affiliate and AI-content notes, cover and thumbnail. |

## Model routing

Like ngmthaq-ccs, the work is split over three model tiers:

| Tier | Model | Who | Does |
|---|---|---|---|
| Lead | Opus | the main session | idea, style options, script, approval gates, voice / preview / render, review, publish copy |
| Search | Haiku | `vms-researcher` sub-agents | facts and sources, news articles, CC0 images and 3D models, library docs; each result saved to `public/videos/<slug>/research/R-XX-*.md` |
| Code | Sonnet | `vms-developer` sub-agents | custom scenes and code fixes, checked with `tsc` and stills |

`pipeline` and `script` set `model: opus` when you type their slash command. Every sub-agent call sets its `model`, so the routing holds whatever your default sub-agent model is. Where sub-agents are not available, the lead does the work itself.

## Requirements

Node.js 20+, ffmpeg, Google Chrome (or Remotion's own download), and VieNeu-TTS for the Vietnamese voice (edge-tts is optional, for other languages or as fallback):

```
brew install node ffmpeg uv pipx                             # macOS
uv venv ~/.vieneu && uv pip install --python ~/.vieneu/bin/python vieneu
pipx install edge-tts                                        # optional
```

Optional, for AI images: [ComfyUI Desktop](https://www.comfy.org/download) (or AUTOMATIC1111 / Forge started with `--api`) with an SDXL checkpoint; it needs a GPU with about 8 GB of memory or an Apple Silicon Mac with 16 GB or more. Without it, videos use free images or code-drawn visuals.

In Claude Desktop, connect a folder from your computer (the **+** menu → Add folder). Claude puts the studio there. If Claude's sandbox cannot run a step (installing packages, voice, render), it gives you one command at a time to run in Terminal.

## What it runs and sends

- The **render** skill bundles a Remotion project template (React/TypeScript source and shell/Node scripts). Claude copies it into a folder you choose. `npm install` then downloads packages from the npm registry, and Remotion may download a headless Chrome.
- The **voice** step runs VieNeu-TTS on your computer: the first run downloads its model from Hugging Face, then the narration never leaves your machine. When it falls back to `edge-tts` (other languages, or VieNeu not installed), the narration text is sent to Microsoft's online text-to-speech service. No API key or account is needed for either.
- Live preview runs Remotion Studio (`localhost:3000`) and a small bridge (`localhost:3100`, `scripts/live-bridge.mjs`, no dependencies) on your computer only. The bridge reads the running Claude Code session's transcript in `~/.claude/projects/` to show it in the side panel, and saves messages you type there to `out/.live/inbox.jsonl` for Claude to pick up. It listens on 127.0.0.1 only and needs a random token that changes on every start. Nothing leaves your machine.
- **Images:** `scripts/assets.mjs search` sends your search words to the Openverse API (api.openverse.org) or Wikimedia Commons and downloads the images you pick; only CC0 / public-domain images are offered unless you ask for CC BY, and NC/ND images never. `scripts/gen-image.mjs` sends prompts only to a Stable Diffusion server on your own computer (`127.0.0.1`). Each file's source and license is written to `credits.json` for the video description.
- Maps use Natural Earth data (public domain) bundled through the `world-atlas` npm package; nothing is fetched while rendering.
- Rendering happens locally. Nothing is uploaded or posted to TikTok or YouTube; the **publish** skill only writes text and images for you to post yourself.
- The plugin bundles no MCP servers and no hooks.

## Install

**Claude Desktop / claude.ai:** Customize → Plugins → browse the directory → search for this plugin → Install.

**Claude Code:**

```
/plugin install ngmthaq-vms --marketplace ngmthaq/claude-desktop-plugin
```

## License

MIT
