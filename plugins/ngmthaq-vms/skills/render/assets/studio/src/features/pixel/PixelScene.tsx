import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { useSceneConfig } from "../../shared/lib/anim";
import { useExit } from "../../shared/lib/anim";
import { clamp, rng, useAppear } from "../../shared/lib/kit";
import { useLayout, useTheme } from "../../shared/theme";

export type PixelVisual = {
  /** facts shown one by one in a pixel dialogue box (≤ 3 per scene); the hero jumps for a coin at each */
  facts?: { text: string; cue?: string }[];
  /** big pixel title in the sky (e.g. "LEVEL 2: GPU") */
  title?: string;
  /** HUD numbers; score grows with every coin */
  score?: number;
  lives?: number;
  /** grass (default) | desert | snow | night */
  world?: "grass" | "desert" | "snow" | "night";
  /** hero hat / scarf colour */
  hero?: string;
};

// An original little explorer, 10×12 pixels. Letters map to colours below.
const HERO = [
  "...HHHH...",
  "..HHHHHH..",
  "..SSKSKS..",
  "..SSSSSS..",
  "...SSSS...",
  "..CCCCCC..",
  ".SCCRCCCS.",
  ".SCCRCCCS.",
  "..BBBBBB..",
  "..BB..BB..",
  "..BB..BB..",
  ".DDD..DDD.",
];
const HERO_RUN = [
  "...HHHH...",
  "..HHHHHH..",
  "..SSKSKS..",
  "..SSSSSS..",
  "...SSSS...",
  "..CCCCCC..",
  ".SCCRCCCS.",
  "..CCRCCS..",
  "..BBBBBB..",
  ".BB...BB..",
  "BB.....BB.",
  "DD.....DD.",
];
const COIN = ["..YYYY..", ".YYWYYY.", "YYWYYYYY", "YYWYYYYY", "YYWYYYYY", "YYYYYYYY", ".YYYYYY.", "..YYYY.."];

const WORLDS = {
  grass: { sky: "#5c94fc", top: "#58c43a", dirt: "#b86b2e", dark: "#8a4a1c", bush: "#3fa82a" },
  desert: { sky: "#f8b878", top: "#f0d080", dirt: "#c8883a", dark: "#9a6020", bush: "#6aa84f" },
  snow: { sky: "#9cc8ff", top: "#ffffff", dirt: "#7d8fa8", dark: "#5b6b82", bush: "#2f7d5a" },
  night: { sky: "#101838", top: "#3a8a4a", dirt: "#5a3a2a", dark: "#3a2418", bush: "#245a30" },
};

const Sprite: React.FC<{ map: string[]; px: number; colors: Record<string, string>; x: number; y: number; flip?: boolean }> = ({ map, px, colors, x, y, flip }) => (
  <g transform={`translate(${Math.round(x)},${Math.round(y)})${flip ? ` scale(-1,1) translate(${-map[0].length * px},0)` : ""}`}>
    {map.flatMap((row, j) => [...row].map((c, i) => (colors[c] ? <rect key={`${i}-${j}`} x={i * px} y={j * px} width={px + 0.5} height={px + 0.5} fill={colors[c]} /> : null)))}
  </g>
);

