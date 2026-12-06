import { AbsoluteFill, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { fitSize, useExit, useSceneCaptions } from "../lib/anim";
import { useLayout, useTheme } from "../theme";
import type { CaptionChunk } from "../types";

// "Cắt báo" — newspaper clippings dropped on a desk / cork board, a highlighter that runs across
// the phrase the voice is reading, red-pen circles, a rubber stamp. Everything is drawn in code:
// write headlines in your own words, quote at most one short sentence, and name the outlet + date
// (link the article in the description). Never paste or screenshot whole articles.

export type NewsClip = {
  /** outlet name as plain text, e.g. "VnExpress", "Reuters" (no logos) */
  outlet: string;
  /** publication date as shown, e.g. "06/12/2026" */
  date?: string;
  /** small section label: "CÔNG NGHỆ", "KINH TẾ"… */
  section?: string;
  /** the headline, in your own words */
  headline: string;
  /** one-sentence standfirst (sapo) */
  dek?: string;
  /** 1–3 short paragraphs (paraphrase; one short quote at most) */
  body?: string[];
  /** picture inside the clipping (file under public/ or URL) and its caption/credit */
  image?: string;
  imageCaption?: string;
  /** phrases (from headline/dek/body) that get a yellow highlighter when the narration says them */
  highlight?: string[];
  /** phrases that get a hand-drawn red circle */
  circle?: string[];
  /** narration phrase at which this clipping lands (default: spread across the scene) */
  cue?: string;
  /** small line at the bottom, e.g. "Tóm tắt theo Reuters — không phải nguyên văn" (recommended) */
  note?: string;
  /** paper (default, old newsprint) | web (online article card) | tabloid (red masthead, shouty) */
  style?: "paper" | "web" | "tabloid";
  /** rotation in degrees (default: small alternating tilt) */
  tilt?: number;
};

export type NewsVisual = {
  clips: NewsClip[];
  /** desk (dark wood, default) | cork (pin board) | dark (the theme background) */
  board?: "desk" | "cork" | "dark";
  /** rubber stamp over the last clipping: { text: "ĐÃ XÁC NHẬN", cue } */
  stamp?: { text: string; cue?: string; color?: string };
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const INK = "#1d1a16";
const PAPER = "#f1e8d2";

/** Frame at which `phrase` is spoken, searching the whole scene narration (across caption chunks). */
const phraseFrame = (captions: CaptionChunk[], phrase: string, fps: number): number | null => {
  if (!phrase) return null;
  let text = "";
  const map: { start: number; startMs: number; endMs: number; len: number }[] = [];
  for (const c of captions) {
    map.push({ start: text.length, startMs: c.startMs, endMs: c.endMs, len: c.text.length });
    text += c.text + " ";
  }
  const norm = (s: string) => s.toLocaleLowerCase().replace(/[.,!?;:"“”'‘’…()]/g, "").replace(/\s+/g, " ");
  const hay = norm(text);
  const needle = norm(phrase).trim();
  // normalising may shift indexes slightly; search in the normalised text and map back proportionally
  const idx = hay.indexOf(needle);
  if (idx < 0) {
    const first = needle.split(" ").slice(0, 2).join(" ");
    const j = first ? hay.indexOf(first) : -1;
    if (j < 0) return null;
    return phraseFrame(captions, first === needle ? "" : first, fps);
  }
  const ratio = text.length / Math.max(1, hay.length);
  const pos = idx * ratio;
  const m = [...map].reverse().find((x) => x.start <= pos) ?? map[0];
  if (!m) return null;
  const frac = Math.min(1, (pos - m.start) / Math.max(1, m.len));
  return Math.round(((m.startMs + frac * (m.endMs - m.startMs)) / 1000) * fps);
};

type Mark = { phrase: string; kind: "hl" | "circle"; at: number };

/** Render text with highlighter / circle marks at the given frames. */
const Marked: React.FC<{ text: string; marks: Mark[]; frame: number; unit: number }> = ({ text, marks, frame, unit }) => {
  const lower = text.toLocaleLowerCase();
  const hits: { s: number; e: number; m: Mark }[] = [];
  for (const m of marks) {
    const i = lower.indexOf(m.phrase.toLocaleLowerCase());
    if (i >= 0 && !hits.some((h) => i < h.e && i + m.phrase.length > h.s)) hits.push({ s: i, e: i + m.phrase.length, m });
  }
  hits.sort((a, b) => a.s - b.s);
  const out: React.ReactNode[] = [];
  let cur = 0;
  hits.forEach((h, k) => {
    if (h.s > cur) out.push(text.slice(cur, h.s));
    const p = interpolate(frame, [h.m.at, h.m.at + 14], [0, 1], clamp);
    const seg = text.slice(h.s, h.e);
    if (h.m.kind === "hl") {
      out.push(
        <span
          key={k}
          style={{
            backgroundImage: "linear-gradient(100deg, rgba(255,222,40,0.0) 0%, rgba(255,222,40,0.85) 3%, rgba(255,214,30,0.75) 97%, rgba(255,222,40,0) 100%)",
            backgroundRepeat: "no-repeat",
            backgroundSize: `${p * 100}% 72%`,
            backgroundPosition: "0 70%",
            boxDecorationBreak: "clone",
            WebkitBoxDecorationBreak: "clone",
            padding: `0 ${unit * 0.2}px`,
          }}
        >
          {seg}
        </span>,
      );
    } else {
      out.push(
        <span key={k} style={{ position: "relative", display: "inline-block", whiteSpace: "nowrap" }}>
          {seg}
          <svg
            viewBox="0 0 100 40"
            preserveAspectRatio="none"
            style={{ position: "absolute", left: "-8%", top: "-30%", width: "116%", height: "160%", overflow: "visible", pointerEvents: "none" }}
          >
            <path
              d="M52,3 C80,2 98,10 97,21 C96,33 70,38 46,37 C20,36 2,30 3,19 C4,8 28,2 58,5"
              fill="none"
              stroke="#d22b2b"
              strokeWidth={2.6}
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - p}
              style={{ strokeWidth: unit * 0.55 }}
            />
          </svg>
        </span>,
      );
    }
    cur = h.e;
  });
  if (cur < text.length) out.push(text.slice(cur));
  return <>{out}</>;
};

/** jagged top/bottom edge for a torn-out clipping */
const tornPath = (seed: string) => {
  const pts: string[] = [];
  const n = 26;
  for (let i = 0; i <= n; i++) pts.push(`${(i / n) * 100}% ${random(`${seed}t${i}`) * 1.6}%`);
  for (let i = 0; i <= 6; i++) pts.push(`${100 - random(`${seed}r${i}`) * 0.6}% ${(i / 6) * 100}%`);
  for (let i = n; i >= 0; i--) pts.push(`${(i / n) * 100}% ${100 - random(`${seed}b${i}`) * 1.8}%`);
  for (let i = 6; i >= 0; i--) pts.push(`${random(`${seed}l${i}`) * 0.6}% ${(i / 6) * 100}%`);
  return `polygon(${pts.join(", ")})`;
};

const Board: React.FC<{ kind: string; W: number; H: number }> = ({ kind, W, H }) => {
  if (kind === "dark") return null;
  const cork = kind === "cork";
  return (
    <AbsoluteFill style={{ background: cork ? "#b08455" : "linear-gradient(160deg, #4a3121 0%, #2e1d12 100%)" }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: cork ? 0.55 : 0.35, mixBlendMode: "multiply" }}>
        <filter id="vms-board">
          <feTurbulence type={cork ? "fractalNoise" : "turbulence"} baseFrequency={cork ? "0.6" : "0.004 0.12"} numOctaves={cork ? 3 : 2} seed={4} />
          <feColorMatrix type="matrix" values={cork ? "0 0 0 0 0.35  0 0 0 0 0.2  0 0 0 0 0.08  0 0 0 1.2 -0.2" : "0 0 0 0 0.15  0 0 0 0 0.08  0 0 0 0 0.03  0 0 0 0.9 0"} />
        </filter>
        <rect width={W} height={H} filter="url(#vms-board)" />
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(255,220,170,0.18) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.55) 100%)" }} />
    </AbsoluteFill>
  );
};

