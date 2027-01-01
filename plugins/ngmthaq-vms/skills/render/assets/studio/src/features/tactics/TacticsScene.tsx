import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { useSceneConfig } from "../../shared/lib/anim";
import { fitSize, useExit } from "../../shared/lib/anim";
import { clamp, popIn, ramp, useAppear, useCueAt } from "../../shared/lib/kit";
import { useLayout, useTheme } from "../../shared/theme";

export type TacticsPlayer = {
  team: "red" | "blue";
  /** position on the pitch: x 0 (left touchline) … 1, y 0 (top goal) … 1 (bottom goal) */
  x: number;
  y: number;
  n?: number | string;
  /** where this player runs to (dashed arrow, then moves) */
  run?: [number, number];
  cue?: string;
};
export type TacticsVisual = {
  title?: string;
  /** match clock in the corner, e.g. "0:08" */
  clock?: string;
  players: TacticsPlayer[];
  /** the ball's path, pitch coordinates; it travels along it over the scene */
  ball?: [number, number][];
  /** big word that lands at the end, e.g. "GOAL" / "BÀN THẮNG" */
  banner?: string;
  bannerCue?: string;
};

/** Top-down striped pitch: players, dashed runs, the ball moving, a big banner at the end. */
export const TacticsScene: React.FC<{ visual: TacticsVisual }> = ({ visual }) => {
  const t = useTheme();
  const L = useLayout();
  const frame = useCurrentFrame();
  const { durationInFrames } = useSceneConfig();
  const exit = useExit();
  const players = visual.players ?? [];
  const runs = players.map((p) => (p.run ? { cue: p.cue } : { cue: undefined }));
  const runAt = useAppear(runs, 0.6, 14);
  const bannerAt = useCueAt(visual.bannerCue, 0.82);
  const top = (L.vertical ? L.padTop + L.unit * 1.5 : L.unit * 4) + (visual.title ? L.unit * (L.vertical ? 16 : 10) : 0);
  const ph = L.vertical ? L.height - L.padBottom - top : L.height * 0.8 - (visual.title ? L.unit * 6 : 0);
  const pw = Math.min(L.vertical ? L.contentW : L.width * 0.9, ph * 0.68);
  const px = (L.width - pw) / 2;
  const P = (x: number, y: number): [number, number] => [px + x * pw, top + y * ph];
  const r = L.unit * (L.vertical ? 2.6 : 2.2);
  const line = "rgba(255,255,255,0.85)";
  const ball = visual.ball ?? [];
  const bp = interpolate(frame, [durationInFrames * 0.15, durationInFrames * 0.8], [0, 1], clamp);
  const ballPos = (() => {
    if (ball.length < 2) return ball[0] ?? null;
    const seg = bp * (ball.length - 1);
    const i = Math.min(ball.length - 2, Math.floor(seg));
    const k = seg - i;
    return [ball[i][0] + (ball[i + 1][0] - ball[i][0]) * k, ball[i][1] + (ball[i + 1][1] - ball[i][1]) * k] as [number, number];
  })();

  return (
    <AbsoluteFill style={{ opacity: exit, fontFamily: t.font, color: "#fff" }}>
      {visual.title ? (
        <div style={{ position: "absolute", top: L.vertical ? L.padTop + L.unit * 1.5 : L.unit * 3, left: L.padX, right: L.padX, textAlign: "center", fontFamily: t.impact, fontSize: L.unit * (L.vertical ? 8 : 6), lineHeight: 1.05, textTransform: "uppercase" }}>
          {visual.title.split(" ").map((w, i, a) => (
            <span key={i} style={{ color: i >= a.length - 2 ? t.accent : "#fff" }}>{w} </span>
          ))}
        </div>
      ) : null}
      {visual.clock ? (
        <div style={{ position: "absolute", top: top - L.unit * 5, right: px, background: "#111", padding: `${L.unit * 0.4}px ${L.unit * 1.4}px`, borderRadius: L.unit, fontWeight: 800, fontSize: L.unit * 3 }}>{visual.clock}</div>
      ) : null}
      <svg width={L.width} height={L.height} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 10 }).map((_, i) => (
          <rect key={i} x={px} y={top + (i * ph) / 10} width={pw} height={ph / 10} fill={i % 2 ? "#2a8f45" : "#258540"} />
        ))}
        <g stroke={line} strokeWidth={L.unit * 0.4} fill="none">
          <rect x={px} y={top} width={pw} height={ph} />
          <line x1={px} y1={top + ph / 2} x2={px + pw} y2={top + ph / 2} />
          <circle cx={px + pw / 2} cy={top + ph / 2} r={pw * 0.15} />
          <rect x={px + pw * 0.2} y={top} width={pw * 0.6} height={ph * 0.16} />
          <rect x={px + pw * 0.2} y={top + ph * 0.84} width={pw * 0.6} height={ph * 0.16} />
          <rect x={px + pw * 0.36} y={top} width={pw * 0.28} height={ph * 0.06} />
          <rect x={px + pw * 0.36} y={top + ph * 0.94} width={pw * 0.28} height={ph * 0.06} />
        </g>
        {players.map((p, i) => {
          if (!p.run) return null;
          const [x1, y1] = P(p.x, p.y);
          const [x2, y2] = P(p.run[0], p.run[1]);
          const d = ramp(frame, runAt[i], 14);
          return (
            <g key={`r${i}`}>
              <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * d} y2={y1 + (y2 - y1) * d} stroke={t.accent} strokeWidth={L.unit * 0.5} strokeDasharray={`${L.unit * 1.4} ${L.unit}`} />
              {d > 0.9 ? <circle cx={x2} cy={y2} r={L.unit * 0.8} fill={t.accent} /> : null}
            </g>
          );
        })}
        {players.map((p, i) => {
          const mv = p.run ? interpolate(frame, [runAt[i] + 10, runAt[i] + 40], [0, 1], clamp) : 0;
          const [x, y] = P(p.x + ((p.run?.[0] ?? p.x) - p.x) * mv, p.y + ((p.run?.[1] ?? p.y) - p.y) * mv);
          const s = popIn(frame, i * 2, 10);
          const fill = p.team === "red" ? "#e63946" : "#1d6fd6";
          return (
            <g key={i} transform={`translate(${x},${y}) scale(${s})`}>
              <circle r={r * 1.1} fill="rgba(0,0,0,0.25)" cy={r * 0.25} />
              <circle r={r} fill={fill} stroke="#fff" strokeWidth={L.unit * 0.4} />
              {p.n != null ? <text y={r * 0.38} textAnchor="middle" fontSize={r * 1.05} fontWeight={800} fill="#fff">{p.n}</text> : null}
            </g>
          );
        })}
        {ballPos ? (() => {
          const [x, y] = P(ballPos[0], ballPos[1]);
          return (
            <g>
              <circle cx={x} cy={y + L.unit * 0.4} r={L.unit * 1.1} fill="rgba(0,0,0,0.3)" />
              <circle cx={x} cy={y} r={L.unit * 1.1} fill="#fff" stroke="#111" strokeWidth={2} />
            </g>
          );
        })() : null}
      </svg>
      {visual.banner && frame >= bannerAt ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: top + ph * 0.38, textAlign: "center", transform: `scale(${popIn(frame, bannerAt, 12)}) rotate(-4deg)` }}>
          <span style={{ fontFamily: t.impact, fontSize: L.vertical ? fitSize(visual.banner, L.unit * 20, 7.4) : L.unit * 15, color: "#fff", WebkitTextStroke: `${L.unit * 0.8}px #111`, paintOrder: "stroke fill", textShadow: `0 ${L.unit}px 0 #111` }}>{visual.banner}</span>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
