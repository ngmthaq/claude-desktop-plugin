import { AbsoluteFill, useCurrentFrame } from "remotion";
import { fitSize, useExit } from "../../shared/lib/anim";
import { PaperTexture, popIn, ramp, useAppear } from "../../shared/lib/kit";
import { useLayout, useTheme } from "../../shared/theme";

export type PaperItem = {
  /** flower | tree | house | sun | cloud | hive | bee | emoji (with icon) */
  shape: "flower" | "tree" | "house" | "sun" | "cloud" | "hive" | "bee" | "emoji";
  icon?: string;
  /** position 0…1 on the frame (default spread along the hills) */
  x?: number;
  y?: number;
  size?: number;
  color?: string;
  cue?: string;
};
export type PaperCraftVisual = {
  /** step card on top, e.g. "2. Cất vào tổ sáp" */
  step?: string;
  items?: PaperItem[];
  /** day (default) | sunset */
  time?: "day" | "sunset";
};

const SH = "drop-shadow(0 6px 4px rgba(0,0,0,0.28))";

const Shape: React.FC<{ it: PaperItem; s: number; frame: number }> = ({ it, s, frame }) => {
  const c = it.color;
  switch (it.shape) {
    case "flower":
      return (
        <svg width={s} height={s * 1.4} viewBox="0 0 100 140" style={{ filter: SH, overflow: "visible" }}>
          <rect x={46} y={50} width={8} height={90} fill="#3f9d5a" />
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx={50} cy={30} rx={14} ry={26} fill={c ?? "#ff8fab"} transform={`rotate(${a + Math.sin(frame / 20) * 4} 50 50)`} />
          ))}
          <circle cx={50} cy={50} r={13} fill="#ffd23f" />
        </svg>
      );
    case "tree":
      return (
        <svg width={s} height={s * 1.5} viewBox="0 0 100 150" style={{ filter: SH }}>
          <rect x={42} y={90} width={16} height={60} fill="#8b5a2b" />
          <circle cx={50} cy={60} r={42} fill={c ?? "#3f9d5a"} />
          <circle cx={30} cy={45} r={26} fill="#56b06d" />
        </svg>
      );
    case "house":
      return (
        <svg width={s} height={s} viewBox="0 0 100 100" style={{ filter: SH }}>
          <rect x={14} y={45} width={72} height={55} fill={c ?? "#fff2d6"} />
          <path d="M5 50 L50 10 L95 50 Z" fill="#e4572e" />
          <rect x={42} y={68} width={16} height={32} fill="#8b5a2b" />
          <rect x={22} y={56} width={14} height={14} fill="#8fd3ff" />
        </svg>
      );
    case "sun":
      return (
        <svg width={s} height={s} viewBox="0 0 100 100" style={{ filter: SH }}>
          <g transform={`rotate(${frame * 0.4} 50 50)`}>
            {Array.from({ length: 12 }).map((_, i) => (
              <path key={i} d="M50 2 L56 18 L44 18 Z" fill="#ffb703" transform={`rotate(${i * 30} 50 50)`} />
            ))}
          </g>
          <circle cx={50} cy={50} r={30} fill={c ?? "#ffd23f"} />
        </svg>
      );
    case "cloud":
      return (
        <svg width={s} height={s * 0.55} viewBox="0 0 100 55" style={{ filter: SH }}>
          <path d="M15 50 a15 15 0 0 1 5 -29 a20 20 0 0 1 36 -8 a16 16 0 0 1 28 12 a13 13 0 0 1 2 25 z" fill={c ?? "#ffffff"} />
        </svg>
      );
    case "hive":
      return (
        <svg width={s} height={s * 1.1} viewBox="0 0 100 110" style={{ filter: SH }}>
          <rect x={48} y={0} width={4} height={14} fill="#6b4423" />
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={20 - (i === 2 ? 6 : i === 1 || i === 3 ? 3 : 0)} y={12 + i * 18} width={60 + (i === 2 ? 12 : i === 1 || i === 3 ? 6 : 0)} height={20} rx={10} fill={i % 2 ? "#f6b93b" : "#f8c95a"} />
          ))}
          <ellipse cx={50} cy={74} rx={8} ry={9} fill="#5a3b22" />
        </svg>
      );
    case "bee":
      return (
        <svg width={s} height={s * 0.8} viewBox="0 0 100 80" style={{ filter: SH, transform: `translateY(${Math.sin(frame / 4) * 4}px)` }}>
          <ellipse cx={40} cy={20} rx={16} ry={20} fill="rgba(255,255,255,0.85)" transform={`rotate(${-20 + Math.sin(frame) * 15} 40 30)`} />
          <ellipse cx={60} cy={20} rx={16} ry={20} fill="rgba(255,255,255,0.85)" transform={`rotate(${20 - Math.sin(frame) * 15} 60 30)`} />
          <ellipse cx={50} cy={50} rx={30} ry={22} fill="#ffd23f" />
          <rect x={40} y={29} width={8} height={42} fill="#222" />
          <rect x={56} y={30} width={8} height={40} fill="#222" />
          <circle cx={76} cy={46} r={3} fill="#222" />
        </svg>
      );
    default:
      return <div style={{ fontSize: s * 0.8, filter: SH }}>{it.icon ?? "⭐"}</div>;
  }
};

