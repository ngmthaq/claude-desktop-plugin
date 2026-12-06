// Scenery for story videos, drawn in SVG at the video's real size (so it fills 9:16 and 16:9).
// Presets: meadow | forest | village | river | mountain | beach | room | city | castle | desert | sky
// time: day | sunset | night. Clouds drift and water moves with the frame; `pan` (px) shifts the
// layers at different speeds for a little parallax.

import { random } from "remotion";
import { PaintFilter } from "./Cinematic";

export type BackdropName =
  | "meadow" | "forest" | "village" | "river" | "mountain" | "beach"
  | "room" | "city" | "castle" | "desert" | "sky";
export type TimeOfDay = "day" | "sunset" | "night";
export const BACKDROPS: BackdropName[] = [
  "meadow", "forest", "village", "river", "mountain", "beach", "room", "city", "castle", "desert", "sky",
];

const SKY: Record<TimeOfDay, [string, string]> = {
  day: ["#7cc6ff", "#dff3ff"],
  sunset: ["#ff8a65", "#ffd59e"],
  night: ["#0c1235", "#2a2f6b"],
};

/** shade a hex colour for night/sunset */
const tint = (hex: string, time: TimeOfDay) => {
  if (time === "day") return hex;
  const m = hex.replace("#", "").match(/^(..)(..)(..)$/);
  if (!m) return hex;
  const [r, g, b] = [1, 2, 3].map((i) => parseInt(m[i], 16));
  const [kr, kg, kb] = time === "night" ? [0.35, 0.4, 0.65] : [1.0, 0.78, 0.7];
  const h = (v: number) => Math.min(255, Math.round(v)).toString(16).padStart(2, "0");
  return `#${h(r * kr)}${h(g * kg)}${h(b * kb)}`;
};

const INK = "#2b2230";

const Tree: React.FC<{ x: number; y: number; s: number; kind?: "round" | "pine"; time: TimeOfDay; seed: number }> = ({
  x, y, s, kind = "round", time, seed,
}) => {
  const leaf = tint(["#4caf50", "#3e9b4f", "#5cbf60", "#2e8b57"][seed % 4], time);
  const trunk = tint("#7a5230", time);
  if (kind === "pine")
    return (
      <g stroke={INK} strokeWidth={s * 0.03} strokeLinejoin="round">
        <rect x={x - s * 0.06} y={y - s * 0.25} width={s * 0.12} height={s * 0.25} fill={trunk} />
        <path d={`M${x} ${y - s * 1.2} L${x - s * 0.38} ${y - s * 0.22} L${x + s * 0.38} ${y - s * 0.22} Z`} fill={leaf} />
        <path d={`M${x} ${y - s * 1.45} L${x - s * 0.3} ${y - s * 0.7} L${x + s * 0.3} ${y - s * 0.7} Z`} fill={leaf} />
      </g>
    );
  return (
    <g stroke={INK} strokeWidth={s * 0.03}>
      <rect x={x - s * 0.07} y={y - s * 0.45} width={s * 0.14} height={s * 0.45} fill={trunk} />
      <circle cx={x} cy={y - s * 0.75} r={s * 0.4} fill={leaf} />
      <circle cx={x - s * 0.25} cy={y - s * 0.6} r={s * 0.25} fill={leaf} />
      <circle cx={x + s * 0.27} cy={y - s * 0.62} r={s * 0.26} fill={leaf} />
    </g>
  );
};

const House: React.FC<{ x: number; y: number; s: number; time: TimeOfDay; seed: number }> = ({ x, y, s, time, seed }) => {
  const wall = tint(["#ffe2b8", "#f7d0c4", "#e9f1d8", "#fff1d6"][seed % 4], time);
  const roof = tint(["#c4553b", "#8c4a3c", "#b5483a", "#6d5a9e"][seed % 4], time);
  const lit = time === "night" ? "#ffd86b" : tint("#9fd3ff", time);
  return (
    <g stroke={INK} strokeWidth={s * 0.025} strokeLinejoin="round">
      <rect x={x - s * 0.5} y={y - s * 0.6} width={s} height={s * 0.6} fill={wall} />
      <path d={`M${x - s * 0.62} ${y - s * 0.58} L${x} ${y - s * 1.05} L${x + s * 0.62} ${y - s * 0.58} Z`} fill={roof} />
      <rect x={x - s * 0.12} y={y - s * 0.32} width={s * 0.24} height={s * 0.32} fill={tint("#8b5a3c", time)} />
      <rect x={x - s * 0.4} y={y - s * 0.45} width={s * 0.18} height={s * 0.15} fill={lit} />
      <rect x={x + s * 0.22} y={y - s * 0.45} width={s * 0.18} height={s * 0.15} fill={lit} />
    </g>
  );
};

