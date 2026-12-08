import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { fitSize, useExit } from "../../shared/lib/anim";
import { clamp, ramp, useCueAt } from "../../shared/lib/kit";
import { useLayout, useTheme } from "../../shared/theme";

export type MythFactVisual = {
  /** small title above the card (default "MYTH OR FACT?") */
  kicker?: string;
  /** the claim, ≤ ~60 chars */
  claim: string;
  verdict: "myth" | "fact";
  /** stamp label override, e.g. "SAI" / "ĐÚNG" (default MYTH / FACT) */
  stamp?: string;
  /** narration phrase at which the stamp slams down (default 60%) */
  reveal?: string;
  /** one short line under the card after the stamp */
  explain?: string;
};

/** A claim card on a grey board; a red MYTH or green FACT rubber stamp slams onto it. */
export const MythFactScene: React.FC<{ visual: MythFactVisual }> = ({ visual }) => {
  const t = useTheme();
  const L = useLayout();
  const frame = useCurrentFrame();
  const exit = useExit();
  const at = useCueAt(visual.reveal, 0.6);
  const myth = visual.verdict === "myth";
  const color = myth ? t.accent : t.accent2;
  const card = ramp(frame, 0, 12);
  const slam = interpolate(frame, [at, at + 5, at + 9], [2.4, 0.92, 1], clamp);
  const shake = frame >= at && frame < at + 8 ? Math.sin(frame * 3) * L.unit * 0.6 : 0;
  const w = L.vertical ? L.width * 0.82 : L.width * 0.5;
  return (
    <AbsoluteFill style={{ opacity: exit, fontFamily: t.font, color: "#1d1b22", alignItems: "center", paddingTop: L.vertical ? L.height * 0.1 : L.unit * 6 }}>
      <div style={{ fontWeight: 800, fontSize: L.unit * (L.vertical ? 7.5 : 6), letterSpacing: 1, marginBottom: L.unit * 4 }}>{visual.kicker ?? "MYTH OR FACT?"}</div>
      <div style={{ position: "relative", width: w, transform: `translate(${shake}px, ${(1 - card) * L.unit * 10}px) rotate(-1.5deg)`, opacity: card }}>
        <div style={{ background: "#fff", borderRadius: L.unit * 1.5, padding: `${L.unit * 6}px ${L.unit * 5}px`, boxShadow: "0 18px 40px rgba(0,0,0,0.18)" }}>
          <div style={{ fontFamily: t.classic, fontSize: L.unit * 12, lineHeight: 0.6, color: "#c7c7c7" }}>“</div>
          <div style={{ fontWeight: 800, fontSize: fitSize(visual.claim, L.unit * (L.vertical ? 8 : 6), 32), lineHeight: 1.2 }}>{visual.claim}</div>
        </div>
        {frame >= at ? (
          <div
            style={{
              position: "absolute",
              right: -L.unit * 2,
              bottom: -L.unit * 5,
              transform: `rotate(-12deg) scale(${slam})`,
              border: `${L.unit * 1}px solid ${color}`,
              color,
              padding: `${L.unit * 0.6}px ${L.unit * 3}px`,
              fontFamily: t.impact,
              fontSize: L.unit * (L.vertical ? 12 : 9),
              letterSpacing: 2,
              background: "rgba(255,255,255,0.85)",
              borderRadius: L.unit,
              mixBlendMode: "multiply",
            }}
          >
            {visual.stamp ?? (myth ? "MYTH" : "FACT")}
          </div>
        ) : null}
      </div>
      {visual.explain ? (
        <div style={{ marginTop: L.unit * 10, width: w, fontSize: L.unit * (L.vertical ? 5 : 3.8), fontWeight: 600, lineHeight: 1.3, textAlign: "center", opacity: ramp(frame, at + 10, 10) }}>{visual.explain}</div>
      ) : null}
    </AbsoluteFill>
  );
};
