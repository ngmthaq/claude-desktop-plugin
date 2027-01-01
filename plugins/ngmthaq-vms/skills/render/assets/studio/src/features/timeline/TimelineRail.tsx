import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { fitSize, useExit } from "../../shared/lib/anim";
import { clamp, popIn, ramp, useAppear } from "../../shared/lib/kit";
import { useLayout, useTheme } from "../../shared/theme";
import type { TimelineVisual } from "./TimelineScene";

// ---- timeline · rail (Timeline Rail) ---------------------------------------------------------
/** Deep green page, a cream rail down the middle, glowing nodes and cards with big gold years. */
export const TimelineRail: React.FC<{ visual: TimelineVisual & { events: { label: string; text: string; cue?: string; icon?: string }[] } }> = ({ visual }) => {
  const t = useTheme();
  const L = useLayout();
  const frame = useCurrentFrame();
  const exit = useExit();
  const events = (visual.events ?? []).slice(0, L.vertical ? 5 : 4);
  const at = useAppear(events, 0.75, 10);
  const top = (L.vertical ? L.padTop : L.unit * 5) + (visual.heading ? L.unit * 12 : 0);
  const span = (L.vertical ? L.height * 0.67 : L.height * 0.8) - top;
  const railX = L.vertical ? L.padX + L.unit * 2.8 : L.width * 0.5;
  const step = span / Math.max(1, events.length);
  const draw = interpolate(frame, [0, at[events.length - 1] ?? 30], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ opacity: exit, fontFamily: t.font, color: "#1d1b22" }}>
      {visual.heading ? <div style={{ position: "absolute", top: L.vertical ? L.padTop : L.unit * 4, left: L.vertical ? L.padX : 0, right: L.vertical ? L.padX : 0, textAlign: "center", fontWeight: 800, color: t.accent2, fontSize: L.unit * (L.vertical ? 7 : 5.5) }}>{visual.heading}</div> : null}
      <div style={{ position: "absolute", left: railX - L.unit * 0.6, top, width: L.unit * 1.2, height: span * draw, background: "#f3ead2", borderRadius: L.unit }} />
      {events.map((e, i) => {
        const r = ramp(frame, at[i], 10);
        const y = top + i * step + step * 0.15;
        const left = L.vertical || i % 2 === 0;
        const cw = L.vertical ? L.width - L.padX - railX - L.unit * 5 : L.width * 0.36;
        const glow = Math.max(0, 1 - (frame - at[i]) / 30);
        return (
          <div key={i}>
            <div style={{ position: "absolute", left: railX - L.unit * 2, top: y + L.unit * 2, width: L.unit * 4, height: L.unit * 4, borderRadius: "50%", background: t.accent, border: `${L.unit * 0.6}px solid #f3ead2`, transform: `scale(${popIn(frame, at[i], 10)})`, boxShadow: `0 0 ${L.unit * (2 + glow * 4)}px ${t.accent}` }} />
            <div style={{ position: "absolute", top: y, ...(L.vertical ? { left: railX + L.unit * 5 } : left ? { right: L.width - railX + L.unit * 5 } : { left: railX + L.unit * 5 }), width: cw, background: "#f6efdc", borderRadius: L.unit * 1.6, padding: `${L.unit * 1.4}px ${L.unit * 2.4}px`, display: "flex", gap: L.unit * 2, alignItems: "center", opacity: r, transform: L.vertical ? `translateY(${(1 - r) * L.unit * 4}px)` : `translateX(${(1 - r) * (left ? -1 : 1) * L.unit * 8}px)`, boxShadow: "0 8px 18px rgba(0,0,0,0.25)" }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 800, fontSize: L.unit * (L.vertical ? 7 : 5.4), lineHeight: 1, color: "#c8961e" }}>{e.label}</div>
                <div style={{ fontWeight: 600, fontSize: fitSize(e.text, L.unit * (L.vertical ? 4 : 3.2), 36), lineHeight: 1.2 }}>{e.text}</div>
              </div>
              {e.icon ? <div style={{ fontSize: L.unit * 7 }}>{e.icon}</div> : null}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