export const Backdrop: React.FC<{
  name?: string;
  time?: TimeOfDay;
  width: number;
  height: number;
  frame: number;
  /** horizontal camera shift in px (parallax) */
  pan?: number;
  /** y of the ground line in px */
  groundY: number;
  /** painterly filter (cinematic story style) */
  paint?: boolean;
  /** size of trees, houses and other props (1 = storybook size; smaller = wider, more distant shot) */
  propScale?: number;
}> = ({ name = "meadow", time = "day", width: W, height: H, frame, pan = 0, groundY: gy, paint, propScale = 1 }) => {
  const bg = (BACKDROPS.includes(name as BackdropName) ? name : "meadow") as BackdropName;
  const [sky1, sky2] = SKY[time];
  const u = Math.min(W, H) / 100;
  const pu = u * propScale; // unit for props
  const far = pan * 0.2;
  const mid = pan * 0.5;
  const near = pan;
  const r = (k: string) => random(`${bg}-${k}`);

  // ----- indoor -----
  if (bg === "room") {
    const wall = tint("#f3e3c8", time);
    return (
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        {paint ? <defs><PaintFilter id="vms-paint-room" scale={u} /></defs> : null}
        <g filter={paint ? "url(#vms-paint-room)" : undefined}>
        <rect width={W} height={gy} fill={wall} />
        <g opacity={0.25} stroke={tint("#d8c19c", time)} strokeWidth={u * 0.6}>
          {Array.from({ length: Math.ceil(W / (u * 8)) + 2 }).map((_, i) => (
            <line key={i} x1={i * u * 8 + (mid % (u * 8))} y1={0} x2={i * u * 8 + (mid % (u * 8))} y2={gy} />
          ))}
        </g>
        <rect y={gy} width={W} height={H - gy} fill={tint("#b07a4f", time)} />
        <g transform={`translate(${mid},0)`}>
          {/* window */}
          <rect x={W * 0.12} y={gy * 0.25} width={W * 0.28} height={gy * 0.35} fill={time === "night" ? "#1c2350" : "#bfe6ff"} stroke={INK} strokeWidth={u * 0.8} />
          <line x1={W * 0.26} y1={gy * 0.25} x2={W * 0.26} y2={gy * 0.6} stroke={INK} strokeWidth={u * 0.6} />
          <line x1={W * 0.12} y1={gy * 0.425} x2={W * 0.4} y2={gy * 0.425} stroke={INK} strokeWidth={u * 0.6} />
          {time === "night" ? <circle cx={W * 0.33} cy={gy * 0.33} r={u * 2.5} fill="#fff6c8" /> : null}
          {/* picture */}
          <rect x={W * 0.62} y={gy * 0.3} width={W * 0.18} height={gy * 0.2} fill={tint("#ffd6a5", time)} stroke={INK} strokeWidth={u * 0.8} />
          <path d={`M${W * 0.63} ${gy * 0.49} L${W * 0.68} ${gy * 0.4} L${W * 0.72} ${gy * 0.46} L${W * 0.75} ${gy * 0.42} L${W * 0.79} ${gy * 0.49} Z`} fill={tint("#6fbf73", time)} />
          {/* lamp light */}
          {time === "night" ? <circle cx={W * 0.5} cy={gy * 0.05} r={W * 0.5} fill="#ffd86b" opacity={0.08} /> : null}
        </g>
        <rect y={gy - u * 1.2} width={W} height={u * 1.2} fill={tint("#8a5a3b", time)} />
        </g>
      </svg>
    );
  }

  const clouds = Array.from({ length: 4 }).map((_, i) => {
    const speed = 0.15 + r(`cs${i}`) * 0.25;
    const x = ((r(`cx${i}`) * (W + 400) + frame * speed * u * 0.3 + far) % (W + 400)) - 200;
    const y = gy * (0.08 + r(`cy${i}`) * 0.3);
    const s = u * (7 + r(`cz${i}`) * 6);
    return (
      <g key={i} fill={time === "night" ? "#3a4180" : "#ffffff"} opacity={time === "night" ? 0.5 : 0.9}>
        <ellipse cx={x} cy={y} rx={s * 1.6} ry={s * 0.7} />
        <ellipse cx={x - s * 0.7} cy={y + s * 0.1} rx={s} ry={s * 0.6} />
        <ellipse cx={x + s * 0.6} cy={y - s * 0.3} rx={s * 0.9} ry={s * 0.75} />
      </g>
    );
  });

  const stars =
    time === "night"
      ? Array.from({ length: 40 }).map((_, i) => (
          <circle
            key={i}
            cx={r(`sx${i}`) * W}
            cy={r(`sy${i}`) * gy * 0.75}
            r={u * (0.15 + r(`sr${i}`) * 0.3)}
            fill="#fff"
            opacity={0.5 + 0.5 * Math.sin(frame / 12 + i)}
          />
        ))
      : null;

  const sun =
    time === "night" ? (
      <g>
        <circle cx={W * 0.78 + far} cy={gy * 0.2} r={u * 6} fill="#fff6c8" />
        <circle cx={W * 0.78 + far + u * 2.5} cy={gy * 0.2 - u * 1.5} r={u * 5.2} fill={sky1} />
      </g>
    ) : (
      <g>
        <circle cx={W * 0.78 + far} cy={gy * (time === "sunset" ? 0.62 : 0.2)} r={u * 11} fill={time === "sunset" ? "#ffb36b" : "#fff2a8"} opacity={0.4} />
        <circle cx={W * 0.78 + far} cy={gy * (time === "sunset" ? 0.62 : 0.2)} r={u * 7} fill={time === "sunset" ? "#ff7a45" : "#ffd23f"} />
      </g>
    );

  const hills = (color: string, y: number, amp: number, shift: number, key: string) => {
    const pts: string[] = [];
    const n = 8;
    for (let i = 0; i <= n; i++) {
      const x = (i / n) * (W + 400) - 200 + (shift % 400);
      pts.push(`${x},${y - amp * (0.5 + 0.5 * Math.sin(i * 1.7 + r(key) * 6))}`);
    }
    return <polygon points={`-400,${H} ${pts.join(" ")} ${W + 400},${H}`} fill={tint(color, time)} />;
  };

  let layers: React.ReactNode = null;
  let ground = tint("#7ccf6e", time);

  switch (bg) {
    case "forest":
      ground = tint("#5aa95a", time);
      layers = (
        <>
          {hills("#8fd48a", gy - u * 4, u * 10, far, "h1")}
          <g transform={`translate(${mid},0)`}>
            {Array.from({ length: 9 }).map((_, i) => (
              <Tree key={i} x={(i / 8) * W * 1.2 - W * 0.1} y={gy - u * 1} s={pu * (16 + r(`t${i}`) * 8)} kind="pine" time={time} seed={i} />
            ))}
          </g>
        </>
      );
      break;
    case "village":
      layers = (
        <>
          {hills("#9fdc8f", gy - u * 3, u * 9, far, "h1")}
          <g transform={`translate(${mid},0)`}>
            <House x={W * 0.15} y={gy} s={pu * 20} time={time} seed={0} />
            <Tree x={W * 0.38} y={gy} s={pu * 18} time={time} seed={1} />
            <House x={W * 0.62} y={gy} s={pu * 24} time={time} seed={2} />
            <Tree x={W * 0.9} y={gy} s={pu * 20} time={time} seed={3} />
          </g>
        </>
      );
      break;
    case "river":
      layers = (
        <>
          {hills("#9fdc8f", gy - u * 6, u * 8, far, "h1")}
          <g transform={`translate(${mid},0)`}>
            <Tree x={W * 0.1} y={gy - u * 5} s={pu * 14} time={time} seed={1} />
            <Tree x={W * 0.85} y={gy - u * 5} s={pu * 16} time={time} seed={2} />
          </g>
          <rect x={0} y={gy - u * 5} width={W} height={u * 5} fill={tint("#4fb3e8", time)} />
          <g stroke="#ffffff" strokeWidth={u * 0.4} opacity={0.6} strokeLinecap="round">
            {Array.from({ length: 10 }).map((_, i) => {
              const x = ((i * W) / 6 + frame * u * 0.4) % (W + u * 10);
              return <line key={i} x1={x} y1={gy - u * (1.5 + (i % 3) * 1.2)} x2={x + u * 4} y2={gy - u * (1.5 + (i % 3) * 1.2)} />;
            })}
          </g>
        </>
      );
      break;
    case "mountain":
      layers = (
        <>
          <g transform={`translate(${far},0)`}>
            {[0.15, 0.5, 0.85].map((fx, i) => {
              const x = W * fx;
              const h = gy * (0.45 + r(`m${i}`) * 0.2);
              const w = W * 0.35;
              return (
                <g key={i}>
                  <path d={`M${x - w} ${gy} L${x} ${gy - h} L${x + w} ${gy} Z`} fill={tint(["#8a94b8", "#7480a8", "#97a3c6"][i], time)} />
                  <path d={`M${x - w * 0.22} ${gy - h * 0.78} L${x} ${gy - h} L${x + w * 0.22} ${gy - h * 0.78} L${x + w * 0.08} ${gy - h * 0.72} L${x - w * 0.06} ${gy - h * 0.8} Z`} fill="#f4f7ff" />
                </g>
              );
            })}
          </g>
          {hills("#86cf7a", gy, u * 6, mid, "h2")}
        </>
      );
      break;
    case "beach":
      ground = tint("#f3d9a0", time);
      layers = (
        <>
          <rect x={0} y={gy - gy * 0.28} width={W} height={gy * 0.28} fill={tint("#3fa7d6", time)} />
          <g stroke="#ffffff" strokeWidth={u * 0.4} opacity={0.5}>
            {Array.from({ length: 8 }).map((_, i) => {
              const x = ((i * W) / 5 - frame * u * 0.25) % (W + u * 10);
              const xx = x < -u * 10 ? x + W + u * 10 : x;
              return <line key={i} x1={xx} y1={gy - gy * (0.06 + (i % 4) * 0.05)} x2={xx + u * 5} y2={gy - gy * (0.06 + (i % 4) * 0.05)} />;
            })}
          </g>
          <g transform={`translate(${mid},0)`}>
            <path d={`M${W * 0.85} ${gy} C${W * 0.84} ${gy - pu * 15} ${W * 0.86} ${gy - pu * 25} ${W * 0.88} ${gy - pu * 30}`} stroke={tint("#8b5a3c", time)} strokeWidth={pu * 2} fill="none" />
            {[0, 1, 2, 3, 4].map((i) => (
              <ellipse key={i} cx={W * 0.88 + Math.cos(i * 1.25) * pu * 7} cy={gy - pu * 30 + Math.sin(i * 1.25) * pu * 2} rx={pu * 8} ry={pu * 2.2} fill={tint("#3e9b4f", time)} transform={`rotate(${i * 72 - 30} ${W * 0.88} ${gy - pu * 30})`} />
            ))}
          </g>
        </>
      );
      break;
    case "city":
      ground = tint("#8d93a3", time);
      layers = (
        <g transform={`translate(${far},0)`}>
          {Array.from({ length: 10 }).map((_, i) => {
            const bw = W / 8;
            const bh = gy * (0.3 + r(`b${i}`) * 0.45);
            const x = i * bw * 0.95 - bw * 0.5;
            return (
              <g key={i}>
                <rect x={x} y={gy - bh} width={bw * 0.9} height={bh} fill={tint(["#5b6aa0", "#6f7cb3", "#4b5a8c"][i % 3], time)} />
                {Array.from({ length: Math.floor(bh / (u * 6)) }).map((_, j) => (
                  <g key={j} fill={time === "night" && r(`w${i}-${j}`) > 0.4 ? "#ffd86b" : tint("#cfe3ff", time)} opacity={0.9}>
                    <rect x={x + bw * 0.15} y={gy - bh + u * 2 + j * u * 6} width={bw * 0.2} height={u * 3} />
                    <rect x={x + bw * 0.55} y={gy - bh + u * 2 + j * u * 6} width={bw * 0.2} height={u * 3} />
                  </g>
                ))}
              </g>
            );
          })}
        </g>
      );
      break;
    case "castle":
      layers = (
        <>
          {hills("#9fdc8f", gy - u * 2, u * 8, far, "h1")}
          <g transform={`translate(${mid},0)`} stroke={INK} strokeWidth={u * 0.4}>
            {(() => {
              const cx = W * 0.5;
              const s = Math.min(W, gy) * 0.5 * propScale;
              const stone = tint("#c9c3d6", time);
              const roof = tint("#7a5cc7", time);
              const tower = (x: number, h: number, key: string) => (
                <g key={key}>
                  <rect x={x - s * 0.1} y={gy - h} width={s * 0.2} height={h} fill={stone} />
                  <path d={`M${x - s * 0.13} ${gy - h} L${x} ${gy - h - s * 0.22} L${x + s * 0.13} ${gy - h} Z`} fill={roof} />
                </g>
              );
              return (
                <>
                  <rect x={cx - s * 0.45} y={gy - s * 0.5} width={s * 0.9} height={s * 0.5} fill={stone} />
                  {tower(cx - s * 0.45, s * 0.75, "a")}
                  {tower(cx + s * 0.45, s * 0.75, "b")}
                  {tower(cx, s * 0.95, "c")}
                  <path d={`M${cx - s * 0.1} ${gy} L${cx - s * 0.1} ${gy - s * 0.18} Q${cx} ${gy - s * 0.3} ${cx + s * 0.1} ${gy - s * 0.18} L${cx + s * 0.1} ${gy} Z`} fill={tint("#6b4a32", time)} />
                </>
              );
            })()}
          </g>
        </>
      );
      break;
    case "desert":
      ground = tint("#e9c27a", time);
      layers = (
        <>
          {hills("#f0cf8a", gy - u * 2, u * 9, far, "d1")}
          <g transform={`translate(${mid},0)`} fill={tint("#4f9a55", time)} stroke={INK} strokeWidth={u * 0.35}>
            {[0.2, 0.8].map((fx, i) => {
              const x = W * fx;
              const h = pu * (18 + i * 4);
              return (
                <g key={i}>
                  <rect x={x - pu * 2} y={gy - h} width={pu * 4} height={h} rx={pu * 2} />
                  <rect x={x - pu * 7} y={gy - h * 0.7} width={pu * 3} height={h * 0.35} rx={pu * 1.5} />
                  <rect x={x + pu * 4} y={gy - h * 0.8} width={pu * 3} height={h * 0.3} rx={pu * 1.5} />
                </g>
              );
            })}
          </g>
        </>
      );
      break;
    case "sky":
      layers = null;
      break;
    default: // meadow
      layers = (
        <>
          {hills("#a6e39a", gy - u * 4, u * 10, far, "h1")}
          {hills("#8fd685", gy - u * 1, u * 6, mid, "h2")}
          <g transform={`translate(${mid},0)`}>
            <Tree x={W * 0.08} y={gy} s={pu * 18} time={time} seed={0} />
            <Tree x={W * 0.92} y={gy} s={pu * 22} time={time} seed={2} />
          </g>
        </>
      );
  }

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="vms-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky1} />
          <stop offset="1" stopColor={sky2} />
        </linearGradient>
        {paint ? <PaintFilter id="vms-paint" scale={u} /> : null}
      </defs>
      <g filter={paint ? "url(#vms-paint)" : undefined}>
      <rect width={W} height={H} fill="url(#vms-sky)" />
      {stars}
      {sun}
      {clouds}
      {layers}
      {bg === "sky" ? null : (
        <>
          <rect x={0} y={gy} width={W} height={H - gy} fill={ground} />
          <rect x={0} y={gy} width={W} height={(H - gy) * 0.12} fill="#ffffff" opacity={0.08} />
          {/* foreground: grass tufts, flowers / stones — gives the empty ground some depth */}
          <g transform={`translate(${near * 1.3},0)`}>
            {Array.from({ length: 16 }).map((_, i) => {
              const x = r(`gx${i}`) * (W + u * 20) - u * 10;
              const y = gy + (H - gy) * (0.12 + r(`gy${i}`) * 0.75);
              const s = u * (1.4 + r(`gs${i}`) * 1.6) * (0.6 + (y - gy) / (H - gy));
              const sand = bg === "beach" || bg === "desert" || bg === "city";
              if (sand)
                return <ellipse key={i} cx={x} cy={y} rx={s * 1.4} ry={s * 0.6} fill={tint(bg === "city" ? "#6f7585" : "#d9b06a", time)} opacity={0.7} />;
              const grass = tint("#3f9c4a", time);
              const flower = ["#ff6b8b", "#ffd23f", "#ffffff", "#b388ff"][i % 4];
              return (
                <g key={i}>
                  <path d={`M${x - s} ${y} Q${x - s * 0.8} ${y - s * 1.6} ${x - s * 0.2} ${y - s * 2.2} M${x} ${y} Q${x} ${y - s * 1.8} ${x + s * 0.3} ${y - s * 2.6} M${x + s} ${y} Q${x + s * 0.8} ${y - s * 1.5} ${x + s * 0.4} ${y - s * 2}`} stroke={grass} strokeWidth={s * 0.35} fill="none" strokeLinecap="round" />
                  {i % 3 === 0 ? <circle cx={x + s * 0.3} cy={y - s * 2.6} r={s * 0.55} fill={time === "night" ? tint(flower, time) : flower} /> : null}
                </g>
              );
            })}
          </g>
        </>
      )}
      </g>
    </svg>
  );
};

/** Where the sun / moon sits (px), for lighting the characters. Mirrors the drawing above. */
export const lightPosition = (time: TimeOfDay, W: number, groundY: number, pan = 0): [number, number] => [
  W * 0.78 + pan * 0.2,
  groundY * (time === "sunset" ? 0.62 : 0.2),
];
