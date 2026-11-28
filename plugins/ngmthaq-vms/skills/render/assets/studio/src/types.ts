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
  | "custom";

export type TimelineScene = {
  id: string;
  type: SceneType;
  narration: string;
  visual: Record<string, unknown>;
  audio: string | null; // path relative to public/, e.g. "videos/docker/audio/s01.mp3"
  durationInFrames: number;
  captions: CaptionChunk[]; // times relative to the start of this scene
};

export type Timeline = {
  slug: string;
  title: string;
  fps: number;
  theme?: Partial<Theme>;
  music?: { src: string; volume?: number } | null;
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
};

export type VideoProps = { slug: string; timeline?: Timeline | null; hideCaptions?: boolean };
