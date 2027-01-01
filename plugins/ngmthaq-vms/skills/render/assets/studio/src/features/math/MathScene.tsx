import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { fitSize, useExit } from "../../shared/lib/anim";
import { clamp, ramp, useCueAt } from "../../shared/lib/kit";
import { useLayout, useTheme } from "../../shared/theme";

export type MathCurve = {
  /** sample points [x, y] in data units … */
  points?: [number, number][];
  /** … or a built-in shape over [0, xMax]: y = a·e^(b·x) | a·x+b | a·x² | a·sin(b·x) | a·ln(1+b·x) */
  kind?: "exp" | "linear" | "quadratic" | "sine" | "log";
  a?: number;
  b?: number;
  color?: string;
  /** label at the end of the curve, e.g. "$76,928" */
  label?: string;
  cue?: string;
};
export type MathVisual = {
  /** formula; write superscripts as ^(…) and subscripts as _(…): "A = P(1 + r/n)^(nt)" */
  formula?: string;
  /** small italic note under the formula, e.g. "n = năm, P là vốn gốc" (a gold-boxed word: [[word]]) */
  note?: string;
  /** plot; omit for a formula-only card */
  curves?: MathCurve[];
  xMax?: number;
  yMax?: number;
  /** axis tick labels */
  xTicks?: string[];
  yTicks?: string[];
};

const renderFormula = (s: string, size: number) => {
  // ^(…) superscript, _(…) subscript
  const out: React.ReactNode[] = [];
  const re = /([\^_])\(([^)]*)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(s))) {
    out.push(s.slice(last, m.index));
    out.push(
      <span key={k++} style={{ fontSize: size * 0.55, verticalAlign: m[1] === "^" ? "0.9em" : "-0.35em" }}>
        {m[2]}
      </span>,
    );
    last = m.index + m[0].length;
  }
  out.push(s.slice(last));
  return out;
};

