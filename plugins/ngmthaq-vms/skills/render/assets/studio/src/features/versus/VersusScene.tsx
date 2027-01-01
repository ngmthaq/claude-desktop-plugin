import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { useExit } from "../../shared/lib/anim";
import { clamp, popIn, ramp, useAppear, useCueAt, Visual } from "../../shared/lib/kit";
import { useLayout, useTheme } from "../../shared/theme";

export type VersusSide = { name: string; icon?: string; image?: string };
export type VersusStat = { label: string; left: string; right: string; winner?: "left" | "right" | "tie"; cue?: string };
export type VersusVisual = {
  left: VersusSide;
  right: VersusSide;
  /** ≤ 4 rows on 9:16 */
  stats?: VersusStat[];
  /** final score, e.g. "1 – 2" */
  score?: string;
  /** line under the score, e.g. "Chó thắng" */
  verdict?: string;
  /** narration phrase that reveals the score (default 85%) */
  scoreCue?: string;
};

/** Face-off on a split background: two fighters, VS badge, stat rows, final score. */
export const VersusScene: React.FC<{ visual: VersusVisual }> = ({ visual }) => {
  const t = useTheme();
  const L = useLayout();
  const frame = useCurrentFrame();
  const exit = useExit();
  const stats = (visual.stats ?? []).slice(0, 5);
  const at = useAppear(stats, 0.75, 18);
  const scoreAt = useCueAt(visual.scoreCue, 0.85);
  // 9:16: one size for everything, so the whole face-off fits between the top margin and the captions
  const need = 25.5 + stats.length * 13.2 + (visual.score ? 17.5 : 0);
  const u = L.vertical ? L.unit * Math.min(1.12, (L.height - L.padTop - L.padBottom) / L.unit / need) : L.unit;
  const icon = L.vertical ? u * 15 : L.unit * 18;
  const top = L.vertical ? L.padTop : L.unit * 5;
  const vs = popIn(frame, 6, 12);
  const side = (s: VersusSide, dir: -1 | 1) => {
    const r = ramp(frame, 0, 14);
    return (
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: L.unit, ...(L.vertical ? { opacity: r, transform: `translateY(${(1 - r) * L.unit * 4}px)` } : { transform: `translateX(${(1 - r) * dir * L.unit * 30}px)` }) }}>
        <div style={{ width: icon, height: icon, borderRadius: "50%", background: "rgba(255,255,255,0.16)", display: "flex", alignItems: "center", justifyContent: "center", border: `${L.unit * 0.6}px solid #fff` }}>
          <Visual image={s.image} icon={s.icon ?? "❔"} size={icon * 0.72} fit="cover" style={{ borderRadius: "50%" }} />
        </div>
        <div style={{ fontFamily: t.impact, fontSize: L.vertical ? u * 6.5 : L.unit * 6, lineHeight: L.vertical ? 1.15 : undefined, textTransform: "uppercase", color: "#fff", textShadow: "0 4px 0 rgba(0,0,0,0.25)" }}>{s.name}</div>
      </div>
    );
  };
  return (
    <AbsoluteFill style={{ opacity: exit, fontFamily: t.font, color: "#fff", padding: `${top}px ${L.vertical ? L.padX : L.padX * 0.6}px 0` }}>
      <div style={{ display: "flex", alignItems: "center", position: "relative" }}>
        {side(visual.left, -1)}
        <div style={{ position: "absolute", left: "50%", top: icon * 0.5, transform: `translate(-50%,-50%) scale(${vs}) rotate(-8deg)`, width: u * 14, height: u * 14, borderRadius: "50%", background: "#111", border: `${L.unit * 0.8}px solid ${t.accent2}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: t.impact, fontSize: u * 7, color: t.accent2 }}>
          VS
        </div>
        {side(visual.right, 1)}
      </div>
      <div style={{ marginTop: L.vertical ? u * 2.5 : L.unit * 4, display: "flex", flexDirection: "column", gap: L.vertical ? u * 1.2 : L.unit * 2.2, width: L.vertical ? "100%" : "70%", alignSelf: "center", marginLeft: "auto", marginRight: "auto" }}>
        {stats.map((s, i) => {
          const r = ramp(frame, at[i], 10);
          const win = interpolate(frame, [at[i] + 12, at[i] + 18], [0, 1], clamp);
          const cell = (v: string, w: boolean) => (
            <div style={{ flex: 1, textAlign: "center", fontWeight: 800, fontSize: L.vertical ? u * 4.6 : L.unit * 4.4, padding: `${L.vertical ? u * 0.7 : L.unit}px 0`, borderRadius: L.unit * 1.5, background: w ? `rgba(255,255,255,${0.28 * win})` : "rgba(0,0,0,0.18)", transform: `scale(${w && !L.vertical ? 1 + 0.06 * win : 1})` }}>
              {v} {w && win > 0.5 ? "✓" : ""}
            </div>
          );
          return (
            <div key={i} style={{ opacity: r, transform: `translateY(${(1 - r) * L.unit * 4}px)` }}>
              <div style={{ textAlign: "center", fontSize: L.vertical ? u * 2.9 : L.unit * 3.4, fontWeight: 800, letterSpacing: 1, textTransform: "uppercase", marginBottom: L.unit * 0.6 }}>
                <span style={{ background: "#111", padding: `${L.unit * 0.4}px ${L.unit * 2}px`, borderRadius: L.unit }}>{s.label}</span>
              </div>
              <div style={{ display: "flex", gap: L.unit * 3 }}>
                {cell(s.left, s.winner === "left" || s.winner === "tie")}
                {cell(s.right, s.winner === "right" || s.winner === "tie")}
              </div>
            </div>
          );
        })}
      </div>
      {visual.score ? (
        <div style={{ marginTop: L.vertical ? u * 2.5 : L.unit * 4, textAlign: "center", opacity: ramp(frame, scoreAt, 8), transform: `scale(${popIn(frame, scoreAt, 12)})` }}>
          <div style={{ fontFamily: t.impact, fontSize: L.vertical ? u * 10 : L.unit * 11, lineHeight: 1, textShadow: "0 6px 0 rgba(0,0,0,0.3)" }}>{visual.score}</div>
          {visual.verdict ? <div style={{ fontWeight: 800, fontSize: L.vertical ? u * 3.6 : L.unit * 4.4, textTransform: "uppercase", color: t.accent2 }}>{visual.verdict}</div> : null}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
