# Video styles

Every video has **one style**, used from the hook to the outro — never mix looks inside a video.
Set it at the top of script.json:

```jsonc
{
  "style": "clay-diorama",     // one id from the tables below
  "captionStyle": "punch",     // optional: override the style's caption look
  "fx": "grain",               // optional: override the style's film effect (glitch | vhs | doc | film1930 | grain)
  "scenes": [ ... ]
}
```

The style sets the theme (colors + fonts), the background, the caption look, an optional film effect
and **defaults for each scene type** (merged under each scene's `visual`, so a scene only writes what
it changes). Use only the scene types the style lists: the **first one is the signature scene** —
give it most of the video — and the rest are the plain types (hook, title, bullets, stat…) restyled
to match. Fields of every scene type are in SCENES.md.

How to pick: match the topic, not novelty — science/space → a 3D style, history → parchment or
storybook, a product → product-turntable, news → a footage style, data → data-city or swiss-grid,
a children's tale → storybook / papercraft / shadow-puppets.

## Illustration & paper

| # | id | look | scenes (signature first) | captions · fx | defaults |
|---|---|---|---|---|---|
| 7 | `pop-info` | **Pop Info** — Flat vector infographic: a cartoon person in a warm, simple place and a big stat bubble. | **popinfo**, hook, title, bullets, stat, quote, outro, chart | light |  |
| 22 | `paper-craft` | **Paper Craft** — Layered cut paper with real drop shadows: rolling hills, paper sun, flowers, step cards. | **papercraft**, hook, title, bullets, stat, quote, outro | light |  |
| 25 | `zine-collage` | **Zine Collage** — DIY zine on kraft paper: ransom-note titles, torn pink paper, halftone cut-outs, tape. | **zine**, hook, quote, outro | paper |  |
| 26 | `comic-panels` | **Comic Panels** — Comic book page: thick black panels, halftone dots, CRASH! bursts, round speech bubbles. | **comic**, hook, outro | comic |  |
| 27 | `parchment-map` | **Parchment Map** — Antique map on stained parchment: hand-inked coasts, dashed voyage, dated labels, compass rose. | **map**, timeline, quote, title, outro | paper | `map`: style=parchment; `timeline`: style=rail |
| 30 | `evidence-board` | **Evidence Board** — Detective cork board: polaroids, typed index cards, sticky notes, red string between pins. | **evidence**, hook, quote, outro | paper |  |
| 31 | `storybook` | **Storybook** — Picture book on cream watercolour paper: soft washes, brown ink lines, gentle page turns. | **storybook**, story, quote, outro | paper | `story`: style=cute |

## 3D (Three.js)

| # | id | look | scenes (signature first) | captions · fx | defaults |
|---|---|---|---|---|---|
| 8 | `clay-diorama` | **Clay Diorama** — Tiny claymation world on a round base: soft clay shapes, warm studio light, slow turntable. | **three**, hook, title, bullets, stat, quote, outro | light | `three`: shape=clay |
| 9 | `bio-glow` | **Bio Glow** — Inside the body: glossy red cells drift toward the camera through a glowing vessel. | **three**, hook, title, bullets, stat, quote, outro | box | `three`: shape=bio |
| 10 | `cosmic-scale` | **Cosmic Scale** — Planets and stars at true relative size, glowing in deep space, camera pulling back. | **three**, hook, title, bullets, stat, quote, outro | box | `three`: shape=scale |
| 11 | `exploded-view` | **Exploded View** — Clean studio teardown: an object turns, then splits into labelled layers. | **three**, hook, title, bullets, stat, quote, outro | light | `three`: shape=exploded |
| 12 | `low-poly-atlas` | **Low-Poly Atlas** — Faceted low-poly terrain in golden light with a route drawing across it. | **three**, hook, title, bullets, stat, quote, outro | light | `three`: shape=lowpoly |
| 13 | `size-lineup` | **Size Lineup** — Things lined up smallest → biggest on an endless grid floor while the camera trucks along. | **three**, hook, title, bullets, stat, quote, outro | light | `three`: shape=lineup |
| 14 | `data-city` | **Data City** — Bar chart as a night skyline: glowing towers with lit windows, cyan–magenta neon. | **three**, hook, title, bullets, stat, quote, outro | box | `three`: shape=city |
| 15 | `glass-icons` | **Glass Icons** — Glossy translucent app icons floating over a pastel gradient, each with a white symbol. | **three**, hook, title, bullets, stat, quote, outro | light | `three`: shape=glass |
| 16 | `iso-cutaway` | **Iso Cutaway** — Isometric doll-house cutaway: floors of tiny rooms, warm walls, time labels. | **three**, hook, title, bullets, stat, quote, outro | light | `three`: shape=cutaway |
| 17 | `globe-arcs` | **Globe Arcs** — Dotted navy globe with glowing amber arcs flying between places. | **three**, map, hook, title, bullets, stat, quote, outro | box | `three`: shape=arcs |
| 18 | `physics-toybox` | **Physics Toybox** — Bright plastic toys on a sunny floor: a ball rolls, dominoes topple in a chain. | **three**, hook, title, bullets, stat, quote, outro | light | `three`: shape=toybox |
| 19 | `deep-layers` | **Deep Layers** — Earth cross-section: a house on top, soil/clay/rock layers, a depth gauge diving down. | **three**, hook, title, bullets, stat, quote, outro | light | `three`: shape=depth |
| 20 | `synth-grid` | **Synth Grid** — Retro neon: magenta wireframe grid scrolling to a striped sunset sun, chrome titles. | **three**, hook, title, bullets, stat, quote, outro | box | `three`: shape=synth |
| 21 | `product-turntable` | **Product Turntable** — Premium product shot: the item turns on a glossy dark pedestal with amber rim light and callouts. | **three**, hook, title, bullets, stat, quote, outro | box | `three`: shape=turntable |

