import { AbsoluteFill, Easing, getStaticFiles, Img, interpolate, random, spring, staticFile, useCurrentFrame } from "remotion";
import { useSceneConfig } from "../../shared/lib/anim";
import { phraseFrame, useExit, useSceneCaptions } from "../../shared/lib/anim";
import { useLayout, useTheme } from "../../shared/theme";

// Cut-and-paste collage ("hoạt hình cắt dán", explainer-documentary style): a big paper canvas with
// black-and-white cut-out photos (white sticker border + coloured offset outline), condensed tags on
// tape, torn paper sheets, a photo timeline, red marker arrows and circles. The camera flies between
// points of the canvas as the narration reaches each cue; items pop in on their cues.
// Coordinates are fractions of the canvas (0…1). The canvas is `canvas.w` × `canvas.h` frames big.

type Base = {
  /** centre of the item, 0…1 of the canvas */
  x: number;
  y: number;
  /** degrees */
  rotate?: number;
  /** narration phrase at which the item pops in (default: there from the start) */
  cue?: string;
};
export type CollageItem =
  | (Base & {
      type: "photo";
      /** file under public/ — a PNG with a transparent background (cut-out) or any photo */
      src: string;
      /** width, 0…1 of the canvas */
      w: number;
      /** true when the PNG has a transparent background: draws the sticker outline around the shape */
      cutout?: boolean;
      /** offset outline colour (default orange) */
      outline?: string;
      /** keep colour (default: black-and-white, contrasty, grainy) */
      color?: boolean;
      /** big black tag under the photo, and a small white one under that */
      label?: string;
      sub?: string;
    })
  | (Base & {
      type: "tag";
      text: string;
      /** black (default) | white | yellow | red (big red letters on a white strip — the headline) */
      style?: "black" | "white" | "yellow" | "red";
      /** font size multiplier (default 1) */
      size?: number;
    })
  | (Base & { type: "paper"; w: number; h: number; color?: string })
  | (Base & {
      type: "timeline";
      w: number;
      events: { year: string; text: string; src?: string; cue?: string }[];
    })
  | (Base & { type: "text"; text: string; size?: number; color?: string })
  | (Base & { type: "arrow"; to: [number, number]; color?: string })
  | (Base & { type: "circle"; w: number; h: number; color?: string });

export type CollageVisual = {
  /** canvas size in units of the frame's short side (default 1.8 × 2.6) — the same canvas for 9:16 and 16:9 */
  canvas?: { w: number; h: number };
  items: CollageItem[];
  /** camera stops: centre (0…1 of the canvas) and zoom (1 = whole canvas fits); moves at each cue */
  camera?: { x: number; y: number; zoom?: number; cue?: string }[];
  /** paper colour of the canvas */
  paper?: string;
};

const INK = "#161412";
const RED = "#e0442b";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.65, 0, 0.35, 1);

let staticNames: Set<string> | null = null;
const fileExists = (src: string) => {
  if (/^https?:/.test(src)) return true;
  try {
    staticNames ??= new Set(getStaticFiles().map((f) => f.name));
    return staticNames.size === 0 || staticNames.has(src.replace(/^\/+/, ""));
  } catch {
    return true;
  }
};
const srcOf = (src: string) => (/^https?:/.test(src) ? src : staticFile(src.replace(/^\/+/, "")));

/** jagged polygon for torn paper: top and bottom edges torn, sides almost straight */
const torn = (seed: string, depth = 2.2, n = 22) => {
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) pts.push(`${(i / n) * 100}% ${random(`${seed}t${i}`) * depth}%`);
  for (let i = n; i >= 0; i--) pts.push(`${(i / n) * 100}% ${100 - random(`${seed}b${i}`) * depth}%`);
  return `polygon(${pts.join(", ")})`;
};
/** zig-zag ends for tape strips */
const tapeEnds = (seed: string) => {
  const pts: string[] = [];
  const n = 6;
  for (let i = 0; i <= n; i++) pts.push(`${(i % 2) * 3 + random(`${seed}l${i}`) * 2}% ${(i / n) * 100}%`);
  for (let i = n; i >= 0; i--) pts.push(`${100 - (i % 2) * 3 - random(`${seed}r${i}`) * 2}% ${(i / n) * 100}%`);
  return `polygon(${pts.join(", ")})`;
};

