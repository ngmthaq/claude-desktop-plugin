import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { CaptionChunk } from "../types";
import type { CaptionLook } from "../styles/presets";
import { useLayout, useTheme } from "../theme";

/**
 * Phrase-level captions. The active chunk is shown; the word currently being
 * spoken (estimated by character position inside the chunk) is highlighted.
 * `look` comes from the video's style (box by default).
 * On 9:16 every look stays in the caption lane from useLayout() (side margin → TikTok's buttons).
 */
export const Captions: React.FC<{
  captions: CaptionChunk[];
  /** name tag above the caption (story dialogue) */
  speaker?: string;
  /** film-subtitle look: no box, white text with a soft shadow, inside the letterbox area */
  cinematic?: boolean;
  /** paper look (collage scenes): no box, dark ink text, active word in red */
  paper?: boolean;
  look?: CaptionLook;
}> = ({ captions, speaker, cinematic, paper, look }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = useTheme();
  const { vertical, unit, width, height, captionLeft, captionRight } = useLayout();
  const lane = width - captionLeft - captionRight;
  const laneCss: React.CSSProperties = vertical ? { paddingLeft: captionLeft, paddingRight: captionRight } : {};
  const ms = (frame / fps) * 1000;
  const chunk = captions.find((c) => ms >= c.startMs && ms < c.endMs);
  const mode: CaptionLook = look ?? (paper ? "paper" : cinematic ? "cinematic" : "box");
  if (!chunk || mode === "none") return null;

  const words = chunk.text.split(/\s+/).filter(Boolean);
  const total = chunk.text.replace(/\s+/g, "").length || 1;
  const progress = (ms - chunk.startMs) / Math.max(1, chunk.endMs - chunk.startMs);
  // start fraction of every word inside the chunk
  const starts: number[] = [];
  let acc = 0;
  for (const w of words) {
    starts.push(acc / total);
    acc += w.length;
  }
  const current = Math.max(0, starts.reduce((acc2, s, i) => (progress >= s ? i : acc2), 0));
  const base = vertical ? unit * 6.2 : unit * 4.6;
  const bottom = vertical ? height * 0.2 : unit * 5;

  if (mode === "punch") {
    // 1–3 words at a time, huge, outlined; the current word in the accent colour
    const groups: number[][] = [];
    let g: number[] = [];
    let len = 0;
    words.forEach((w, i) => {
      if (g.length && (g.length >= 3 || len + w.length > 12)) {
        groups.push(g);
        g = [];
        len = 0;
      }
      g.push(i);
      len += w.length;
    });
    if (g.length) groups.push(g);
    const gi = Math.max(0, groups.findIndex((grp) => grp.includes(current)));
    const grp = groups[gi] ?? [];
    const groupStartMs = chunk.startMs + (starts[grp[0] ?? 0] ?? 0) * (chunk.endMs - chunk.startMs);
    const since = ((ms - groupStartMs) / 1000) * fps;
    const pop = interpolate(since, [0, 3, 6], [0.7, 1.12, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const fit = (vertical ? unit * 13 : unit * 9) * Math.min(1, 12 / Math.max(6, grp.reduce((a, i) => a + words[i].length + 1, 0)));
    // 9:16: words wrap inside the lane first; only a single word wider than the lane shrinks
    const popMax = 1.12;
    const size = vertical ? Math.min(fit, lane / popMax / (Math.max(1, ...grp.map((i) => words[i].length)) * 0.6)) : fit;
    return (
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingTop: vertical ? height * 0.28 : height * 0.3, ...laneCss, pointerEvents: "none" }}>
        <div style={{ transform: `scale(${pop})`, textAlign: "center", maxWidth: vertical ? lane / popMax : "88%", lineHeight: 1.02 }}>
          {grp.map((i) => (
            <span
              key={i}
              style={{
                fontFamily: t.impact,
                fontSize: size,
                textTransform: "uppercase",
                color: i === current ? t.accent : "#ffffff",
                WebkitTextStroke: `${size * 0.09}px #000`,
                paintOrder: "stroke fill",
                textShadow: `0 ${size * 0.06}px 0 #000`,
              }}
            >
              {words[i]}{" "}
            </span>
          ))}
        </div>
      </AbsoluteFill>
    );
  }

  if (mode === "novel") {
    // visual-novel dialogue box: name tag + typed text + ▼
    const shown = chunk.text.slice(0, Math.ceil(chunk.text.length * Math.min(1, progress * 1.6)));
    return (
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: vertical ? height * 0.19 : unit * 4, ...laneCss, pointerEvents: "none" }}>
        <div style={{ position: "relative", width: vertical ? "100%" : "80%" }}>
          {speaker ? (
            <div
              style={{
                position: "absolute", left: unit * 3, top: -unit * 4, zIndex: 1,
                background: t.accent, color: "#fff", fontFamily: t.font, fontWeight: 800, fontSize: base * 0.62,
                padding: `${unit * 0.6}px ${unit * 2.4}px`, borderRadius: unit * 1.2,
              }}
            >
              {speaker}
            </div>
          ) : null}
          <div
            style={{
              minHeight: base * 2.9, background: "rgba(40,30,60,0.78)", border: `${unit * 0.4}px solid rgba(255,255,255,0.85)`,
              borderRadius: unit * 2.4, padding: `${unit * 3}px ${unit * 3.4}px`, color: "#fff", fontFamily: t.font,
              fontWeight: 600, fontSize: base * 0.82, lineHeight: 1.3, boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
            }}
          >
            {shown}
            <span style={{ position: "absolute", right: unit * 2.4, bottom: unit * 1.4, color: t.accent, opacity: frame % 20 < 12 ? 1 : 0.2 }}>▼</span>
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  const styles: Record<string, { box: React.CSSProperties; on: string; off: string; font?: string; pill?: string }> = {
    box: { box: { background: "rgba(0,0,0,0.55)" }, on: t.accent2, off: t.fg },
    light: { box: { background: "rgba(255,255,255,0.92)", boxShadow: "0 6px 20px rgba(0,0,0,0.12)" }, on: t.accent, off: "#1d1b22" },
    karaoke: { box: { background: "rgba(15,15,15,0.82)", borderRadius: unit * 2.4 }, on: "#ffffff", off: "rgba(255,255,255,0.55)", pill: t.accent },
    paper: { box: { background: "transparent", textShadow: "0 0 10px rgba(255,255,255,0.95), 0 0 22px rgba(255,255,255,0.9)" }, on: "#161412", off: "rgba(22,20,18,0.32)" },
    cinematic: { box: { background: "transparent", textShadow: "0 2px 6px rgba(0,0,0,0.9), 0 0 24px rgba(0,0,0,0.6)" }, on: "#fff6dc", off: "rgba(255,255,255,0.72)" },
    terminal: { box: { background: "rgba(0,0,0,0.6)", border: `1px solid ${t.accent}55`, textShadow: `0 0 8px ${t.accent}` }, on: t.accent, off: `${t.accent}77`, font: t.pixel },
    hand: { box: { background: "transparent", textShadow: "0 0 10px #fff, 0 0 20px #fff" }, on: "#d62828", off: "#1d1b22", font: t.hand },
    comic: { box: { background: "#ffe14d", border: `${unit * 0.5}px solid #111`, borderRadius: 0, boxShadow: `${unit * 0.8}px ${unit * 0.8}px 0 #111` }, on: "#e63946", off: "#111", font: t.hand },
    pixel: { box: { background: "#000", border: `${unit * 0.6}px double #fff`, borderRadius: 0 }, on: "#ffd23f", off: "#fff", font: t.pixel },
  };
  const st = styles[mode] ?? styles.box;
  const sizeK = mode === "pixel" || mode === "terminal" ? 1.25 : mode === "hand" || mode === "comic" ? 1.1 : 1;

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom: mode === "cinematic" ? (vertical ? height * 0.2 : unit * 3) : bottom,
        ...laneCss,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          maxWidth: vertical ? "100%" : "75%",
          textAlign: "center",
          fontFamily: st.font ?? t.font,
          fontWeight: st.font ? 400 : 800,
          fontSize: base * sizeK,
          lineHeight: 1.25,
          padding: `${unit * 1.2}px ${unit * 2.4}px`,
          borderRadius: unit * 2,
          ...st.box,
        }}
      >
        {speaker ? (
          <div
            style={{
              fontSize: base * 0.6,
              fontWeight: 800,
              color: mode === "cinematic" ? "#e8c07a" : t.accent,
              letterSpacing: mode === "cinematic" ? 3 : 1,
              textTransform: mode === "cinematic" ? "uppercase" : undefined,
              marginBottom: unit * 0.4,
            }}
          >
            {speaker}
          </div>
        ) : null}
        {words.map((w, i) => {
          const active = progress >= starts[i];
          const isNow = st.pill && i === current;
          return (
            <span
              key={i}
              style={{
                color: isNow ? "#0b0b0b" : active ? st.on : st.off,
                background: isNow ? st.pill : undefined,
                borderRadius: isNow ? unit * 0.8 : undefined,
                padding: isNow ? `0 ${unit * 0.5}px` : undefined,
              }}
            >
              {w}
              {i < words.length - 1 ? " " : ""}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
