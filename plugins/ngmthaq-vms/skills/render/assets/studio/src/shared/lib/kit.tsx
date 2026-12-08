// Small shared helpers for the style scenes (src/scenes/*), so each scene stays short.
import { Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { useSceneConfig } from "./anim";
import { phraseFrame, useSceneCaptions } from "./anim";

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Deterministic pseudo-random 0…1 from an integer seed (never use Math.random in a scene). */
export const rng = (i: number) => {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/** 0 → 1 over `len` frames starting at `at`, ease-out. */
export const ramp = (frame: number, at: number, len = 10) =>
  interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

/** 0 → 1.08 → 1 pop (for stamps, stickers, badges). */
export const popIn = (frame: number, at: number, len = 10) =>
  interpolate(frame, [at, at + len * 0.6, at + len], [0, 1.08, 1], clamp);

/**
 * Frame at which each item appears: its `cue` phrase when the narration says it, otherwise spread
 * evenly over the first `portion` of the scene starting at `start`.
 */
export const useAppear = (items: { cue?: string }[], portion = 0.7, start = 6) => {
  const captions = useSceneCaptions();
  const { fps, durationInFrames } = useSceneConfig();
  const span = Math.max(1, durationInFrames * portion - start);
  return items.map((it, i) => {
    const c = it.cue ? phraseFrame(captions, it.cue, fps) : null;
    return c ?? Math.round(start + (span / Math.max(1, items.length)) * i);
  });
};

/** One frame for a single cue phrase (or `fallback` × duration). */
export const useCueAt = (cue: string | undefined, fallback: number) => {
  const captions = useSceneCaptions();
  const { fps, durationInFrames } = useSceneConfig();
  const c = cue ? phraseFrame(captions, cue, fps) : null;
  return c ?? Math.round(durationInFrames * fallback);
};

/** Scene progress 0…1. */
export const useProgress = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useSceneConfig();
  return frame / Math.max(1, durationInFrames - 1);
};

/** public/ path or URL → src for <Img>. */
export const src = (p: string) => (/^(https?:|data:)/.test(p) ? p : staticFile(p.replace(/^\/+/, "")));

/** An image file, or (when `icon` is an emoji/short text) a big glyph — lets scenes take either. */
export const Visual: React.FC<{ image?: string; icon?: string; size: number; style?: React.CSSProperties; fit?: "cover" | "contain" }> = ({
  image, icon, size, style, fit = "contain",
}) =>
  image ? (
    <Img src={src(image)} style={{ width: size, height: size, objectFit: fit, ...style }} />
  ) : icon ? (
    <div style={{ width: size, height: size, fontSize: size * 0.8, lineHeight: 1, display: "flex", alignItems: "center", justifyContent: "center", ...style }}>{icon}</div>
  ) : null;

/** Halftone dot pattern as a CSS background. */
export const halftone = (color: string, cell: number, dot = 0.28) =>
  `radial-gradient(${color} ${Math.round(dot * 100)}%, transparent ${Math.round(dot * 100) + 2}%) 0 0 / ${cell}px ${cell}px`;

/** Film grain that changes every frame (deterministic). Put it last in a scene. */
export const Grain: React.FC<{ opacity?: number; seed?: number }> = ({ opacity = 0.12, seed = 0 }) => {
  const frame = useCurrentFrame();
  const id = `vms-grain-${seed}`;
  return (
    <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity, pointerEvents: "none", mixBlendMode: "overlay" }}>
      <filter id={id}>
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={(frame % 24) + seed} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#${id})`} />
    </svg>
  );
};

/** Paper texture (soft fibres) over a flat colour. */
export const PaperTexture: React.FC<{ opacity?: number; seed?: number; scale?: number }> = ({ opacity = 0.18, seed = 3, scale = 0.035 }) => {
  const id = `vms-paper-${seed}`;
  return (
    <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity, pointerEvents: "none", mixBlendMode: "multiply" }}>
      <filter id={id}>
        <feTurbulence type="fractalNoise" baseFrequency={scale} numOctaves="4" seed={seed} />
        <feColorMatrix type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.38  0 0 0 0 0.3  0 0 0 0.9 0" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#${id})`} />
    </svg>
  );
};

/** Typewriter: the first `n` characters of text, n growing from `at` at `cps` chars per second. */
export const useTyped = (text: string, at: number, cps = 28) => {
  const frame = useCurrentFrame();
  const { fps } = useSceneConfig();
  const n = Math.max(0, Math.floor(((frame - at) / fps) * cps));
  return text.slice(0, Math.min(text.length, n));
};

/** Count a number from 0 to the numeric part of `value` ("$1.2B", "73%", "-12,262 m"), keeping prefix/suffix. */
export const countUp = (value: string | number, k: number) => {
  const s = String(value);
  const m = s.match(/^([^\d-]*)(-?[\d.,]+)(.*)$/);
  if (!m) return s;
  const [, pre, num, post] = m;
  const comma = /,\d{3}/.test(num) && !/\.\d{3}/.test(num);
  const dot = /\.\d{3}/.test(num);
  const clean = Number(num.replace(dot ? /\./g : /,/g, "").replace(",", "."));
  if (!Number.isFinite(clean)) return s;
  const decimals = (num.split(/[.,]/)[1] ?? "").length > 0 && !comma && !dot ? (num.split(/[.,]/)[1] ?? "").length : 0;
  const v = clean * Math.min(1, Math.max(0, k));
  let out = v.toFixed(decimals);
  if (comma || dot) out = Math.round(v).toLocaleString("en-US").replace(/,/g, dot ? "." : ",");
  return `${pre}${out}${post}`;
};
