// Shared pieces for the full-frame 3D styles (clay, bio, scale, exploded, …).
import { useThree } from "@react-three/fiber";
import { KeyLight, type LookOpts } from "./look";
import { useSceneConfig } from "../../shared/lib/anim";
import * as THREE from "three";
import { interpolate, useCurrentFrame } from "remotion";
import { countUp, ramp, useAppear } from "../../shared/lib/kit";
import { fitSize } from "../../shared/lib/anim";
import { useLayout, useTheme } from "../../shared/theme";

export type V3 = [number, number, number];
export type Shot = { pos: V3; look: V3; fov?: number };

/** 9:16: the title starts lower (safe area), so the whole 3D picture sits a little lower too. */
const frameShift = (w: number, h: number): [number, number] => (h > w ? [0, -h * 0.045] : [0, 0]);

/** Places the canvas camera from the frame (no useFrame — renders stay deterministic). */
export const Rig: React.FC<{ shot: Shot }> = ({ shot }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  camera.position.set(...shot.pos);
  if (shot.fov) camera.fov = shot.fov;
  camera.lookAt(...shot.look);
  const [dx, dy] = frameShift(size.width, size.height);
  if (dy) camera.setViewOffset(size.width, size.height, dx, dy, size.width, size.height);
  camera.updateProjectionMatrix();
  return null;
};

/** Same camera outside the canvas, to place HTML labels on 3D points. */
export const makeProjector = (shot: Shot, W: number, H: number) => {
  const cam = new THREE.PerspectiveCamera(shot.fov ?? 40, W / H, 0.1, 2000);
  cam.position.set(...shot.pos);
  cam.lookAt(...shot.look);
  cam.updateMatrixWorld(true);
  const [dx, dy] = frameShift(W, H);
  if (dy) cam.setViewOffset(W, H, dx, dy, W, H);
  cam.updateProjectionMatrix();
  return (p: V3) => {
    const v = new THREE.Vector3(...p).project(cam);
    return { x: ((v.x + 1) / 2) * W, y: ((1 - v.y) / 2) * H, visible: v.z < 1 && v.z > -1 };
  };
};

export type Label3D = { text: string; at: V3; cue?: string; sub?: string };

/** Chips pinned on 3D points (projected), popping in at their cue. `side` draws a leader line to a side column. */
export const Labels: React.FC<{ labels: Label3D[]; project: ReturnType<typeof makeProjector>; dark?: boolean; side?: boolean; start?: number; /** 9:16: room kept under the top margin (in units) for the title or a badge; chips stay below it */ headroom?: number; /** the scene has a big number: side chips end above it on 9:16 */ valued?: boolean }> = ({ labels, project, dark, side, start = 12, headroom = 0, valued }) => {
  const t = useTheme();
  const L = useLayout();
  const frame = useCurrentFrame();
  const at = useAppear(labels, 0.6, start);
  // 9:16: chips and side columns stay between the margins
  const colW = L.width * (L.vertical ? 0.26 : 0.28);
  const minY = L.padTop + L.unit * (headroom + 9); // a chip is ≈8 units tall and hangs above its point
  const lowest = Math.max(0, ...labels.map((lb) => project(lb.at)).filter((p) => p.visible).map((p) => p.y));
  const lift = L.vertical && side && valued ? Math.max(0, lowest + L.unit * 5 - (L.height - L.padBottom - L.unit * 17)) : 0;
  return (
    <>
      {labels.map((lb, i) => {
        const p = project(lb.at);
        if (!p.visible) return null;
        const o = ramp(frame, at[i], 8);
        const bg = dark ? "rgba(10,12,20,0.78)" : "rgba(255,255,255,0.92)";
        const fg = dark ? "#fff" : "#1d1b22";
        if (side) {
          const right = p.x < L.width * 0.62;
          const lx = L.vertical ? (right ? L.width - L.padX - colW : L.padX) : right ? L.width * 0.66 : L.width * 0.06;
          return (
            <div key={i} style={{ opacity: o }}>
              <svg width={L.width} height={L.height} style={{ position: "absolute", inset: 0 }}>
                <line x1={p.x} y1={p.y} x2={right ? lx : lx + colW} y2={p.y - lift} stroke={dark ? "#fff" : "#1d1b22"} strokeWidth={2} strokeDasharray={`${L.unit} ${L.unit * 0.6}`} />
                <circle cx={p.x} cy={p.y} r={L.unit * 0.8} fill={t.accent} />
              </svg>
              <div style={{ position: "absolute", left: lx, top: p.y - lift - L.unit * 2.4, width: colW, boxSizing: "border-box", padding: `${L.unit * 0.4}px ${L.unit}px`, borderRadius: L.unit * 0.8, background: bg, fontFamily: t.font, fontWeight: 800, fontSize: L.unit * 3, color: fg, textTransform: "uppercase", letterSpacing: 1 }}>
                {lb.text}
                {lb.sub ? <div style={{ fontWeight: 600, fontSize: L.unit * 2.4, opacity: 0.75, textTransform: "none" }}>{lb.sub}</div> : null}
              </div>
            </div>
          );
        }
        // 9:16: chips of objects at or past the edge wait at the margin; where two would pile up, only the nearest one shows
        const edge = L.padX + L.unit * 6;
        const past = (x: number) => (x < edge ? x - edge : x > L.width - edge ? x - L.width + edge : 0);
        const out = past(p.x);
        const piled = L.vertical && out !== 0 && labels.some((o2, k) => {
          if (k === i) return false;
          const q = project(o2.at);
          const qo = past(q.x);
          return q.visible && qo * out > 0 && Math.abs(qo) < Math.abs(out) && Math.abs(q.y - p.y) < L.unit * 9;
        });
        if (piled) return null;
        const half = (Math.max(lb.text.length * L.unit * 3 * 0.66, (lb.sub ?? "").length * L.unit * 2.3 * 0.62) + L.unit * 2.8) / 2;
        const cx = L.vertical ? Math.min(L.width - L.padX - half, Math.max(L.padX + half, p.x)) : Math.min(L.width * 0.86, Math.max(L.width * 0.14, p.x));
        return (
          <div key={i} style={{ position: "absolute", left: cx, top: L.vertical ? Math.max(minY, p.y) : Math.max(L.unit * 6, p.y), transform: `translate(-50%, -100%) translateY(${-L.unit}px) scale(${o})`, transformOrigin: "50% 100%", background: bg, color: fg, fontFamily: t.font, fontWeight: 800, fontSize: L.unit * 3, padding: `${L.unit * 0.5}px ${L.unit * 1.4}px`, borderRadius: L.unit, whiteSpace: "nowrap", boxShadow: "0 4px 12px rgba(0,0,0,0.25)" }}>
            {lb.text}
            {lb.sub ? <div style={{ fontWeight: 600, fontSize: L.unit * 2.3, opacity: 0.7 }}>{lb.sub}</div> : null}
          </div>
        );
      })}
    </>
  );
};

