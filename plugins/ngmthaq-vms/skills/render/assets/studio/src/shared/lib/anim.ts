import { createContext, useContext, useLayoutEffect, useRef } from "react";
import type { CaptionChunk, CastMember } from "../types";
import gsap from "gsap";
import type { AnimationPlaybackControls } from "motion";
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

/** 0 → 1 spring that starts at `delay` frames. */
export const useEnter = (delay = 0, damping = 14) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping } });
};

/** Fade-out over the last `frames` frames of the current Sequence. */
export const useExit = (frames = 8) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useSceneConfig();
  return interpolate(frame, [durationInFrames - frames, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.quad),
  });
};

/**
 * Spread `count` items evenly across the first `portion` of the scene.
 * Returns the frame at which item i should appear.
 */
export const useStagger = (count: number, portion = 0.7, start = 6) => {
  const { durationInFrames } = useSceneConfig();
  const span = Math.max(1, durationInFrames * portion - start);
  return (i: number) => Math.round(start + (span / Math.max(1, count)) * i);
};

/**
 * Drive a GSAP timeline from Remotion's frame clock (deterministic rendering).
 * Never let GSAP run on its own ticker — always seek to frame / fps.
 *
 *   const ref = useRef<HTMLDivElement>(null);
 *   useGsap((tl) => { tl.from(ref.current, { y: 80, opacity: 0, duration: 0.6 }); });
 */
export const useGsap = (build: (tl: gsap.core.Timeline) => void) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  useLayoutEffect(() => {
    const tl = gsap.timeline({ paused: true });
    build(tl);
    tlRef.current = tl;
    return () => {
      tl.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useLayoutEffect(() => {
    tlRef.current?.seek(frame / fps, false);
  }, [frame, fps]);
};

/**
 * Drive a Motion (motion.dev) animation from Remotion's frame clock — the Motion twin of useGsap.
 * `build` creates the animation with Motion's `animate()` (one element or a sequence); the hook
 * pauses it and sets its time to frame / fps on every frame, so renders are deterministic.
 * Never use <motion.*> components, AnimatePresence or whileInView: they run on their own clock.
 *
 *   const box = useRef<HTMLDivElement>(null);
 *   useMotion(() => animate([
 *     [box.current!, { y: [80, 0], opacity: [0, 1] }, { duration: 0.6, ease: "easeOut" }],
 *     [box.current!, { scale: [1, 1.1, 1] }, { duration: 0.4, at: 1.2 }],
 *   ]));
 */
export const useMotion = (build: () => AnimationPlaybackControls) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ctlRef = useRef<AnimationPlaybackControls | null>(null);
  useLayoutEffect(() => {
    const ctl = build();
    ctl.pause();
    ctlRef.current = ctl;
    return () => ctl.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useLayoutEffect(() => {
    if (ctlRef.current) ctlRef.current.time = frame / fps;
  }, [frame, fps]);
};

/**
 * Font size that shrinks for long text so it doesn't wrap into too many lines.
 * `fitChars` = how many characters fit comfortably at `base` size.
 */
export const fitSize = (text: string, base: number, fitChars: number, min = 0.55) =>
  base * Math.max(min, Math.min(1, fitChars / Math.max(1, text.length)));

// ---- Narration-synced timing --------------------------------------------------


export const SceneCaptionsContext = createContext<CaptionChunk[]>([]);

/** Caption chunks (times in ms, relative to scene start) of the current scene. */
export const useSceneCaptions = () => useContext(SceneCaptionsContext);

/**
 * Frame (relative to scene start) at which `word` is spoken in this scene's narration,
 * estimated from caption timings. Use it to make a visual land exactly when the voice
 * says it:   const at = useCue("root");  … interpolate(frame, [at, at + 10], [0, 1])
 * If the word isn't found, returns `fallback` × scene duration.
 * `occurrence` picks the n-th match (0-based) when a word repeats.
 */
export const useCue = (word: string, fallback = 0, occurrence = 0) => {
  const captions = useSceneCaptions();
  const { fps, durationInFrames } = useSceneConfig();
  const needle = word.toLocaleLowerCase();
  let seen = 0;
  for (const c of captions) {
    const hay = c.text.toLocaleLowerCase();
    let idx = hay.indexOf(needle);
    while (idx >= 0) {
      if (seen === occurrence) {
        const frac = idx / Math.max(1, hay.length);
        const ms = c.startMs + frac * (c.endMs - c.startMs);
        return Math.round((ms / 1000) * fps);
      }
      seen++;
      idx = hay.indexOf(needle, idx + 1);
    }
  }
  return Math.round(fallback * durationInFrames);
};

// ---- Scene metadata (story videos) ----------------------------------------------

/**
 * The current scene's own length. Inside <Series.Sequence> Remotion's useVideoConfig() still reports the
 * whole video's durationInFrames here, so App.tsx provides each scene's length through this context.
 */
export const SceneDurationContext = createContext<number | null>(null);

/** useVideoConfig() with durationInFrames = this scene's length. Use it in every scene instead of useVideoConfig. */
export const useSceneConfig = () => {
  const cfg = useVideoConfig();
  const d = useContext(SceneDurationContext);
  return d == null ? cfg : { ...cfg, durationInFrames: d };
};

export type SceneMeta = {
  /** this scene's voice file, relative to public/ (null when silent) */
  audio: string | null;
  /** cast id of who speaks this scene, if any */
  speaker: string | null;
  /** the whole cast of the video (script.json "cast") */
  cast: Record<string, CastMember>;
  /** script.json "storyStyle" */
  storyStyle: "cute" | "cinematic";
};
export const SceneMetaContext = createContext<SceneMeta>({ audio: null, speaker: null, cast: {}, storyStyle: "cinematic" });
export const useSceneMeta = () => useContext(SceneMetaContext);

// ---- Phrase cues (multi-word, across caption chunks) ------------------------------

/** Frame at which `phrase` is spoken, searching the whole scene narration (across caption chunks). */
export const phraseFrame = (captions: CaptionChunk[], phrase: string, fps: number): number | null => {
  if (!phrase) return null;
  let text = "";
  const map: { start: number; startMs: number; endMs: number; len: number }[] = [];
  for (const c of captions) {
    map.push({ start: text.length, startMs: c.startMs, endMs: c.endMs, len: c.text.length });
    text += c.text + " ";
  }
  const norm = (s: string) => s.toLocaleLowerCase().replace(/[.,!?;:"“”'‘’…()]/g, "").replace(/\s+/g, " ");
  const hay = norm(text);
  const needle = norm(phrase).trim();
  // normalising may shift indexes slightly; search in the normalised text and map back proportionally
  const idx = hay.indexOf(needle);
  if (idx < 0) {
    const first = needle.split(" ").slice(0, 2).join(" ");
    const j = first ? hay.indexOf(first) : -1;
    if (j < 0) return null;
    return phraseFrame(captions, first === needle ? "" : first, fps);
  }
  const ratio = text.length / Math.max(1, hay.length);
  const pos = idx * ratio;
  const m = [...map].reverse().find((x) => x.start <= pos) ?? map[0];
  if (!m) return null;
  const frac = Math.min(1, (pos - m.start) / Math.max(1, m.len));
  return Math.round(((m.startMs + frac * (m.endMs - m.startMs)) / 1000) * fps);
};

