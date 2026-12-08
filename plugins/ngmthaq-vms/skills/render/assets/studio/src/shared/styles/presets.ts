// Video styles: ONE per video (script.json "style"), followed from the hook to the outro.
// A style sets the palette and fonts, the background, the caption look and a film effect, lists the
// scene types that belong to it (the first is its signature scene), and fills in defaults for them
// (e.g. every `three` scene of "clay-diorama" gets shape "clay"). See STYLES.md.
import type { SceneType, Theme } from "../types";

export type BackgroundKind =
  | "grid" | "flat" | "studio" | "space" | "deepred" | "sky" | "navy" | "gradient" | "sunny" | "neon" | "black"
  | "paper" | "paper-sky" | "whiteboard" | "blueprint" | "kraft" | "halftone" | "parchment" | "forest" | "cork"
  | "watercolor" | "pixel" | "terminal" | "swiss" | "chalk" | "pitch" | "sunburst" | "charcoal" | "phone"
  | "split" | "wood" | "warmblack";

export type CaptionLook =
  | "box" | "light" | "punch" | "karaoke" | "paper" | "cinematic" | "terminal" | "hand" | "comic" | "pixel" | "novel" | "none";

export type FxKind = "glitch" | "vhs" | "doc" | "film1930" | "grain" | "none";

export type StyleGroup = "3d" | "illustration" | "handdrawn" | "data" | "retro" | "type" | "shorts" | "overlay" | "character";

export type StylePreset = {
  id: string;
  /** number in the source catalogue (#07…#60) */
  no: number;
  name: string;
  group: StyleGroup;
  /** one line: what it looks like / what it suits */
  about: string;
  theme: Partial<Theme>;
  bg: BackgroundKind;
  captions: CaptionLook;
  fx?: FxKind;
  /** scene types allowed in this style; the first is the signature scene */
  scenes: SceneType[];
  /** merged under each scene's own visual, by scene type */
  defaults?: Partial<Record<SceneType, Record<string, unknown>>>;
};

const DARK_INK = "#1d1b22";
const LIGHT = (bg: string, accent: string, accent2: string, extra: Partial<Theme> = {}): Partial<Theme> => ({
  bg, bg2: bg, fg: DARK_INK, muted: "#5d5966", accent, accent2, card: "rgba(255,255,255,0.78)", ...extra,
});
const DARK = (bg: string, bg2: string, accent: string, accent2: string, extra: Partial<Theme> = {}): Partial<Theme> => ({
  bg, bg2, fg: "#f6f4ef", muted: "#a9a6b4", accent, accent2, card: "rgba(255,255,255,0.08)", ...extra,
});

// Generic scenes that take any style's look through theme + background + captions.
const G: SceneType[] = ["hook", "title", "bullets", "stat", "quote", "outro"];
const FOOT: SceneType[] = ["footage", "hook", "image", "title", "quote", "outro"];
const T3 = (shape: string, extra: Record<string, unknown> = {}) => ({ three: { shape, ...extra } });

