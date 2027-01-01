import { AbsoluteFill, Easing, Img, interpolate, interpolateColors, staticFile, useCurrentFrame } from "remotion";
import { useLayout, useTheme } from "../../shared/theme";

/**
 * Hook-first opener (the first ~7 s of a video). Visible and moving from frame 0: no fade-in,
 * hard cut out, everything readable inside the safe area at frame 0 (punch-in, tilt and shake included).
 * mode "shot": a real screenshot fills the frame (blurred, darkened, centred on `mark`) behind a crisp
 *   spotlight card with the key result (`spot`, typeset so it stays sharp) and a red stamp headline.
 * mode "gauge": fast count from `from` to `to` (red → green) with a green stamp headline.
 */
type Rect = [number, number, number, number];
type Props = {
  visual: {
    mode: "shot" | "gauge";
    text: string;
    src?: string;
    size?: [number, number];
    mark?: Rect;
    spot?: string;
    from?: number;
    to?: number;
    max?: number;
    unit?: string;
  };
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const fmt = (n: number) => (Math.round(n * 2) / 2).toString().replace(".", ",");
const BAD = "#e5484d";
const GOOD = "#6fd39a";

/** Rubber-stamp headline: solid coloured box, slight tilt, readable at frame 0 (tiny punch-in + short shake). */
const Stamp: React.FC<{ text: string; bg: string; fg: string; top: number }> = ({ text, bg, fg, top }) => {
  const L = useLayout();
  const frame = useCurrentFrame();
  const punch = 1.1;
  const s = interpolate(frame, [0, 6], [punch, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const shake = frame >= 2 && frame < 14 ? Math.sin(frame * 2.6) * L.unit * 0.6 * (1 - (frame - 2) / 12) : 0;
  const fs = L.unit * (L.vertical ? 7 : 6.4);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          transform: `translateX(${shake}px) rotate(-4deg) scale(${s})`,
          maxWidth: L.vertical ? L.contentW / punch - L.unit * 2.2 : L.width * 0.88, // 9:16: room for punch-in + tilt
          textWrap: L.vertical ? "balance" : undefined,
          boxSizing: "border-box",
          padding: `${L.unit * 1.6}px ${L.unit * 3.2}px`,
          borderRadius: L.unit * 2,
          background: bg,
          color: fg,
          fontWeight: 800,
          fontSize: fs,
          lineHeight: 1.12,
          letterSpacing: "-0.01em",
          textAlign: "center",
          border: `${L.unit * 0.45}px solid #ffffff38`,
          boxShadow: `0 ${L.unit * 1.2}px ${L.unit * 4}px #000b, inset 0 -${L.unit * 0.5}px 0 #0002`,
        }}
      >
        {text}
      </div>
    </div>
  );
};