const Clipping: React.FC<{
  clip: NewsClip; i: number; width: number; marks: Mark[]; frame: number; unit: number; vertical: boolean; pinned: boolean;
}> = ({ clip, i, width, marks, frame, unit, vertical, pinned }) => {
  const t = useTheme();
  const style = clip.style ?? "paper";
  const u = unit * (vertical ? 1.22 : 0.95);
  const headSize = fitSize(clip.headline, u * (style === "tabloid" ? 8.4 : 7), style === "tabloid" ? 26 : 40, 0.6);
  const web = style === "web";
  const paper = !web;
  const imgSrc = clip.image ? (/^https?:/.test(clip.image) ? clip.image : staticFile(clip.image.replace(/^\/+/, ""))) : null;
  return (
    <div style={{ position: "relative", width, filter: "drop-shadow(0 18px 24px rgba(0,0,0,0.45)) drop-shadow(0 3px 4px rgba(0,0,0,0.35))" }}>
      <div
        style={{
          position: "relative",
          background: web ? "#ffffff" : PAPER,
          color: INK,
          clipPath: paper ? tornPath(`clip${i}`) : undefined,
          borderRadius: web ? u * 2 : 0,
          padding: web ? 0 : `${u * 4.2}px ${u * 4}px ${u * 4.6}px`,
          overflow: "hidden",
        }}
      >
        {paper ? (
          <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.32, mixBlendMode: "multiply", pointerEvents: "none" }}>
            <filter id={`vms-paper-${i}`}>
              <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves={3} seed={i + 2} />
              <feColorMatrix type="matrix" values="0 0 0 0 0.55  0 0 0 0 0.45  0 0 0 0 0.3  0 0 0 0.6 0" />
            </filter>
            <rect width="100%" height="100%" filter={`url(#vms-paper-${i})`} />
          </svg>
        ) : null}
        {paper ? (
          <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(150,110,40,0.28) 100%)", pointerEvents: "none" }} />
        ) : null}

        {/* masthead */}
        {style === "tabloid" ? (
          <div style={{ background: "#d0202a", color: "#fff", margin: `${-u * 4.2}px ${-u * 4}px ${u * 2.4}px`, padding: `${u * 1.6}px ${u * 4}px`, display: "flex", justifyContent: "space-between", alignItems: "baseline", fontFamily: t.display }}>
            <span style={{ fontWeight: 700, fontSize: u * 6, letterSpacing: u * 0.2, textTransform: "uppercase" }}>{clip.outlet}</span>
            <span style={{ fontSize: u * 2.8, opacity: 0.9 }}>{clip.date}</span>
          </div>
        ) : web ? (
          <div style={{ background: "#f2f3f5", borderBottom: "1px solid #dde0e4", padding: `${u * 1.6}px ${u * 3}px`, display: "flex", alignItems: "center", gap: u * 1.4, fontFamily: t.font }}>
            <div style={{ display: "flex", gap: u * 0.7 }}>
              {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
                <div key={c} style={{ width: u * 1.4, height: u * 1.4, borderRadius: "50%", background: c }} />
              ))}
            </div>
            <div style={{ flex: 1, background: "#fff", borderRadius: u * 1.2, padding: `${u * 0.5}px ${u * 1.6}px`, fontSize: u * 2.4, color: "#55595f", fontWeight: 600 }}>{clip.outlet}</div>
          </div>
        ) : (
          <div style={{ textAlign: "center", fontFamily: t.serif, marginBottom: u * 2.2 }}>
            <div style={{ fontWeight: 900, fontSize: u * 5.4, letterSpacing: u * 0.3, textTransform: "uppercase", lineHeight: 1.1 }}>{clip.outlet}</div>
            <div style={{ borderTop: `${u * 0.35}px solid ${INK}`, borderBottom: `1px solid ${INK}`, height: u * 0.5, margin: `${u * 1}px 0 ${u * 0.6}px` }} />
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: u * 2.4, fontStyle: "italic", opacity: 0.8 }}>
              <span>{clip.section ?? ""}</span>
              <span>{clip.date ?? ""}</span>
            </div>
          </div>
        )}

        <div style={{ position: "relative", padding: web ? `${u * 3}px ${u * 3.4}px ${u * 3.6}px` : 0 }}>
          {web && (clip.section || clip.date) ? (
            <div style={{ fontFamily: t.font, fontSize: u * 2.5, color: "#9a1c1c", fontWeight: 700, marginBottom: u * 1, textTransform: "uppercase", letterSpacing: u * 0.1 }}>
              {[clip.section, clip.date].filter(Boolean).join(" · ")}
            </div>
          ) : null}
          <div
            style={{
              fontFamily: style === "tabloid" ? t.display : web ? t.font : t.serif,
              fontWeight: style === "tabloid" ? 700 : web ? 800 : 900,
              fontSize: headSize,
              lineHeight: 1.18,
              textTransform: style === "tabloid" ? "uppercase" : undefined,
              letterSpacing: style === "tabloid" ? u * 0.05 : undefined,
            }}
          >
            <Marked text={clip.headline} marks={marks} frame={frame} unit={u} />
          </div>
          {clip.dek ? (
            <div style={{ marginTop: u * 1.8, fontFamily: web ? t.font : t.serif, fontStyle: web ? undefined : "italic", fontWeight: web ? 600 : 400, fontSize: u * 3.4, lineHeight: 1.4, color: "#3a342c" }}>
              <Marked text={clip.dek} marks={marks} frame={frame} unit={u} />
            </div>
          ) : null}
          {imgSrc ? (
            <div style={{ marginTop: u * 2.2 }}>
              <div style={{ position: "relative", width: "100%", aspectRatio: "16 / 9", overflow: "hidden", background: "#ccc" }}>
                <Img
                  src={imgSrc}
                  style={{ width: "100%", height: "100%", objectFit: "cover", filter: paper ? "grayscale(1) contrast(1.25) sepia(0.25)" : undefined }}
                />
                {paper ? (
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      backgroundImage: `radial-gradient(rgba(0,0,0,0.35) ${u * 0.18}px, transparent ${u * 0.22}px)`,
                      backgroundSize: `${u * 0.7}px ${u * 0.7}px`,
                      mixBlendMode: "multiply",
                    }}
                  />
                ) : null}
              </div>
              {clip.imageCaption ? <div style={{ fontFamily: t.serif, fontStyle: "italic", fontSize: u * 2.3, marginTop: u * 0.7, opacity: 0.75 }}>{clip.imageCaption}</div> : null}
            </div>
          ) : null}
          {(clip.body ?? []).slice(0, 3).map((para, k) => (
            <p
              key={k}
              style={{
                margin: `${u * 1.8}px 0 0`,
                fontFamily: web ? t.font : t.serif,
                fontSize: u * 3.2,
                lineHeight: 1.5,
                textAlign: web ? "left" : "justify",
                hyphens: "auto",
                color: "#2a251f",
              }}
            >
              <Marked text={para} marks={marks} frame={frame} unit={u} />
            </p>
          ))}
          {clip.note ? (
            <div style={{ marginTop: u * 2, paddingTop: u * 1, borderTop: `1px solid rgba(0,0,0,0.25)`, fontFamily: web ? t.font : t.serif, fontStyle: "italic", fontSize: u * 2.3, opacity: 0.7 }}>
              {clip.note}
            </div>
          ) : null}
        </div>
      </div>
      {pinned ? (
        <div style={{ position: "absolute", left: "50%", top: -u * 1.6, transform: "translateX(-50%)" }}>
          <div style={{ width: u * 4.2, height: u * 4.2, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #ff8a80 0%, #d3302f 45%, #7d1414 100%)", boxShadow: `0 ${u * 0.8}px ${u * 1.2}px rgba(0,0,0,0.5)` }} />
        </div>
      ) : (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: -u * 1.4,
            width: u * 16,
            height: u * 4,
            transform: `translateX(-50%) rotate(${i % 2 ? 3 : -4}deg)`,
            background: "rgba(245,238,215,0.55)",
            boxShadow: "0 1px 3px rgba(0,0,0,0.15)",
          }}
        />
      )}
    </div>
  );
};

