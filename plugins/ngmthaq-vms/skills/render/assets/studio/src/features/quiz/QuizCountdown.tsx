import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { useSceneConfig } from "../../shared/lib/anim";
import { fitSize, useCue, useExit, useStagger } from "../../shared/lib/anim";
import { clamp, popIn, ramp } from "../../shared/lib/kit";
import { useLayout, useTheme } from "../../shared/theme";
import type { QuizVisual } from "./QuizScene";

/** quiz, style "countdown": game-show card on a sunburst, a ticking clock badge, pills, green tick. */
export const QuizCountdown: React.FC<{ visual: QuizVisual & { number?: string; footer?: string } }> = ({ visual }) => {
  const t = useTheme();
  const L = useLayout();
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useSceneConfig();
  const exit = useExit();
  const options = (visual.options ?? []).slice(0, 4);
  const at = useStagger(options.length, 0.3, 12);
  const cue = useCue(visual.reveal ?? "\u0000", 0.65);
  const revealAt = visual.reveal ? cue : Math.round(durationInFrames * 0.65);
  const revealed = frame >= revealAt;
  const secs = Math.max(0, Math.ceil((revealAt - frame) / fps));
  const tick = frame < revealAt ? interpolate(frame % fps, [0, 4, 10], [1.15, 1, 1], clamp) : popIn(frame, revealAt, 10);
  const green = "#22c55e";
  const cw = L.vertical ? L.contentW : L.width * 0.56;
  const top = L.vertical ? L.padTop + L.unit * 1.2 : L.unit * 4;
  const badge = L.unit * (L.vertical ? 12 : 11);
  return (
    <AbsoluteFill style={{ opacity: exit, alignItems: "center", paddingTop: top, fontFamily: t.font, color: "#1d1b22" }}>
      <div style={{ width: badge, height: badge, borderRadius: "50%", background: revealed ? green : "#fff", border: `${L.unit * 0.8}px solid #1d1b22`, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: badge * 0.48, color: revealed ? "#fff" : "#ff5a1f", transform: `scale(${tick})`, boxShadow: "0 8px 0 rgba(0,0,0,0.2)", zIndex: 1 }}>
        {revealed ? "✓" : secs}
      </div>
      <div style={{ width: cw, marginTop: -badge * 0.3, background: "#fff", borderRadius: L.unit * 3, padding: `${badge * 0.4}px ${L.unit * 4}px ${L.unit * 3}px`, boxShadow: "0 10px 0 rgba(0,0,0,0.15)", transform: `scale(${ramp(frame, 0, 10)})` }}>
        {visual.number ? <div style={{ color: "#ff5a1f", fontWeight: 800, fontSize: L.unit * 3, letterSpacing: 1.5, textTransform: "uppercase" }}>{visual.number}</div> : null}
        <div style={{ fontWeight: 800, fontSize: fitSize(visual.question, L.unit * (L.vertical ? 7 : 5.2), 34), lineHeight: 1.15 }}>{visual.question}</div>
      </div>
      <div style={{ width: cw, marginTop: L.unit * (L.vertical ? 2 : 3), display: "flex", flexDirection: "column", gap: L.unit * 2 }}>
        {options.map((o, i) => {
          const r = ramp(frame, at(i), 8);
          const correct = i === visual.answer;
          const on = revealed && correct;
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: L.unit * 2, background: on ? green : "rgba(255,255,255,0.92)", color: on ? "#fff" : "#1d1b22", borderRadius: L.unit * 6, padding: `${L.unit * (L.vertical ? 1.4 : 1.8)}px ${L.unit * 3}px`, fontWeight: 800, fontSize: fitSize(o, L.unit * (L.vertical ? 5 : 3.8), 24), opacity: r * (revealed && !correct ? 0.55 : 1), transform: L.vertical ? `translateY(${(1 - r) * L.unit * 6}px) scale(${on ? Math.min(1, popIn(frame, revealAt, 10) * 0.1 + 0.9) : 1})` : `translateX(${(1 - r) * (i % 2 ? 1 : -1) * L.unit * 20}px) scale(${on ? popIn(frame, revealAt, 10) : 1})`, boxShadow: "0 6px 0 rgba(0,0,0,0.15)" }}>
              <div style={{ width: L.unit * 4, height: L.unit * 4, borderRadius: "50%", border: `${L.unit * 0.6}px solid ${on ? "#fff" : "#ff8a3d"}`, background: on ? "#fff" : "transparent", flex: "none" }} />
              <div style={{ flex: 1 }}>{o}</div>
              {on ? <div>✓</div> : null}
            </div>
          );
        })}
      </div>
      {visual.explain && revealed ? (
        <div style={{ width: cw, marginTop: L.unit * (L.vertical ? 2 : 3), textAlign: "center", fontWeight: 600, fontSize: L.unit * (L.vertical ? 4.2 : 3.2), color: "#fff", textShadow: "0 2px 4px rgba(0,0,0,0.3)", opacity: ramp(frame, revealAt + 8, 10) }}>{visual.explain}</div>
      ) : (
        <div style={{ marginTop: L.unit * 3, fontWeight: 800, fontSize: L.unit * 3, color: "#fff", letterSpacing: 2, textTransform: "uppercase" }}>{visual.footer ?? "Chốt đáp án đi!"}</div>
      )}
    </AbsoluteFill>
  );
};
