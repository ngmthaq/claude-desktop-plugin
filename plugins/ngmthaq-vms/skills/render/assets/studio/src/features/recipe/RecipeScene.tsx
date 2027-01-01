import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { useSceneConfig } from "../../shared/lib/anim";
import { fitSize, useExit } from "../../shared/lib/anim";
import { clamp, ramp, rng, useAppear } from "../../shared/lib/kit";
import { useLayout, useTheme } from "../../shared/theme";

export type RecipeVisual = {
  /** dish name pill at the top, e.g. "Trứng chiên 3 phút" */
  title?: string;
  /** ingredient chips (≤ 5); the ones named in `used` light up */
  ingredients?: string[];
  used?: string[];
  /** the step card */
  step?: { n: number; total?: number; text: string };
  /** label before the step number (default "BƯỚC") */
  stepLabel?: string;
  /** countdown on the step card, in seconds */
  timer?: number;
  /** what is on the table: pan | pot | bowl | plate | board */
  dish?: "pan" | "pot" | "bowl" | "plate" | "board";
  /** colour of what's inside (e.g. "#ffd34d" eggs, "#c0392b" tomato sauce) */
  fill?: string;
  /** emoji pieces that drop into the dish one by one, with optional cue */
  add?: { icon: string; cue?: string }[];
};