/** Big title at the top; the text after "\n" (or the last 2 words) in the accent colour. Optional tag pill. */
export const Heading3D: React.FC<{ heading?: string; tag?: string; dark?: boolean }> = ({ heading, tag, dark }) => {
  const t = useTheme();
  const L = useLayout();
  const frame = useCurrentFrame();
  if (!heading) return null;
  const [a, b] = heading.includes("\n") ? heading.split("\n") : [heading.split(" ").slice(0, -2).join(" "), heading.split(" ").slice(-2).join(" ")];
  const size = fitSize(heading, L.unit * (L.vertical ? 8.5 : 6.5), L.vertical ? 22 : 40);
  return (
    <div style={{ position: "absolute", top: L.vertical ? L.padTop : L.unit * 4, left: L.padX * (L.vertical ? 1 : 0.7), right: L.padX * (L.vertical ? 1 : 0.7), fontFamily: t.font, fontWeight: 800, fontSize: size, lineHeight: 1.05, textTransform: "uppercase", color: dark ? "#fff" : "#1d1b22", opacity: ramp(frame, 0, 10), textShadow: dark ? "0 2px 12px rgba(0,0,0,0.5)" : "0 0 18px rgba(255,255,255,0.8)" }}>
      {a ? <div>{a}</div> : null}
      <div style={{ color: t.accent }}>{b}</div>
      {tag ? <div style={{ display: "inline-block", marginTop: L.unit * 1.4, background: dark ? "#fff" : "#1d1b22", color: dark ? "#1d1b22" : "#fff", fontSize: L.unit * 2.6, padding: `${L.unit * 0.4}px ${L.unit * 1.4}px`, borderRadius: L.unit * 2, textTransform: "none", fontWeight: 600 }}>{tag}</div> : null}
    </div>
  );
};

/** Big number that counts up, low in the frame (above captions), with a small label. */
export const BigValue: React.FC<{ value?: string; label?: string; dark?: boolean; at?: number }> = ({ value, label, dark, at = 10 }) => {
  const t = useTheme();
  const L = useLayout();
  const frame = useCurrentFrame();
  if (!value) return null;
  const k = interpolate(frame, [at, at + 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: L.vertical ? L.padX : 0, right: L.vertical ? L.padX : 0, bottom: L.vertical ? L.padBottom : L.unit * 16, textAlign: "center", fontFamily: t.font, color: dark ? "#fff" : "#1d1b22", opacity: ramp(frame, at, 8) }}>
      <div style={{ fontWeight: 800, fontSize: L.unit * (L.vertical ? 13 : 10), lineHeight: 1, textShadow: dark ? `0 0 ${L.unit * 3}px ${t.accent}` : undefined }}>{countUp(value, k)}</div>
      {label ? <div style={{ fontWeight: 800, fontSize: L.unit * 3, letterSpacing: 2, textTransform: "uppercase", opacity: 0.85 }}>{label}</div> : null}
    </div>
  );
};

