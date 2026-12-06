// SVG character kit for story videos — drawn in code, no image files, so every video can have
// its own cast and the look stays consistent from scene to scene.
//
// Coordinate box: 200 × 260, feet at the bottom centre (100, 260). The StoryScene scales and
// places it. Everything animatable comes in as props (talk, blink, wave…) computed from the
// Remotion frame, so rendering stays deterministic.

export type CharacterKind =
  | "rabbit"
  | "tortoise"
  | "fox"
  | "cat"
  | "dog"
  | "bear"
  | "mouse"
  | "bird"
  | "lion"
  | "frog"
  | "human";

export type Mood = "neutral" | "happy" | "sad" | "angry" | "surprised" | "sleepy";

export const CHARACTER_KINDS: CharacterKind[] = [
  "rabbit", "tortoise", "fox", "cat", "dog", "bear", "mouse", "bird", "lion", "frog", "human",
];

/** Default colours per kind: [main, second (belly / shell / hair / mane)]. */
export const KIND_COLORS: Record<CharacterKind, [string, string]> = {
  rabbit: ["#f1ece4", "#ffc9d6"],
  tortoise: ["#8fbf5a", "#7a5530"],
  fox: ["#f08a3c", "#fff6ea"],
  cat: ["#9aa0ab", "#f3f1ee"],
  dog: ["#c98f55", "#f4e3cc"],
  bear: ["#8a5a3b", "#d9b38c"],
  mouse: ["#b9b4ad", "#ffc9d6"],
  bird: ["#3b3f4a", "#f2b632"],
  lion: ["#f0b952", "#a8592a"],
  frog: ["#69c16b", "#d8f0a8"],
  human: ["#f2c9a0", "#3b2a20"],
};

export type CharacterProps = {
  kind: CharacterKind;
  color?: string;
  color2?: string;
  /** human only: shirt colour (defaults to a theme-ish blue) */
  outfit?: string;
  hair?: "short" | "long" | "bun" | "bald";
  accessory?: "hat" | "bow" | "glasses" | "scarf" | "crown" | "none";
  mood?: Mood;
  /** 0 = mouth closed, 1 = wide open (lip-sync from the voice volume) */
  talk?: number;
  /** 0 = eyes open, 1 = closed */
  blink?: number;
  /** where the eyes look: -1 left … 1 right */
  look?: number;
  /** right-arm wave angle in degrees (0 = resting) */
  wave?: number;
  /** walk cycle phase in radians (legs swing) — 0 when standing */
  walk?: number;
  /** cinematic look: no blush, always-visible brows, narrower eyes */
  cinematic?: boolean;
};

// The cinematic flag is read by the small face parts below without threading it through every call.
let CINE = false;

