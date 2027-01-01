import { AbsoluteFill, useCurrentFrame } from "remotion";
import { PaperTexture } from "../../shared/lib/kit";
import { useLayout, useTheme } from "../../shared/theme";

// ---- map · parchment (Parchment Map) ------------------------------------------------------------
/** Antique treatment around the regular map: sepia ink, stained paper, compass rose, burnt edges. */
export const ParchmentFrame: React.FC<{ children: React.ReactNode; title?: string; subtitle?: string }> = ({ children, title, subtitle }) => {
  const t = useTheme();
  const L = useLayout();
  const frame = useCurrentFrame();
  const r = L.unit * (L.vertical ? 11 : 9);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: "sepia(0.75) saturate(1.3) hue-rotate(-8deg) contrast(1.05)" }}>{children}</AbsoluteFill>
      <PaperTexture opacity={0.35} seed={31} scale={0.03} />
      {title ? (
        <div style={{ position: "absolute", left: L.vertical ? L.padX : L.unit * 6, right: L.vertical ? L.padX : undefined, top: L.vertical ? L.padTop + L.unit : L.unit * 3, fontFamily: t.classic, color: "#4a2f17" }}>
          <div style={{ fontStyle: "italic", fontWeight: 900, fontSize: L.unit * (L.vertical ? 8 : 6), lineHeight: 1 }}>{title}</div>
          {subtitle ? <div style={{ fontSize: L.unit * 2.6, letterSpacing: 3, textTransform: "uppercase", marginTop: L.unit }}>{subtitle}</div> : null}
        </div>
      ) : null}
      <svg width={r * 2} height={r * 2} viewBox="-50 -50 100 100" style={{ position: "absolute", right: L.vertical ? L.padX : L.unit * 5, bottom: L.vertical ? L.padBottom : L.unit * 16, transform: `rotate(${Math.sin(frame / 40) * 3}deg)` }}>
        <circle r={44} fill="none" stroke="#5a3a1c" strokeWidth={1.5} />
        <circle r={38} fill="none" stroke="#5a3a1c" strokeWidth={0.8} />
        {[0, 90, 180, 270].map((a) => <path key={a} d="M0 -46 L7 0 L0 6 L-7 0 Z" fill={a === 0 ? "#a23b2a" : "#5a3a1c"} transform={`rotate(${a})`} />)}
        {[45, 135, 225, 315].map((a) => <path key={a} d="M0 -30 L4 0 L-4 0 Z" fill="#7a5a3a" transform={`rotate(${a})`} />)}
        <text y={-48} textAnchor="middle" fontSize={10} fontFamily="serif" fill="#5a3a1c">N</text>
      </svg>
      <AbsoluteFill style={{ boxShadow: `inset 0 0 ${L.unit * 12}px rgba(80,40,5,0.6)`, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