/** Lighting presets. */
/** Three-point light presets: a shadow-casting key, a soft fill from the sky, a coloured rim from behind. */
export const Lights: React.FC<{ kind: "studio" | "warm" | "night" | "space" | "sun" | "dark"; size?: number; at?: V3 }> = ({ kind, size = 8, at = [0, 0, 0] }) => {
  const off = (p: V3): V3 => [p[0] + at[0], p[1] + at[1], p[2] + at[2]];
  switch (kind) {
    case "night":
      return (
        <>
          <hemisphereLight args={["#5f7cff", "#0a0f2a", 0.5]} />
          <KeyLight target={at} position={off([6, 10, 6])} intensity={0.9} color="#b8c8ff" size={size} />
          <directionalLight position={[-6, 3, -8]} intensity={1.4} color="#ff4fd8" />
        </>
      );
    case "space":
      return (
        <>
          <ambientLight intensity={0.05} />
          <pointLight position={[0, 0, 0]} intensity={400} decay={1.6} color="#fff2c8" />
        </>
      );
    case "dark":
      return (
        <>
          <ambientLight intensity={0.08} />
          <KeyLight target={at} position={off([2, 9, 6])} intensity={2.2} size={size} />
          <directionalLight position={[-6, 3, -4]} intensity={2.4} color="#f0a040" />
          <directionalLight position={[6, 3, -4]} intensity={2.4} color="#f0a040" />
        </>
      );
    case "warm":
    case "sun":
      return (
        <>
          <hemisphereLight args={["#fff4d8", "#b89a7a", 0.7]} />
          <KeyLight target={at} position={off([6, 10, 5])} intensity={kind === "sun" ? 3.2 : 2.6} color={kind === "sun" ? "#ffd08a" : "#fff0d8"} size={size} />
          <directionalLight position={[-6, 4, -6]} intensity={1.1} color={kind === "sun" ? "#8fb8ff" : "#ffd2b0"} />
        </>
      );
    default:
      return (
        <>
          <hemisphereLight args={["#ffffff", "#c9cfdb", 0.7]} />
          <KeyLight target={at} position={off([5, 10, 7])} intensity={2.4} size={size} />
          <directionalLight position={[-6, 4, -5]} intensity={1.2} color="#cfe0ff" />
        </>
      );
  }
};

/** Deterministic noise 0…1 on a 2D lattice (value noise) for terrain. */
export const noise2 = (x: number, z: number) => {
  const h = (i: number, j: number) => {
    const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const xi = Math.floor(x);
  const zi = Math.floor(z);
  const xf = x - xi;
  const zf = z - zi;
  const u = xf * xf * (3 - 2 * xf);
  const v = zf * zf * (3 - 2 * zf);
  const a = h(xi, zi);
  const b = h(xi + 1, zi);
  const c = h(xi, zi + 1);
  const d = h(xi + 1, zi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};

// ---- shape contract --------------------------------------------------------------------------

/** What every full-frame 3D style shape gets each frame. */
export type ShapeProps = { v: any; frame: number; fps: number; dur: number; p: number; W: number; H: number; vertical: boolean };

export type ShapeDef = {
  /** camera for this frame */
  shot: (s: ShapeProps) => Shot;
  /** light preset, or "none" when the World brings its own */
  lights: "studio" | "warm" | "night" | "space" | "sun" | "dark" | "none";
  /** white text over a dark scene */
  dark?: boolean;
  /** render finish: reflections, bloom, AO, shadows, vignette, sky gradient */
  look?: LookOpts;
  /** half-size of the key light's shadow area (default 8), fixed or per frame */
  lightSize?: number | ((s: ShapeProps) => number);
  /** where the key light aims (its shadow area follows), per frame (default origin) */
  lightAt?: (s: ShapeProps) => V3;
  /** fog colour + near/far */
  fog?: [string, number, number];
  World: React.FC<ShapeProps>;
  /** 3D label anchors computed from the visual (merged with visual.labels) */
  labels?: (s: ShapeProps) => Label3D[];
  /** draw labels as a side column with leader lines */
  sideLabels?: boolean;
  /** extra HTML on top (gets a projector for 3D points) */
  Overlay?: React.FC<ShapeProps & { project: ReturnType<typeof makeProjector> }>;
};

/** A canvas texture with centred text (product labels, signs). Deterministic: built once per text. */
export const textTexture = (lines: string[], opts: { w?: number; h?: number; bg?: string; fg?: string; font?: string } = {}) => {
  const w = opts.w ?? 512;
  const h = opts.h ?? 512;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  g.fillStyle = opts.bg ?? "#ffffff";
  g.fillRect(0, 0, w, h);
  g.fillStyle = opts.fg ?? "#111111";
  g.textAlign = "center";
  g.textBaseline = "middle";
  lines.forEach((ln, i) => {
    g.font = i === 0 ? `800 ${h * 0.16}px ${opts.font ?? "sans-serif"}` : `500 ${h * 0.07}px ${opts.font ?? "sans-serif"}`;
    g.fillText(ln, w / 2, h * (0.42 + i * 0.16));
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const easeInOut = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
