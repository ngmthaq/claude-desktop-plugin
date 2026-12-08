// Naturalistic creatures for story videos: side view, real animal proportions, drawn in SVG.
// Used by default (story "look": "real"); the cel-shading filter in Cinematic.tsx adds the light.
// Coordinate box: viewBox "0 -10 320 240", ground at y = 225, facing RIGHT (StoryScene mirrors it).
//
// Every moving part is a prop computed from the frame: talk (0–1 jaw), blink (0–1), mood,
// walk (phase, radians), time (seconds, for idle motion like ear twitches and breathing).

import type { Mood } from "./Character";

export const CREATURE_VIEWBOX = "0 -10 320 240";
export const CREATURE_ASPECT = 320 / 240;
export const CREATURE_KINDS = ["rabbit", "tortoise"] as const;
export type CreatureKind = (typeof CREATURE_KINDS)[number];
export const hasCreature = (k: string): k is CreatureKind => (CREATURE_KINDS as readonly string[]).includes(k);

export type CreatureProps = {
  kind: CreatureKind;
  /** unique per instance (clip-path ids) */
  uid: string;
  color?: string;
  color2?: string;
  accessory?: string;
  mood?: Mood;
  talk?: number;
  blink?: number;
  walk?: number;
  time?: number;
};

const INK = "#1c1410";

const mix = (a: string, b: string, k: number) => {
  const p = (h: string) => h.replace("#", "").match(/../g)!.map((x) => parseInt(x, 16));
  const [x, y] = [p(a), p(b)];
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, "0")).join("")}`;
};

/** How far the upper lid comes down at the back and front of the eye (0 open … 1 shut), per mood. */
const lids = (mood: Mood, blink: number, heavy: number): { back: number; front: number; lower: number } => {
  const base = {
    neutral: { back: 0.18, front: 0.18, lower: 0 },
    happy: { back: 0.22, front: 0.22, lower: 0.32 },
    sad: { back: 0.5, front: 0.12, lower: 0 },
    angry: { back: 0.1, front: 0.5, lower: 0.1 },
    surprised: { back: 0, front: 0, lower: 0 },
    sleepy: { back: 0.6, front: 0.6, lower: 0.1 },
  }[mood] ?? { back: 0.18, front: 0.18, lower: 0 };
  return {
    back: Math.min(1, Math.max(base.back + heavy, blink)),
    front: Math.min(1, Math.max(base.front + heavy, blink)),
    lower: base.lower,
  };
};

/** A side-view eye with lids that show mood; skin = lid colour. */
const Eye: React.FC<{
  id: string; cx: number; cy: number; r: number; iris: string; skin: string; mood: Mood; blink: number; heavy?: number; tilt?: number;
}> = ({ id, cx, cy, r, iris, skin, mood, blink, heavy = 0, tilt = 0 }) => {
  const l = lids(mood, blink, heavy);
  const ry = r * (mood === "surprised" ? 1.18 : 1.05);
  const top = cy - ry;
  const yb = top + l.back * ry * 2;
  const yf = top + l.front * ry * 2;
  const yl = cy + ry - l.lower * ry * 2;
  return (
    <g transform={`rotate(${tilt} ${cx} ${cy})`}>
      <defs>
        <clipPath id={id}>
          <ellipse cx={cx} cy={cy} rx={r} ry={ry} />
        </clipPath>
      </defs>
      <ellipse cx={cx} cy={cy} rx={r} ry={ry} fill="#f3ead8" />
      <g clipPath={`url(#${id})`}>
        <circle cx={cx + r * 0.12} cy={cy + r * 0.05} r={r * 0.82} fill={iris} />
        <circle cx={cx + r * 0.16} cy={cy + r * 0.08} r={r * 0.45} fill="#0b0705" />
        <circle cx={cx + r * 0.42} cy={cy - r * 0.32} r={r * 0.2} fill="#ffffff" opacity={0.95} />
        {/* lids */}
        <path d={`M${cx - r * 1.3} ${top - r} L${cx + r * 1.3} ${top - r} L${cx + r * 1.3} ${yf} L${cx - r * 1.3} ${yb} Z`} fill={skin} />
        <path d={`M${cx - r * 1.3} ${cy + ry + r} L${cx + r * 1.3} ${cy + ry + r} L${cx + r * 1.3} ${yl} L${cx - r * 1.3} ${yl} Z`} fill={skin} />
      </g>
      {/* lid line + outline */}
      <ellipse cx={cx} cy={cy} rx={r} ry={ry} fill="none" stroke={INK} strokeWidth={2.2} />
      <path d={`M${cx - r * 1.05} ${yb} L${cx + r * 1.05} ${yf}`} stroke={INK} strokeWidth={2.6} strokeLinecap="round" opacity={Math.min(1, (l.back + l.front) * 3)} />
    </g>
  );
};

// ---- Rabbit ----------------------------------------------------------------------------------

