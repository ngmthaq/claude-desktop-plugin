import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { useSceneConfig } from "../../shared/lib/anim";
import { fitSize, useExit } from "../../shared/lib/anim";
import { clamp, ramp, useCueAt } from "../../shared/lib/kit";
import { useLayout, useTheme } from "../../shared/theme";

export type IsotypeVisual = {
  /** big ratio / number, e.g. "1 IN 3" or "1/3" */
  big?: string;
  /** the statement, e.g. "người trưởng thành ngủ dưới 7 tiếng" (the part after "\n" is red) */
  text?: string;
  /** how many pictograms in total (≤ 60) and how many are highlighted */
  total: number;
  highlight: number;
  /** person (default) | emoji or short glyph for other things ("🏠", "🌳") */
  icon?: string;
  cols?: number;
  /** narration phrase at which the highlighted share lights up (default 55%) */
  highlightCue?: string;
  /** legend under the grid, e.g. "1 biểu tượng = 1 triệu người" */
  legend?: string;
};

const Person: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size * 0.6} height={size} viewBox="0 0 30 50">
    <circle cx={15} cy={7} r={6.5} fill={color} />
    <path d="M6 16 h18 a3 3 0 0 1 3 3 v13 h-5 v16 h-14 v-16 h-5 v-13 a3 3 0 0 1 3 -3 z" fill={color} />
  </svg>
);

/** Isotype pictogram statistic: rows of icons fill in, then the share lights up in red. */
export const IsotypeScene: React.FC<{ visual: IsotypeVisual }> = ({ visual }) => {
  const t = useTheme();
  const L = useLayout();
  const frame = useCurrentFrame();
  const { durationInFrames } = useSceneConfig();
  const exit = useExit();
  const total = Math.max(1, Math.min(60, visual.total));
  const hi = Math.max(0, Math.min(total, visual.highlight));
  const cols = visual.cols ?? (L.vertical && total <= 30 ? 6 : 10);
  const rows = Math.ceil(total / cols);
  const hiAt = useCueAt(visual.highlightCue, 0.55);
  const fillEnd = Math.min(hiAt - 6, durationInFrames * 0.45);
  const gridW = L.vertical ? L.width * 0.72 : L.width * 0.5;
  const top = L.vertical ? L.padTop + L.unit * 2 : L.unit * 5;
  // 9:16: the grid also has to end above the captions
  const gridH = L.height - top - L.padBottom - L.unit * ((visual.big ? 18 : 0) + (visual.text ? 13 : 0) + (visual.legend ? 6 : 0) + 4);
  const cell = L.vertical ? Math.min(gridW / cols, gridH / (rows * 1.15)) : gridW / cols;
  const [line1, line2] = (visual.text ?? "").split("\n");
  // which icons are red: spread through the grid like the classic charts (every k-th)
  const step = total / Math.max(1, hi);
  const isHi = (i: number) => hi > 0 && Math.floor(i / step) !== Math.floor((i + 1) / step) && i < total;
  return (
    <AbsoluteFill style={{ opacity: exit, fontFamily: t.font, color: t.fg, alignItems: "center", paddingTop: top }}>
      {visual.big ? <div style={{ fontWeight: 800, fontSize: L.unit * (L.vertical ? 18 : 13), lineHeight: 1, letterSpacing: -2 }}>{visual.big}</div> : null}
      {visual.text ? (
        <div style={{ textAlign: "center", fontWeight: 800, fontSize: fitSize(visual.text, L.unit * (L.vertical ? 4.6 : 3.6), 40), lineHeight: 1.2, textTransform: "uppercase", marginTop: L.unit, maxWidth: L.vertical ? L.contentW : gridW * 1.1 }}>
          {line1}
          {line2 ? <div style={{ color: t.accent }}>{line2}</div> : null}
        </div>
      ) : null}
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, ${cell}px)`, gridAutoRows: cell * 1.15, marginTop: L.unit * 4, justifyItems: "center", alignItems: "center" }}>
        {Array.from({ length: total }).map((_, i) => {
          const r = i / Math.max(1, total - 1);
          const show = interpolate(frame, [6 + r * (fillEnd - 6), 6 + r * (fillEnd - 6) + 6], [0, 1], clamp);
          const red = isHi(i) && frame >= hiAt + (i / total) * 10;
          const color = red ? t.accent : "#9aa3b5";
          const size = cell * 0.95;
          return (
            <div key={i} style={{ opacity: show, transform: `translateY(${(1 - show) * cell * 0.3}px) scale(${red ? interpolate(frame, [hiAt, hiAt + 6, hiAt + 12], [1, 1.15, 1], clamp) : 1})` }}>
              {visual.icon && visual.icon !== "person" ? (
                <div style={{ fontSize: size * 0.7, filter: red ? "none" : "grayscale(1)", opacity: red ? 1 : 0.6 }}>{visual.icon}</div>
              ) : (
                <Person size={size} color={color} />
              )}
            </div>
          );
        })}
      </div>
      {visual.legend ? <div style={{ marginTop: L.unit * 2, fontSize: L.unit * 2.8, color: t.muted, opacity: ramp(frame, hiAt + 10, 10) }}>{visual.legend}</div> : null}
      <div style={{ height: rows ? 0 : 0 }} />
    </AbsoluteFill>
  );
};