/** Layered cut-paper world with real drop shadows; items pop up like pop-up-book pieces. */
export const PaperCraftScene: React.FC<{ visual: PaperCraftVisual }> = ({ visual }) => {
  const t = useTheme();
  const L = useLayout();
  const frame = useCurrentFrame();
  const exit = useExit();
  const items = visual.items ?? [];
  const at = useAppear(items, 0.6, 8);
  const W = L.width;
  const H = L.height;
  const sunset = visual.time === "sunset";
  const hills = [
    { y: 0.6, c: sunset ? "#e9a46b" : "#9ad17a", amp: 0.05, sp: 0.2 },
    { y: 0.68, c: sunset ? "#cf7c4d" : "#6fbf5e", amp: 0.06, sp: 0.35 },
    { y: 0.78, c: sunset ? "#a85a38" : "#4fa14c", amp: 0.04, sp: 0.5 },
  ];
  return (
    <AbsoluteFill style={{ opacity: exit, background: sunset ? "linear-gradient(180deg,#f7b267,#fcd5a5)" : undefined }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {hills.map((h, i) => {
          const off = Math.sin(frame / 60 + i) * W * 0.01 * h.sp;
          const y = H * h.y;
          return (
            <path
              key={i}
              d={`M ${-W * 0.1 + off} ${y} C ${W * 0.2 + off} ${y - H * h.amp * 2}, ${W * 0.45 + off} ${y + H * h.amp}, ${W * 0.7 + off} ${y - H * h.amp} S ${W * 1.1 + off} ${y}, ${W * 1.2} ${y} V ${H} H ${-W * 0.1} Z`}
              fill={h.c}
              style={{ filter: "drop-shadow(0 -6px 6px rgba(0,0,0,0.18))", transform: `translateY(${(1 - ramp(frame, i * 3, 12)) * H * 0.2}px)` }}
            />
          );
        })}
      </svg>
      <PaperTexture opacity={0.22} seed={29} scale={0.04} />
      {items.map((it, i) => {
        const s = L.unit * (it.size ?? (it.shape === "cloud" ? 22 : it.shape === "sun" ? 18 : 14));
        const sky = it.shape === "cloud" || it.shape === "sun";
        const rawX = (it.x ?? 0.15 + ((i * 0.7) / Math.max(1, items.length)) % 0.75) * W;
        const rawY = (it.y ?? (sky ? (L.vertical ? 0.36 : 0.25) : 0.7)) * H;
        // 9:16: pieces (and the drifting clouds) stay between the margins, under the step card
        const edge = L.padX + s / 2 + (it.shape === "cloud" ? L.unit * 2 : 0);
        const x = L.vertical ? Math.min(W - edge, Math.max(edge, rawX)) : rawX;
        const y = L.vertical ? Math.max(L.padTop + (visual.step ? L.unit * (visual.step.length > 24 ? 21 : 13) : 0) + s, rawY) : rawY;
        const p = popIn(frame, at[i], 12);
        return (
          <div key={i} style={{ position: "absolute", left: x - s / 2, top: y - s, transform: `scaleY(${p}) translateX(${it.shape === "cloud" ? Math.sin(frame / 40 + i) * L.unit * 2 : 0}px)`, transformOrigin: "50% 100%" }}>
            <Shape it={it} s={s} frame={frame} />
          </div>
        );
      })}
      {visual.step ? (
        <div style={{ position: "absolute", top: L.vertical ? L.padTop + L.unit * 1.5 : L.unit * 5, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <div style={{ background: "#fffdf6", padding: `${L.unit * 1.6}px ${L.unit * 3.6}px`, fontFamily: t.font, fontWeight: 800, color: "#2b2b2b", fontSize: fitSize(visual.step, L.unit * 5.2, 26), boxShadow: "0 8px 8px rgba(0,0,0,0.2)", transform: `rotate(-1.5deg) translateY(${(1 - ramp(frame, 4, 12)) * L.unit * (L.vertical ? 3 : -20)}px)`, opacity: L.vertical ? ramp(frame, 4, 8) : undefined, maxWidth: L.vertical ? L.contentW - L.unit * 2 : L.width * 0.84 }}>
            {visual.step}
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
