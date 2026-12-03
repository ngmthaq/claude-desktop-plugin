# VMS Video Maker

Video maker skills for Claude. Give it a topic and it produces an animated explainer video: Claude writes the script, a free local TTS ([VieNeu-TTS](https://github.com/pnnbao97/VieNeu-TTS)) reads it in Vietnamese, and Remotion (React + Motion + GSAP + Three.js) animates and renders MP4 in 9:16 (TikTok, Reels, Shorts) and 16:9 (YouTube). No coding needed from you.

## Skills

| Skill | What it does |
|---|---|
| `ngmthaq-vms:pipeline` | Topic → finished video. Runs script → voice → live preview → render → publish. Stops for you to approve the scene list, then opens a live page: Remotion Studio on the left, your Claude session streaming on the right (what Claude says and does, plus a box to send it messages). Claude makes your changes live before anything is rendered. Start here. |
| `ngmthaq-vms:script` | Writes the scene-by-scene `script.json`: hook, narration, which animation each scene uses. Checks facts and sets the length. |
| `ngmthaq-vms:voice` | Voices each scene with VieNeu-TTS (Mai Anh / Hải Đăng…; edge-tts for other languages or as fallback), measures timing and builds `timeline.json` with captions. |
| `ngmthaq-vms:render` | Sets up the Remotion studio, writes custom animated scenes, opens and drives Remotion Studio for live preview and editing (`npm run live -- <slug>`), and renders the MP4s. |
| `ngmthaq-vms:publish` | Captions, titles, descriptions, hashtags, affiliate and AI-content notes, cover and thumbnail. |

## Requirements

Node.js 20+, ffmpeg, Google Chrome (or Remotion's own download), and VieNeu-TTS for the Vietnamese voice (edge-tts is optional, for other languages or as fallback):

```
brew install node ffmpeg uv pipx                             # macOS
uv venv ~/.vieneu && uv pip install --python ~/.vieneu/bin/python vieneu
pipx install edge-tts                                        # optional
```

In Claude Desktop, connect a folder from your computer (the **+** menu → Add folder). Claude puts the studio there. If Claude's sandbox cannot run a step (installing packages, voice, render), it gives you one command at a time to run in Terminal.

## What it runs and sends

- The **render** skill bundles a Remotion project template (React/TypeScript source and shell/Node scripts). Claude copies it into a folder you choose. `npm install` then downloads packages from the npm registry, and Remotion may download a headless Chrome.
- The **voice** step runs VieNeu-TTS on your computer: the first run downloads its model from Hugging Face, then the narration never leaves your machine. When it falls back to `edge-tts` (other languages, or VieNeu not installed), the narration text is sent to Microsoft's online text-to-speech service. No API key or account is needed for either.
- Live preview runs Remotion Studio (`localhost:3000`) and a small bridge (`localhost:3100`, `scripts/live-bridge.mjs`, no dependencies) on your computer only. The bridge reads the running Claude Code session's transcript in `~/.claude/projects/` to show it in the side panel, and saves messages you type there to `out/.live/inbox.jsonl` for Claude to pick up. It listens on 127.0.0.1 only and needs a random token that changes on every start. Nothing leaves your machine.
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