const darken = (hex: string, k = 0.75) => {
  const m = hex.replace("#", "").match(/^([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
  if (!m) return hex;
  const c = (i: number) => Math.round(parseInt(m[i], 16) * k).toString(16).padStart(2, "0");
  return `#${c(1)}${c(2)}${c(3)}`;
};

const INK = "#2b2230";

// ---- Face ------------------------------------------------------------------------------------

const Eyes: React.FC<{ y: number; gap: number; r: number; blink: number; look: number; mood: Mood; big?: boolean }> = ({
  y, gap, r, blink, look, mood, big,
}) => {
  const open = Math.max(0.08, 1 - blink) * (mood === "sleepy" ? 0.45 : mood === "surprised" ? 1.15 : 1) * (CINE ? 0.82 : 1);
  const px = look * r * 0.35;
  const eye = (cx: number, key: string) => (
    <g key={key}>
      <ellipse cx={cx} cy={y} rx={r} ry={r * 1.15 * open} fill="#fff" stroke={INK} strokeWidth={2.5} />
      {open > 0.25 ? (
        <>
          <circle cx={cx + px} cy={y + r * 0.1} r={r * (big ? 0.62 : 0.55)} fill={INK} />
          <circle cx={cx + px - r * 0.2} cy={y - r * 0.15} r={r * 0.18} fill="#fff" />
        </>
      ) : null}
    </g>
  );
  // eyebrows
  const bw = r * 1.1;
  const by = y - r * 1.55;
  const tilt = mood === "angry" ? 8 : mood === "sad" ? -7 : mood === "surprised" ? -3 : 0;
  const lift = mood === "surprised" ? -r * 0.5 : 0;
  return (
    <g>
      {eye(100 - gap, "l")}
      {eye(100 + gap, "r")}
      {(mood !== "neutral" || CINE) && mood !== "sleepy" ? (
        <g stroke={INK} strokeWidth={3.5} strokeLinecap="round">
          <line x1={100 - gap - bw / 2} y1={by + lift - tilt / 2} x2={100 - gap + bw / 2} y2={by + lift + tilt / 2} />
          <line x1={100 + gap - bw / 2} y1={by + lift + tilt / 2} x2={100 + gap + bw / 2} y2={by + lift - tilt / 2} />
        </g>
      ) : null}
    </g>
  );
};

const Mouth: React.FC<{ x?: number; y: number; w: number; talk: number; mood: Mood }> = ({ x = 100, y, w, talk, mood }) => {
  if (talk > 0.06) {
    const h = w * (0.18 + talk * 0.55);
    return (
      <g>
        <ellipse cx={x} cy={y + h * 0.3} rx={w * (0.42 + talk * 0.1)} ry={h / 2} fill="#7a2a3a" stroke={INK} strokeWidth={2.5} />
        <ellipse cx={x} cy={y + h * 0.55} rx={w * 0.22} ry={h * 0.18} fill="#e86a7a" />
      </g>
    );
  }
  const half = w / 2;
  switch (mood) {
    case "happy":
      return <path d={`M${x - half} ${y} Q${x} ${y + w * 0.55} ${x + half} ${y}`} fill="#7a2a3a" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />;
    case "sad":
      return <path d={`M${x - half * 0.8} ${y + w * 0.2} Q${x} ${y - w * 0.2} ${x + half * 0.8} ${y + w * 0.2}`} fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />;
    case "angry":
      return <path d={`M${x - half * 0.7} ${y + w * 0.12} L${x + half * 0.7} ${y + w * 0.05}`} fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />;
    case "surprised":
      return <ellipse cx={x} cy={y + w * 0.1} rx={w * 0.18} ry={w * 0.24} fill="#7a2a3a" stroke={INK} strokeWidth={2.5} />;
    default:
      return <path d={`M${x - half * 0.7} ${y} Q${x} ${y + w * 0.25} ${x + half * 0.7} ${y}`} fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />;
  }
};

const Cheeks: React.FC<{ y: number; gap: number }> = ({ y, gap }) => CINE ? null : (
  <g fill="#ff8fa3" opacity={0.45}>
    <ellipse cx={100 - gap} cy={y} rx={9} ry={5.5} />
    <ellipse cx={100 + gap} cy={y} rx={9} ry={5.5} />
  </g>
);

// ---- Body parts ------------------------------------------------------------------------------

const Feet: React.FC<{ color: string; walk: number; spread?: number; rx?: number }> = ({ color, walk, spread = 26, rx = 20 }) => {
  const a = Math.sin(walk) * 7;
  return (
    <g fill={color} stroke={INK} strokeWidth={3}>
      <ellipse cx={100 - spread + a} cy={250 - Math.max(0, Math.sin(walk)) * 6} rx={rx} ry={10} />
      <ellipse cx={100 + spread - a} cy={250 - Math.max(0, -Math.sin(walk)) * 6} rx={rx} ry={10} />
    </g>
  );
};

const Arms: React.FC<{ color: string; y: number; spread: number; wave: number; len?: number; w?: number }> = ({
  color, y, spread, wave, len = 34, w = 11,
}) => (
  <g fill={color} stroke={INK} strokeWidth={3}>
    <g transform={`rotate(${18} ${100 - spread} ${y})`}>
      <rect x={100 - spread - w} y={y} width={w * 2} height={len} rx={w} />
    </g>
    <g transform={`rotate(${-18 - wave} ${100 + spread} ${y})`}>
      <rect x={100 + spread - w} y={y} width={w * 2} height={len} rx={w} />
    </g>
  </g>
);

const Tail: React.FC<{ kind: CharacterKind; c: string; c2: string }> = ({ kind, c, c2 }) => {
  switch (kind) {
    case "fox":
      return (
        <g stroke={INK} strokeWidth={3}>
          <path d="M140 215 C190 210 205 160 185 130 C175 170 160 190 135 195 Z" fill={c} />
          <path d="M185 130 C178 150 176 158 168 168 C182 160 192 148 185 130 Z" fill={c2} />
        </g>
      );
    case "cat":
      return <path d="M142 220 C185 220 175 160 192 150" fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />;
    case "dog":
      return <path d="M145 205 C165 200 172 185 176 170" fill="none" stroke={darken(c)} strokeWidth={12} strokeLinecap="round" />;
    case "lion":
      return (
        <g>
          <path d="M142 222 C178 230 185 190 182 170" fill="none" stroke={darken(c, 0.85)} strokeWidth={9} strokeLinecap="round" />
          <circle cx={182} cy={166} r={11} fill={c2} stroke={INK} strokeWidth={3} />
        </g>
      );
    case "mouse":
      return <path d="M140 228 C185 240 190 200 170 190 C160 184 165 172 180 170" fill="none" stroke="#e79aa8" strokeWidth={6} strokeLinecap="round" />;
    case "rabbit":
      return <circle cx={145} cy={212} r={15} fill="#fff" stroke={INK} strokeWidth={3} />;
    case "bird":
      return <path d="M138 205 L182 190 L178 205 L186 214 L140 222 Z" fill={darken(c, 0.85)} stroke={INK} strokeWidth={3} strokeLinejoin="round" />;
    default:
      return null;
  }
};

const Ears: React.FC<{ kind: CharacterKind; c: string; c2: string }> = ({ kind, c, c2 }) => {
  const s = { stroke: INK, strokeWidth: 3 };
  switch (kind) {
    case "rabbit":
      return (
        <g {...s}>
          <ellipse cx={76} cy={30} rx={15} ry={46} fill={c} transform="rotate(-10 76 70)" />
          <ellipse cx={76} cy={34} rx={7} ry={33} fill={c2} transform="rotate(-10 76 70)" stroke="none" />
          <ellipse cx={124} cy={30} rx={15} ry={46} fill={c} transform="rotate(10 124 70)" />
          <ellipse cx={124} cy={34} rx={7} ry={33} fill={c2} transform="rotate(10 124 70)" stroke="none" />
        </g>
      );
    case "fox":
    case "cat":
      return (
        <g {...s}>
          <path d="M52 78 L60 18 L98 52 Z" fill={c} strokeLinejoin="round" />
          <path d="M148 78 L140 18 L102 52 Z" fill={c} strokeLinejoin="round" />
          <path d="M62 62 L64 32 L84 50 Z" fill={kind === "fox" ? INK : "#ffc9d6"} stroke="none" />
          <path d="M138 62 L136 32 L116 50 Z" fill={kind === "fox" ? INK : "#ffc9d6"} stroke="none" />
        </g>
      );
    case "dog":
      return (
        <g {...s} fill={darken(c, 0.8)}>
          <ellipse cx={50} cy={95} rx={17} ry={38} transform="rotate(18 50 95)" />
          <ellipse cx={150} cy={95} rx={17} ry={38} transform="rotate(-18 150 95)" />
        </g>
      );
    case "bear":
    case "lion":
      return (
        <g {...s}>
          <circle cx={58} cy={52} r={20} fill={c} />
          <circle cx={142} cy={52} r={20} fill={c} />
          <circle cx={58} cy={52} r={10} fill={c2} stroke="none" />
          <circle cx={142} cy={52} r={10} fill={c2} stroke="none" />
        </g>
      );
    case "mouse":
      return (
        <g {...s}>
          <circle cx={50} cy={48} r={32} fill={c} />
          <circle cx={150} cy={48} r={32} fill={c} />
          <circle cx={50} cy={50} r={20} fill={c2} stroke="none" />
          <circle cx={150} cy={50} r={20} fill={c2} stroke="none" />
        </g>
      );
    default:
      return null;
  }
};

const Snout: React.FC<{ kind: CharacterKind; c: string; c2: string; talk: number; mood: Mood }> = ({ kind, c, c2, talk, mood }) => {
  switch (kind) {
    case "bird":
      return (
        <g stroke={INK} strokeWidth={3} strokeLinejoin="round">
          <path d={`M84 108 L100 ${132 + talk * 4} L116 108 Z`} fill={c2} />
          {talk > 0.06 ? <path d={`M88 116 L100 ${136 + talk * 10} L112 116 Z`} fill={darken(c2, 0.8)} /> : null}
        </g>
      );
    case "frog":
      return <Mouth y={120} w={56} talk={talk} mood={mood === "neutral" ? "happy" : mood} />;
    case "tortoise":
    case "human":
      return <Mouth y={126} w={26} talk={talk} mood={mood} />;
    default: {
      const muzzle = kind === "fox" || kind === "cat" || kind === "rabbit" || kind === "mouse" ? c2 : kind === "lion" ? "#fbe3b4" : c2;
      const nose = kind === "rabbit" || kind === "mouse" ? "#e86a8a" : INK;
      return (
        <g>
          <ellipse cx={100} cy={122} rx={kind === "fox" ? 22 : 26} ry={18} fill={muzzle} stroke={INK} strokeWidth={2.5} />
          <ellipse cx={100} cy={111} rx={8} ry={5.5} fill={nose} />
          {kind === "cat" || kind === "mouse" || kind === "lion" || kind === "rabbit" ? (
            <g stroke={INK} strokeWidth={1.8} strokeLinecap="round" opacity={0.7}>
              <line x1={78} y1={118} x2={52} y2={113} />
              <line x1={78} y1={124} x2={52} y2={127} />
              <line x1={122} y1={118} x2={148} y2={113} />
              <line x1={122} y1={124} x2={148} y2={127} />
            </g>
          ) : null}
          <Mouth y={128} w={20} talk={talk} mood={mood} />
        </g>
      );
    }
  }
};

const Accessory: React.FC<{ type?: string; headTop: number; accent: string }> = ({ type, headTop, accent }) => {
  const s = { stroke: INK, strokeWidth: 3 };
  switch (type) {
    case "hat":
      return (
        <g {...s}>
          <ellipse cx={100} cy={headTop + 8} rx={52} ry={10} fill="#3a3550" />
          <rect x={70} y={headTop - 38} width={60} height={46} rx={6} fill="#3a3550" />
          <rect x={70} y={headTop - 4} width={60} height={9} fill={accent} stroke="none" />
        </g>
      );
    case "crown":
      return <path {...s} d={`M66 ${headTop + 6} L70 ${headTop - 26} L84 ${headTop - 8} L100 ${headTop - 34} L116 ${headTop - 8} L130 ${headTop - 26} L134 ${headTop + 6} Z`} fill="#ffd23f" strokeLinejoin="round" />;
    case "bow":
      return (
        <g {...s} fill={accent}>
          <path d={`M100 ${headTop + 6} L74 ${headTop - 10} L76 ${headTop + 22} Z`} strokeLinejoin="round" />
          <path d={`M100 ${headTop + 6} L126 ${headTop - 10} L124 ${headTop + 22} Z`} strokeLinejoin="round" />
          <circle cx={100} cy={headTop + 6} r={7} />
        </g>
      );
    case "glasses":
      return (
        <g fill="rgba(255,255,255,0.15)" stroke={INK} strokeWidth={4}>
          <circle cx={78} cy={92} r={17} />
          <circle cx={122} cy={92} r={17} />
          <line x1={95} y1={92} x2={105} y2={92} />
        </g>
      );
    case "scarf":
      return (
        <g {...s} fill={accent}>
          <rect x={58} y={146} width={84} height={18} rx={9} />
          <rect x={112} y={154} width={18} height={40} rx={6} />
        </g>
      );
    default:
      return null;
  }
};

// ---- Human hair ------------------------------------------------------------------------------

const Hair: React.FC<{ style: string; color: string; back?: boolean }> = ({ style, color, back }) => {
  const s = { fill: color, stroke: INK, strokeWidth: 3, strokeLinejoin: "round" as const };
  if (style === "bald") return null;
  if (back) {
    if (style === "long") return <path {...s} d="M46 92 C40 150 52 185 70 190 L130 190 C148 185 160 150 154 92 Z" />;
    if (style === "bun") return <circle {...s} cx={100} cy={30} r={22} />;
    return null;
  }
  return <path {...s} d="M46 98 C44 50 72 34 100 34 C130 34 158 50 154 98 C148 78 132 64 112 66 C96 74 78 70 62 66 C54 76 50 86 46 98 Z" />;
};

// ---- Character -------------------------------------------------------------------------------

export const Character: React.FC<CharacterProps> = ({
  kind, color, color2, outfit, hair = "short", accessory = "none", mood = "neutral",
  talk = 0, blink = 0, look = 0, wave = 0, walk = 0, cinematic = false,
}) => {
  CINE = cinematic;
  const [d1, d2] = KIND_COLORS[kind] ?? KIND_COLORS.rabbit;
  const c = color ?? d1;
  const c2 = color2 ?? d2;
  const stroke = { stroke: INK, strokeWidth: 3 };

  if (kind === "human") {
    const shirt = outfit ?? "#4f8cff";
    return (
      <g>
        <Hair style={hair} color={c2} back />
        {/* legs */}
        <g fill="#3a4a6b" {...stroke}>
          <rect x={76 + Math.sin(walk) * 5} y={200} width={20} height={48} rx={8} />
          <rect x={104 - Math.sin(walk) * 5} y={200} width={20} height={48} rx={8} />
        </g>
        <Feet color="#3b2f2a" walk={walk} spread={16} rx={15} />
        <Arms color={shirt} y={152} spread={40} wave={wave} len={46} w={10} />
        <rect x={62} y={146} width={76} height={66} rx={22} fill={shirt} {...stroke} />
        <rect x={92} y={132} width={16} height={18} fill={c} {...stroke} />
        <circle cx={100} cy={92} r={54} fill={c} {...stroke} />
        <ellipse cx={46} cy={98} rx={8} ry={12} fill={c} {...stroke} />
        <ellipse cx={154} cy={98} rx={8} ry={12} fill={c} {...stroke} />
        <Hair style={hair} color={c2} />
        <Eyes y={96} gap={21} r={10} blink={blink} look={look} mood={mood} />
        <Cheeks y={114} gap={32} />
        <Snout kind="human" c={c} c2={c2} talk={talk} mood={mood} />
        <Accessory type={accessory} headTop={40} accent={shirt} />
      </g>
    );
  }

  if (kind === "tortoise") {
    return (
      <g>
        <Feet color={c} walk={walk} spread={40} rx={18} />
        {/* shell */}
        <path d="M36 228 C34 160 70 132 100 132 C130 132 166 160 164 228 Z" fill={c2} {...stroke} />
        <g fill="none" stroke={darken(c2, 0.7)} strokeWidth={3}>
          <path d="M100 150 L120 166 L114 192 L86 192 L80 166 Z" />
          <path d="M80 166 L56 172 M120 166 L144 172 M86 192 L72 220 M114 192 L128 220" />
        </g>
        <rect x={34} y={220} width={132} height={14} rx={7} fill={darken(c, 0.9)} {...stroke} />
        {/* head */}
        <rect x={80} y={118} width={40} height={30} fill={c} {...stroke} />
        <ellipse cx={100} cy={100} rx={44} ry={40} fill={c} {...stroke} />
        <Eyes y={92} gap={17} r={10} blink={blink} look={look} mood={mood} />
        <Cheeks y={110} gap={28} />
        <Mouth y={114} w={24} talk={talk} mood={mood} />
        <Accessory type={accessory} headTop={58} accent="#ff6b6b" />
      </g>
    );
  }

  if (kind === "bird") {
    return (
      <g>
        <Tail kind="bird" c={c} c2={c2} />
        <g stroke={c2} strokeWidth={5} strokeLinecap="round">
          <line x1={88} y1={222} x2={86 + Math.sin(walk) * 5} y2={252} />
          <line x1={112} y1={222} x2={114 - Math.sin(walk) * 5} y2={252} />
        </g>
        <ellipse cx={100} cy={150} rx={58} ry={80} fill={c} {...stroke} />
        <ellipse cx={100} cy={182} rx={32} ry={40} fill={darken(c, 1.35)} opacity={0.5} />
        {/* wings */}
        <path d={`M46 140 C20 170 28 200 52 206 C54 180 56 160 46 140 Z`} fill={darken(c, 0.8)} {...stroke} />
        <g transform={`rotate(${-wave} 154 140)`}>
          <path d="M154 140 C180 170 172 200 148 206 C146 180 144 160 154 140 Z" fill={darken(c, 0.8)} {...stroke} />
        </g>
        <path d="M84 72 L92 52 L100 70 L110 48 L114 74" fill={c} {...stroke} strokeLinejoin="round" />
        <Eyes y={100} gap={20} r={11} blink={blink} look={look} mood={mood} />
        <Snout kind="bird" c={c} c2={c2} talk={talk} mood={mood} />
        <Accessory type={accessory} headTop={66} accent="#ff6b6b" />
      </g>
    );
  }

  if (kind === "frog") {
    return (
      <g>
        <Feet color={c} walk={walk} spread={36} rx={24} />
        <ellipse cx={100} cy={196} rx={62} ry={50} fill={c} {...stroke} />
        <ellipse cx={100} cy={206} rx={40} ry={32} fill={c2} />
        <Arms color={c} y={170} spread={50} wave={wave} len={34} />
        <ellipse cx={100} cy={118} rx={66} ry={44} fill={c} {...stroke} />
        <circle cx={70} cy={80} r={24} fill={c} {...stroke} />
        <circle cx={130} cy={80} r={24} fill={c} {...stroke} />
        <Eyes y={80} gap={30} r={14} blink={blink} look={look} mood={mood} big />
        <Cheeks y={120} gap={44} />
        <Snout kind="frog" c={c} c2={c2} talk={talk} mood={mood} />
        <Accessory type={accessory} headTop={52} accent="#ff6b6b" />
      </g>
    );
  }

  // four-legged-ish animals standing up: rabbit, fox, cat, dog, bear, mouse, lion
  return (
    <g>
      <Tail kind={kind} c={c} c2={c2} />
      <Feet color={c} walk={walk} />
      <ellipse cx={100} cy={196} rx={52} ry={52} fill={c} {...stroke} />
      <ellipse cx={100} cy={206} rx={32} ry={36} fill={kind === "bear" || kind === "dog" ? c2 : kind === "lion" ? "#fbe3b4" : kind === "fox" ? c2 : "#fff"} opacity={0.9} />
      <Arms color={c} y={162} spread={44} wave={wave} />
      <Ears kind={kind} c={c} c2={c2} />
      {kind === "lion" ? (
        <g fill={c2} stroke={INK} strokeWidth={3}>
          {Array.from({ length: 14 }).map((_, i) => {
            const a = (i / 14) * Math.PI * 2;
            return <circle key={i} cx={100 + Math.cos(a) * 58} cy={96 + Math.sin(a) * 56} r={22} />;
          })}
        </g>
      ) : null}
      <circle cx={100} cy={96} r={kind === "mouse" ? 50 : 56} fill={c} {...stroke} />
      {kind === "fox" ? (
        <path d="M46 104 C60 130 80 140 100 140 C120 140 140 130 154 104 C140 116 120 118 100 112 C80 118 60 116 46 104 Z" fill={c2} />
      ) : null}
      <Eyes y={88} gap={22} r={11} blink={blink} look={look} mood={mood} />
      <Cheeks y={112} gap={38} />
      <Snout kind={kind} c={c} c2={c2} talk={talk} mood={mood} />
      <Accessory type={accessory} headTop={40} accent="#ff6b6b" />
    </g>
  );
};
