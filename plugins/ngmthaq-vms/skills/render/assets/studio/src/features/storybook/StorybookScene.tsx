import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { fitSize, useExit } from "../../shared/lib/anim";
import { clamp, PaperTexture, ramp, rng, Visual } from "../../shared/lib/kit";
import { Character, CHARACTER_KINDS, type CharacterKind, type Mood } from "../../shared/characters/Character";
import { useLayout, useTheme } from "../../shared/theme";

export type StorybookVisual = {
  /** the line printed under the picture (short; captions carry the narration) */
  text?: string;
  /** day | dusk | night (stars) */
  time?: "day" | "dusk" | "night";
  /** a kit character drawn in watercolour (kind: fox, rabbit, bear, human…) */
  character?: { kind: CharacterKind; color?: string; color2?: string; mood?: Mood; accessory?: "hat" | "bow" | "glasses" | "scarf" | "crown" | "none" };
  /** or an emoji / image as the subject */
  icon?: string;
  image?: string;
  page?: number;
};

const SKIES = {
  day: ["#bfe1f2", "#f4ead2"],
  dusk: ["#f3b6a0", "#f6e1b8"],
  night: ["#2c3e66", "#6a7fa8"],
};

/** Picture-book page: watercolour washes on cream paper, brown ink, the line of text below. */
export const StorybookScene: React.FC<{ visual: StorybookVisual }> = ({ visual }) => {
  const t = useTheme();
  const L = useLayout();
  const frame = useCurrentFrame();
  const exit = useExit();
  const time = visual.time ?? "night";
  const [sky1, sky2] = SKIES[time];
  const pw = L.vertical ? Math.min(L.contentW, (L.height - L.padTop - L.padBottom) / 1.25) : L.height * 0.62;
  const ph = pw * 1.25;
  const px = (L.width - pw) / 2;
  const py = L.vertical ? L.padTop : (L.height - ph) / 2;
  const turn = interpolate(frame, [0, 14], [0, 1], { ...clamp, easing: (x) => 1 - (1 - x) ** 3 });
  const breathe = 1 + Math.sin(frame / 18) * 0.01;
  const ch = visual.character && CHARACTER_KINDS.includes(visual.character.kind) ? visual.character : null;
  const blink = frame % 90 < 5 ? 1 : 0;
  const ink = "#5a3b22";
  const iw = pw * 0.86;
  const ih = ph * 0.66;

  return (
    <AbsoluteFill style={{ opacity: exit }}>
      <div style={{ position: "absolute", left: px, top: py, width: pw, height: ph, background: "#fbf6ea", boxShadow: "0 18px 40px rgba(70,40,10,0.25)", transformOrigin: "0% 50%", transform: `perspective(${L.width * 2}px) rotateY(${(1 - turn) * (L.vertical ? 50 : -50)}deg)`, overflow: "hidden" }}>
        <PaperTexture opacity={0.3} seed={17} scale={0.05} />
        <svg width={pw} height={ph} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <filter id="vms-wc" x="-10%" y="-10%" width="120%" height="120%">
              <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="3" seed="4" />
              <feDisplacementMap in="SourceGraphic" scale={pw * 0.02} />
              <feGaussianBlur stdDeviation={0.6} />
            </filter>
            <linearGradient id="vms-sky" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={sky1} />
              <stop offset="100%" stopColor={sky2} />
            </linearGradient>
          </defs>
          <g transform={`translate(${(pw - iw) / 2},${pw * 0.07})`} filter="url(#vms-wc)">
            <rect width={iw} height={ih} fill="url(#vms-sky)" opacity={0.9} />
            {time === "night"
              ? Array.from({ length: 14 }).map((_, i) => (
                  <text key={i} x={rng(i) * iw} y={rng(i + 30) * ih * 0.5 + ih * 0.05} fontSize={pw * 0.035} fill="#f6d77a" opacity={0.6 + 0.4 * Math.sin(frame * 0.08 + i)}>✦</text>
                ))
              : <circle cx={iw * 0.78} cy={ih * 0.2} r={iw * 0.08} fill={time === "dusk" ? "#f08a5d" : "#f6d77a"} opacity={0.85} />}
            <path d={`M 0 ${ih * 0.68} Q ${iw * 0.3} ${ih * 0.5} ${iw * 0.6} ${ih * 0.64} T ${iw} ${ih * 0.6} V ${ih} H 0 Z`} fill={time === "night" ? "#4f6b5a" : "#9cc58a"} opacity={0.85} />
            <path d={`M 0 ${ih * 0.8} Q ${iw * 0.4} ${ih * 0.7} ${iw} ${ih * 0.82} V ${ih} H 0 Z`} fill={time === "night" ? "#3c5546" : "#7fb06d"} opacity={0.9} />
            {[0.12, 0.2, 0.86].map((x, i) => (
              <path key={i} d={`M ${iw * x} ${ih * 0.8} l ${iw * 0.03} ${-ih * 0.12} l ${iw * 0.03} ${ih * 0.12} z`} fill={time === "night" ? "#2e4437" : "#5d8f4e"} />
            ))}
          </g>
          <rect x={(pw - iw) / 2} y={pw * 0.07} width={iw} height={ih} fill="none" stroke={ink} strokeWidth={1.2} opacity={0.5} />
        </svg>
        <div style={{ position: "absolute", left: (pw - iw) / 2, top: pw * 0.07, width: iw, height: ih, display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: ih * 0.1 }}>
          <div style={{ transform: `scale(${breathe})`, transformOrigin: "50% 100%", opacity: ramp(frame, 8, 14), filter: "saturate(0.85) sepia(0.15)" }}>
            {ch ? (
              <svg viewBox="0 0 200 260" width={ih * 0.42} height={ih * 0.55} style={{ overflow: "visible" }}>
                <Character kind={ch.kind} color={ch.color} color2={ch.color2} mood={ch.mood ?? "happy"} accessory={ch.accessory} blink={blink} />
              </svg>
            ) : (
              <Visual image={visual.image} icon={visual.icon ?? "🦊"} size={ih * 0.42} />
            )}
          </div>
        </div>
        {visual.text ? (
          <div style={{ position: "absolute", left: pw * 0.1, right: pw * 0.1, top: pw * 0.07 + ih + ph * 0.04, textAlign: "center", fontFamily: t.classic, fontStyle: "italic", color: ink, fontSize: fitSize(visual.text, pw * 0.058, 60), lineHeight: 1.35, opacity: ramp(frame, 14, 14) }}>
            {visual.text}
          </div>
        ) : null}
        {visual.page != null ? <div style={{ position: "absolute", bottom: pw * 0.04, left: 0, right: 0, textAlign: "center", fontFamily: t.classic, color: ink, fontSize: pw * 0.035, opacity: 0.7 }}>— {visual.page} —</div> : null}
        <div style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: pw * 0.06, background: "linear-gradient(90deg, rgba(90,60,30,0.18), transparent)" }} />
      </div>
    </AbsoluteFill>
  );
};