/** SVG filters: sticker outline for cut-outs, photocopy look for photos */
const Filters: React.FC<{ id: string; outline: string; px: number }> = ({ id, outline, px }) => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <filter id={`${id}-sticker`} x="-20%" y="-20%" width="140%" height="140%">
      <feMorphology in="SourceAlpha" operator="dilate" radius={px * 1.4} result="white" />
      <feMorphology in="SourceAlpha" operator="dilate" radius={px * 1.9} result="fat" />
      <feOffset in="fat" dx={px * 1.4} dy={px * 0.9} result="fatOff" />
      <feFlood floodColor={outline} result="o" />
      <feComposite in="o" in2="fatOff" operator="in" result="outline" />
      <feFlood floodColor="#ffffff" result="w" />
      <feComposite in="w" in2="white" operator="in" result="whiteBorder" />
      <feMerge>
        <feMergeNode in="outline" />
        <feMergeNode in="whiteBorder" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </svg>
);

const Grain: React.FC<{ seed: number; opacity?: number }> = ({ seed, opacity = 0.35 }) => (
  <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", mixBlendMode: "multiply", opacity, pointerEvents: "none" }}>
    <filter id={`vms-grain-c${seed}`}>
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={seed} />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect width="100%" height="100%" filter={`url(#vms-grain-c${seed})`} />
  </svg>
);

const Tag: React.FC<{ text: string; style?: string; px: number; seed: string }> = ({ text, style = "black", px, seed }) => {
  const t = useTheme();
  const red = style === "red";
  const fs = px * (red ? 9 : 4.4);
  const bg = style === "black" ? INK : style === "yellow" ? "rgba(250,206,40,0.92)" : "rgba(250,249,244,0.95)";
  const fg = style === "black" ? "#ffffff" : red ? RED : INK;
  return (
    <div
      style={{
        display: "inline-block",
        position: "relative",
        background: bg,
        color: fg,
        fontFamily: t.display,
        fontWeight: 700,
        fontSize: fs,
        lineHeight: 1.12,
        letterSpacing: fs * 0.01,
        textTransform: "uppercase",
        whiteSpace: "nowrap",
        padding: red ? `${fs * 0.08}px ${fs * 0.3}px ${fs * 0.04}px` : `${fs * 0.12}px ${fs * 0.45}px ${fs * 0.08}px`,
        clipPath: style === "black" ? undefined : tapeEnds(seed),
        boxShadow: style === "black" ? `${px * 0.4}px ${px * 0.5}px 0 rgba(0,0,0,0.18)` : undefined,
        textShadow: red ? `0 0 ${px * 0.2}px rgba(224,68,43,0.4)` : undefined,
      }}
    >
      {text}
      {style !== "black" ? <Grain seed={(seed.length * 7) % 11} opacity={0.25} /> : null}
    </div>
  );
};