## Hand-drawn

| # | id | look | scenes (signature first) | captions · fx | defaults |
|---|---|---|---|---|---|
| 23 | `marker-board` | **Marker Board** — Clean whiteboard: black, blue, red and green marker draws itself stroke by stroke. | **sketch**, hook, title, bullets, stat, quote, outro | hand | `sketch`: style=marker |
| 24 | `blueprint` | **Blueprint** — Engineering drawing: thin white lines on blueprint blue, dimension arrows, yellow callouts. | **sketch**, hook, title, bullets, stat, quote, outro | box | `sketch`: style=blueprint |

## Data & diagrams

| # | id | look | scenes (signature first) | captions · fx | defaults |
|---|---|---|---|---|---|
| 28 | `timeline-rail` | **Timeline Rail** — Deep green page with a cream rail: glowing year nodes, event cards with big gold years. | **timeline**, hook, title, bullets, stat, quote, outro | box | `timeline`: style=rail |
| 29 | `isotype` | **Isotype** — Pictogram statistics: rows of little people fill in, then the share lights up in red. | **isotype**, hook, title, bullets, stat, quote, outro, chart | light |  |
| 35 | `math-canvas` | **Math Canvas** — Dark slate: an italic serif formula, a gold box, a curve plotting itself with labelled points. | **math**, hook, title, bullets, stat, quote, outro | box |  |
| 36 | `tactics-board` | **Tactics Board** — Top-down striped pitch: red and blue players, dashed runs, the ball moving, a big GOAL. | **tactics**, hook, title, bullets, stat, quote, outro | box |  |
| 37 | `market-tape` | **Market Tape** — Trading screen: candles print one by one, a ticker tape scrolls, a red % badge drops. | **market**, hook, title, bullets, stat, quote, outro, chart | box |  |

## Retro & screens

| # | id | look | scenes (signature first) | captions · fx | defaults |
|---|---|---|---|---|---|
| 32 | `pixel-quest` | **Pixel Quest** — 8-bit side-scroller: a tiny hero runs and jumps for coins under a HUD; facts appear as signs. | **pixel**, hook, outro | pixel |  |
| 33 | `terminal` | **Terminal** — Glowing green terminal: commands type themselves, logs scroll, red/amber warnings, ASCII tables. | **terminal**, hook, outro | terminal |  |

## Type & motion graphics

| # | id | look | scenes (signature first) | captions · fx | defaults |
|---|---|---|---|---|---|
| 34 | `swiss-grid` | **Swiss Grid** — International Typographic Style: strict grid, huge numbers, red block, black rules, a blue circle. | **swiss**, hook, outro | light |  |

## Shorts formats

