import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { fitSize, useExit } from "../../shared/lib/anim";
import { clamp, countUp, popIn, ramp, rng, useCueAt } from "../../shared/lib/kit";
import { Character, type Mood } from "../../shared/characters/Character";
import { useLayout, useTheme } from "../../shared/theme";

export type PopInfoVisual = {
  /** flat illustrated place: store | street | office | room | park */
  place?: "store" | "street" | "office" | "room" | "park";
  /** the cartoon person (human from the character kit) */
  person?: { hair?: "short" | "long" | "bun" | "bald"; color?: string; color2?: string; outfit?: string; mood?: Mood; accessory?: "hat" | "bow" | "glasses" | "scarf" | "crown" | "none" };
  /** the stat bubble: emoji + big value (counts up) + label */
  stat: { icon?: string; value: string; label?: string };
  /** narration phrase at which the bubble pops (default 25%) */
  cue?: string;
  /** small heading on top */
  heading?: string;
};

const Place: React.FC<{ kind: string; W: number; H: number; floor: number }> = ({ kind, W, H, floor }) => {
  const palette = ["#ff8a65", "#4fc3f7", "#ffd54f", "#81c784", "#ba68c8", "#f06292", "#4db6ac"];
  if (kind === "store") {
    return (
      <g>
        {[0, 1].map((side) => (
          <g key={side} transform={`translate(${side ? W * 0.62 : W * 0.02},0)`}>
            <rect x={0} y={H * 0.12} width={W * 0.36} height={floor - H * 0.12} fill="#e9dcc6" />
            {[0, 1, 2, 3, 4].map((r) => (
              <g key={r}>
                <rect x={0} y={H * 0.12 + r * (floor - H * 0.12) / 5 + (floor - H * 0.12) / 5 - H * 0.01} width={W * 0.36} height={H * 0.01} fill="#b9a27f" />
                {Array.from({ length: 6 }).map((_, k) => (
                  <rect key={k} x={W * 0.01 + k * W * 0.058} y={H * 0.12 + r * (floor - H * 0.12) / 5 + H * 0.02} width={W * 0.045} height={(floor - H * 0.12) / 5 - H * 0.035} rx={W * 0.008} fill={palette[(r * 3 + k + side) % palette.length]} />
                ))}
              </g>
            ))}
          </g>
        ))}
        <rect x={0} y={floor} width={W} height={H - floor} fill="#d9c9ad" />
        <path d={`M ${W * 0.4} ${floor} L ${W * 0.3} ${H} M ${W * 0.6} ${floor} L ${W * 0.7} ${H}`} stroke="#c9b896" strokeWidth={4} />
      </g>
    );
  }
  if (kind === "office" || kind === "room") {
    return (
      <g>
        <rect x={W * 0.55} y={H * 0.12} width={W * 0.34} height={H * 0.26} rx={8} fill="#bfe6ff" stroke="#fff" strokeWidth={10} />
        <rect x={0} y={floor} width={W} height={H - floor} fill={kind === "office" ? "#cfd8dc" : "#e6c9a8"} />
        {kind === "office" ? (
          <g>
            <rect x={W * 0.52} y={floor - H * 0.12} width={W * 0.42} height={H * 0.02} fill="#8d6e63" />
            <rect x={W * 0.62} y={floor - H * 0.22} width={W * 0.18} height={H * 0.11} rx={6} fill="#37474f" />
            <rect x={W * 0.635} y={floor - H * 0.21} width={W * 0.15} height={H * 0.085} fill="#4fc3f7" />
          </g>
        ) : (
          <g>
            <rect x={W * 0.5} y={floor - H * 0.12} width={W * 0.46} height={H * 0.12} rx={20} fill="#ef8354" />
            <rect x={W * 0.5} y={floor - H * 0.2} width={W * 0.46} height={H * 0.1} rx={20} fill="#f4a261" />
          </g>
        )}
      </g>
    );
  }
  if (kind === "park") {
    return (
      <g>
        <rect x={0} y={floor} width={W} height={H - floor} fill="#8bc34a" />
        {[0.1, 0.75, 0.9].map((x, i) => (
          <g key={i}>
            <rect x={W * x} y={floor - H * 0.16} width={W * 0.03} height={H * 0.16} fill="#795548" />
            <circle cx={W * x + W * 0.015} cy={floor - H * 0.2} r={W * 0.09} fill={i % 2 ? "#66bb6a" : "#4caf50"} />
          </g>
        ))}
      </g>
    );
  }
  // street
  return (
    <g>
      {Array.from({ length: 6 }).map((_, i) => {
        const bw = W * 0.18;
        const bh = H * (0.25 + rng(i) * 0.25);
        return (
          <g key={i}>
            <rect x={i * bw * 0.95 - bw * 0.1} y={floor - bh} width={bw} height={bh} fill={palette[i % palette.length]} opacity={0.85} />
            {Array.from({ length: 6 }).map((_, k) => (
              <rect key={k} x={i * bw * 0.95 + (k % 2) * bw * 0.4} y={floor - bh + H * 0.03 + Math.floor(k / 2) * H * 0.06} width={bw * 0.25} height={H * 0.035} fill="#fff8e1" />
            ))}
          </g>
        );
      })}
      <rect x={0} y={floor} width={W} height={H - floor} fill="#90a4ae" />
    </g>
  );
};

