import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { fitSize, useExit } from "../../shared/lib/anim";
import { clamp, countUp, ramp } from "../../shared/lib/kit";
import { useLayout, useTheme } from "../../shared/theme";

export type SwissVisual = {
  /** huge number or word, e.g. "73%" (numbers count up) */
  number?: string;
  /** the statement under it (≤ ~40 chars), set big and black */
  text: string;
  /** small supporting line */
  small?: string;
  /** top-left / top-right meta labels */
  kicker?: string;
  page?: string;
  /** bottom meta line, parts separated by " / " */
  footer?: string;
  /** red block (default) | blue | black */
  block?: "red" | "blue" | "black";
  /** shape accent: circle (default) | square | none */
  mark?: "circle" | "square" | "none";
};

/** International Typographic Style: strict grid, a colour block, a huge number, black rules. */
export const SwissScene: React.FC<{ visual: SwissVisual }> = ({ visual }) => {
  const t = useTheme();
  const L = useLayout();
  const frame = useCurrentFrame();
  const exit = useExit();
  const W = L.width;
  const H = L.height;
  const m = L.vertical ? L.padX : L.unit * 6;
  const colW = (W - m * 2) / 6;
  const blockColor = visual.block === "blue" ? t.accent2 : visual.block === "black" ? "#111" : t.accent;
  const blockH = L.vertical ? H * 0.37 : H * 0.62;
  const blockW = L.vertical ? W : W * 0.5;
  const wipe = interpolate(frame, [0, 12], [0, 1], { ...clamp, easing: (x) => 1 - (1 - x) ** 3 });
  const count = ramp(frame, 8, 24);
  const meta: React.CSSProperties = { fontSize: L.unit * 2.4, fontWeight: 800, letterSpacing: 2, textTransform: "uppercase" };
  const textTop = L.vertical ? blockH + L.unit * 6 : H * 0.18;
  const textLeft = L.vertical ? m : W * 0.54;
  return (
    <AbsoluteFill style={{ opacity: exit, fontFamily: t.font, color: "#111" }}>
      {/* grid */}
      {Array.from({ length: 7 }).map((_, i) => (
        <div key={i} style={{ position: "absolute", top: 0, bottom: 0, left: m + i * colW, width: 1, background: "rgba(0,0,0,0.08)" }} />
      ))}
      <div style={{ position: "absolute", left: 0, top: 0, width: blockW * (L.vertical ? 1 : wipe), height: blockH * (L.vertical ? wipe : 1), background: blockColor }} />
      <div style={{ position: "absolute", top: L.vertical ? L.padTop : L.unit * 4, left: m, right: m, display: "flex", justifyContent: "space-between", color: "#fff", mixBlendMode: "difference", ...meta }}>
        <span>{visual.page ?? ""}</span>
        <span>{visual.kicker ?? ""}</span>
      </div>
      {visual.number ? (
        <div
          style={{
            position: "absolute",
            left: L.vertical ? m : m - L.unit,
            top: L.vertical ? L.padTop + L.unit * 6.6 : H * 0.2,
            fontWeight: 800,
            fontSize: fitSize(visual.number, L.unit * (L.vertical ? 34 : 30), L.vertical ? 3.4 : 4, L.vertical ? 0.3 : 0.5),
            lineHeight: 0.85,
            letterSpacing: -L.unit * 0.8,
            color: "#111",
            transform: `translateY(${(1 - ramp(frame, 4, 14)) * L.unit * 10}px)`,
          }}
        >
          {countUp(visual.number, count)}
        </div>
      ) : null}
      <div style={{ position: "absolute", left: textLeft, right: m, top: textTop, opacity: ramp(frame, 14, 12), transform: `translate${L.vertical ? "Y" : "X"}(${(1 - ramp(frame, 14, 12)) * L.unit * (L.vertical ? 4 : 8)}px)` }}>
        <div style={{ height: L.unit * 0.8, width: colW * 1.5, background: "#111", marginBottom: L.unit * 3 }} />
        <div style={{ fontWeight: 800, fontSize: fitSize(visual.text, L.unit * (L.vertical ? 10 : 7.5), L.vertical ? 24 : 30), lineHeight: 1, textTransform: "uppercase", letterSpacing: -1 }}>{visual.text}</div>
        {visual.small ? <div style={{ marginTop: L.unit * 3, fontSize: L.unit * 3.2, lineHeight: 1.35, maxWidth: colW * 4, fontWeight: 600 }}>{visual.small}</div> : null}
      </div>
      {visual.mark !== "none" ? (
        <div
          style={{
            position: "absolute",
            right: m + colW * 0.2,
            top: L.vertical ? H * 0.5 : H * 0.58,
            width: colW * (L.vertical ? 1.8 : 1.2),
            height: colW * (L.vertical ? 1.8 : 1.2),
            borderRadius: visual.mark === "square" ? 0 : "50%",
            background: visual.block === "blue" ? t.accent : t.accent2,
            transform: `scale(${ramp(frame, 22, 14)})`,
          }}
        />
      ) : null}
      {visual.footer ? (
        <div style={{ position: "absolute", left: m, right: m, bottom: L.vertical ? L.padBottom + L.unit * 2 : L.unit * 14, display: "flex", gap: L.unit * 3, borderTop: "2px solid #111", paddingTop: L.unit, opacity: ramp(frame, 26, 10), ...meta }}>
          {visual.footer.split(" / ").map((p, i) => (
            <span key={i}>{p}</span>
          ))}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
