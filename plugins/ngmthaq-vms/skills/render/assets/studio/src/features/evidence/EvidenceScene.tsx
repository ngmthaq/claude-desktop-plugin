import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { fitSize, useExit } from "../../shared/lib/anim";
import { clamp, popIn, rng, useAppear, useCueAt, Visual } from "../../shared/lib/kit";
import { useLayout, useTheme } from "../../shared/theme";

export type EvidenceItem = {
  /** photo (polaroid), note (sticky note), card (red-pen index card) */
  type: "photo" | "note" | "card";
  text?: string;
  /** polaroid: emoji or image */
  icon?: string;
  image?: string;
  /** position 0…1 on the board (default: auto) */
  x?: number;
  y?: number;
  cue?: string;
};
export type EvidenceVisual = {
  /** typed index card pinned at the top */
  title?: string;
  items: EvidenceItem[];
  /** red strings between items, by index: [[0, 2], [1, 2]] */
  links?: [number, number][];
  /** big red stamp, e.g. "INSIDE JOB?" / "NGHI VẤN" */
  stamp?: string;
  stampCue?: string;
};

const AUTO: [number, number][] = [[0.26, 0.3], [0.74, 0.28], [0.3, 0.66], [0.72, 0.64], [0.5, 0.47], [0.22, 0.88], [0.78, 0.88]];

