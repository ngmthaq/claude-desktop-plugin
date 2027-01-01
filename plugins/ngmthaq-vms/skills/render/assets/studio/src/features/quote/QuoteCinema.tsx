import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { useSceneConfig } from "../../shared/lib/anim";
import { fitSize, useExit } from "../../shared/lib/anim";
import { clamp, Grain, ramp } from "../../shared/lib/kit";
import { useLayout, useTheme } from "../../shared/theme";
import type { QuoteVisual } from "./QuoteScene";

// ---- quote · cinema (Quote Cinema) -------------------------------------------------------------
/** Still, cinematic quote: warm black, drifting light leak, italic serif with one gold word, attribution. */
export const QuoteCinema: React.FC<{ visual: QuoteVisual & { by?: string } }> = ({ visual }) => {
  const t = useTheme();
  const L = useLayout();
  const frame = useCurrentFrame();
  const { durationInFrames } = useSceneConfig();
  const exit = useExit(14);
  const words = visual.text.split(/\s+/).filter(Boolean);
  const size = fitSize(visual.text.replace(/\*/g, ""), L.unit * (L.vertical ? 9.5 : 7.5), L.vertical ? 34 : 60, 0.6);
  const push = interpolate(frame, [0, durationInFrames], [1, 1.06]);
  // 9:16: text still clears the side margins at the end of the push-in
  const pad = L.vertical ? L.width / 2 - (L.width / 2 - L.padX) / 1.06 : L.padX;
  const leakX = interpolate(frame, [0, durationInFrames], [10, 40]);
  return (
    <AbsoluteFill style={{ opacity: exit }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at ${leakX}% 15%, rgba(255,170,90,0.35), transparent 55%)` }} />
      <AbsoluteFill style={{ justifyContent: "center", padding: `0 ${pad}px`, paddingBottom: L.vertical ? L.height * 0.12 : 0, transform: `scale(${push})` }}>
        <div style={{ fontFamily: t.classic, fontSize: size * 1.8, lineHeight: 0.6, color: t.accent, opacity: ramp(frame, 0, 20) }}>“</div>
        <div style={{ fontFamily: t.classic, fontSize: size, lineHeight: 1.25, color: "#f3ece2" }}>
          {words.map((w, i) => {
            const hi = /^\*.*\*[.,!?]?$/.test(w);
            const o = interpolate(frame, [6 + i * 4, 20 + i * 4], [0, 1], clamp);
            return (
              <span key={i} style={{ opacity: o, fontStyle: hi ? "italic" : undefined, color: hi ? t.accent : undefined, filter: `blur(${(1 - o) * 4}px)` }}>
                {w.replace(/\*/g, "")}{" "}
              </span>
            );
          })}
        </div>
        {visual.by || visual.label ? (
          <div style={{ marginTop: L.unit * 5, display: "flex", alignItems: "center", gap: L.unit * 2, opacity: ramp(frame, 10 + words.length * 4, 16) }}>
            <div style={{ width: L.unit * 8, height: 2, background: t.accent }} />
            <div style={{ fontFamily: t.font, fontWeight: 600, letterSpacing: 4, fontSize: L.unit * 2.8, color: "#d8cbb8", textTransform: "uppercase" }}>{visual.by ?? visual.label}</div>
          </div>
        ) : null}
      </AbsoluteFill>
      <Grain opacity={0.14} seed={3} />
    </AbsoluteFill>
  );
};