export const STYLES: StylePreset[] = [
  // ---- illustration ----
  { id: "pop-info", no: 7, name: "Pop Info", group: "illustration", about: "Flat vector infographic: a cartoon person in a warm, simple place and a big stat bubble.",
    theme: LIGHT("#fbf3e4", "#2f7de1", "#ff8a3d"), bg: "flat", captions: "light", scenes: ["popinfo", ...G, "chart"] },
  { id: "paper-craft", no: 22, name: "Paper Craft", group: "illustration", about: "Layered cut paper with real drop shadows: rolling hills, paper sun, flowers, step cards.",
    theme: LIGHT("#bfe3f5", "#3f9d5a", "#f6b93b"), bg: "paper-sky", captions: "light", scenes: ["papercraft", ...G] },
  { id: "zine-collage", no: 25, name: "Zine Collage", group: "illustration", about: "DIY zine on kraft paper: ransom-note titles, torn pink paper, halftone cut-outs, tape.",
    theme: LIGHT("#d8b98c", "#ff4f8b", "#111111"), bg: "kraft", captions: "paper", scenes: ["zine", "hook", "quote", "outro"] },
  { id: "comic-panels", no: 26, name: "Comic Panels", group: "illustration", about: "Comic book page: thick black panels, halftone dots, CRASH! bursts, round speech bubbles.",
    theme: LIGHT("#fff6d6", "#e63946", "#ffd23f", { font: "\"Patrick Hand\", \"Be Vietnam Pro\", sans-serif" }), bg: "halftone", captions: "comic", scenes: ["comic", "hook", "outro"] },
  { id: "parchment-map", no: 27, name: "Parchment Map", group: "illustration", about: "Antique map on stained parchment: hand-inked coasts, dashed voyage, dated labels, compass rose.",
    theme: LIGHT("#ead9b0", "#a23b2a", "#6b4a2b", { font: "\"Playfair Display\", \"Noto Serif\", serif" }), bg: "parchment", captions: "paper", scenes: ["map", "timeline", "quote", "title", "outro"],
    defaults: { map: { style: "parchment" }, timeline: { style: "rail" } } },
  { id: "evidence-board", no: 30, name: "Evidence Board", group: "illustration", about: "Detective cork board: polaroids, typed index cards, sticky notes, red string between pins.",
    theme: LIGHT("#b98a5a", "#c62828", "#ffe066"), bg: "cork", captions: "paper", scenes: ["evidence", "hook", "quote", "outro"] },
  { id: "storybook", no: 31, name: "Storybook", group: "illustration", about: "Picture book on cream watercolour paper: soft washes, brown ink lines, gentle page turns.",
    theme: LIGHT("#f6efe1", "#c96f3b", "#3f6e8c", { font: "\"Playfair Display\", \"Noto Serif\", serif" }), bg: "watercolor", captions: "paper", scenes: ["storybook", "story", "quote", "outro"],
    defaults: { story: { style: "cute" } } },

  // ---- 3D (Three.js) ----
  { id: "clay-diorama", no: 8, name: "Clay Diorama", group: "3d", about: "Tiny claymation world on a round base: soft clay shapes, warm studio light, slow turntable.",
    theme: LIGHT("#f3ead8", "#ff7a45", "#5bb36a"), bg: "studio", captions: "light", scenes: ["three", ...G], defaults: T3("clay") },
  { id: "bio-glow", no: 9, name: "Bio Glow", group: "3d", about: "Inside the body: glossy red cells drift toward the camera through a glowing vessel.",
    theme: DARK("#2a0508", "#5a0b12", "#ff3b4a", "#ffd2d6"), bg: "deepred", captions: "box", scenes: ["three", ...G], defaults: T3("bio") },
  { id: "cosmic-scale", no: 10, name: "Cosmic Scale", group: "3d", about: "Planets and stars at true relative size, glowing in deep space, camera pulling back.",
    theme: DARK("#05060c", "#11142a", "#ffb347", "#8ab4ff"), bg: "space", captions: "box", scenes: ["three", ...G], defaults: T3("scale") },
  { id: "exploded-view", no: 11, name: "Exploded View", group: "3d", about: "Clean studio teardown: an object turns, then splits into labelled layers.",
    theme: LIGHT("#eceef2", "#2f6bff", "#ffb020"), bg: "studio", captions: "light", scenes: ["three", ...G], defaults: T3("exploded") },
  { id: "low-poly-atlas", no: 12, name: "Low-Poly Atlas", group: "3d", about: "Faceted low-poly terrain in golden light with a route drawing across it.",
    theme: LIGHT("#f4e4c1", "#c0392b", "#2d6a4f", { font: "\"Playfair Display\", \"Noto Serif\", serif" }), bg: "sky", captions: "light", scenes: ["three", ...G], defaults: T3("lowpoly") },
  { id: "size-lineup", no: 13, name: "Size Lineup", group: "3d", about: "Things lined up smallest → biggest on an endless grid floor while the camera trucks along.",
    theme: LIGHT("#eef1f5", "#1f6feb", "#f59e0b"), bg: "studio", captions: "light", scenes: ["three", ...G], defaults: T3("lineup") },
  { id: "data-city", no: 14, name: "Data City", group: "3d", about: "Bar chart as a night skyline: glowing towers with lit windows, cyan–magenta neon.",
    theme: DARK("#070b1f", "#121a3d", "#3ee6ff", "#ff4fd8"), bg: "navy", captions: "box", scenes: ["three", ...G], defaults: T3("city") },
  { id: "glass-icons", no: 15, name: "Glass Icons", group: "3d", about: "Glossy translucent app icons floating over a pastel gradient, each with a white symbol.",
    theme: LIGHT("#e9e4ff", "#7c5cff", "#ff7ab6"), bg: "gradient", captions: "light", scenes: ["three", ...G], defaults: T3("glass") },
  { id: "iso-cutaway", no: 16, name: "Iso Cutaway", group: "3d", about: "Isometric doll-house cutaway: floors of tiny rooms, warm walls, time labels.",
    theme: LIGHT("#f5efe6", "#e4572e", "#2e86ab"), bg: "studio", captions: "light", scenes: ["three", ...G], defaults: T3("cutaway") },
  { id: "globe-arcs", no: 17, name: "Globe Arcs", group: "3d", about: "Dotted navy globe with glowing amber arcs flying between places.",
    theme: DARK("#06122b", "#0d2350", "#ffb547", "#56d6ff"), bg: "navy", captions: "box", scenes: ["three", "map", ...G], defaults: T3("arcs") },
  { id: "physics-toybox", no: 18, name: "Physics Toybox", group: "3d", about: "Bright plastic toys on a sunny floor: a ball rolls, dominoes topple in a chain.",
    theme: LIGHT("#ffe9a8", "#ff5a5f", "#3d7dff"), bg: "sunny", captions: "light", scenes: ["three", ...G], defaults: T3("toybox") },
  { id: "deep-layers", no: 19, name: "Deep Layers", group: "3d", about: "Earth cross-section: a house on top, soil/clay/rock layers, a depth gauge diving down.",
    theme: LIGHT("#cfe8ff", "#ff6b1a", "#1d3557"), bg: "sky", captions: "light", scenes: ["three", ...G], defaults: T3("depth") },
  { id: "synth-grid", no: 20, name: "Synth Grid", group: "3d", about: "Retro neon: magenta wireframe grid scrolling to a striped sunset sun, chrome titles.",
    theme: DARK("#12021f", "#2b0548", "#ff3fd8", "#46e3ff", { display: "\"Anton\", \"Oswald\", sans-serif" }), bg: "neon", captions: "box", scenes: ["three", ...G], defaults: T3("synth") },
  { id: "product-turntable", no: 21, name: "Product Turntable", group: "3d", about: "Premium product shot: the item turns on a glossy dark pedestal with amber rim light and callouts.",
    theme: DARK("#0a0a0b", "#1a1714", "#f0b35a", "#ffffff"), bg: "black", captions: "box", scenes: ["three", ...G], defaults: T3("turntable") },

  // ---- hand-drawn ----
  { id: "marker-board", no: 23, name: "Marker Board", group: "handdrawn", about: "Clean whiteboard: black, blue, red and green marker draws itself stroke by stroke.",
    theme: LIGHT("#fbfbf8", "#1f5fd1", "#d62828", { font: "\"Patrick Hand\", \"Be Vietnam Pro\", sans-serif" }), bg: "whiteboard", captions: "hand", scenes: ["sketch", ...G], defaults: { sketch: { style: "marker" } } },
  { id: "blueprint", no: 24, name: "Blueprint", group: "handdrawn", about: "Engineering drawing: thin white lines on blueprint blue, dimension arrows, yellow callouts.",
    theme: DARK("#0d3b8c", "#0f4aa8", "#ffd23f", "#9fd3ff", { font: "\"JetBrains Mono\", monospace" }), bg: "blueprint", captions: "box", scenes: ["sketch", ...G], defaults: { sketch: { style: "blueprint" } } },

  // ---- data ----
  { id: "timeline-rail", no: 28, name: "Timeline Rail", group: "data", about: "Deep green page with a cream rail: glowing year nodes, event cards with big gold years.",
    theme: DARK("#0f3d2e", "#155a43", "#f2c14e", "#fff3d6"), bg: "forest", captions: "box", scenes: ["timeline", ...G], defaults: { timeline: { style: "rail" } } },
  { id: "isotype", no: 29, name: "Isotype", group: "data", about: "Pictogram statistics: rows of little people fill in, then the share lights up in red.",
    theme: LIGHT("#f7f5f0", "#e63946", "#1d3557"), bg: "paper", captions: "light", scenes: ["isotype", ...G, "chart"] },
  { id: "math-canvas", no: 35, name: "Math Canvas", group: "data", about: "Dark slate: an italic serif formula, a gold box, a curve plotting itself with labelled points.",
    theme: DARK("#0f1a1c", "#182a2d", "#4fe3c1", "#f5c542"), bg: "chalk", captions: "box", scenes: ["math", ...G] },
  { id: "tactics-board", no: 36, name: "Tactics Board", group: "data", about: "Top-down striped pitch: red and blue players, dashed runs, the ball moving, a big GOAL.",
    theme: DARK("#14532d", "#166534", "#ffd60a", "#ffffff"), bg: "pitch", captions: "box", scenes: ["tactics", ...G] },
  { id: "market-tape", no: 37, name: "Market Tape", group: "data", about: "Trading screen: candles print one by one, a ticker tape scrolls, a red % badge drops.",
    theme: DARK("#07090c", "#10151c", "#22c55e", "#ef4444"), bg: "black", captions: "box", scenes: ["market", ...G, "chart"] },

  // ---- retro ----
  { id: "pixel-quest", no: 32, name: "Pixel Quest", group: "retro", about: "8-bit side-scroller: a tiny hero runs and jumps for coins under a HUD; facts appear as signs.",
    theme: DARK("#5c94fc", "#5c94fc", "#ffd23f", "#e52521", { font: "\"VT323\", monospace" }), bg: "pixel", captions: "pixel", scenes: ["pixel", "hook", "outro"] },
  { id: "terminal", no: 33, name: "Terminal", group: "retro", about: "Glowing green terminal: commands type themselves, logs scroll, red/amber warnings, ASCII tables.",
    theme: DARK("#020a04", "#031208", "#39ff88", "#ffb020", { font: "\"VT323\", monospace" }), bg: "terminal", captions: "terminal", scenes: ["terminal", "hook", "outro"] },

  // ---- kinetic type ----
  { id: "swiss-grid", no: 34, name: "Swiss Grid", group: "type", about: "International Typographic Style: strict grid, huge numbers, red block, black rules, a blue circle.",
    theme: LIGHT("#f2efe8", "#e5322d", "#1d4ed8"), bg: "swiss", captions: "light", scenes: ["swiss", "hook", "outro"] },

  // ---- Shorts formats ----
  { id: "quiz-countdown", no: 38, name: "Quiz Countdown", group: "shorts", about: "Game-show quiz on an orange sunburst: question card, four pills, a ticking clock, a green tick.",
    theme: LIGHT("#ff7a1a", "#ff7a1a", "#22c55e", { fg: "#1d1b22", card: "#ffffff" }), bg: "sunburst", captions: "light", scenes: ["quiz", "hook", "title", "outro"], defaults: { quiz: { style: "countdown" } } },
  { id: "top5-countdown", no: 39, name: "Top 5 Countdown", group: "shorts", about: "Navy countdown: a huge #5 → #1 slams in next to an illustrated card with name and fact.",
    theme: DARK("#0b1a3a", "#13285a", "#ff6b35", "#ffd23f", { display: "\"Anton\", \"Oswald\", sans-serif" }), bg: "navy", captions: "box", scenes: ["ranking", "hook", "title", "outro"], defaults: { ranking: { style: "countdown" } } },
  { id: "tier-list", no: 40, name: "Tier List", group: "shorts", about: "Classic S–D tier list on charcoal: rainbow tier labels, items dropping into rows.",
    theme: DARK("#16161a", "#1f1f25", "#ffd23f", "#ff7f7f"), bg: "charcoal", captions: "box", scenes: ["tierlist", "hook", "outro"] },
  { id: "chat-story", no: 41, name: "Chat Story", group: "shorts", about: "A story told in a messaging app: header, typing dots, green and grey bubbles popping in.",
    theme: LIGHT("#eef1f4", "#25d366", "#0f766e"), bg: "phone", captions: "none", scenes: ["chat", "hook", "outro"] },
  { id: "versus-split", no: 42, name: "Versus Split", group: "shorts", about: "Face-off: a diagonal coral vs blue split, VS badge, stat rows, final score.",
    theme: DARK("#ef4444", "#2563eb", "#ffffff", "#ffd23f"), bg: "split", captions: "box", scenes: ["versus", "hook", "outro"] },
  { id: "myth-or-fact", no: 43, name: "Myth or Fact", group: "shorts", about: "Grey board, a white claim card, then a red MYTH or green FACT stamp slams down.",
    theme: LIGHT("#d9d9d6", "#e11d48", "#16a34a"), bg: "paper", captions: "light", scenes: ["mythfact", "hook", "outro"] },
  { id: "recipe-steps", no: 44, name: "Recipe Steps", group: "shorts", about: "Top-down cooking on a wooden table: ingredient chips, a pan, step cards with a timer.",
    theme: DARK("#7a4a24", "#8b5a2b", "#ffb703", "#ffffff"), bg: "wood", captions: "box", scenes: ["recipe", "hook", "outro"] },
  { id: "quote-cinema", no: 45, name: "Quote Cinema", group: "shorts", about: "Still, cinematic quote cards: warm black, a soft light leak, grain, italic serif words.",
    theme: DARK("#120d09", "#241811", "#e9b872", "#ffffff", { font: "\"Playfair Display\", \"Noto Serif\", serif" }), bg: "warmblack", captions: "cinematic", fx: "grain", scenes: ["quote", "title", "outro"], defaults: { quote: { style: "cinema" } } },
  { id: "breaking-desk", no: 46, name: "Breaking Desk", group: "shorts", about: "TV news package over footage: LIVE bug, red BREAKING strap, white headline bar, ticker.",
    theme: DARK("#0b1530", "#0b1530", "#e11d2a", "#ffffff"), bg: "black", captions: "box", scenes: FOOT, defaults: { footage: { kit: ["breaking"] } } },
  { id: "podcast-clip", no: 47, name: "Podcast Clip", group: "shorts", about: "Vertical podcast clip: host and guest panels stacked, a green ring on whoever talks, waveform.",
    theme: DARK("#0a0a0a", "#151515", "#22c55e", "#ffffff"), bg: "black", captions: "punch", scenes: FOOT, defaults: { footage: { kit: ["podcast"] } } },

  // ---- editing overlays (over footage, an image or a drawn presenter) ----
  { id: "punch-captions", no: 48, name: "Punch Captions", group: "overlay", about: "Talking clip with 1–3 huge Anton words at a time, white with a thick black outline, key word yellow.",
    theme: DARK("#111111", "#1c1c1c", "#ffd60a", "#ffffff"), bg: "black", captions: "punch", scenes: FOOT },
  { id: "karaoke-subs", no: 49, name: "Karaoke Subs", group: "overlay", about: "Clean subtitles in a dark rounded box, two lines, each word lighting up as it is spoken.",
    theme: DARK("#111111", "#1c1c1c", "#22c55e", "#ffffff"), bg: "black", captions: "karaoke", scenes: FOOT },
  { id: "callout-kit", no: 50, name: "Callout Kit", group: "overlay", about: "Hand-drawn annotations over footage: red marker circles, arrows, labelled boxes zooming in.",
    theme: DARK("#111111", "#1c1c1c", "#ff3b30", "#ffd60a"), bg: "black", captions: "box", scenes: FOOT, defaults: { footage: { kit: ["callout"] } } },
  { id: "lower-thirds", no: 51, name: "Lower Thirds", group: "overlay", about: "Interview branding: amber-bar name cards, dark glass panels, serif titles, handle bug.",
    theme: DARK("#111111", "#1c1c1c", "#f5a524", "#ffffff"), bg: "black", captions: "box", scenes: FOOT, defaults: { footage: { kit: ["lowerThird"] } } },
  { id: "headline-backdrop", no: 52, name: "Headline Backdrop", group: "overlay", about: "Green-screen commentary: you as a white-bordered cut-out in front of a news article card.",
    theme: LIGHT("#d9dde3", "#ffd60a", "#111111"), bg: "studio", captions: "light", scenes: FOOT, defaults: { footage: { kit: ["headline"] } } },
  { id: "stack-split", no: 53, name: "Stack Split", group: "overlay", about: "Retention split: your clip on top, a satisfying code-drawn loop (sand, rainbow bars) below.",
    theme: DARK("#111111", "#1c1c1c", "#ff7ab6", "#ffffff"), bg: "black", captions: "box", scenes: FOOT, defaults: { footage: { kit: ["stack"] } } },
  { id: "sticker-pop", no: 54, name: "Sticker Pop", group: "overlay", about: "Cosy vlog scrapbook: white-bordered stickers (title tag, stars, hearts, coffee), washi tape.",
    theme: DARK("#2b211c", "#3a2c24", "#ff7ab6", "#ffd60a"), bg: "black", captions: "box", scenes: FOOT, defaults: { footage: { kit: ["sticker"] } } },
  { id: "glitch-pack", no: 55, name: "Glitch Pack", group: "overlay", about: "Digital glitch: RGB-split Anton titles, slice offsets, red/cyan noise blocks, scanlines.",
    theme: DARK("#050505", "#101010", "#ff2a55", "#2af5ff", { display: "\"Anton\", \"Oswald\", sans-serif" }), bg: "black", captions: "box", fx: "glitch", scenes: [...FOOT, "bullets", "stat"] },
  { id: "doc-cinema", no: 56, name: "Doc Cinema", group: "overlay", about: "Documentary finish: letterbox bars, heavy grain, warm-cold grade, slow Ken Burns, serif chapter titles.",
    theme: DARK("#0d0d0f", "#1b1b1f", "#e9c46a", "#ffffff", { display: "\"Playfair Display\", \"Noto Serif\", serif" }), bg: "black", captions: "cinematic", fx: "doc", scenes: ["image", "footage", "title", "quote", "outro"], defaults: { image: { style: "full" } } },
  { id: "vhs-camcorder", no: 57, name: "VHS Camcorder", group: "overlay", about: "Home-video tape: PLAY ▶ / REC ● in blocky white, date stamp, battery, tracking lines.",
    theme: DARK("#101010", "#1a1a1a", "#ff3b30", "#ffffff", { font: "\"VT323\", monospace" }), bg: "black", captions: "box", fx: "vhs", scenes: ["footage", "image", "title", "outro"] },

  // ---- character stories ----
  { id: "shadow-puppets", no: 58, name: "Shadow Puppets", group: "character", about: "Shadow theatre: black jointed silhouettes on rods against a glowing amber screen, red curtains.",
    theme: DARK("#1a0d05", "#3a1c08", "#ffb347", "#7a1010", { font: "\"Playfair Display\", \"Noto Serif\", serif" }), bg: "warmblack", captions: "cinematic", scenes: ["story", "quote", "outro"], defaults: { story: { style: "shadow" } } },
  { id: "visual-novel", no: 59, name: "Visual Novel", group: "character", about: "Anime visual novel: soft blurred room, a big half-body character, dialogue box with a name tag.",
    theme: LIGHT("#f3eefb", "#ff7ab6", "#6c5ce7"), bg: "gradient", captions: "novel", scenes: ["novel", "title", "outro"] },
  { id: "rubber-hose", no: 60, name: "Rubber Hose Reel", group: "character", about: "1930s cartoon: black-and-white bouncy rubber-hose characters, film flicker, iris wipe.",
    theme: LIGHT("#e9e6df", "#111111", "#555555"), bg: "paper", captions: "cinematic", fx: "film1930", scenes: ["story", "title", "outro"], defaults: { story: { style: "rubberhose" } } },
];

export const STYLE_BY_ID: Record<string, StylePreset> = Object.fromEntries(STYLES.map((s) => [s.id, s]));

/** The video's style (or null: the classic mixed-scene vms look). Unknown ids fail loudly. */
export const getStyle = (id?: string | null): StylePreset | null => {
  if (!id) return null;
  const s = STYLE_BY_ID[id];
  if (!s) throw new Error(`Unknown style "${id}". Known: ${STYLES.map((x) => x.id).join(", ")}`);
  return s;
};