/** Detective cork board: polaroids, sticky notes, index cards pinned one by one, red string between. */
export const EvidenceScene: React.FC<{ visual: EvidenceVisual }> = ({ visual }) => {
  const t = useTheme();
  const L = useLayout();
  const frame = useCurrentFrame();
  const exit = useExit();
  const items = (visual.items ?? []).slice(0, 7);
  const at = useAppear(items, 0.65, 10);
  const stampAt = useCueAt(visual.stampCue, 0.8);
  const top = (L.vertical ? L.padTop : L.unit * 4) + (visual.title ? L.unit * 12 : 0);
  const bh = (L.vertical ? L.height * 0.67 : L.height * 0.86) - top;
  const bw = L.vertical ? L.contentW : L.width * 0.9;
  const bx = L.vertical ? L.padX : L.width * 0.05;
  const size = L.unit * (L.vertical ? 26 : 20);
  const slam = L.vertical ? 1.08 : 1.4;
  // 9:16: a pinned item (tilt and landing bounce included) never crosses the side margins
  const inside = (it: EvidenceItem, x: number) => {
    const half = (size * (it.type === "photo" ? 0.5 : it.type === "note" ? 0.43 : 0.55) + size * 0.07) * slam;
    return L.vertical ? Math.min(bx + bw - half, Math.max(bx + half, x)) : x;
  };
  const pos = items.map((it, i) => [inside(it, bx + (it.x ?? AUTO[i % AUTO.length][0]) * bw), top + (it.y ?? AUTO[i % AUTO.length][1]) * bh] as [number, number]);
  const pin = (color: string) => (
    <div style={{ position: "absolute", left: "50%", top: -L.unit * 1.2, width: L.unit * 2.4, height: L.unit * 2.4, marginLeft: -L.unit * 1.2, borderRadius: "50%", background: `radial-gradient(circle at 35% 35%, #fff 0%, ${color} 40%, #600 100%)`, boxShadow: "1px 2px 3px rgba(0,0,0,0.5)", zIndex: 2 }} />
  );

  return (
    <AbsoluteFill style={{ opacity: exit, color: "#111" }}>
      {visual.title ? (
        <div style={{ position: "absolute", top: L.vertical ? L.padTop + L.unit * 1.5 : L.unit * 3, left: "50%", transform: `translateX(-50%) rotate(-1deg) scale(${popIn(frame, 0, 10)})`, background: "#fdfbf3", backgroundImage: "repeating-linear-gradient(180deg, transparent 0 22px, rgba(80,120,200,0.25) 22px 23px)", padding: `${L.unit * 1.4}px ${L.unit * 4}px`, fontFamily: t.mono, fontWeight: 700, fontSize: fitSize(visual.title, L.unit * 3.6, 30), textTransform: "uppercase", boxShadow: "3px 5px 10px rgba(0,0,0,0.35)", maxWidth: L.vertical ? L.contentW * 0.92 : L.width * 0.86, width: L.vertical ? "max-content" : undefined, textAlign: "center" }}>
          {pin("#c62828")}
          {visual.title}
        </div>
      ) : null}
      <svg width={L.width} height={L.height} style={{ position: "absolute", inset: 0, zIndex: 3, pointerEvents: "none" }}>
        {(visual.links ?? []).map(([a, b], k) => {
          if (!pos[a] || !pos[b]) return null;
          const start = Math.max(at[a], at[b]) + 6;
          const d = interpolate(frame, [start, start + 12], [0, 1], clamp);
          const [x1, y1] = [pos[a][0], pos[a][1] - size * 0.5];
          const [x2, y2] = [pos[b][0], pos[b][1] - size * 0.5];
          const sag = Math.hypot(x2 - x1, y2 - y1) * 0.08;
          return <path key={k} d={`M ${x1} ${y1} Q ${(x1 + x2) / 2} ${(y1 + y2) / 2 + sag} ${x2} ${y2}`} stroke="#d01818" strokeWidth={L.unit * 0.45} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - d} style={{ filter: "drop-shadow(1px 2px 1px rgba(0,0,0,0.4))" }} />;
        })}
      </svg>
      {items.map((it, i) => {
        if (frame < at[i]) return null;
        const s = interpolate(frame, [at[i], at[i] + 5, at[i] + 9], [slam, 0.96, 1], clamp);
        const rot = (rng(i + 2) - 0.5) * 12;
        const [x, y] = pos[i];
        const base: React.CSSProperties = { position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, boxShadow: "3px 6px 12px rgba(0,0,0,0.45)" };
        if (it.type === "photo") {
          return (
            <div key={i} style={{ ...base, width: size, background: "#fafafa", padding: `${size * 0.06}px ${size * 0.06}px ${size * 0.04}px` }}>
              {pin("#c62828")}
              <div style={{ width: "100%", aspectRatio: "1", background: "#3a3a3a", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                <Visual image={it.image} icon={it.icon ?? "👤"} size={size * 0.8} fit="cover" style={{ filter: "grayscale(1) contrast(1.2)" }} />
              </div>
              {it.text ? <div style={{ fontFamily: t.hand, fontSize: size * 0.11, textAlign: "center", marginTop: size * 0.02 }}>{it.text}</div> : null}
            </div>
          );
        }
        if (it.type === "note") {
          return (
            <div key={i} style={{ ...base, width: size * 0.85, minHeight: size * 0.7, background: t.accent2, padding: size * 0.07, fontFamily: t.hand, fontSize: fitSize(it.text ?? "", size * 0.14, 30), lineHeight: 1.1 }}>
              {pin("#1565c0")}
              {it.text}
            </div>
          );
        }
        return (
          <div key={i} style={{ ...base, width: size * 1.1, background: "#fdfbf3", padding: size * 0.07, fontFamily: t.mono, fontWeight: 700, fontSize: fitSize(it.text ?? "", size * 0.12, 26), color: "#b71c1c", border: "2px solid #b71c1c" }}>
            {pin("#c62828")}
            {it.text}
          </div>
        );
      })}
      {visual.stamp && frame >= stampAt ? (
        <div style={{ position: "absolute", left: "50%", top: top + bh * 0.47, zIndex: 4, transform: `translate(-50%,-50%) rotate(-10deg) scale(${interpolate(frame, [stampAt, stampAt + 5, stampAt + 9], [L.vertical ? 1.2 : 2.2, 0.94, 1], clamp)})`, border: `${L.unit * 0.9}px solid #d01818`, color: "#d01818", background: "rgba(255,255,255,0.88)", fontFamily: t.impact, fontSize: L.vertical ? fitSize(visual.stamp, L.unit * 10, 12) : L.unit * 8, padding: `0 ${L.unit * 2.5}px`, letterSpacing: 1, whiteSpace: "nowrap" }}>
          {visual.stamp}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