/** Newspaper-clipping ("cắt báo") scene. */
export const NewsScene: React.FC<{ visual: NewsVisual }> = ({ visual }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = useTheme();
  const L = useLayout();
  const captions = useSceneCaptions();
  const exit = useExit(8);
  const clips = (visual.clips ?? []).slice(0, 5);
  const n = Math.max(1, clips.length);
  const W = L.width;
  const H = L.height;
  const board = visual.board ?? "desk";

  // when each clipping lands, and when each mark is drawn
  const arrive = clips.map((c, i) => {
    const f = c.cue ? phraseFrame(captions, c.cue, fps) : null;
    return f ?? Math.round(4 + ((durationInFrames * 0.85) / n) * i);
  });
  for (let i = 1; i < arrive.length; i++) arrive[i] = Math.max(arrive[i], arrive[i - 1] + 10);
  const marksOf = (c: NewsClip, i: number): Mark[] => {
    const list: Mark[] = [];
    const add = (phrases: string[] | undefined, kind: Mark["kind"]) =>
      (phrases ?? []).forEach((p, k) => {
        const f = phraseFrame(captions, p, fps);
        list.push({ phrase: p, kind, at: Math.max(arrive[i] + 12, f ?? arrive[i] + 22 + list.length * 16 + k * 0) });
      });
    add(c.highlight, "hl");
    add(c.circle, "circle");
    return list;
  };

  const clipW = L.vertical ? W - L.padX * 1.4 : Math.min(W * 0.58, H * 1.2);
  // clippings sit centred in the area above the captions
  const areaTop = L.vertical ? H * 0.09 : H * 0.07;
  const areaBottom = L.vertical ? H * 0.74 : H * 0.84;
  const current = arrive.filter((a) => frame >= a).length - 1;
  const push = interpolate(frame, [0, durationInFrames], [1, 1.05]);
  const stamp = visual.stamp;
  const stampAt = stamp ? phraseFrame(captions, stamp.cue ?? "", fps) ?? Math.round(durationInFrames * 0.7) : 0;
  const stampS = stamp ? spring({ frame: frame - stampAt, fps, config: { damping: 11, mass: 0.6 } }) : 0;

  return (
    <AbsoluteFill style={{ opacity: exit }}>
      <Board kind={board} W={W} H={H} />
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "50% 45%" }}>
        {clips.map((c, i) => {
          if (frame < arrive[i] - 1) return null;
          const s = spring({ frame: frame - arrive[i], fps, config: { damping: 15, mass: 0.8 } });
          const age = Math.max(0, current - i); // how many clippings landed on top of it
          const tilt = c.tilt ?? (i % 2 ? 2.5 : -2) + (random(`tilt${i}`) - 0.5) * 2;
          const baseX = L.vertical ? 0 : (i % 2 ? 1 : -1) * W * 0.06 * Math.min(1, i);
          const baseY = 0;
          const ageX = L.vertical ? (i % 2 ? 1 : -1) * W * 0.04 * age : -W * 0.16 * age;
          const ageY = L.vertical ? -H * 0.07 * age : -H * 0.03 * age;
          const dropY = interpolate(s, [0, 1], [-H * 0.75, 0]);
          const x = baseX + ageX;
          const y = baseY + ageY + dropY;
          const scale = interpolate(s, [0, 1], [1.15, 1]) * (1 - 0.06 * age);
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: areaTop,
                height: areaBottom - areaTop,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: i,
              }}
            >
            <div
              style={{
                width: clipW,
                transform: `translate(${x}px, ${y}px) rotate(${tilt + (1 - s) * 8}deg) scale(${scale})`,
                transformOrigin: "50% 30%",
                filter: age ? `brightness(${1 - 0.18 * Math.min(age, 3)})` : undefined,
              }}
            >
              <Clipping clip={c} i={i} width={clipW} marks={marksOf(c, i)} frame={frame} unit={L.unit} vertical={L.vertical} pinned={board === "cork"} />
            </div>
            </div>
          );
        })}
        {stamp && frame >= stampAt ? (
          <div
            style={{
              position: "absolute",
              right: L.vertical ? W * 0.06 : W * 0.16,
              top: L.vertical ? H * 0.5 : H * 0.62,
              zIndex: 10,
              transform: `rotate(-12deg) scale(${interpolate(stampS, [0, 1], [2.2, 1])})`,
              opacity: interpolate(stampS, [0, 0.3], [0, 0.9], clamp),
              color: stamp.color ?? "#c8102e",
              border: `${L.unit * 0.8}px double ${stamp.color ?? "#c8102e"}`,
              borderRadius: L.unit * 1.2,
              padding: `${L.unit * 0.8}px ${L.unit * 2.4}px`,
              fontFamily: t.display,
              fontWeight: 700,
              fontSize: L.vertical ? L.unit * 7 : L.unit * 5.4,
              letterSpacing: L.unit * 0.3,
              textTransform: "uppercase",
              mixBlendMode: "multiply",
              background: "rgba(255,255,255,0.05)",
              maskImage: "radial-gradient(circle at 30% 40%, #000 60%, rgba(0,0,0,0.75) 100%)",
            }}
          >
            {stamp.text}
          </div>
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