/** Dark slate maths: serif italic formula, gold-boxed note, a curve plotting itself with labels. */
export const MathScene: React.FC<{ visual: MathVisual }> = ({ visual }) => {
  const t = useTheme();
  const L = useLayout();
  const frame = useCurrentFrame();
  const exit = useExit();
  const curves = visual.curves ?? [];
  const xMax = visual.xMax ?? 20;
  const series = curves.map((c) => {
    if (c.points?.length) return c.points;
    const a = c.a ?? 1;
    const b = c.b ?? 0.1;
    return Array.from({ length: 61 }, (_, i) => {
      const x = (i / 60) * xMax;
      const y = c.kind === "linear" ? a * x + b : c.kind === "quadratic" ? a * x * x : c.kind === "sine" ? a * Math.sin(b * x) : c.kind === "log" ? a * Math.log(1 + b * x) : a * Math.exp(b * x);
      return [x, y] as [number, number];
    });
  });
  const yMax = visual.yMax ?? Math.max(1, ...series.flat().map((p) => p[1])) * 1.1;
  const yMin = Math.min(0, ...series.flat().map((p) => p[1]));
  const fs = L.vertical ? fitSize((visual.formula ?? "").replace(/[\^_()]/g, ""), L.unit * 9, 18) : L.unit * 7;
  const top = L.vertical ? L.padTop + L.unit * 2 : L.unit * 5;
  // 9:16: tick labels count as part of the plot, so they stop at the margins too
  const widest = (ticks?: string[]) => Math.max(0, ...(ticks ?? []).map((s) => s.length)) * L.unit * 2.6 * 0.6;
  const gx = L.vertical ? L.padX + widest(visual.yTicks) + L.unit * 1.2 : (L.width - L.width * 0.62) / 2;
  const gw = L.vertical ? L.width - L.padX - gx - widest(visual.xTicks?.slice(-1)) / 2 : L.width * 0.62;
  const gh = L.vertical ? L.height * 0.31 : L.height * 0.42;
  const noteLines = L.vertical ? Math.max(1, Math.ceil((visual.note ?? "").length / 38)) : 1;
  const gy = top + (visual.formula ? fs * 2.2 : 0) + (visual.note ? L.unit * (7 + (noteLines - 1) * 5.6) : 0) + L.unit * (L.vertical ? 2.5 : 4);
  const X = (x: number) => gx + (x / xMax) * gw;
  const Y = (y: number) => gy + gh - ((y - yMin) / (yMax - yMin)) * gh;
  const curveAt = curves.map((c, i) => 16 + i * 14);
  const cueAts = curves.map((c, i) => c.cue);
  const firstCue = useCueAt(cueAts[0], 0);
  const note = visual.note ?? "";
  const gold = t.accent2;

  return (
    <AbsoluteFill style={{ opacity: exit, color: "#eef6f4", fontFamily: t.classic }}>
      {visual.formula ? (
        <div style={{ position: "absolute", top, left: L.vertical ? L.padX : 0, right: L.vertical ? L.padX : 0, textAlign: "center", fontStyle: "italic", fontSize: fs, clipPath: `inset(0 ${100 - ramp(frame, 0, 16) * 100}% 0 0)` }}>
          {renderFormula(visual.formula, fs)}
        </div>
      ) : null}
      {note ? (
        <div style={{ position: "absolute", top: top + fs * 1.9, left: L.vertical ? L.padX : 0, right: L.vertical ? L.padX : 0, textAlign: "center", fontFamily: t.hand, fontSize: L.unit * 4.4, color: gold, opacity: ramp(frame, 10, 10) }}>
          {note.split(/(\[\[[^\]]+\]\])/).map((p, i) =>
            p.startsWith("[[") ? (
              <span key={i} style={{ border: `2px solid ${gold}`, padding: `0 ${L.unit * 0.8}px`, borderRadius: L.unit * 0.6 }}>{p.slice(2, -2)}</span>
            ) : (
              <span key={i}>{p}</span>
            ),
          )}
        </div>
      ) : null}
      {curves.length ? (
        <svg width={L.width} height={L.height} style={{ position: "absolute", inset: 0, overflow: "visible", fontFamily: t.font }}>
          {(visual.yTicks ?? []).map((lb, i, arr) => {
            const y = gy + gh - (i / Math.max(1, arr.length - 1)) * gh;
            return (
              <g key={`y${i}`}>
                <line x1={gx} x2={gx + gw} y1={y} y2={y} stroke="rgba(255,255,255,0.08)" />
                <text x={gx - L.unit} y={y + L.unit} textAnchor="end" fontSize={L.unit * 2.6} fill="rgba(255,255,255,0.55)">{lb}</text>
              </g>
            );
          })}
          {(visual.xTicks ?? []).map((lb, i, arr) => (
            <text key={`x${i}`} x={gx + (i / Math.max(1, arr.length - 1)) * gw} y={gy + gh + L.unit * 4} textAnchor="middle" fontSize={L.unit * 2.6} fill="rgba(255,255,255,0.55)">{lb}</text>
          ))}
          <line x1={gx} y1={gy + gh} x2={gx + gw} y2={gy + gh} stroke="rgba(255,255,255,0.5)" strokeWidth={2} />
          <line x1={gx} y1={gy} x2={gx} y2={gy + gh} stroke="rgba(255,255,255,0.5)" strokeWidth={2} />
          {series.map((pts, i) => {
            const c = curves[i];
            const start = i === 0 && c.cue ? firstCue : curveAt[i];
            const p = interpolate(frame, [start, start + 40], [0, 1], { ...clamp, easing: (x) => 1 - (1 - x) ** 2 });
            const color = c.color ?? (i === 0 ? t.accent : gold);
            const d = pts.map((q, k) => `${k ? "L" : "M"} ${X(q[0])} ${Y(q[1])}`).join(" ");
            const area = `${d} L ${X(pts.at(-1)![0])} ${Y(Math.max(0, yMin))} L ${X(pts[0][0])} ${Y(Math.max(0, yMin))} Z`;
            const end = pts[Math.min(pts.length - 1, Math.floor(p * (pts.length - 1)))];
            return (
              <g key={i}>
                <defs>
                  <linearGradient id={`vms-area-${i}`} x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor={color} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={color} stopOpacity={0} />
                  </linearGradient>
                  <clipPath id={`vms-clip-${i}`}>
                    <rect x={gx} y={gy - L.unit * 10} width={gw * p} height={gh + L.unit * 10} />
                  </clipPath>
                </defs>
                {i === 0 ? <path d={area} fill={`url(#vms-area-${i})`} clipPath={`url(#vms-clip-${i})`} /> : null}
                <path d={d} fill="none" stroke={color} strokeWidth={L.unit * 0.6} strokeLinecap="round" strokeDasharray={i === 0 ? undefined : `${L.unit * 1.5} ${L.unit}`} clipPath={`url(#vms-clip-${i})`} style={{ filter: `drop-shadow(0 0 ${L.unit}px ${color})` }} />
                {p > 0 ? <circle cx={X(end[0])} cy={Y(end[1])} r={L.unit * 1.1} fill={color} /> : null}
                {c.label && p > 0.98 ? (
                  <g>
                    <rect x={X(end[0]) - L.unit * 18} y={Y(end[1]) - L.unit * 7.5} width={L.unit * 17} height={L.unit * 5} rx={L.unit} fill="rgba(0,0,0,0.6)" stroke={color} />
                    <text x={X(end[0]) - L.unit * 9.5} y={Y(end[1]) - L.unit * 4} textAnchor="middle" fontSize={L.unit * 3.2} fontWeight={800} fill={color}>{c.label}</text>
                  </g>
                ) : null}
              </g>
            );
          })}
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};
