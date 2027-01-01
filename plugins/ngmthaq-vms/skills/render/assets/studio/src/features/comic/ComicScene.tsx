import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { fitSize, useExit } from "../../shared/lib/anim";
import { clamp, halftone, popIn, ramp, rng, useAppear, Visual } from "../../shared/lib/kit";
import { useLayout, useTheme } from "../../shared/theme";

export type ComicPanel = {
  /** yellow narration box in the corner */
  caption?: string;
  /** sound effect in a starburst, e.g. "CRASH!" "BÙM!" */
  sfx?: string;
  /** speech bubble */
  bubble?: string;
  /** emoji or image in the panel */
  icon?: string;
  image?: string;
  /** panel colour behind the halftone */
  color?: string;
  cue?: string;
};
export type ComicVisual = {
  /** 1–4 panels, laid out as a comic page */
  panels: ComicPanel[];
  /** page title strip on top */
  title?: string;
};

const PANEL_COLORS = ["#4fc3f7", "#ffd23f", "#ff6b6b", "#9be15d"];

const burst = (cx: number, cy: number, r: number, n = 14, seed = 1) =>
  Array.from({ length: n * 2 }, (_, i) => {
    const a = (i / (n * 2)) * Math.PI * 2;
    const rr = i % 2 ? r * 0.62 : r * (0.95 + rng(i + seed) * 0.15);
    return `${cx + Math.cos(a) * rr},${cy + Math.sin(a) * rr}`;
  }).join(" ");

