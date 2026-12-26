# ngmthaq-fcf: fictional creatures fighting

Two ideas in, a 3-5 minute 3D creature fight for YouTube out. Made with Blender, Python and ffmpeg. No paid services.

| Skill | Does |
| --- | --- |
| `/ngmthaq-fcf:pipeline` | runs everything in order, with approval at each step |
| `creature` | original creature from an image (mood only), your own drawing, an animal or text |
| `moves` | 8-10 moves per creature, each one drawn |
| `arena` | battlefield fused from both habitats |
| `fight` | story, turning points and shot list |
| `render` | project setup, animation, resumable rendering, assembly |
| `preview` | browser page: video with sound, shots, creatures, moves, arena; updates by itself |
| `audio` | synthesized effects and frame-exact mix |
| `publish` | titles, description, thumbnail, Shorts, checklist |

Open the folder you want the project in, start Claude Code there and run the pipeline. The project is made in that folder.

## Install

```
/plugin install ngmthaq-fcf --marketplace ngmthaq/claude-desktop-plugin
```

**Needs:** Blender 4.2+, ffmpeg, git, Python 3 with `numpy` and `scipy`. Best run in Claude Code on the computer that renders.

Reference images of existing characters are used for mood and role only. Every creature gets a new body, name, palette and moves, and an independent
originality review before modelling.
