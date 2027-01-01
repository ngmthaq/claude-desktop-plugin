import { useAudioData, visualizeAudio } from "@remotion/media-utils";
import { useSceneConfig } from "../../shared/lib/anim";
import { AbsoluteFill, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { useExit, useEnter, fitSize, useSceneCaptions, useSceneMeta } from "../../shared/lib/anim";
import { Backdrop, lightPosition, type TimeOfDay } from "./Backdrop";
import { CelFilter, CinemaOverlay, CinemaTitle } from "./Cinematic";
import { Character, CHARACTER_KINDS, type CharacterKind, type Mood } from "../../shared/characters/Character";
import { Creature, CREATURE_ASPECT, CREATURE_VIEWBOX, hasCreature } from "../../shared/characters/Creatures";
import { useLayout, useTheme } from "../../shared/theme";
import type { CastMember } from "../../shared/types";

export type StoryActor = {
  /** cast id from script.json "cast" (or any name if you give kind inline) */
  id: string;
  /** horizontal position 0 (left edge) … 1 (right edge) */
  x?: number;
  facing?: "left" | "right" | "front";
  mood?: Mood;
  /** idle | walk | jump | bounce | nod | shake | wave | enter | exit | sleep */
  action?: string;
  /** walk: start and end x (0…1) */
  from?: number;
  to?: number;
  /** size multiplier (1 = default) */
  scale?: number;
  /** inline look, overrides the cast entry */
  kind?: CharacterKind;
  /** real (default: natural side-view animal, where one exists) | toon (round storybook character) */
  look?: "real" | "toon";
  color?: string;
  color2?: string;
  accessory?: CastMember["accessory"];
};

export type StoryVisual = {
  /** meadow | forest | village | river | mountain | beach | room | city | castle | desert | sky */
  bg?: string;
  time?: TimeOfDay;
  characters?: StoryActor[];
  /** static | pan | zoom | focus (towards whoever speaks) | push (slow push-in) | dutch (tilted, tense) | low (heroic low angle) | shake */
  camera?: "static" | "pan" | "zoom" | "focus" | "push" | "dutch" | "low" | "shake";
  /** override the video's storyStyle for this shot; shadow (shadow puppets) and rubberhose (1930s cartoon) are video styles */
  style?: "cute" | "cinematic" | "shadow" | "rubberhose";
  /** cinematic colour grade: warm | cool | noir (default by time of day) */
  grade?: "warm" | "cool" | "noir";
  /** big text over the scenery (title card / chapter card) */
  title?: string;
  subtitle?: string;
  /** short line in a speech bubble over the speaker (captions still show the narration) */
  bubble?: string;
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Voice level 0…1 at the current frame, from the scene's audio file. */
const useVoiceLevel = (src: string) => {
  const frame = useCurrentFrame();
  const { fps } = useSceneConfig();
  const data = useAudioData(src);
  if (!data) return 0;
  const bins = visualizeAudio({ fps, frame, audioData: data, numberOfSamples: 32 });
  const avg = bins.slice(0, 10).reduce((a, b) => a + b, 0) / 10;
  return Math.min(1, avg * 5);
};

const WithVoice: React.FC<{ visual: StoryVisual; audio: string }> = ({ visual, audio }) => {
  const level = useVoiceLevel(staticFile(audio));
  return <StoryBody visual={visual} level={level} />;
};

/** No audio (silent preview): flap the mouth while a caption is active. */
const WithoutVoice: React.FC<{ visual: StoryVisual }> = ({ visual }) => {
  const frame = useCurrentFrame();
  const { fps } = useSceneConfig();
  const captions = useSceneCaptions();
  const ms = (frame / fps) * 1000;
  const speaking = captions.some((c) => ms >= c.startMs && ms < c.endMs);
  return <StoryBody visual={visual} level={speaking ? Math.abs(Math.sin(frame * 0.7)) * 0.8 : 0} />;
};

export const StoryScene: React.FC<{ visual: StoryVisual }> = ({ visual }) => {
  const { audio } = useSceneMeta();
  return audio ? <WithVoice visual={visual} audio={audio} /> : <WithoutVoice visual={visual} />;
};

const hash = (s: string) => {
  let h = 0;
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return Math.abs(h);
};

const StoryBody: React.FC<{ visual: StoryVisual; level: number }> = ({ visual, level }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useSceneConfig();
  const t = useTheme();
  const L = useLayout();
  const { speaker, cast, storyStyle } = useSceneMeta();
  const shadow = visual.style === "shadow";
  const rubber = visual.style === "rubberhose";
  const cine = !shadow && !rubber && (visual.style ?? storyStyle) === "cinematic";
  const exit = useExit(6);
  const W = L.width;
  const H = L.height;
  // ground line and character height; cinematic 16:9 lifts the ground above the letterbox bar
  const groundY = L.vertical ? H * 0.66 : cine ? H * 0.74 : H * 0.8;
  // cinematic = wider shot: smaller characters and props, more space around them
  const charH = (L.vertical ? H * 0.27 : cine ? H * 0.4 : H * 0.42) * (cine ? 0.65 : 1);
  const progress = frame / Math.max(1, durationInFrames - 1);
  const camera = visual.camera ?? (cine ? "push" : "static");
  const pan = camera === "pan" ? interpolate(progress, [0, 1], [L.unit * 8, -L.unit * 8]) : 0;
  const time = visual.time ?? "day";
  const light = lightPosition(time, W, groundY, pan);
  const actors = visual.characters ?? [];
  // 9:16: keep standing characters between the side margins through the whole camera move.
  // (Characters that enter or exit still walk in from / out of the frame on purpose.)
  const zoomEnd = camera === "zoom" || camera === "focus" ? (L.vertical ? 1.1 : 1.14) : 1.1;
  const reach = camera === "low" ? 1.22 : camera === "dutch" ? 1.1 * 1.08 : camera === "shake" ? 1.08 : camera === "static" || camera === "pan" ? 1 : zoomEnd;
  const keepIn = (x: number, size: number, real: boolean) => {
    if (!L.vertical) return x;
    const half = real ? size * CREATURE_ASPECT * 0.5 : size * (200 / 260) * 0.4;
    const swing = camera === "pan" ? L.unit * 8 : camera === "dutch" ? size * 0.09 : 0;
    // "focus" zooms around the speaker, who may stand left or right of the middle
    const off = camera === "focus" ? W * 0.2 : 0;
    const lo = (W / 2 + off - (W / 2 + off - L.padX) / reach + half + swing) / W;
    return lo >= 0.5 ? 0.5 : Math.min(1 - lo, Math.max(lo, x));
  };

  // resolve each actor's position this frame
  const placed = actors.map((a, i) => {
    const look = { ...(cast[a.id] ?? {}), ...a } as StoryActor & CastMember;
    const kind = (CHARACTER_KINDS.includes(look.kind as CharacterKind) ? look.kind : "rabbit") as CharacterKind;
    const real = (look.look ?? (cine ? "real" : "toon")) === "real" && hasCreature(kind);
    const size = real
      ? charH * (a.scale ?? 1) * (kind === "tortoise" ? 0.72 : 0.86) * (L.vertical ? 0.9 : 1) // profiles are wide: a little smaller on 9:16
      : charH * (a.scale ?? 1) * (kind === "mouse" || kind === "frog" || kind === "bird" ? 0.8 : kind === "bear" || kind === "lion" ? 1.12 : 1);
    const baseX = keepIn(a.x ?? (actors.length === 1 ? 0.5 : 0.2 + (0.6 * i) / Math.max(1, actors.length - 1)), size, real);
    const action = a.action ?? "idle";
    const seed = hash(a.id);
    let x = baseX;
    let y = 0;
    let rot = 0;
    let walk = 0;
    let wave = 0;
    let squash = 1 + Math.sin((frame + seed) / 14) * 0.012; // breathing
    const off = a.facing === "left" ? 1.25 : -0.25; // which side it enters from / leaves to
    if (action === "walk") {
      // a walk that starts or ends outside 0…1 is an entrance / exit; everything else stays inside
      const stop = (v: number) => (v < 0 || v > 1 ? v : keepIn(v, size, real));
      x = interpolate(progress, [0, 0.85], [stop(a.from ?? baseX - 0.25), stop(a.to ?? baseX)], clamp);
      walk = progress < 0.85 ? frame * 0.35 : 0;
      y = -Math.abs(Math.sin(walk)) * charH * 0.03;
    } else if (action === "enter") {
      const s = spring({ frame: frame - 4, fps, config: { damping: 18 }, durationInFrames: Math.round(durationInFrames * 0.35) });
      x = interpolate(s, [0, 1], [a.from ?? off, baseX]);
      walk = s < 0.98 ? frame * 0.35 : 0;
    } else if (action === "exit") {
      const s = interpolate(progress, [0.55, 1], [0, 1], clamp);
      x = interpolate(s, [0, 1], [baseX, a.to ?? (a.facing === "left" ? -0.25 : 1.25)]);
      walk = s > 0 ? frame * 0.35 : 0;
    } else if (action === "jump") {
      y = -Math.abs(Math.sin(frame * 0.16)) * charH * 0.28;
      squash = 1 + Math.sin(frame * 0.32) * 0.04;
    } else if (action === "bounce") {
      y = -Math.abs(Math.sin(frame * 0.25)) * charH * 0.06;
    } else if (action === "nod") {
      rot = Math.sin(frame * 0.3) * 4;
    } else if (action === "shake") {
      rot = Math.sin(frame * 0.9) * 6;
    } else if (action === "wave") {
      wave = 70 + Math.sin(frame * 0.35) * 30;
    }
    if (rubber && action !== "walk" && action !== "sleep") {
      y += -Math.abs(Math.sin((frame + seed) * 0.26)) * charH * 0.07;
      squash = 1 + Math.sin((frame + seed) * 0.52) * 0.06;
    }
    if (shadow) {
      // puppets sway on their rods
      rot += Math.sin((frame + seed) / 12) * 3;
      y += Math.sin((frame + seed) / 9) * charH * 0.015;
    }
    const isSpeaker = speaker === a.id;
    const blinkCycle = (frame + seed) % (80 + (seed % 40));
    const blink = action === "sleep" ? 1 : blinkCycle < 5 ? 1 - Math.abs(blinkCycle - 2.5) / 2.5 : 0;
    const mood: Mood = action === "sleep" ? "sleepy" : a.mood ?? "neutral";
    // natural animals are drawn in profile: "front" means "turn towards the middle of the frame"
    const facing = real && (a.facing ?? "front") === "front" ? (x > 0.5 ? "left" : "right") : a.facing;
    return { a, look, kind, x, y, rot, walk, wave, squash, isSpeaker, blink, mood, size, real, facing };
  });

  // camera: zoom (centre), focus (towards the speaker), push, dutch, low, shake
  const focusX = placed.find((p) => p.isSpeaker)?.x ?? 0.5;
  const zoom =
    camera === "zoom" || camera === "focus"
      ? interpolate(progress, [0, 1], [1, zoomEnd])
      : camera === "push" || camera === "dutch"
        ? interpolate(progress, [0, 1], [1.02, 1.1])
        : camera === "low"
          ? 1.22
          : camera === "shake"
            ? 1.06
            : 1;
  const originX = camera === "focus" ? focusX * 100 : 50;
  const originY = camera === "low" ? 100 : (groundY / H) * 100;
  const tilt = camera === "dutch" ? interpolate(progress, [0, 1], [-3, -5]) : 0;
  const shakeX = camera === "shake" ? Math.sin(frame * 1.7) * L.unit * 0.8 * (1 - progress * 0.6) : 0;
  const shakeY = camera === "shake" ? Math.cos(frame * 2.3) * L.unit * 0.6 * (1 - progress * 0.6) : 0;
  const enterTitle = useEnter(4);
  const speakerPos = placed.find((p) => p.isSpeaker);
  // where a point of the scenery ends up on screen after the camera move
  const onScreen = (px: number, py: number) => {
    const ox = (originX / 100) * W;
    const oy = (originY / 100) * H;
    const s = zoom * (tilt ? 1.08 : 1);
    const a = (tilt * Math.PI) / 180;
    const dx = (px - ox) * s;
    const dy = (py - oy) * s;
    return { x: ox + dx * Math.cos(a) - dy * Math.sin(a) + shakeX, y: oy + dx * Math.sin(a) + dy * Math.cos(a) + shakeY };
  };
  const bubbleAt = speakerPos ? { x: speakerPos.x * W + pan, y: groundY - speakerPos.size * 1.02 + speakerPos.y } : null;

  return (
    <AbsoluteFill style={{ opacity: exit }}>
      <AbsoluteFill
        style={{
          transform: `translate(${shakeX}px, ${shakeY}px) rotate(${tilt}deg) scale(${zoom * (tilt ? 1.08 : 1)})`,
          transformOrigin: `${originX}% ${originY}%`,
        }}
      >
        {shadow ? (
          <ShadowStage W={W} H={H} groundY={groundY} frame={frame} />
        ) : (
          <Backdrop name={visual.bg} time={visual.time} width={W} height={H} frame={frame} pan={pan} groundY={groundY} paint={cine} propScale={cine ? 0.6 : 1} />
        )}
        {placed.map((p) => {
          const w = p.real ? p.size * CREATURE_ASPECT : (p.size * 200) / 260;
          const left = p.x * W + pan - w / 2;
          const flip = p.facing === "left" ? -1 : 1;
          const sink = p.real ? p.size * (5 / 240) : -p.size * 0.03; // where the feet sit in each drawing
          return (
            <div
              key={p.a.id}
              style={{
                position: "absolute",
                left,
                top: groundY - p.size + p.y + sink,
                width: w,
                height: p.size,
                transformOrigin: "50% 100%",
                transform: `rotate(${p.rot}deg) scaleY(${p.squash}) scaleX(${flip / p.squash ** 0.5})`,
                filter: shadow ? "brightness(0) drop-shadow(0 0 6px rgba(60,20,0,0.6))" : undefined,
              }}
            >
              {shadow ? (
                <>
                  <div style={{ position: "absolute", left: "48%", top: "55%", width: 3, height: H, background: "#000", transform: "rotate(4deg)" }} />
                  <div style={{ position: "absolute", left: "70%", top: "45%", width: 2, height: H, background: "#000", transform: "rotate(-10deg)" }} />
                </>
              ) : null}
              {/* shadow */}
              {shadow ? null : <div
                style={{
                  position: "absolute",
                  left: "15%",
                  width: "70%",
                  bottom: -p.y - p.size * 0.04,
                  height: p.size * 0.06,
                  borderRadius: "50%",
                  background: "rgba(0,0,0,0.18)",
                  transform: `scale(${1 + p.y / p.size})`,
                }}
              />}
              <svg viewBox={p.real ? CREATURE_VIEWBOX : "0 0 200 260"} width={w} height={p.size} style={{ overflow: "visible", position: "absolute", inset: 0 }}>
                {cine ? (
                  <defs>
                    <CelFilter
                      id={`vms-cel-${p.a.id}`}
                      night={time === "night"}
                      light={(() => {
                        // direction from the character towards the light, in the character's own (maybe mirrored) space
                        const cx = p.x * W + pan;
                        const cy = groundY - p.size / 2;
                        const dx = (light[0] - cx) * flip;
                        const dy = light[1] - cy;
                        const d = Math.hypot(dx, dy) || 1;
                        return [dx / d, dy / d];
                      })()}
                    />
                  </defs>
                ) : null}
                <g filter={cine ? `url(#vms-cel-${p.a.id})` : undefined}>
                {p.real ? (
                  <Creature
                    kind={p.kind as "rabbit" | "tortoise"}
                    uid={`vms-cr-${p.a.id}`}
                    color={p.look.color}
                    color2={p.look.color2}
                    accessory={p.look.accessory}
                    mood={p.mood}
                    talk={p.isSpeaker ? level : 0}
                    blink={p.blink}
                    walk={p.walk}
                    time={frame / fps}
                  />
                ) : (
                <Character
                  cinematic={cine}
                  kind={p.kind}
                  color={p.look.color}
                  color2={p.look.color2}
                  hair={p.look.hair as never}
                  accessory={p.look.accessory as never}
                  mood={p.mood}
                  talk={p.isSpeaker ? level : 0}
                  blink={p.blink}
                  look={p.a.facing === "front" ? 0 : 1}
                  wave={p.wave}
                  walk={p.walk}
                />
                )}
                </g>
              </svg>
              {p.a.action === "sleep" ? (
                <div
                  style={{
                    position: "absolute",
                    right: -p.size * 0.1,
                    top: -p.size * 0.05 - ((frame * 1.2) % (p.size * 0.2)),
                    transform: `scaleX(${flip})`,
                    fontFamily: t.font,
                    fontWeight: 800,
                    fontSize: p.size * 0.14,
                    color: "#ffffff",
                    opacity: 0.85,
                  }}
                >
                  z z
                </div>
              ) : null}
            </div>
          );
        })}
        {visual.bubble && bubbleAt && !L.vertical ? (
          <Bubble text={visual.bubble} x={bubbleAt.x} bottom={bubbleAt.y} unit={L.unit} font={t.font} width={W} />
        ) : null}
      </AbsoluteFill>
      {/* 9:16: the bubble follows the speaker but sits outside the camera, so zoom and tilt never push it off */}
      {visual.bubble && bubbleAt && L.vertical ? (
        <Bubble text={visual.bubble} x={onScreen(bubbleAt.x, bubbleAt.y).x} bottom={onScreen(bubbleAt.x, bubbleAt.y).y} unit={L.unit} font={t.font} width={W} margin={L.padX} />
      ) : null}
      {shadow ? <ShadowFront W={W} H={H} unit={L.unit} /> : null}
      {rubber ? <Iris frame={frame} dur={durationInFrames} /> : null}
      {cine ? (
        <CinemaOverlay width={W} height={H} light={light} time={time} groundY={groundY} vertical={L.vertical} grade={visual.grade} />
      ) : null}
      {visual.title && cine ? (
        <AbsoluteFill style={{ justifyContent: L.vertical ? "flex-start" : "center", alignItems: "center", paddingTop: L.vertical ? L.padTop + L.unit * 3 : 0, paddingLeft: L.padX, paddingRight: L.padX }}>
          <CinemaTitle title={visual.title} subtitle={visual.subtitle} unit={L.unit} vertical={L.vertical} display={t.display} body={t.font} />
        </AbsoluteFill>
      ) : visual.title ? (
        <AbsoluteFill
          style={{
            justifyContent: "flex-start",
            alignItems: "center",
            paddingTop: L.vertical ? L.padTop + L.unit : H * 0.1,
            paddingLeft: L.padX,
            paddingRight: L.padX,
            textAlign: "center",
            fontFamily: t.font,
            opacity: enterTitle,
            transform: `translateY(${interpolate(enterTitle, [0, 1], [L.unit * 4, 0])}px)`,
          }}
        >
          <div
            style={{
              fontSize: fitSize(visual.title, L.vertical ? L.unit * 11 : L.unit * 9, L.vertical ? 16 : 26),
              fontWeight: 800,
              lineHeight: 1.1,
              color: "#fff",
              textShadow: "0 6px 0 rgba(0,0,0,0.25), 0 0 30px rgba(0,0,0,0.35)",
              WebkitTextStroke: `${L.unit * 0.6}px #2b2230`,
              paintOrder: "stroke fill",
            }}
          >
            {visual.title}
          </div>
          {visual.subtitle ? (
            <div
              style={{
                marginTop: L.unit * 2,
                fontSize: L.vertical ? L.unit * 5 : L.unit * 4,
                fontWeight: 600,
                color: "#fff",
                background: "rgba(43,34,48,0.55)",
                padding: `${L.unit}px ${L.unit * 2.5}px`,
                borderRadius: L.unit * 2,
              }}
            >
              {visual.subtitle}
            </div>
          ) : null}
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

const Bubble: React.FC<{ text: string; x: number; bottom: number; unit: number; font: string; width: number; /** 9:16: side margin to stay inside */ margin?: number }> = ({
  text, x, bottom, unit, font, width, margin,
}) => {
  const spring = useEnter(6, 12);
  const enter = margin ? Math.min(1, spring) : spring; // 9:16: no overshoot past the margins
  const fs = fitSize(text, unit * 5, 24);
  // with a margin the box hugs its text (estimated, generous), so it can stay close to the speaker
  const maxW = margin ? Math.min(width - margin * 2, text.length * fs * 0.62 + unit * 7) : Math.min(width * 0.8, unit * 70);
  const edge = margin ?? unit * 3;
  const left = Math.max(edge, Math.min(width - maxW - edge, x - maxW / 2));
  const tail = margin ? Math.max(-maxW * 0.28, Math.min(maxW * 0.28, x - left - maxW / 2)) : 0;
  return (
    <div
      style={{
        position: "absolute",
        left,
        width: maxW,
        top: bottom,
        transform: `translateY(-100%) scale(${enter})`,
        transformOrigin: "50% 100%",
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          position: "relative",
          background: "#fff",
          color: "#2b2230",
          fontFamily: font,
          fontWeight: 800,
          fontSize: fs,
          lineHeight: 1.2,
          padding: `${unit * 1.6}px ${unit * 2.6}px`,
          borderRadius: unit * 3,
          border: `${unit * 0.45}px solid #2b2230`,
          textAlign: "center",
          marginBottom: unit * 3,
        }}
      >
        {text}
        <div
          style={{
            position: "absolute",
            left: "50%",
            marginLeft: tail - unit * 1.6,
            bottom: -unit * 2.6,
            width: 0,
            height: 0,
            borderLeft: `${unit * 1.6}px solid transparent`,
            borderRight: `${unit * 1.6}px solid transparent`,
            borderTop: `${unit * 2.6}px solid #2b2230`,
          }}
        />
      </div>
    </div>
  );
};

/** Shadow theatre: a glowing amber cloth screen with a warm hot spot from the lamp behind it. */
const ShadowStage: React.FC<{ W: number; H: number; groundY: number; frame: number }> = ({ W, H, groundY, frame }) => {
  const flick = 0.96 + Math.sin(frame * 0.9) * 0.02 + Math.sin(frame * 2.3) * 0.015;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% ${(groundY / H) * 70}%, #ffd27a ${0}%, #f39a32 35%, #a8480e 70%, #2a0e02 100%)`, filter: `brightness(${flick})` }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.85 }}>
        {/* silhouetted ground line with grass tufts */}
        <path d={`M 0 ${groundY} ${Array.from({ length: 24 }, (_, i) => `L ${(i / 23) * W} ${groundY - ((i * 7) % 5) * 3}`).join(" ")} L ${W} ${H} L 0 ${H} Z`} fill="#140600" />
      </svg>
    </AbsoluteFill>
  );
};

/** Red velvet curtains and a dark proscenium in front of the shadow screen. */
const ShadowFront: React.FC<{ W: number; H: number; unit: number }> = ({ W, H, unit }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {[0, 1].map((side) => (
      <div
        key={side}
        style={{
          position: "absolute", top: 0, bottom: 0, [side ? "right" : "left"]: 0, width: W * 0.12,
          background: "repeating-linear-gradient(90deg, #5a0606 0 18px, #8b1010 18px 34px, #6a0909 34px 48px)",
          boxShadow: `${side ? -1 : 1}px 0 ${unit * 3}px rgba(0,0,0,0.8)`,
          borderRadius: side ? `${W * 0.06}px 0 0 ${W * 0.12}px` : `0 ${W * 0.06}px ${W * 0.12}px 0`,
        }}
      />
    ))}
    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: H * 0.05, background: "repeating-linear-gradient(90deg, #6a0909 0 30px, #8b1010 30px 60px)", boxShadow: "0 6px 14px rgba(0,0,0,0.7)" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,0.7) 100%)" }} />
  </AbsoluteFill>
);

/** 1930s iris: the picture opens from a circle and closes into one. */
const Iris: React.FC<{ frame: number; dur: number }> = ({ frame, dur }) => {
  const open = interpolate(frame, [0, 12], [0, 1], clamp) * interpolate(frame, [dur - 12, dur], [1, 0], clamp);
  if (open >= 1) return null;
  const r = open * 80;
  return <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, transparent ${r}%, #000 ${r + 0.5}%)` }} />;
};