export const HookScene: React.FC<Props> = ({ visual }) => {
  const t = useTheme();
  const L = useLayout();
  const frame = useCurrentFrame();

  if (visual.mode === "shot" && visual.src && visual.size) {
    const [iw, ih] = visual.size;
    const m = visual.mark ?? [0, 0, iw, ih];
    const cx = m[0] + m[2] / 2;
    const cy = m[1] + m[3] / 2;
    // Full-frame background: cover, centred on the mark, slow push-in, clamped so no edge shows.
    const zoom = interpolate(frame, [0, 110], [1, 1.08], clamp);
    const k = Math.max(L.width / iw, L.height / ih) * 1.05 * zoom;
    const bw = iw * k;
    const bh = ih * k;
    const bx = Math.min(0, Math.max(L.width - bw, L.width / 2 - cx * k));
    const by = Math.min(0, Math.max(L.height - bh, L.height * 0.45 - cy * k));
    // Spotlight card: crisp, large, typeset copy of the key result ("Label: value").
    const cardW = L.vertical ? L.width * 0.72 : L.width * 0.4;
    const cardCy = L.vertical ? L.height * 0.47 : L.height * 0.56;
    const pulse = 0.75 + 0.25 * Math.sin(frame / 9);
    const spot = visual.spot ?? "";
    const cut = spot.indexOf(":");
    const label = cut >= 0 ? spot.slice(0, cut + 1) : "";
    const value = cut >= 0 ? spot.slice(cut + 1).trim() : spot;
    // The card grows with its text up to 88% of the width (9:16: the side margins); longer results get smaller type so it never overflows.
    const maxW = L.vertical ? L.contentW : L.width * 0.88;
    const cardFs = Math.min(cardW * 0.15, (maxW * 0.9) / (label.length * 0.48 + value.length * 0.72 + 1.3));
    return (
      <AbsoluteFill style={{ fontFamily: t.font, background: "#0b0b0c", overflow: "hidden" }}>
        <Img src={staticFile(visual.src)} style={{ position: "absolute", left: bx, top: by, width: bw, height: bh, maxWidth: "none", filter: "blur(2px) brightness(0.62) saturate(0.85)" }} />
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 55% at 50% ${L.vertical ? 47 : 56}%, #0000 0%, #000a 70%, #000e 100%)` }} />
        <AbsoluteFill style={{ background: `linear-gradient(180deg, #000e 0%, #000c ${L.vertical ? 27 : 24}%, #0000 ${L.vertical ? 38 : 36}%, #0000 60%, #000d 100%)` }} />
        {spot ? (
          <div
            style={{
              position: "absolute",
              left: L.width / 2,
              top: cardCy,
              minWidth: cardW,
              maxWidth: maxW,
              transform: "translate(-50%, -50%)",
              boxSizing: "border-box",
              padding: `${cardFs * 0.42}px ${cardFs * 0.5}px`,
              borderRadius: L.unit * 2.6,
              background: "#1d1c1b",
              border: `${L.unit * 0.6}px solid ${BAD}`,
              boxShadow: `0 0 ${L.unit * 6 * pulse}px ${BAD}aa, 0 0 ${L.unit * 1.5}px ${BAD}, 0 ${L.unit * 1.5}px ${L.unit * 5}px #000c`,
              display: "flex",
              alignItems: "baseline",
              justifyContent: "center",
              gap: cardFs * 0.28,
              color: "#f3f1ec",
              whiteSpace: "nowrap",
            }}
          >
            {label ? <span style={{ fontSize: cardFs * 0.82, fontWeight: 600, opacity: 0.92 }}>{label}</span> : null}
            <span style={{ fontSize: cardFs * 1.15, fontWeight: 800, color: "#ff6b6f", fontVariantNumeric: "tabular-nums" }}>{value}</span>
          </div>
        ) : null}
        <Stamp text={visual.text} bg={BAD} fg="#fff" top={L.vertical ? L.padTop + L.unit * 4 : L.height * 0.1} />
      </AbsoluteFill>
    );
  }

  if (visual.mode !== "gauge") {
    // "shot" without src/size: show the stamp alone rather than an unrelated gauge.
    return (
      <AbsoluteFill style={{ fontFamily: t.font }}>
        <Stamp text={visual.text} bg={BAD} fg="#fff" top={L.vertical ? L.height * 0.4 : L.height * 0.4} />
      </AbsoluteFill>
    );
  }

  const from = visual.from ?? 0;
  const to = visual.to ?? 10;
  const max = visual.max ?? 10;
  const unit = visual.unit ?? "điểm";
  const p = interpolate(frame, [4, 34], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const score = from + (to - from) * p;
  const col = interpolateColors(p, [0, 1], [BAD, GOOD]);
  const glow = interpolate(frame, [26, 36, 70], [0, 1, 0.5], clamp);
  const D = L.vertical ? L.width * 0.6 : L.unit * 56;
  const sw = D * 0.085;
  const r = D / 2 - sw;
  const C = 2 * Math.PI * r;
  const arc = 0.75;
  return (
    <AbsoluteFill style={{ fontFamily: t.font }}>
      <div style={{ position: "absolute", left: (L.width - D) / 2, top: L.height * (L.vertical ? 0.34 : 0.3), width: D, height: D, filter: `drop-shadow(0 0 ${glow * L.unit * 4}px ${GOOD})` }}>
        <svg width={D} height={D} style={{ transform: "rotate(135deg)" }}>
          <circle cx={D / 2} cy={D / 2} r={r} fill="none" stroke={`${t.fg}1f`} strokeWidth={sw} strokeLinecap="round" strokeDasharray={`${C * arc} ${C}`} />
          <circle cx={D / 2} cy={D / 2} r={r} fill="none" stroke={col} strokeWidth={sw} strokeLinecap="round" strokeDasharray={`${C * (score / max) * arc} ${C}`} />
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontSize: D * 0.3, fontWeight: 900, color: col, lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{fmt(score)}</div>
          <div style={{ fontSize: D * 0.09, fontWeight: 700, color: t.muted }}>/ {max} {unit}</div>
        </div>
      </div>
      <Stamp text={visual.text} bg={GOOD} fg="#0b1020" top={L.vertical ? L.padTop + L.unit * 4 : L.height * 0.06} />
    </AbsoluteFill>
  );
};