/** Top-down cooking on a wooden table: dish in the middle, ingredient chips, step card + timer. */
export const RecipeScene: React.FC<{ visual: RecipeVisual }> = ({ visual }) => {
  const t = useTheme();
  const L = useLayout();
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useSceneConfig();
  const exit = useExit();
  const add = visual.add ?? [];
  const addAt = useAppear(add, 0.6, 10);
  const dish = visual.dish ?? "pan";
  const chips = Boolean(visual.ingredients?.length);
  const D = L.unit * (L.vertical ? (chips ? 44 : 50) : 46);
  const cx = L.width / 2;
  const cy = L.vertical ? L.height * (chips ? 0.43 : 0.38) : L.height * 0.5;
  const cook = interpolate(frame, [0, durationInFrames], [0.75, 1], clamp);
  const fill = visual.fill ?? "#ffd34d";
  const used = new Set((visual.used ?? []).map((s) => s.toLowerCase()));
  const timer = visual.timer ?? 0;
  const left = Math.max(0, timer - frame / fps);
  const ring = timer ? left / timer : 0;
  const rimColor = dish === "pan" || dish === "pot" ? "#2b2b2e" : dish === "board" ? "#c58b4b" : "#f5f5f2";

  return (
    <AbsoluteFill style={{ opacity: exit, fontFamily: t.font, color: "#fff" }}>
      {visual.title ? (
        <div style={{ position: "absolute", top: L.vertical ? L.padTop : L.unit * 4, left: L.vertical ? L.padX : 0, right: L.vertical ? L.padX : 0, display: "flex", justifyContent: "center" }}>
          <div style={{ background: "#111", padding: `${L.unit}px ${L.unit * 3}px`, borderRadius: L.unit * 3, fontWeight: 800, fontSize: L.unit * 4.4, textTransform: "uppercase", letterSpacing: 1 }}>{visual.title}</div>
        </div>
      ) : null}
      {visual.ingredients?.length ? (
        <div style={{ position: "absolute", top: L.vertical ? L.padTop + (visual.title ? L.unit * 9.5 : 0) : L.unit * 12, left: L.padX * (L.vertical ? 1 : 0.5), right: L.padX * (L.vertical ? 1 : 0.5), display: "flex", flexWrap: "wrap", justifyContent: "center", gap: L.unit * 1.2 }}>
          {visual.ingredients.map((g, i) => {
            const on = used.has(g.toLowerCase());
            return (
              <div key={i} style={{ background: on ? t.accent : "rgba(255,255,255,0.92)", color: "#111", fontWeight: 800, fontSize: L.unit * 3, padding: `${L.unit * 0.6}px ${L.unit * 1.8}px`, borderRadius: L.unit * 2, opacity: ramp(frame, i * 3, 8), textTransform: "uppercase" }}>
                {g}
              </div>
            );
          })}
        </div>
      ) : null}
      <svg width={L.width} height={L.height} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="vms-food" cx="45%" cy="40%">
            <stop offset="0%" stopColor="#fff8d0" stopOpacity={0.9} />
            <stop offset="35%" stopColor={fill} />
            <stop offset="100%" stopColor={fill} stopOpacity={0.9} />
          </radialGradient>
        </defs>
        <ellipse cx={cx + D * 0.04} cy={cy + D * 0.05} rx={D * 0.52} ry={D * 0.52} fill="rgba(0,0,0,0.35)" />
        {dish === "pan" || dish === "pot" ? (
          <rect x={cx + D * 0.42} y={cy - D * 0.06} width={D * (L.vertical ? 0.36 : 0.55)} height={D * 0.12} rx={D * 0.05} fill="#1c1c1e" transform={`rotate(${dish === "pot" ? 0 : 35} ${cx} ${cy})`} />
        ) : null}
        {dish === "board" ? (
          <rect x={cx - D * 0.55} y={cy - D * 0.38} width={D * 1.1} height={D * 0.76} rx={D * 0.08} fill={rimColor} />
        ) : (
          <circle cx={cx} cy={cy} r={D * 0.5} fill={rimColor} />
        )}
        {dish !== "board" ? <circle cx={cx} cy={cy} r={D * 0.42} fill={dish === "pan" || dish === "pot" ? "#3a3a3e" : "#ffffff"} /> : null}
        {/* food blob that spreads while cooking */}
        <path
          d={blob(cx, cy, D * 0.36 * cook, frame)}
          fill="url(#vms-food)"
          opacity={ramp(frame, 2, 12)}
        />
        {Array.from({ length: 7 }).map((_, i) => {
          const a = rng(i) * Math.PI * 2;
          const r = D * 0.2 * rng(i + 3);
          const b = 0.3 + 0.7 * Math.abs(Math.sin(frame * 0.2 + i));
          return dish === "pan" ? <circle key={i} cx={cx + Math.cos(a) * r} cy={cy + Math.sin(a) * r} r={D * 0.012 * b} fill="#fff" opacity={0.5 * b} /> : null;
        })}
      </svg>
      {add.map((a, i) => {
        const r = ramp(frame, addAt[i], 10);
        const ang = rng(i + 20) * Math.PI * 2;
        const rad = D * 0.22 * rng(i + 30);
        const size = L.unit * 7;
        return (
          <div key={i} style={{ position: "absolute", left: cx + Math.cos(ang) * rad - size / 2, top: cy + Math.sin(ang) * rad - size / 2 - (1 - r) * L.unit * 30, fontSize: size, lineHeight: 1, opacity: r, transform: `scale(${interpolate(r, [0, 1], [1.6, 1])})` }}>
            {a.icon}
          </div>
        );
      })}
      {visual.step ? (
        <div style={{ position: "absolute", left: L.padX * (L.vertical ? 1 : 0.6), right: L.padX * (L.vertical ? 1 : 0.6), top: L.vertical ? cy + D * 0.58 : undefined, bottom: L.vertical ? undefined : L.unit * 18, display: "flex", alignItems: "center", gap: L.unit * 2, background: "rgba(10,10,10,0.82)", borderRadius: L.unit * 2.4, padding: `${L.unit * 2}px ${L.unit * 3}px`, opacity: ramp(frame, 6, 10), maxWidth: L.vertical ? undefined : L.width * 0.5 }}>
          <div style={{ flex: 1 }}>
            <div style={{ color: t.accent, fontWeight: 800, fontSize: L.unit * 3.2, letterSpacing: 1 }}>
              {visual.stepLabel ?? "BƯỚC"} {visual.step.n}
              {visual.step.total ? ` / ${visual.step.total}` : ""}
            </div>
            <div style={{ fontWeight: 800, fontSize: fitSize(visual.step.text, L.unit * 5.6, 22), lineHeight: 1.15, textTransform: "uppercase" }}>{visual.step.text}</div>
          </div>
          {timer ? (
            <div style={{ position: "relative", width: L.unit * 12, height: L.unit * 12, flex: "none" }}>
              <svg viewBox="0 0 100 100" style={{ width: "100%", height: "100%", transform: "rotate(-90deg)" }}>
                <circle cx={50} cy={50} r={42} fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth={8} />
                <circle cx={50} cy={50} r={42} fill="none" stroke={t.accent} strokeWidth={8} strokeLinecap="round" strokeDasharray={264} strokeDashoffset={264 * (1 - ring)} />
              </svg>
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: L.unit * 3.4 }}>
                {Math.floor(left / 60)}:{String(Math.ceil(left % 60) % 60).padStart(2, "0")}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/** A soft wobbly circle path. */
const blob = (cx: number, cy: number, r: number, frame: number) => {
  const n = 14;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const rr = r * (1 + 0.06 * Math.sin(i * 2.3 + frame * 0.05) + 0.04 * rng(i));
    return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr];
  });
  let d = `M ${(pts[0][0] + pts[n - 1][0]) / 2} ${(pts[0][1] + pts[n - 1][1]) / 2}`;
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const q = pts[(i + 1) % n];
    d += ` Q ${p[0]} ${p[1]} ${(p[0] + q[0]) / 2} ${(p[1] + q[1]) / 2}`;
  }
  return d + " Z";
};