/** Comic book page: thick panels pop in one by one with halftone, SFX bursts, bubbles, captions. */
export const ComicScene: React.FC<{ visual: ComicVisual }> = ({ visual }) => {
  const t = useTheme();
  const L = useLayout();
  const frame = useCurrentFrame();
  const exit = useExit();
  const panels = (visual.panels ?? []).slice(0, 4);
  const at = useAppear(panels, 0.65, 4);
  const g = L.unit * 1.6;
  const top = (L.vertical ? L.padTop : L.unit * 4) + (visual.title ? L.unit * 10 : 0);
  const H = (L.vertical ? L.height * 0.68 : L.height * 0.82) - top;
  const W = L.vertical ? L.contentW - L.unit * 2 : L.width * 0.8;
  const x0 = (L.width - W) / 2;
  // layouts: 1 full | 2 stacked | 3 = one wide + two | 4 = 2×2 (on 16:9: row of n)
  const n = panels.length;
  const rects = (() => {
    if (!L.vertical && n <= 3) return panels.map((_, i) => ({ x: x0 + (i * (W + g)) / n, y: top, w: (W - g * (n - 1)) / n, h: H }));
    if (n === 1) return [{ x: x0, y: top, w: W, h: H }];
    if (n === 2) return [0, 1].map((i) => ({ x: x0, y: top + i * ((H + g) / 2), w: W, h: (H - g) / 2 }));
    if (n === 3) {
      const h1 = (H - g) * 0.5;
      return [{ x: x0, y: top, w: W, h: h1 }, { x: x0, y: top + h1 + g, w: (W - g) / 2, h: H - h1 - g }, { x: x0 + (W + g) / 2, y: top + h1 + g, w: (W - g) / 2, h: H - h1 - g }];
    }
    const w = (W - g) / 2;
    const h = (H - g) / 2;
    return [0, 1, 2, 3].map((i) => ({ x: x0 + (i % 2) * (w + g), y: top + Math.floor(i / 2) * (h + g), w, h }));
  })();
  const border = L.unit * 0.8;

  return (
    <AbsoluteFill style={{ opacity: exit, fontFamily: t.hand, color: "#111" }}>
      {visual.title ? (
        <div style={{ position: "absolute", top: L.vertical ? L.padTop : L.unit * 3, left: x0, right: x0, background: "#111", color: "#ffd23f", fontFamily: t.impact, fontSize: L.unit * 6.5, textAlign: "center", padding: `${L.unit * 0.6}px 0`, transform: "skewX(-6deg)", textTransform: "uppercase" }}>
          {visual.title}
        </div>
      ) : null}
      {panels.map((p, i) => {
        const r = rects[i];
        const pop = popIn(frame, at[i], 10);
        const show = L.vertical ? Math.min(1, pop) : pop;
        if (frame < at[i]) return null;
        const col = p.color ?? PANEL_COLORS[i % PANEL_COLORS.length];
        const iconSize = Math.min(r.w, r.h) * 0.55;
        return (
          <div key={i} style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, border: `${border}px solid #111`, background: `${halftone("rgba(0,0,0,0.22)", L.unit * 1.6, 0.28)}, ${col}`, overflow: "hidden", transform: `scale(${show}) rotate(${(rng(i) - 0.5) * 1.5}deg)` }}>
            {/* speed lines */}
            <svg width={r.w} height={r.h} style={{ position: "absolute", inset: 0, opacity: 0.35 }}>
              {Array.from({ length: 18 }).map((_, k) => {
                const a = (k / 18) * Math.PI * 2;
                return <line key={k} x1={r.w / 2 + Math.cos(a) * r.w * 0.2} y1={r.h / 2 + Math.sin(a) * r.h * 0.2} x2={r.w / 2 + Math.cos(a) * r.w} y2={r.h / 2 + Math.sin(a) * r.h} stroke="#fff" strokeWidth={L.unit * 0.5} />;
              })}
            </svg>
            {p.icon || p.image ? (
              <div style={{ position: "absolute", left: (r.w - iconSize) / 2, top: (r.h - iconSize) / 2 + r.h * 0.06, transform: `scale(${interpolate(frame, [at[i], at[i] + 30], [1.15, 1], clamp)})` }}>
                <Visual image={p.image} icon={p.icon} size={iconSize} style={{ filter: "drop-shadow(4px 4px 0 #111)" }} />
              </div>
            ) : null}
            {p.sfx ? (
              <svg width={r.w} height={r.h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
                <g transform={`translate(${r.w / 2},${r.h * 0.42}) scale(${popIn(frame, at[i] + 4, 10)}) rotate(-6)`}>
                  <polygon points={burst(0, 0, Math.min(r.w, r.h) * 0.42, 12, i)} fill="#ffe14d" stroke="#111" strokeWidth={border * 0.8} />
                  <text textAnchor="middle" y={Math.min(r.w, r.h) * 0.07} fontFamily={t.impact} fontSize={fitSize(p.sfx, Math.min(r.w, r.h) * 0.2, 7)} fill="#e63946" stroke="#111" strokeWidth={L.unit * 0.35} paintOrder="stroke">
                    {p.sfx}
                  </text>
                </g>
              </svg>
            ) : null}
            {p.caption ? (
              <div style={{ position: "absolute", left: 0, top: 0, maxWidth: "75%", background: "#ffe14d", borderRight: `${border * 0.6}px solid #111`, borderBottom: `${border * 0.6}px solid #111`, padding: `${L.unit * 0.6}px ${L.unit * 1.4}px`, fontSize: L.unit * (L.vertical ? 4 : 3.2), lineHeight: 1.1, textTransform: "uppercase" }}>
                {p.caption}
              </div>
            ) : null}
            {p.bubble ? (
              <div style={{ position: "absolute", right: L.unit * 2, bottom: L.unit * 3, maxWidth: "70%", opacity: ramp(frame, at[i] + 8, 6), transform: `scale(${interpolate(ramp(frame, at[i] + 8, 6), [0, 1], [0.6, 1])})`, transformOrigin: "30% 100%" }}>
                <div style={{ position: "relative", background: "#fff", border: `${border * 0.6}px solid #111`, borderRadius: "50%", padding: `${L.unit * 2}px ${L.unit * 3}px`, fontSize: fitSize(p.bubble, L.unit * (L.vertical ? 5 : 3.8), 22), lineHeight: 1.05, textAlign: "center" }}>
                  {p.bubble}
                  <div style={{ position: "absolute", left: "22%", bottom: -L.unit * 2.6, width: 0, height: 0, borderLeft: `${L.unit * 1.2}px solid transparent`, borderRight: `${L.unit * 1.2}px solid transparent`, borderTop: `${L.unit * 2.8}px solid #111` }} />
                </div>
              </div>
            ) : null}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