const Photo: React.FC<{ item: Extract<CollageItem, { type: "photo" }>; CW: number; px: number; id: string }> = ({ item, CW, px, id }) => {
  const w = item.w * CW;
  const exists = fileExists(item.src);
  const look = item.color ? "contrast(1.08)" : "grayscale(1) contrast(1.35) brightness(1.05)";
  return (
    <div style={{ position: "relative", width: w }}>
      <Filters id={id} outline={item.outline ?? "#ff6a2b"} px={px} />
      {exists ? (
        item.cutout ? (
          <div style={{ filter: `url(#${id}-sticker) drop-shadow(${px * 0.6}px ${px * 1}px ${px * 1.2}px rgba(0,0,0,0.25))` }}>
            <Img src={srcOf(item.src)} style={{ width: "100%", display: "block", filter: look }} />
          </div>
        ) : (
          <div
            style={{
              background: "#f8f6f0",
              padding: px * 1.2,
              clipPath: torn(id, 1.4),
              filter: `drop-shadow(${px * 0.6}px ${px * 1}px ${px * 1}px rgba(0,0,0,0.25))`,
            }}
          >
            <div style={{ position: "relative" }}>
              <Img src={srcOf(item.src)} style={{ width: "100%", display: "block", filter: look }} />
              {item.color ? null : <Grain seed={(id.length * 3) % 13} opacity={0.3} />}
            </div>
          </div>
        )
      ) : (
        <div
          style={{
            width: "100%",
            aspectRatio: "4 / 5",
            background: "repeating-linear-gradient(45deg, #d8d6d0 0 12px, #cfcdc6 12px 24px)",
            border: `${px * 0.6}px solid #fff`,
            outline: `${px * 0.8}px solid ${item.outline ?? "#ff6a2b"}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#6b6760",
            fontFamily: "monospace",
            fontSize: px * 2.6,
            textAlign: "center",
            padding: px * 2,
          }}
        >
          thiếu ảnh
          <br />
          {item.src}
        </div>
      )}
      {item.label ? (
        <div style={{ position: "absolute", left: "50%", bottom: item.sub ? px * 4 : px * 1, transform: "translateX(-40%) rotate(-3deg)", display: "flex", flexDirection: "column", alignItems: "center", gap: px * 0.8 }}>
          <Tag text={item.label} style="black" px={px * 1.2} seed={`${id}l`} />
          {item.sub ? (
            <div style={{ transform: "rotate(2deg)" }}>
              <Tag text={item.sub} style="white" px={px * 0.75} seed={`${id}s`} />
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};

const Timeline: React.FC<{
  item: Extract<CollageItem, { type: "timeline" }>; CW: number; px: number; id: string; appear: number[]; frame: number; fps: number;
}> = ({ item, CW, px, id, appear, frame, fps }) => {
  const t = useTheme();
  const w = item.w * CW;
  const n = item.events.length;
  const cardW = Math.min(w / Math.max(2, n) * 1.25, px * 34);
  const lineP = interpolate(frame, [appear[0] ?? 0, (appear[n - 1] ?? 0) + 12], [0, 1], clamp);
  return (
    <div style={{ position: "relative", width: w, height: cardW * 2.9 }}>
      <div style={{ position: "absolute", left: 0, top: "50%", height: px * 0.7, width: `${lineP * 100}%`, background: RED, transform: "translateY(-50%)" }} />
      {item.events.map((e, i) => {
        const s = spring({ frame: frame - appear[i], fps, config: { damping: 13 } });
        if (frame < appear[i]) return null;
        const cx = n === 1 ? w / 2 : (w * (i + 0.5)) / n;
        const up = i % 2 === 0;
        const exists = e.src ? fileExists(e.src) : false;
        return (
          <div key={i} style={{ position: "absolute", left: cx, top: "50%" }}>
            <div style={{ position: "absolute", left: -px * 1.3, top: -px * 1.3, width: px * 2.6, height: px * 2.6, borderRadius: "50%", background: "#fff", border: `${px * 0.6}px solid ${INK}`, transform: `scale(${s})` }} />
            <div style={{ position: "absolute", left: -px * 0.25, width: px * 0.5, height: cardW * 0.22 * s, background: INK, ...(up ? { bottom: px * 1.3 } : { top: px * 1.3 }) }} />
            <div
              style={{
                position: "absolute",
                left: -cardW / 2,
                width: cardW,
                ...(up ? { bottom: px * 1.3 + cardW * 0.22 } : { top: px * 1.3 + cardW * 0.22 }),
                transform: `scale(${s}) rotate(${(random(`${id}e${i}`) - 0.5) * 5}deg)`,
                transformOrigin: up ? "50% 100%" : "50% 0%",
                background: "#f8f6f0",
                padding: px * 1.2,
                boxShadow: `${px * 0.4}px ${px * 0.8}px ${px * 1.4}px rgba(0,0,0,0.22)`,
                clipPath: torn(`${id}c${i}`, 1.2, 10),
              }}
            >
              {e.src ? (
                exists ? (
                  <Img src={srcOf(e.src)} style={{ width: "100%", aspectRatio: "4 / 3", objectFit: "cover", display: "block", filter: "grayscale(1) contrast(1.35)" }} />
                ) : (
                  <div style={{ width: "100%", aspectRatio: "4 / 3", background: "#d8d6d0" }} />
                )
              ) : null}
              <div style={{ fontFamily: t.display, fontWeight: 700, fontSize: cardW * 0.28, color: RED, lineHeight: 1.05, marginTop: px * 0.6 }}>{e.year}</div>
              <div style={{ fontFamily: t.font, fontWeight: 700, fontSize: cardW * 0.085, color: INK, lineHeight: 1.25 }}>{e.text}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const CollageScene: React.FC<{ visual: CollageVisual }> = ({ visual }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useSceneConfig();
  const t = useTheme();
  const L = useLayout();
  const captions = useSceneCaptions();
  const exit = useExit(6);
  const W = L.width;
  const H = L.height;
  const canvas = visual.canvas ?? { w: 1.8, h: 2.6 };
  const S = Math.min(W, H);
  const CW = canvas.w * S;
  const CH = canvas.h * S;
  const px = Math.min(W, H) / 100; // design unit inside the canvas
  const paper = visual.paper ?? "#efede7";
  const cueAt = (c?: string) => (c ? phraseFrame(captions, c, fps) : null);

  // ---- camera ----
  // zoom ≤ 1: overview that fits this frame; zoom > 1: same scale in 9:16 and 16:9 (16:9 just sees wider)
  const fitFrame = Math.min(W / CW, H / CH);
  const fitRef = Math.min(S / CW, (S * 16) / 9 / CH);
  const scaleOf = (z: number) => (z <= 1 ? fitFrame * z : Math.max(fitFrame, fitRef * z));
  const stops = (visual.camera && visual.camera.length ? visual.camera : [{ x: 0.5, y: 0.5, zoom: 1 }]).map((c, i) => ({
    ...c,
    zoom: c.zoom ?? 1,
    at: i === 0 ? 0 : cueAt(c.cue) ?? Math.round((durationInFrames * i) / (visual.camera?.length ?? 1)),
  }));
  let cam = stops[0];
  let prev = stops[0];
  let k = 1;
  for (let i = 1; i < stops.length; i++) {
    if (frame >= stops[i].at) {
      prev = stops[i - 1];
      cam = stops[i];
      k = interpolate(frame, [stops[i].at, stops[i].at + 24], [0, 1], { ...clamp, easing: ease });
    }
  }
  if (cam === stops[0]) {
    prev = stops[0];
    k = 1;
  }
  const lerp = (a: number, b: number) => a + (b - a) * k;
  const drift = 1 + interpolate(frame, [0, durationInFrames], [0, 0.04]);
  const scale = lerp(scaleOf(prev.zoom), scaleOf(cam.zoom)) * drift;
  const focusY = L.vertical ? H * 0.42 : H * 0.46; // keep the subject above the captions
  const tx = W / 2 - lerp(prev.x, cam.x) * CW * scale;
  const ty = focusY - lerp(prev.y, cam.y) * CH * scale;

  // timeline events need their own cue frames
  const appearOf = (it: CollageItem) => (it.cue ? cueAt(it.cue) ?? 0 : 0);

  return (
    <AbsoluteFill style={{ background: paper, opacity: exit, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: CW, height: CH, transform: `translate(${tx}px, ${ty}px) scale(${scale})`, transformOrigin: "0 0" }}>
        {/* paper + grid */}
        <div
          style={{
            position: "absolute",
            inset: -CW * 0.5,
            background: `${paper} repeating-linear-gradient(0deg, rgba(0,0,0,0.045) 0 1px, transparent 1px ${px * 3}px), repeating-linear-gradient(90deg, rgba(0,0,0,0.045) 0 1px, transparent 1px ${px * 3}px)`,
            backgroundColor: paper,
          }}
        />
        <div style={{ position: "absolute", inset: -CW * 0.5 }}>
          <Grain seed={1} opacity={0.18} />
        </div>
        {visual.items.map((it, i) => {
          const at = appearOf(it);
          if (frame < at) return null;
          const id = `vms-col-${i}`;
          const s = it.cue ? spring({ frame: frame - at, fps, config: { damping: 12, mass: 0.7 } }) : 1;
          const wob = it.cue ? (1 - s) * (random(`${id}w`) > 0.5 ? 10 : -10) : 0;
          let body: React.ReactNode = null;
          if (it.type === "photo") body = <Photo item={it} CW={CW} px={px} id={id} />;
          else if (it.type === "tag") body = <Tag text={it.text} style={it.style} px={px * (it.size ?? 1)} seed={id} />;
          else if (it.type === "paper")
            body = (
              <div
                style={{
                  width: it.w * CW,
                  height: it.h * CH,
                  background: it.color ?? "#faf9f5",
                  clipPath: torn(id, 1.5, 30),
                  filter: `drop-shadow(${px * 0.4}px ${px * 0.8}px ${px * 1.2}px rgba(0,0,0,0.18))`,
                  position: "relative",
                }}
              >
                <Grain seed={i + 3} opacity={0.15} />
              </div>
            );
          else if (it.type === "text")
            body = (
              <div style={{ fontFamily: t.font, fontWeight: 800, fontSize: px * 5 * (it.size ?? 1), color: it.color ?? INK, whiteSpace: "nowrap" }}>{it.text}</div>
            );
          else if (it.type === "timeline") {
            const appear = it.events.map((e, j) => (e.cue ? cueAt(e.cue) ?? at + 8 + j * 14 : at + 8 + j * 14));
            for (let j = 1; j < appear.length; j++) appear[j] = Math.max(appear[j], appear[j - 1] + 6);
            body = <Timeline item={it} CW={CW} px={px} id={id} appear={appear} frame={frame} fps={fps} />;
          } else if (it.type === "arrow" || it.type === "circle") {
            const color = it.color ?? RED;
            const p = interpolate(frame, [at, at + 16], [0, 1], clamp);
            if (it.type === "arrow") {
              const x1 = it.x * CW, y1 = it.y * CH, x2 = it.to[0] * CW, y2 = it.to[1] * CH;
              const mx = (x1 + x2) / 2 + (y2 - y1) * 0.18, my = (y1 + y2) / 2 - (x2 - x1) * 0.18;
              const a = Math.atan2(y2 - my, x2 - mx);
              const hl = px * 3.5;
              return (
                <svg key={i} style={{ position: "absolute", left: 0, top: 0, width: CW, height: CH, overflow: "visible", pointerEvents: "none" }}>
                  <path d={`M${x1},${y1} Q${mx},${my} ${x2},${y2}`} fill="none" stroke={color} strokeWidth={px * 1.1} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
                  {p > 0.95 ? (
                    <path d={`M${x2 - Math.cos(a - 0.45) * hl},${y2 - Math.sin(a - 0.45) * hl} L${x2},${y2} L${x2 - Math.cos(a + 0.45) * hl},${y2 - Math.sin(a + 0.45) * hl}`} fill="none" stroke={color} strokeWidth={px * 1.1} strokeLinecap="round" strokeLinejoin="round" />
                  ) : null}
                </svg>
              );
            }
            const rw = (it.w * CW) / 2, rh = (it.h * CH) / 2, cx = it.x * CW, cy = it.y * CH;
            return (
              <svg key={i} style={{ position: "absolute", left: 0, top: 0, width: CW, height: CH, overflow: "visible", pointerEvents: "none" }}>
                <path
                  d={`M${cx + rw * 0.1},${cy - rh} C${cx + rw * 1.1},${cy - rh * 1.05} ${cx + rw * 1.08},${cy + rh} ${cx},${cy + rh} C${cx - rw * 1.1},${cy + rh} ${cx - rw * 1.05},${cy - rh} ${cx + rw * 0.25},${cy - rh * 1.08}`}
                  fill="none"
                  stroke={color}
                  strokeWidth={px * 1}
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray={1}
                  strokeDashoffset={1 - p}
                />
              </svg>
            );
          }
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: it.x * CW,
                top: it.y * CH,
                transform: `translate(-50%, -50%) rotate(${(it.rotate ?? 0) + wob}deg) scale(${it.cue ? interpolate(s, [0, 1], [0.6, 1]) : 1})`,
                opacity: it.cue ? Math.min(1, s * 2) : 1,
              }}
            >
              {body}
            </div>
          );
        })}
      </div>
      {/* soft vignette, like a scanned page */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 60%, rgba(60,50,30,0.18) 100%)", pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
