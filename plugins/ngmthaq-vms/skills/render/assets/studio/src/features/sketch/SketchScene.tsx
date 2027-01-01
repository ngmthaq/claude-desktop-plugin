import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { fitSize, useExit } from "../../shared/lib/anim";
import { clamp, ramp, rng, useAppear, useCueAt } from "../../shared/lib/kit";
import { useLayout, useTheme } from "../../shared/theme";

export type SketchStep = { text: string; cue?: string; note?: string };
export type SketchVisual = {
  /** marker (whiteboard, default) | blueprint (engineering drawing) */
  style?: "marker" | "blueprint";
  /** title, underlined (marker) or boxed (blueprint); a second line after "\n" is drawn in the accent colour */
  heading?: string;
  /** boxes drawn top → bottom, joined by arrows (≤ 5) */
  steps?: SketchStep[];
  /** funnel: boxes get narrower | flow (default): same width */
  shape?: "flow" | "funnel";
  /** index of the step that gets a red circle (and its `note` scribbled next to it) */
  highlight?: number;
  highlightCue?: string;
  /** a closing handwritten line at the bottom with an arrow */
  footer?: string;
  /** blueprint: small spec table under the drawing */
  table?: string[][];
};

const MARKERS = ["#111111", "#1f5fd1", "#1f9d55", "#d62828"];

