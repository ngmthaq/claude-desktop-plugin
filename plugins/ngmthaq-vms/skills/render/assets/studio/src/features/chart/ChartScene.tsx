import { interpolate, useCurrentFrame } from "remotion";
import { useSceneConfig } from "../../shared/lib/anim";
import { SceneShell } from "../../shared/components/SceneShell";
import { fitSize, useStagger } from "../../shared/lib/anim";
import { useLayout, useTheme } from "../../shared/theme";

export type ChartDatum = { label: string; value: number; color?: string };
export type ChartVisual = {
  heading?: string;
  /** bar (default) | line | donut */
  kind?: "bar" | "line" | "donut";
  data: ChartDatum[];
  /** unit shown after values: "%", " triệu", "°C"… */
  unit?: string;
  /** index of the bar/slice/point to emphasise */
  highlight?: number;
  /** small grey source line — required for real statistics */
  source?: string;
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const fmt = (v: number, decimals: number) =>
  v.toLocaleString("vi-VN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
/** decimals to show for one value (as written in script.json: 18.5 → 1, 12 → 0) */
const dp = (v: number) => (String(v).split(".")[1] ?? "").length;

/** Animated chart: bars grow, a line draws itself, or a donut sweeps — values count up. */
export const ChartScene: React.FC<{ visual: ChartVisual }> = ({ visual }) => {
  const t = useTheme();
  const L = useLayout();
  const frame = useCurrentFrame();
  const { durationInFrames } = useSceneConfig();
  const data = (visual.data ?? []).slice(0, 8);
  const kind = visual.kind ?? "bar";
  const unit = visual.unit ?? "";
  const at = useStagger(data.length, 0.55, 8);
  const grow = (i: number) => interpolate(frame, [at(i), at(i) + 18], [0, 1], { ...clamp, easing: (x) => 1 - (1 - x) ** 3 });
  const palette = [t.accent, t.accent2, "#7c5cff", "#2ec4b6", "#ff6b8b", "#9ad14b", "#ffd23f", "#5bc0eb"];
  const colorOf = (d: ChartDatum, i: number) =>
    d.color ?? (visual.highlight === undefined ? palette[i % palette.length] : i === visual.highlight ? t.accent2 : t.accent);
  const max = Math.max(1e-9, ...data.map((d) => d.value));
  const source = visual.source ? (
    <div style={{ marginTop: L.unit * 3, fontSize: L.unit * 3.2, color: t.muted, textAlign: "center" }}>{visual.source}</div>
  ) : null;

  if (kind === "donut") {
    const total = data.reduce((a, d) => a + d.value, 0) || 1;
    const sweep = interpolate(frame, [6, Math.min(60, durationInFrames * 0.6)], [0, 1], { ...clamp, easing: (x) => 1 - (1 - x) ** 3 });
    // 9:16: the ring takes what the heading, legend and source leave above the captions
    const twoCols = L.vertical && data.length > 4;
    const rows = twoCols ? Math.ceil(data.length / 2) : data.length;
    const room = (L.height - L.padTop - L.padBottom) / L.unit - (visual.heading ? 15 : 0) - 5 - rows * 7.9 - (visual.source ? 8 : 0);
    const size = L.vertical ? L.unit * Math.max(36, Math.min(70, room)) : L.unit * 52;
    const R = 40;
    const C = 2 * Math.PI * R;
    let acc = 0;
    const hi = visual.highlight ?? 0;
    return (
      <SceneShell heading={visual.heading}>
        <div style={{ display: "flex", flexDirection: L.vertical ? "column" : "row", alignItems: "center", justifyContent: "center", gap: L.unit * 5 }}>
          <div style={{ position: "relative", width: size, height: size }}>
            <svg viewBox="0 0 100 100" width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
              <circle cx={50} cy={50} r={R} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={16} />
              {data.map((d, i) => {
                const frac = d.value / total;
                const start = acc;
                acc += frac;
                const shown = Math.max(0, Math.min(frac, sweep - start));
                return (
                  <circle
                    key={i}
                    cx={50}
                    cy={50}
                    r={R}
                    fill="none"
                    stroke={colorOf(d, i)}
                    strokeWidth={i === visual.highlight ? 19 : 16}
                    strokeDasharray={`${shown * C} ${C}`}
                    strokeDashoffset={-start * C}
                  />
                );
              })}
            </svg>
            <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
              <div style={{ fontSize: size * 0.16, fontWeight: 800, color: t.accent2 }}>
                {fmt(((data[hi]?.value ?? 0) / total) * 100 * sweep, 0)}%
              </div>
              <div style={{ fontSize: size * 0.06, color: t.muted, maxWidth: size * 0.5, textAlign: "center" }}>{data[hi]?.label}</div>
            </div>
          </div>
          <div style={twoCols ? { display: "grid", gridTemplateColumns: "1fr 1fr", gap: `${L.unit * 1.4}px ${L.unit * 3}px` } : { display: "flex", flexDirection: "column", gap: L.unit * (L.vertical ? 1.4 : 1.6) }}>
            {data.map((d, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: L.unit * 1.5, fontSize: L.unit * (L.vertical ? (twoCols ? 3.8 : 4.8) : 4), opacity: interpolate(frame, [at(i), at(i) + 10], [0, 1], clamp) }}>
                <div style={{ width: L.unit * 2.6, height: L.unit * 2.6, borderRadius: L.unit * 0.6, background: colorOf(d, i) }} />
                <span style={{ fontWeight: i === visual.highlight ? 800 : 600 }}>{d.label}</span>
                <span style={{ color: t.muted }}>
                  {fmt(d.value, dp(d.value))}
                  {unit}
                </span>
              </div>
            ))}
          </div>
        </div>
        {source}
      </SceneShell>
    );
  }

  if (kind === "line") {
    const W = 1000;
    const H = L.vertical ? 900 : 480;
    // 9:16: the plot moves in by half of its widest end label, so end labels stop at the margins
    const ends = data.length ? [data[0], data[data.length - 1]] : [];
    const endLabel = Math.max(0, ...ends.map((d) => Math.max(`${fmt(d.value, dp(d.value))}${unit}`.length * 69 * 0.64, d.label.length * 51 * 0.6) / 2));
    const padL = L.vertical ? Math.max(40, Math.min(200, endLabel)) : 40;
    const padB = L.vertical ? 120 : 100;
    const min = Math.min(0, ...data.map((d) => d.value));
    const pts = data.map((d, i) => [
      padL + ((W - padL * 2) * i) / Math.max(1, data.length - 1),
      H - padB - ((d.value - min) / (max - min || 1)) * (H - padB - 80),
    ]);
    const draw = interpolate(frame, [6, Math.min(70, durationInFrames * 0.65)], [0, 1], clamp);
    const path = pts.map((p, i) => `${i ? "L" : "M"}${p[0]},${p[1]}`).join(" ");
    const len = pts.reduce((a, p, i) => (i ? a + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);
    return (
      <SceneShell heading={visual.heading}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto", overflow: "visible" }}>
          <line x1={padL} y1={H - padB} x2={W - padL} y2={H - padB} stroke="rgba(255,255,255,0.25)" strokeWidth={3} />
          <path d={`${path} L${pts[pts.length - 1]?.[0] ?? 0},${H - padB} L${pts[0]?.[0] ?? 0},${H - padB} Z`} fill={t.accent} opacity={0.15 * draw} />
          <path d={path} fill="none" stroke={t.accent} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - draw)} />
          {pts.map((p, i) => {
            const shown = draw * (data.length - 1) >= i - 0.01;
            const hi = i === (visual.highlight ?? data.length - 1);
            return shown ? (
              <g key={i}>
                <circle cx={p[0]} cy={p[1]} r={hi ? 18 : 12} fill={hi ? t.accent2 : t.accent} stroke={t.bg} strokeWidth={5} />
                <text x={p[0]} y={p[1] - 32} textAnchor="middle" fill={hi ? t.accent2 : t.fg} fontFamily={t.font} fontWeight={800} fontSize={(hi ? 46 : 36) * (L.vertical ? 1.5 : 1.2)}>
                  {fmt(data[i].value, dp(data[i].value))}
                  {unit}
                </text>
                <text x={p[0]} y={H - padB + (L.vertical ? 80 : 64)} textAnchor="middle" fill={t.muted} fontFamily={t.font} fontWeight={600} fontSize={34 * (L.vertical ? 1.5 : 1.2)}>
                  {data[i].label}
                </text>
              </g>
            ) : null;
          })}
        </svg>
        {source}
      </SceneShell>
    );
  }

  // bar: horizontal bars on 9:16 (labels read better), vertical columns on 16:9
  if (L.vertical) {
    return (
      <SceneShell heading={visual.heading}>
        <div style={{ display: "flex", flexDirection: "column", gap: L.unit * 4.5 }}>
          {data.map((d, i) => {
            const g = grow(i);
            return (
              <div key={i} style={{ opacity: Math.min(1, g * 3) }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: fitSize(d.label, L.unit * 5.4, 22), fontWeight: 600, marginBottom: L.unit * 1.2 }}>
                  <span>{d.label}</span>
                  <span style={{ fontWeight: 800, color: colorOf(d, i) }}>
                    {fmt(d.value * g, dp(d.value))}
                    {unit}
                  </span>
                </div>
                <div style={{ height: L.unit * 5.5, borderRadius: L.unit * 2.75, background: "rgba(255,255,255,0.08)" }}>
                  <div style={{ width: `${(d.value / max) * 100 * g}%`, height: "100%", borderRadius: L.unit * 2.75, background: colorOf(d, i) }} />
                </div>
              </div>
            );
          })}
        </div>
        {source}
      </SceneShell>
    );
  }
  return (
    <SceneShell heading={visual.heading}>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "center", gap: L.unit * 4, height: L.unit * 56 }}>
        {data.map((d, i) => {
          const g = grow(i);
          return (
            <div key={i} style={{ flex: 1, maxWidth: L.unit * 18, height: "100%", display: "flex", flexDirection: "column", justifyContent: "flex-end", alignItems: "center" }}>
              <div style={{ fontSize: L.unit * 4.6, fontWeight: 800, color: colorOf(d, i), opacity: Math.min(1, g * 3), marginBottom: L.unit }}>
                {fmt(d.value * g, dp(d.value))}
                {unit}
              </div>
              <div style={{ width: "100%", height: `${(d.value / max) * 62 * g}%`, borderRadius: `${L.unit * 1.5}px ${L.unit * 1.5}px 0 0`, background: colorOf(d, i) }} />
              <div style={{ marginTop: L.unit * 1.2, fontSize: fitSize(d.label, L.unit * 3.8, 14), fontWeight: 600, textAlign: "center", color: t.muted, height: L.unit * 9 }}>{d.label}</div>
            </div>
          );
        })}
      </div>
      {source}
    </SceneShell>
  );
};