/** Flat vector infographic: a cartoon person in a warm, simple place and a big stat bubble. */
export const PopInfoScene: React.FC<{ visual: PopInfoVisual }> = ({ visual }) => {
  const t = useTheme();
  const L = useLayout();
  const frame = useCurrentFrame();
  const exit = useExit();
  const W = L.width;
  const H = L.height;
  const floor = L.vertical ? H * 0.6 : H * 0.72;
  const at = useCueAt(visual.cue, 0.25);
  const p = visual.person ?? {};
  const charH = L.vertical ? H * 0.3 : H * 0.5;
  const talk = Math.abs(Math.sin(frame * 0.5)) * 0.5;
  const blink = frame % 80 < 4 ? 1 : 0;
  const pop = popIn(frame, at, 12);
  const bub = L.vertical ? Math.min(1, pop) : pop;
  const bw = L.vertical ? W * 0.64 : W * 0.34;
  return (
    <AbsoluteFill style={{ opacity: exit, fontFamily: t.font }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <Place kind={visual.place ?? "store"} W={W} H={H} floor={floor} />
      </svg>
      <div style={{ position: "absolute", left: L.vertical ? L.padX : W * 0.12, top: floor - charH * 0.72, width: charH * 0.77, height: charH, transform: `translateY(${(1 - ramp(frame, 0, 12)) * charH * 0.3}px)` }}>
        <svg viewBox="0 0 200 260" width="100%" height="100%" style={{ overflow: "visible" }}>
          <Character kind="human" color={p.color} color2={p.color2 ?? "#2b2b2b"} outfit={p.outfit ?? "#ffb347"} hair={p.hair ?? "short"} mood={p.mood ?? "happy"} accessory={p.accessory} talk={talk} blink={blink} wave={frame > at ? 60 + Math.sin(frame * 0.3) * 20 : 0} />
        </svg>
      </div>
      {visual.heading ? (
        <div style={{ position: "absolute", top: L.vertical ? L.padTop : L.unit * 3, left: L.vertical ? L.padX : 0, right: L.vertical ? L.padX : 0, textAlign: "center", fontWeight: 800, fontSize: L.unit * 6, color: "#1d1b22", textShadow: "0 0 12px #fff" }}>{visual.heading}</div>
      ) : null}
      <div style={{ position: "absolute", right: L.vertical ? L.padX : W * 0.14, top: L.vertical ? L.padTop + (visual.heading ? L.unit * 11 : 0) : H * 0.14, width: bw, transform: `scale(${bub})`, transformOrigin: "10% 100%" }}>
        <div style={{ position: "relative", display: "flex", alignItems: "center", gap: L.unit * 2, background: "#1d4e89", color: "#fff", borderRadius: L.unit * 8, padding: `${L.unit * 2.4}px ${L.unit * 3.4}px`, boxShadow: "0 10px 0 rgba(0,0,0,0.12)" }}>
          {visual.stat.icon ? <div style={{ fontSize: L.unit * 12, lineHeight: 1 }}>{visual.stat.icon}</div> : null}
          <div>
            <div style={{ fontWeight: 800, fontSize: fitSize(visual.stat.value, L.unit * 11, 6), lineHeight: 1 }}>{countUp(visual.stat.value, interpolate(frame, [at, at + 24], [0, 1], clamp))}</div>
            {visual.stat.label ? <div style={{ display: "inline-block", marginTop: L.unit, background: t.accent2, color: "#111", fontWeight: 800, fontSize: L.unit * 3.4, padding: `${L.unit * 0.3}px ${L.unit * 1.4}px`, borderRadius: L.unit * 2 }}>{visual.stat.label}</div> : null}
          </div>
          <div style={{ position: "absolute", left: L.unit * 6, bottom: -L.unit * 4, width: 0, height: 0, borderLeft: `${L.unit * 2}px solid transparent`, borderRight: `${L.unit * 2}px solid transparent`, borderTop: `${L.unit * 4.5}px solid #1d4e89` }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
