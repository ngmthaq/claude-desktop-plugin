import { interpolate, useCurrentFrame } from "remotion";
import { SceneShell } from "../../shared/components/SceneShell";
import { fitSize, useEnter, useStagger } from "../../shared/lib/anim";
import { useLayout, useTheme } from "../../shared/theme";

export type QuoteVisual = {
  /** the one sentence to remember; wrap words in *asterisks* to highlight them */
  text: string;
  label?: string;
};

/** Takeaway / payoff card: one big sentence, words fade in, *marked* words highlighted. */
export const QuoteScene: React.FC<{ visual: QuoteVisual }> = ({ visual }) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const { unit, vertical } = useLayout();
  const words = visual.text.split(/\s+/).filter(Boolean);
  const at = useStagger(words.length, 0.45);
  const lbl = useEnter(0);
  const size = fitSize(visual.text.replace(/\*/g, ""), vertical ? unit * 9 : unit * 7.5, vertical ? 40 : 70, 0.6);
  return (
    <SceneShell center>
      {visual.label ? (
        <div style={{ color: t.accent2, fontWeight: 800, fontSize: unit * 3.6, letterSpacing: unit * 0.2, opacity: lbl, marginBottom: unit * 3 }}>
          {visual.label.toUpperCase()}
        </div>
      ) : null}
      <div style={{ fontSize: size, fontWeight: 800, lineHeight: 1.2 }}>
        <span style={{ color: t.accent, fontSize: size * 1.4, lineHeight: 0, marginRight: unit }}>“</span>
        {words.map((w, i) => {
          const hl = /^\*.*\*[.,!?]*$/.test(w);
          const o = interpolate(frame, [at(i), at(i) + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <span key={i} style={{ opacity: o, color: hl ? t.accent2 : t.fg }}>
              {w.replace(/\*/g, "")}
              {i < words.length - 1 ? " " : ""}
            </span>
          );
        })}
      </div>
    </SceneShell>
  );
};
