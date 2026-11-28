# VMS Video Maker

Video maker skills for Claude. Give it a topic and it produces an animated explainer video: Claude writes the script, a free TTS reads it in Vietnamese, and Remotion (React + GSAP + Three.js) animates and renders MP4 in 9:16 (TikTok, Reels, Shorts) and 16:9 (YouTube). No coding needed from you.

## Skills

| Skill | What it does |
|---|---|
| `ngmthaq-vms:pipeline` | Topic → finished video. Runs script → voice → render → publish, and stops once for you to approve the scene list. Start here. |
| `ngmthaq-vms:script` | Writes the scene-by-scene `script.json`: hook, narration, which animation each scene uses. Checks facts and sets the length. |
| `ngmthaq-vms:voice` | Voices each scene with edge-tts (HoaiMy / NamMinh), measures timing and builds `timeline.json` with captions. |
| `ngmthaq-vms:render` | Sets up the Remotion studio, writes custom animated scenes, checks preview stills and renders the MP4s. |
| `ngmthaq-vms:publish` | Captions, titles, descriptions, hashtags, affiliate and AI-content notes, cover and thumbnail. |

## Requirements

Node.js 20+, ffmpeg, Google Chrome (or Remotion's own download) and edge-tts:

```
brew install node ffmpeg pipx && pipx install edge-tts      # macOS
```

In Claude Desktop, connect a folder from your computer (the **+** menu → Add folder). Claude puts the studio there. If Claude's sandbox cannot run a step (installing packages, voice, render), it gives you one command at a time to run in Terminal.

## What it runs and sends

- The **render** skill bundles a Remotion project template (React/TypeScript source and shell/Node scripts). Claude copies it into a folder you choose. `npm install` then downloads packages from the npm registry, and Remotion may download a headless Chrome.
- The **voice** step sends each scene's narration text to Microsoft's online text-to-speech service through the free `edge-tts` tool. No API key or account is needed.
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