const Rabbit: React.FC<CreatureProps> = ({ uid, color, color2, accessory, mood = "neutral", talk = 0, blink = 0, walk = 0, time = 0 }) => {
  const fur = color ?? "#bfae98";
  const cream = mix(fur, "#fff7ea", 0.65);
  const dark = mix(fur, "#3a2a20", 0.35);
  const pink = "#e9a3a3";
  const breathe = Math.sin(time * 2.2) * 1.2;
  const twitchA = Math.sin(time * 1.3) * 3 + (Math.sin(time * 7.1) > 0.96 ? 6 : 0);
  const twitchB = Math.sin(time * 1.1 + 1) * 2.5;
  const hop = Math.sin(walk);
  const footX = hop * 10;
  const headTilt = talk * -4 + (mood === "sad" ? 6 : mood === "angry" ? -3 : 0);
  const s = { stroke: INK, strokeWidth: 2.6, strokeLinejoin: "round" as const };
  return (
    <g>
      {/* tail */}
      <circle cx={60} cy={158} r={17} fill="#f8f2e8" {...s} />
      {/* far front leg */}
      <path d={`M178,186 C178,204 178,216 ${176 - footX * 0.3},224 L${190 - footX * 0.3},224 C190,212 190,198 189,184 Z`} fill={dark} {...s} />
      {/* body */}
      <path d={`M68,206 C46,170 56,${116 - breathe} 110,${102 - breathe} C152,92 192,104 210,130 C224,150 222,186 208,207 C190,223 96,225 68,206 Z`} fill={fur} {...s} />
      {/* chest */}
      <path d="M194,124 C214,144 216,182 204,204 C194,212 182,212 178,204 C188,180 190,150 194,124 Z" fill={cream} />
      {/* haunch + hind foot */}
      <ellipse cx={110} cy={172} rx={47} ry={40} fill={mix(fur, "#3a2a20", 0.12)} {...s} />
      <path d={`M${68 + footX},224 C${66 + footX},211 ${92 + footX},205 ${152 + footX},211 C${163 + footX},213 ${166 + footX},224 ${154 + footX},225 Z`} fill={fur} {...s} />
      {/* near front leg */}
      <path d={`M190,184 C192,204 192,216 ${190 + footX * 0.3},224 L${205 + footX * 0.3},224 C206,212 205,198 203,182 Z`} fill={fur} {...s} />
      {/* head group */}
      <g transform={`rotate(${headTilt} 220 120)`}>
        {/* far ear */}
        <g transform={`rotate(${twitchB - 4} 214 80)`}>
          <path d="M206,84 C188,44 184,12 194,2 C208,-6 222,30 224,80 Z" fill={dark} {...s} />
        </g>
        {/* head */}
        <path d="M196,96 C200,72 236,62 260,76 C280,88 288,104 282,118 C276,132 254,138 230,134 C208,130 192,118 196,96 Z" fill={fur} {...s} />
        {/* cheek / muzzle */}
        <path d="M258,100 C276,98 286,108 282,120 C276,132 258,134 248,126 C242,116 246,102 258,100 Z" fill={cream} />
        {/* near ear */}
        <g transform={`rotate(${twitchA} 228 80)`}>
          <path d="M220,82 C214,38 224,6 240,2 C254,2 250,44 236,86 Z" fill={fur} {...s} />
          <path d="M226,76 C222,44 230,16 239,12 C246,14 242,46 232,78 Z" fill={pink} opacity={0.85} />
        </g>
        <Eye id={`${uid}-eye`} cx={244} cy={96} r={9.5} iris="#3a2314" skin={fur} mood={mood} blink={blink} />
        {/* nose + mouth */}
        <path d="M280,104 C284,104 287,107 285,110 C283,113 279,112 278,109 Z" fill={pink} stroke={INK} strokeWidth={1.8} />
        <path d="M281,111 L281,116" stroke={INK} strokeWidth={2} strokeLinecap="round" />
        {talk > 0.05 ? (
          <path d={`M272,${118} Q279,${120 + talk * 10} 286,118 Z`} fill="#5a2228" stroke={INK} strokeWidth={1.8} />
        ) : (
          <path d={mood === "happy" ? "M272,118 Q279,123 286,118" : mood === "sad" ? "M272,121 Q279,116 286,121" : "M273,119 Q279,121 285,119"} fill="none" stroke={INK} strokeWidth={2} strokeLinecap="round" />
        )}
        {/* whiskers */}
        <g stroke={INK} strokeWidth={1.1} opacity={0.55} strokeLinecap="round">
          <path d="M272,112 L306,104" />
          <path d="M272,115 L308,116" />
          <path d="M272,118 L304,126" />
        </g>
        {accessory === "scarf" ? (
          <g {...s} fill="#b23a3a">
            <path d="M200,118 C214,134 240,140 258,136 L256,150 C234,154 210,148 194,132 Z" />
            <path d="M206,136 L198,170 L212,170 L218,140 Z" />
          </g>
        ) : null}
      </g>
    </g>
  );
};

// ---- Tortoise --------------------------------------------------------------------------------