| # | id | look | scenes (signature first) | captions · fx | defaults |
|---|---|---|---|---|---|
| 38 | `quiz-countdown` | **Quiz Countdown** — Game-show quiz on an orange sunburst: question card, four pills, a ticking clock, a green tick. | **quiz**, hook, title, outro | light | `quiz`: style=countdown |
| 39 | `top5-countdown` | **Top 5 Countdown** — Navy countdown: a huge #5 → #1 slams in next to an illustrated card with name and fact. | **ranking**, hook, title, outro | box | `ranking`: style=countdown |
| 40 | `tier-list` | **Tier List** — Classic S–D tier list on charcoal: rainbow tier labels, items dropping into rows. | **tierlist**, hook, outro | box |  |
| 41 | `chat-story` | **Chat Story** — A story told in a messaging app: header, typing dots, green and grey bubbles popping in. | **chat**, hook, outro | none |  |
| 42 | `versus-split` | **Versus Split** — Face-off: a diagonal coral vs blue split, VS badge, stat rows, final score. | **versus**, hook, outro | box |  |
| 43 | `myth-or-fact` | **Myth or Fact** — Grey board, a white claim card, then a red MYTH or green FACT stamp slams down. | **mythfact**, hook, outro | light |  |
| 44 | `recipe-steps` | **Recipe Steps** — Top-down cooking on a wooden table: ingredient chips, a pan, step cards with a timer. | **recipe**, hook, outro | box |  |
| 45 | `quote-cinema` | **Quote Cinema** — Still, cinematic quote cards: warm black, a soft light leak, grain, italic serif words. | **quote**, title, outro | cinematic · grain | `quote`: style=cinema |
| 46 | `breaking-desk` | **Breaking Desk** — TV news package over footage: LIVE bug, red BREAKING strap, white headline bar, ticker. | **footage**, hook, image, title, quote, outro | box | `footage`: kit=["breaking"] |
| 47 | `podcast-clip` | **Podcast Clip** — Vertical podcast clip: host and guest panels stacked, a green ring on whoever talks, waveform. | **footage**, hook, image, title, quote, outro | punch | `footage`: kit=["podcast"] |

## Footage overlays (your own clip under the graphics)

| # | id | look | scenes (signature first) | captions · fx | defaults |
|---|---|---|---|---|---|
| 48 | `punch-captions` | **Punch Captions** — Talking clip with 1–3 huge Anton words at a time, white with a thick black outline, key word yellow. | **footage**, hook, image, title, quote, outro | punch |  |
| 49 | `karaoke-subs` | **Karaoke Subs** — Clean subtitles in a dark rounded box, two lines, each word lighting up as it is spoken. | **footage**, hook, image, title, quote, outro | karaoke |  |
| 50 | `callout-kit` | **Callout Kit** — Hand-drawn annotations over footage: red marker circles, arrows, labelled boxes zooming in. | **footage**, hook, image, title, quote, outro | box | `footage`: kit=["callout"] |
| 51 | `lower-thirds` | **Lower Thirds** — Interview branding: amber-bar name cards, dark glass panels, serif titles, handle bug. | **footage**, hook, image, title, quote, outro | box | `footage`: kit=["lowerThird"] |
| 52 | `headline-backdrop` | **Headline Backdrop** — Green-screen commentary: you as a white-bordered cut-out in front of a news article card. | **footage**, hook, image, title, quote, outro | light | `footage`: kit=["headline"] |
| 53 | `stack-split` | **Stack Split** — Retention split: your clip on top, a satisfying code-drawn loop (sand, rainbow bars) below. | **footage**, hook, image, title, quote, outro | box | `footage`: kit=["stack"] |
| 54 | `sticker-pop` | **Sticker Pop** — Cosy vlog scrapbook: white-bordered stickers (title tag, stars, hearts, coffee), washi tape. | **footage**, hook, image, title, quote, outro | box | `footage`: kit=["sticker"] |
| 55 | `glitch-pack` | **Glitch Pack** — Digital glitch: RGB-split Anton titles, slice offsets, red/cyan noise blocks, scanlines. | **footage**, hook, image, title, quote, outro, bullets, stat | box · glitch |  |
| 56 | `doc-cinema` | **Doc Cinema** — Documentary finish: letterbox bars, heavy grain, warm-cold grade, slow Ken Burns, serif chapter titles. | **image**, footage, title, quote, outro | cinematic · doc | `image`: style=full |
| 57 | `vhs-camcorder` | **VHS Camcorder** — Home-video tape: PLAY ▶ / REC ● in blocky white, date stamp, battery, tracking lines. | **footage**, image, title, outro | box · vhs |  |

## Characters & story

| # | id | look | scenes (signature first) | captions · fx | defaults |
|---|---|---|---|---|---|
| 58 | `shadow-puppets` | **Shadow Puppets** — Shadow theatre: black jointed silhouettes on rods against a glowing amber screen, red curtains. | **story**, quote, outro | cinematic | `story`: style=shadow |
| 59 | `visual-novel` | **Visual Novel** — Anime visual novel: soft blurred room, a big half-body character, dialogue box with a name tag. | **novel**, title, outro | novel |  |
| 60 | `rubber-hose` | **Rubber Hose Reel** — 1930s cartoon: black-and-white bouncy rubber-hose characters, film flicker, iris wipe. | **story**, title, outro | cinematic · film1930 | `story`: style=rubberhose |

