import { AbsoluteFill, Img, interpolate, useCurrentFrame } from "remotion";
import { useExit } from "../../shared/lib/anim";
import { clamp, halftone, popIn, ramp, rng, src, useAppear } from "../../shared/lib/kit";
import { useLayout, useTheme } from "../../shared/theme";

export type ZineVisual = {
  /** ransom-note title: every letter cut from a different "magazine" (≤ ~22 chars) */
  title?: string;
  /** cut-out picture in the middle (halftone black & white) … */
  image?: string;
  /** … or a big emoji/glyph treated the same way */
  icon?: string;
  /** strip of typewriter text on tape under the picture */
  tagline?: string;
  /** torn notes that get stuck on one by one */
  notes?: { text: string; cue?: string }[];
};

const torn = (w: number, h: number, seed: number) => {
  const pts: string[] = [];
  const n = 18;
  for (let i = 0; i <= n; i++) pts.push(`${(i / n) * w},${rng(seed + i) * h * 0.06}`);
  for (let i = 0; i <= n; i++) pts.push(`${w - rng(seed + 40 + i) * w * 0.04},${(i / n) * h}`);
  for (let i = n; i >= 0; i--) pts.push(`${(i / n) * w},${h - rng(seed + 80 + i) * h * 0.06}`);
  for (let i = n; i >= 0; i--) pts.push(`${rng(seed + 120 + i) * w * 0.04},${(i / n) * h}`);
  return pts.join(" ");
};

/** DIY zine on kraft paper: ransom-note title, torn pink paper, halftone cut-out, tape, notes. */
export const ZineScene: React.FC<{ visual: ZineVisual }> = ({ visual }) => {
  const t = useTheme();
  const L = useLayout();
  const frame = useCurrentFrame();
  const exit = useExit();
  const notes = (visual.notes ?? []).slice(0, 3);
  const at = useAppear(notes, 0.7, 24);
  const letters = [...(visual.title ?? "")];
  const fonts = [t.impact, t.classic, t.mono, t.font, t.serif, t.hand];
  const top = L.vertical ? L.padTop + L.unit : L.unit * 4;
  const ls = L.unit * (L.vertical ? 9 : 7) * Math.min(1, 14 / Math.max(8, letters.length));
  const picTop = top + ls * (letters.length > 12 ? 3 : 2) + L.unit * 3;
  // picture + tagline strip must end above the captions
  const picW = Math.min(L.vertical ? L.contentW * 0.84 : L.height * 0.6, L.height - L.padBottom - picTop - L.unit * 9);
  // letters grouped by word, so a line only ever breaks between words
  const words: { ch: string; i: number }[][] = [];
  letters.forEach((ch, i) => {
    if (ch === " ") words.push([]);
    else (words.at(-1) ?? (words.push([]), words.at(-1)!)).push({ ch, i });
  });
  const pink = t.accent;

  return (
    <AbsoluteFill style={{ opacity: exit, color: "#111" }}>
      <div style={{ position: "absolute", top, left: L.padX * (L.vertical ? 1 : 0.5), right: L.padX * (L.vertical ? 1 : 0.5), display: "flex", flexWrap: "wrap", justifyContent: "center", gap: L.unit * 0.5, rowGap: L.unit * 1.4 }}>
        {words.filter((w) => w.length).map((w, wi) => (
          <div key={wi} style={{ display: "flex", flexWrap: "nowrap", gap: L.unit * 0.5, marginRight: ls * 0.3 }}>
        {w.map(({ ch, i }) => {
          const k = Math.floor(rng(i + 3) * 5);
          const bg = ["#111", "#fff", pink, "#ffd23f", "#e9e4d8"][k];
          const fg = k === 0 ? "#fff" : "#111";
          const show = popIn(frame, i * 1.5, 8);
          return (
            <div key={i} style={{ background: bg, color: fg, fontFamily: fonts[Math.floor(rng(i + 9) * fonts.length)], fontSize: ls * (0.85 + rng(i) * 0.3), lineHeight: 1, padding: `${ls * 0.06}px ${ls * 0.12}px`, transform: `rotate(${(rng(i + 1) - 0.5) * 14}deg) scale(${show})`, boxShadow: "2px 3px 0 rgba(0,0,0,0.25)", textTransform: rng(i + 5) > 0.5 ? "uppercase" : "lowercase", fontWeight: 800 }}>
              {ch}
            </div>
          );
        })}
          </div>
        ))}
      </div>
      {/* torn pink paper + picture */}
      <div style={{ position: "absolute", left: (L.width - picW) / 2, top: picTop, width: picW, height: picW, transform: `rotate(-3deg) scale(${ramp(frame, 8, 12)})` }}>
        <svg width={picW * 1.1} height={picW * 1.05} style={{ position: "absolute", left: -picW * 0.05, top: -picW * 0.02 }}>
          <polygon points={torn(picW * 1.1, picW * 1.05, 7)} fill={pink} />
        </svg>
        <div style={{ position: "absolute", inset: picW * 0.08, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {visual.image ? (
            <Img src={src(visual.image)} style={{ width: "100%", height: "100%", objectFit: "contain", filter: "grayscale(1) contrast(1.6) drop-shadow(6px 6px 0 #fff) drop-shadow(-6px -6px 0 #fff)" }} />
          ) : (
            <div style={{ fontSize: picW * 0.6, lineHeight: 1, filter: "grayscale(1) contrast(1.8) drop-shadow(8px 8px 0 #fff)" }}>{visual.icon ?? "📼"}</div>
          )}
          <div style={{ position: "absolute", inset: 0, background: halftone("rgba(0,0,0,0.35)", L.unit * 1.2, 0.3), mixBlendMode: "multiply", maskImage: "radial-gradient(circle, #000 55%, transparent 72%)" }} />
        </div>
        <div style={{ position: "absolute", left: picW * 0.35, top: -L.unit * 2, width: picW * 0.3, height: L.unit * 4, background: "rgba(255,255,220,0.65)", transform: "rotate(4deg)" }} />
      </div>
      {visual.tagline ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: picTop + picW + L.unit * 2, ...(L.vertical ? { left: L.padX, right: L.padX } : {}), display: "flex", justifyContent: "center", opacity: ramp(frame, 16, 10) }}>
          <div style={{ background: "#fff", fontFamily: t.mono, fontSize: L.unit * 3.6, padding: `${L.unit * 0.8}px ${L.unit * 2}px`, transform: "rotate(1.5deg)", boxShadow: "2px 3px 0 rgba(0,0,0,0.25)" }}>{visual.tagline}</div>
        </div>
      ) : null}
      {notes.map((nt, i) => {
        const s = interpolate(frame, [at[i], at[i] + 6, at[i] + 10], [L.vertical ? 1.3 : 1.6, 0.95, 1], clamp);
        if (frame < at[i]) return null;
        const left = i % 2 === 0;
        return (
          <div key={i} style={{ position: "absolute", [left ? "left" : "right"]: L.vertical ? L.padX + L.unit : L.unit * 4, transformOrigin: L.vertical ? (left ? "0% 50%" : "100% 50%") : undefined, top: picTop + picW * (0.1 + i * 0.32), maxWidth: L.width * 0.38, background: i % 2 ? "#ffd23f" : "#fff", fontFamily: t.hand, fontSize: L.unit * 4.4, lineHeight: 1.05, padding: `${L.unit * 1.2}px ${L.unit * 1.8}px`, transform: `rotate(${left ? -5 : 4}deg) scale(${s})`, boxShadow: "3px 4px 0 rgba(0,0,0,0.3)" }}>
            {nt.text}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