const Tortoise: React.FC<CreatureProps> = ({ uid, color, color2, accessory, mood = "neutral", talk = 0, blink = 0, walk = 0, time = 0 }) => {
  const skin = color ?? "#8c955f";
  const skinDark = mix(skin, "#20180c", 0.35);
  const shell = color2 ?? "#6d5131";
  const scute = mix(shell, "#e2c98f", 0.28);
  const step = Math.sin(walk);
  const neck = Math.sin(time * 0.9) * 2 + talk * 2;
  const s = { stroke: INK, strokeWidth: 2.6, strokeLinejoin: "round" as const };
  const Leg: React.FC<{ x: number; dx: number; far?: boolean }> = ({ x, dx, far }) => (
    <g>
      <path d={`M${x - 16},168 C${x - 20},196 ${x - 18 + dx},214 ${x - 16 + dx},224 L${x + 18 + dx},224 C${x + 20 + dx},208 ${x + 18},190 ${x + 16},168 Z`} fill={far ? skinDark : skin} {...s} />
      <g stroke={INK} strokeWidth={1.6} strokeLinecap="round" opacity={0.7}>
        <path d={`M${x - 8 + dx},224 L${x - 9 + dx},218 M${x + dx},224 L${x + dx},218 M${x + 8 + dx},224 L${x + 9 + dx},218`} />
        <path d={`M${x - 12},190 Q${x},194 ${x + 12},190 M${x - 13},202 Q${x},206 ${x + 13},202`} opacity={0.6} />
      </g>
    </g>
  );
  return (
    <g>
      {/* far legs */}
      <Leg x={112} dx={-step * 6} far />
      <Leg x={222} dx={step * 6} far />
      {/* tail */}
      <path d="M66,186 L40,196 L66,198 Z" fill={skin} {...s} />
      {/* neck + head */}
      <g transform={`translate(${neck} 0)`}>
        <path d="M232,166 C248,150 260,134 274,124 C284,130 292,142 290,152 C276,160 262,174 248,182 Z" fill={skin} {...s} />
        <g stroke={INK} strokeWidth={1.4} opacity={0.5} fill="none">
          <path d="M252,160 Q258,166 262,174" />
          <path d="M262,148 Q268,156 270,164" />
        </g>
        <g transform={`rotate(${mood === "sad" ? 8 : mood === "angry" ? -4 : -talk * 3} 286 136)`}>
          <path d="M266,128 C270,110 300,104 314,116 C324,126 320,142 308,148 C294,154 270,148 266,128 Z" fill={skin} {...s} />
          {/* jaw */}
          <path d={`M272,${142} C286,${150 + talk * 12} 304,${150 + talk * 12} 314,${136}`} fill={talk > 0.05 ? "#4a2520" : "none"} stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
          {mood === "happy" && talk <= 0.05 ? <path d="M296,146 Q306,146 312,138" fill="none" stroke={INK} strokeWidth={2} strokeLinecap="round" /> : null}
          <circle cx={316} cy={124} r={1.6} fill={INK} />
          <Eye id={`${uid}-eye`} cx={296} cy={124} r={7.5} iris="#5a3a1a" skin={skin} mood={mood} blink={blink} heavy={0.12} tilt={-8} />
          {/* brow ridge */}
          <path d="M284,113 Q296,108 306,114" fill="none" stroke={INK} strokeWidth={2.2} strokeLinecap="round" opacity={0.8} />
        </g>
      </g>
      {/* shell */}
      <path d="M58,190 C70,206 236,206 254,190 L250,178 L62,178 Z" fill={mix(shell, "#000000", 0.25)} {...s} />
      <path d="M60,184 C54,120 104,72 158,70 C214,68 258,118 252,184 Z" fill={shell} {...s} />
      {/* scutes */}
      <g fill={scute} stroke={INK} strokeWidth={2} strokeLinejoin="round">
        <path d="M108,104 L140,88 L174,90 L190,112 L172,132 L130,134 L110,124 Z" />
        <path d="M190,112 L214,104 L236,128 L230,152 L200,156 L172,132 Z" />
        <path d="M110,124 L130,134 L136,162 L104,172 L78,160 L84,132 Z" />
        <path d="M130,134 L172,132 L200,156 L188,176 L140,178 L136,162 Z" />
        <path d="M200,156 L230,152 L246,176 L188,176 Z" />
      </g>
      <g fill="none" stroke={mix(shell, "#000000", 0.4)} strokeWidth={1.2} opacity={0.6}>
        <path d="M122,112 L150,102 L170,106 L178,118 L164,126 L132,126 Z" />
        <path d="M196,120 L212,116 L226,132 L220,146 L204,148 L186,134 Z" />
      </g>
      {/* near legs */}
      <Leg x={92} dx={step * 6} />
      <Leg x={240} dx={-step * 6} />
      {accessory === "scarf" ? (
        <g {...s} fill="#3d6fa8">
          <path d="M238,162 C250,170 266,170 276,160 L282,172 C270,184 248,184 232,174 Z" />
          <path d="M246,176 L240,204 L252,204 L258,178 Z" />
        </g>
      ) : null}
    </g>
  );
};

export const Creature: React.FC<CreatureProps> = (p) => (p.kind === "tortoise" ? <Tortoise {...p} /> : <Rabbit {...p} />);