/** 8-bit side-scroller: the hero runs, jumps for coins; facts appear in a pixel dialogue box. */
export const PixelScene: React.FC<{ visual: PixelVisual }> = ({ visual }) => {
  const t = useTheme();
  const L = useLayout();
  const frame = useCurrentFrame();
  const { fps } = useSceneConfig();
  const exit = useExit();
  const facts = (visual.facts ?? []).slice(0, 4);
  const at = useAppear(facts, 0.75, 10);
  const W = WORLDS[visual.world ?? "grass"];
  const px = Math.max(3, Math.round(L.unit * 1.1));
  const tile = px * 8;
  const groundY = Math.round((L.vertical ? L.height * 0.62 : L.height * 0.74) / tile) * tile;
  const speed = px * 0.9;
  const scroll = frame * speed;
  // the hero jumps when a fact lands and every ~2 s
  const jumps = [...at, ...Array.from({ length: 30 }, (_, i) => Math.round(fps * 1.0 + i * fps * 2))];
  const j = jumps.map((s) => frame - s).filter((d) => d >= 0 && d < 20).sort((a, b) => a - b)[0];
  const jumpH = j != null ? Math.sin((j / 20) * Math.PI) * tile * 2.4 : 0;
  const coins = jumps.filter((s) => frame >= s + 10).length;
  const score = (visual.score ?? 2400) + coins * 100;
  const heroX = L.width * 0.3;
  const heroY = groundY - HERO.length * px - jumpH;
  const heroColors = { H: visual.hero ?? "#2fb35a", S: "#f5c69a", K: "#222", C: visual.hero ?? "#2fb35a", R: "#ffd23f", B: "#3050c8", D: "#5a2e10" };
  const current = facts.map((_, i) => i).filter((i) => frame >= at[i]).at(-1);
  const cols = Math.ceil(L.width / tile) + 2;
  const font = t.pixel;
  const side = L.vertical ? L.padX : L.unit * 5;

  return (
    <AbsoluteFill style={{ opacity: exit, background: W.sky, fontFamily: font, color: "#fff" }}>
      <svg width={L.width} height={L.height} style={{ position: "absolute", inset: 0, shapeRendering: "crispEdges" }}>
        {/* hills */}
        {Array.from({ length: 6 }).map((_, i) => {
          const hx = ((i * L.width * 0.45 - scroll * 0.4) % (L.width * 2.7) + L.width * 2.7) % (L.width * 2.7) - L.width * 0.4;
          const hr = tile * (2 + rng(i) * 2);
          return <path key={i} d={`M ${hx - hr} ${groundY} L ${hx} ${groundY - hr} L ${hx + hr} ${groundY} Z`} fill={W.bush} opacity={0.55} />;
        })}
        {/* floating blocks with coins */}
        {Array.from({ length: 8 }).map((_, i) => {
          const bx = ((i * tile * 7 + tile * 4 - scroll) % (tile * 56) + tile * 56) % (tile * 56) - tile * 2;
          const by = groundY - tile * (3.5 + (i % 2));
          return (
            <g key={i}>
              {[0, 1, 2].map((k) => (
                <rect key={k} x={bx + k * tile} y={by} width={tile - 1} height={tile - 1} fill={k === 1 ? t.accent : W.dirt} stroke={W.dark} strokeWidth={px * 0.6} />
              ))}
              <text x={bx + tile * 1.5} y={by + tile * 0.78} textAnchor="middle" fontSize={tile * 0.8} fill={W.dark} fontFamily={font}>?</text>
            </g>
          );
        })}
        {/* ground */}
        {Array.from({ length: cols }).map((_, i) => {
          const gx = i * tile - (scroll % tile);
          return (
            <g key={i}>
              <rect x={gx} y={groundY} width={tile} height={px * 2} fill={W.top} />
              <rect x={gx} y={groundY + px * 2} width={tile} height={L.height - groundY} fill={W.dirt} />
              <rect x={gx} y={groundY + px * 2} width={px} height={L.height - groundY} fill={W.dark} opacity={0.5} />
              <rect x={gx + px * 3} y={groundY + px * 5} width={px} height={px} fill={W.dark} />
            </g>
          );
        })}
        {/* coins that pop out of each jump */}
        {jumps.map((s, i) => {
          const d = frame - s - 6;
          if (d < 0 || d > 22) return null;
          return <Sprite key={i} map={COIN} px={px * 0.8} colors={{ Y: "#ffd23f", W: "#fff6c0" }} x={heroX + px} y={heroY - tile * 1.2 - d * px * 0.8} />;
        })}
        <Sprite map={jumpH > 0 ? HERO : Math.floor(frame / 5) % 2 ? HERO_RUN : HERO} px={px} colors={heroColors} x={heroX} y={heroY} />
      </svg>
      {/* HUD */}
      <div style={{ position: "absolute", top: L.vertical ? L.padTop : L.unit * 3, left: side, right: side, display: "flex", justifyContent: "space-between", fontSize: L.unit * 5, textShadow: "3px 3px 0 #000" }}>
        <span>{"♥".repeat(visual.lives ?? 3)}</span>
        <span>✦ ×{String(coins).padStart(2, "0")}</span>
        <span>SCORE {score}</span>
      </div>
      {visual.title ? (
        <div style={{ position: "absolute", top: L.vertical ? L.padTop + L.unit * 7 : L.unit * 11, left: L.vertical ? side : 0, right: L.vertical ? side : 0, textAlign: "center", fontSize: L.unit * (L.vertical ? 10 : 8), lineHeight: 1, textShadow: "5px 5px 0 #000", color: t.accent }}>
          {visual.title}
        </div>
      ) : null}
      {current != null ? (
        <div style={{ position: "absolute", left: L.vertical ? side + px : side, right: L.vertical ? side + px : side, top: L.vertical ? L.padTop + L.unit * 20 : L.unit * 22, background: "#000", border: `${px}px solid #fff`, boxShadow: `0 0 0 ${px}px #000`, padding: `${L.unit * 2}px ${L.unit * 3}px`, fontSize: L.unit * (L.vertical ? 6 : 4.6), lineHeight: 1.05 }}>
          {facts[current].text.slice(0, Math.floor(((frame - at[current]) / fps) * 40))}
          <span style={{ opacity: interpolate(frame % 20, [0, 10, 20], [1, 0, 1], clamp) }}> ▼</span>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
