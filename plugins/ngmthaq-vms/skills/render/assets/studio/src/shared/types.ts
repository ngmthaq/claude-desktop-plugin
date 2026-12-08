// Data contract shared by all vms-* skills.
// script.json (written by vms-script) + audio (vms-voice) => timeline.json (read here).

export type CaptionChunk = { text: string; startMs: number; endMs: number };

export type SceneType =
  | "title"
  | "bullets"
  | "code"
  | "diagram"
  | "compare"
  | "stat"
  | "three"
  | "outro"
  | "quote"
  | "story"
  | "image"
  | "timeline"
  | "chart"
  | "ranking"
  | "map"
  | "quiz"
  | "news"
  | "collage"
  | "hook"
  // style scenes (see STYLES.md): the signature scene of one or more video styles
  | "footage"
  | "chat"
  | "tierlist"
  | "versus"
  | "mythfact"
  | "recipe"
  | "terminal"
  | "pixel"
  | "sketch"
  | "swiss"
  | "math"
  | "tactics"
  | "market"
  | "isotype"
  | "comic"
  | "zine"
  | "evidence"
  | "storybook"
  | "papercraft"
  | "popinfo"
  | "novel"
  | "custom";

export type TimelineScene = {
  id: string;
  type: SceneType;
  narration: string;
  visual: Record<string, unknown>;
  audio: string | null; // path relative to public/, e.g. "videos/docker/audio/s01.mp3"
  durationInFrames: number;
  captions: CaptionChunk[]; // times relative to the start of this scene
  speaker?: string | null; // cast id of who says this scene's narration (story videos)
};

/** A character in a story video: how it looks (characters kit) and how it sounds (TTS voice). */
export type CastMember = {
  name?: string; // shown on the name tag / captions, e.g. "Thỏ"
  kind?: string; // rabbit | tortoise | fox | cat | dog | bear | mouse | bird | lion | frog | human | none (narrator)
  color?: string; // main fur / skin / shirt colour
  color2?: string; // second colour (belly, shell, hair…)
  accessory?: string; // hat | bow | glasses | scarf | crown | none
  look?: "real" | "toon"; // real (natural side-view animal, default in cinematic) | toon (round storybook figure)
  hair?: string; // human: short | long | bun | bald
  voice?: string;
  rate?: string;
};

export type Timeline = {
  slug: string;
  title: string;
  fps: number;
  theme?: Partial<Theme>;
  music?: { src: string; volume?: number } | null;
  cast?: Record<string, CastMember>;
  /** look of story scenes: "cinematic" (default: cel-shaded, painterly, film framing, natural animals) or "cute" (flat storybook) */
  storyStyle?: "cute" | "cinematic";
  /** the video's ONE visual style, followed from hook to outro (src/styles/presets.ts, STYLES.md) */
  style?: string | null;
  /** caption look override: box | light | punch | karaoke | paper | cinematic | terminal | hand | comic | pixel | novel | none */
  captionStyle?: string | null;
  /** film effect over the whole video: glitch | vhs | doc | film1930 | grain | none */
  fx?: string | null;
  /** title card for the TikTok cover / YouTube thumbnail only (not shown in the video): tells viewers what the video is about */
  cover?: { kicker?: string; heading: string; subheading?: string };
  scenes: TimelineScene[];
};

export type Theme = {
  bg: string;
  bg2: string;
  fg: string;
  muted: string;
  accent: string;
  accent2: string;
  card: string;
  font: string;
  mono: string;
  /** condensed display font for cinematic titles */
  display: string;
  /** serif font for newspaper clippings */
  serif: string;
  /** tall heavy sans (Anton): punch captions, glitch titles, tier lists */
  impact: string;
  /** pixel / terminal font (VT323) */
  pixel: string;
  /** handwriting (Patrick Hand): marker board, comic bubbles, sticky notes */
  hand: string;
  /** classic display serif (Playfair Display): doc cinema, storybook, quote cinema */
  classic: string;
};

export type VideoProps = { slug: string; timeline?: Timeline | null; hideCaptions?: boolean; /** render only the cover title card (scripts/cover.sh) */ coverOnly?: boolean };