/** Hand-drawn explainer: boxes, arrows and words draw themselves on a whiteboard or a blueprint. */
export const SketchScene: React.FC<{ visual: SketchVisual }> = ({ visual }) => {
  const t = useTheme();
  const L = useLayout();
  const frame = useCurrentFrame();
  const exit = useExit();
  const bp = visual.style === "blueprint";
  const steps = (visual.steps ?? []).slice(0, 5);
  const at = useAppear(steps, 0.7, 14);
  const hiAt = useCueAt(visual.highlightCue, 0.78);
  const ink = bp ? "#eaf4ff" : "#111";
  const font = bp ? t.mono : t.hand;
  const top = L.vertical ? L.padTop + L.unit : L.unit * 5;
  const headLines = (visual.heading ?? "").split("\n");
  const headH = visual.heading ? L.unit * (L.vertical ? 9 : 7) * headLines.length + L.unit * 4 : 0;
  const tableH = bp && visual.table ? visual.table.length * L.unit * 5 + L.unit * 4 : 0;
  const footH = visual.footer ? L.unit * 9 : 0;
  const areaTop = top + headH;
  const areaH = L.height - L.padBottom - areaTop - tableH - footH;
  const n = Math.max(1, steps.length);
  const boxH = Math.min(L.unit * 13, (areaH / n) * 0.62);
  const gap = (areaH - boxH * n) / Math.max(1, n - 1 || 1);
  const maxW = L.vertical ? L.contentW * 0.77 : L.width * 0.42;
  const cx = L.width / 2;
  const boxes = steps.map((s, i) => {
    const w = visual.shape === "funnel" ? maxW * (1 - (0.35 * i) / Math.max(1, n - 1)) : maxW;
    return { x: cx - w / 2, y: areaTop + i * (boxH + gap), w, h: boxH, s, i };
  });

  return (
    <AbsoluteFill style={{ opacity: exit, fontFamily: font, color: ink }}>
      {visual.heading ? (
        <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center" }}>
          {headLines.map((l, i) => (
            <div key={i} style={{ padding: L.vertical ? `0 ${L.padX}px` : undefined, fontSize: L.unit * (L.vertical ? 8.5 : 6.5), lineHeight: 1.05, color: i ? (bp ? t.accent : t.accent) : ink, fontStyle: bp ? undefined : "italic", fontWeight: bp ? 700 : 400, clipPath: `inset(0 ${100 - ramp(frame, i * 8, 14) * 100}% 0 0)` }}>
              {bp ? l.toUpperCase() : l}
            </div>
          ))}
          {!bp ? (
            <svg width={L.width} height={L.unit * 3} style={{ display: "block" }}>
              <path d={rough(L.width * 0.28, L.unit * 1.5, L.width * 0.72, L.unit * 1.2, 3)} stroke={t.accent} strokeWidth={L.unit * 0.6} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ramp(frame, 10, 12)} />
            </svg>
          ) : null}
        </div>
      ) : null}
      <svg width={L.width} height={L.height} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {boxes.map((b) => {
          const draw = ramp(frame, at[b.i], 14);
          const col = bp ? ink : MARKERS[b.i % 3];
          const arrow = b.i > 0 ? ramp(frame, at[b.i] - 6, 8) : 0;
          const prev = boxes[b.i - 1];
          return (
            <g key={b.i}>
              {prev ? (
                <path
                  d={`M ${cx} ${prev.y + prev.h + L.unit * 1.2} L ${cx} ${b.y - L.unit * 1.2} M ${cx - L.unit * 1.6} ${b.y - L.unit * 3} L ${cx} ${b.y - L.unit * 1.2} L ${cx + L.unit * 1.6} ${b.y - L.unit * 3}`}
                  stroke={ink}
                  strokeWidth={bp ? 2 : L.unit * 0.55}
                  fill="none"
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray={1}
                  strokeDashoffset={1 - arrow}
                />
              ) : null}
              <path
                d={bp ? `M ${b.x} ${b.y} h ${b.w} v ${b.h} h ${-b.w} Z` : roughRect(b.x, b.y, b.w, b.h, b.i)}
                stroke={col}
                strokeWidth={bp ? 2.5 : L.unit * 0.65}
                fill={bp ? "rgba(255,255,255,0.04)" : "none"}
                strokeLinejoin="round"
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={1 - draw}
              />
              {bp ? (
                // dimension line on the right side
                <g opacity={draw} stroke={t.accent2} strokeWidth={1.5}>
                  <line x1={b.x + b.w + L.unit * 3} y1={b.y} x2={b.x + b.w + L.unit * 3} y2={b.y + b.h} />
                  <line x1={b.x + b.w + L.unit * 2} y1={b.y} x2={b.x + b.w + L.unit * 4} y2={b.y} />
                  <line x1={b.x + b.w + L.unit * 2} y1={b.y + b.h} x2={b.x + b.w + L.unit * 4} y2={b.y + b.h} />
                </g>
              ) : null}
            </g>
          );
        })}
        {visual.highlight != null && boxes[visual.highlight] ? (() => {
          const b = boxes[visual.highlight];
          const d = ramp(frame, hiAt, 14);
          return (
            <path
              d={roughEllipse(cx, b.y + b.h / 2, b.w * 0.62, b.h * 0.95)}
              stroke={bp ? t.accent : "#d62828"}
              strokeWidth={L.unit * 0.6}
              fill="none"
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - d}
            />
          );
        })() : null}
      </svg>
      {boxes.map((b) => (
        <div key={b.i} style={{ position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: fitSize(b.s.text, Math.min(b.h * 0.42, L.unit * (L.vertical ? 7 : 5)), 18), lineHeight: 1.05, padding: `0 ${L.unit * 2}px`, clipPath: `inset(0 ${100 - ramp(frame, at[b.i] + 8, 12) * 100}% 0 0)`, fontWeight: bp ? 700 : 400, letterSpacing: bp ? 1 : undefined }}>
          {bp ? b.s.text.toUpperCase() : b.s.text}
        </div>
      ))}
      {visual.highlight != null && boxes[visual.highlight]?.s.note ? (() => {
        const b = boxes[visual.highlight];
        return (
          <div style={{ position: "absolute", ...(L.vertical ? { right: L.padX + L.unit, bottom: L.height - b.y + b.h * 0.3, textAlign: "right" as const } : { left: b.x + b.w * 0.82, top: b.y + b.h * 0.9 }), maxWidth: L.unit * 30, fontFamily: t.hand, color: bp ? t.accent : "#d62828", fontSize: L.unit * 4.2, lineHeight: 1, transform: "rotate(-8deg)", clipPath: `inset(0 ${100 - ramp(frame, hiAt + 12, 14) * 100}% 0 0)` }}>
            {b.s.note}
          </div>
        );
      })() : null}
      {bp && visual.table ? (
        <div style={{ position: "absolute", left: (L.width - maxW) / 2, width: maxW, top: areaTop + areaH + L.unit * 3, opacity: ramp(frame, at[steps.length - 1] + 14, 12) }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: L.unit * 3, color: ink }}>
            <tbody>
              {visual.table.map((r, i) => (
                <tr key={i} style={{ background: i === 0 ? "rgba(255,210,63,0.25)" : undefined }}>
                  {r.map((c, j) => (
                    <td key={j} style={{ border: `1.5px solid ${ink}88`, padding: `${L.unit * 0.6}px ${L.unit}px`, fontWeight: i === 0 ? 700 : 400 }}>{c}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      {visual.footer ? (
        <div style={{ position: "absolute", left: L.vertical ? L.padX : 0, right: L.vertical ? L.padX : 0, top: areaTop + areaH + tableH + L.unit * 3, textAlign: "center", fontFamily: t.hand, fontSize: L.unit * (L.vertical ? 5.4 : 4.2), color: bp ? t.accent : "#1f5fd1", clipPath: `inset(0 ${100 - interpolate(frame, [hiAt + 20, hiAt + 40], [0, 100], clamp)}% 0 0)` }}>
          {visual.footer} →
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ---- rough (hand-drawn) paths: deterministic wobble ----
const j = (seed: number, amp: number) => (rng(seed) - 0.5) * amp;
const rough = (x1: number, y1: number, x2: number, y2: number, seed: number) =>
  `M ${x1} ${y1} Q ${(x1 + x2) / 2 + j(seed, 8)} ${(y1 + y2) / 2 + j(seed + 1, 8)} ${x2} ${y2}`;
const roughRect = (x: number, y: number, w: number, h: number, seed: number) => {
  const a = 6;
  return `M ${x + j(seed, a)} ${y + j(seed + 1, a)} L ${x + w + j(seed + 2, a)} ${y + j(seed + 3, a)} L ${x + w + j(seed + 4, a)} ${y + h + j(seed + 5, a)} L ${x + j(seed + 6, a)} ${y + h + j(seed + 7, a)} Z M ${x + j(seed + 8, a)} ${y + j(seed + 9, a)} L ${x + w * 0.15} ${y + j(seed + 10, a)}`;
};
const roughEllipse = (cx: number, cy: number, rx: number, ry: number) => {
  const pts: string[] = [];
  for (let i = 0; i <= 40; i++) {
    const a = (i / 36) * Math.PI * 2 - 0.4;
    const k = 1 + j(i + 50, 0.08);
    pts.push(`${cx + Math.cos(a) * rx * k},${cy + Math.sin(a) * ry * k}`);
  }
  return `M ${pts.join(" L ")}`;
};
