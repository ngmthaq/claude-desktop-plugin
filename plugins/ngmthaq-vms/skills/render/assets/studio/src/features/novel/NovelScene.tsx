import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { useSceneConfig } from "../../shared/lib/anim";
import { useExit, useSceneCaptions } from "../../shared/lib/anim";
import { clamp, ramp } from "../../shared/lib/kit";
import { useLayout } from "../../shared/theme";

export type NovelCharacter = {
  hair?: string;
  /** long (default) | short | twin | bob */
  hairStyle?: "long" | "short" | "twin" | "bob";
  eyes?: string;
  outfit?: string;
  skin?: string;
  /** smile (^^) | happy | neutral | surprised | sad | angry */
  expression?: "smile" | "happy" | "neutral" | "surprised" | "sad" | "angry";
  /** sparkles next to the head */
  sparkle?: boolean;
};
export type NovelVisual = {
  /** soft blurred background: bedroom | classroom | cafe | street | night */
  room?: "bedroom" | "classroom" | "cafe" | "street" | "night";
  character?: NovelCharacter;
  /** a second character (dimmed, on the other side) */
  other?: NovelCharacter;
  /** where the main character stands */
  position?: "left" | "center" | "right";
};

const ROOMS = {
  bedroom: { wall: "#f7e7ef", floor: "#e7cfc0", win: "#bfe3ff" },
  classroom: { wall: "#eaf2e3", floor: "#c9a77c", win: "#cfe8ff" },
  cafe: { wall: "#f1e0c8", floor: "#a0714f", win: "#ffe4b5" },
  street: { wall: "#cfe3f7", floor: "#b0b8c4", win: "#ffffff" },
  night: { wall: "#2c2f55", floor: "#1d1f3a", win: "#3b4a8a" },
};

const Bust: React.FC<{ c: NovelCharacter; talk: number; blink: number; dim?: boolean }> = ({ c, talk, blink, dim }) => {
  const hair = c.hair ?? "#3a2b5c";
  const skin = c.skin ?? "#ffe3d3";
  const eyes = c.eyes ?? "#7b5cff";
  const outfit = c.outfit ?? "#2c3e66";
  const ex = c.expression ?? "smile";
  const style = c.hairStyle ?? "long";
  const closed = ex === "smile" || blink > 0.5;
  const ink = "#3a2a3a";
  return (
    <svg viewBox="0 0 400 520" width="100%" height="100%" style={{ overflow: "visible", filter: dim ? "brightness(0.55) saturate(0.6)" : undefined }}>
      {/* back hair */}
      {style === "long" ? <path d="M95 170 Q80 380 110 470 L290 470 Q320 380 305 170 Z" fill={hair} /> : null}
      {style === "twin" ? (
        <g fill={hair}>
          <path d="M100 190 Q40 300 70 430 Q95 360 120 250 Z" />
          <path d="M300 190 Q360 300 330 430 Q305 360 280 250 Z" />
        </g>
      ) : null}
      {/* body */}
      <path d="M90 520 Q95 400 170 380 L230 380 Q305 400 310 520 Z" fill={outfit} stroke={ink} strokeWidth={3} />
      <path d="M170 380 L200 430 L230 380" fill="#fff" stroke={ink} strokeWidth={3} />
      <rect x={180} y={330} width={40} height={60} fill={skin} />
      {/* face */}
      <path d="M115 200 Q115 330 200 360 Q285 330 285 200 Q285 110 200 105 Q115 110 115 200 Z" fill={skin} stroke={ink} strokeWidth={3} />
      {/* eyes */}
      {[150, 250].map((x, i) =>
        closed ? (
          <path key={i} d={ex === "smile" ? `M${x - 22} 245 Q${x} 222 ${x + 22} 245` : `M${x - 22} 240 Q${x} 248 ${x + 22} 240`} stroke={ink} strokeWidth={6} fill="none" strokeLinecap="round" />
        ) : (
          <g key={i}>
            <ellipse cx={x} cy={238} rx={22} ry={ex === "surprised" ? 30 : 27} fill="#fff" stroke={ink} strokeWidth={4} />
            <ellipse cx={x} cy={242} rx={16} ry={21} fill={eyes} />
            <ellipse cx={x} cy={246} rx={8} ry={11} fill="#1d1430" />
            <circle cx={x - 6} cy={232} r={6} fill="#fff" />
            <circle cx={x + 6} cy={252} r={3} fill="#fff" />
            <path d={`M${x - 26} ${ex === "angry" ? (i ? 210 : 200) : 205} L${x + 24} ${ex === "angry" ? (i ? 200 : 210) : ex === "sad" ? 200 : 205}`} stroke={hair} strokeWidth={6} strokeLinecap="round" transform={ex === "sad" ? `rotate(${i ? 8 : -8} ${x} 205)` : undefined} />
          </g>
        ),
      )}
      {/* blush + mouth */}
      <ellipse cx={135} cy={285} rx={20} ry={9} fill="#ff9db5" opacity={0.6} />
      <ellipse cx={265} cy={285} rx={20} ry={9} fill="#ff9db5" opacity={0.6} />
      {talk > 0.15 || ex === "surprised" ? (
        <ellipse cx={200} cy={305} rx={12} ry={4 + talk * 12} fill="#c2405a" stroke={ink} strokeWidth={3} />
      ) : (
        <path d={ex === "sad" ? "M185 310 Q200 300 215 310" : "M182 300 Q200 316 218 300"} stroke={ink} strokeWidth={4} fill="none" strokeLinecap="round" />
      )}
      {/* bangs */}
      <path
        d={
          style === "short" || style === "bob"
            ? "M108 215 Q100 100 200 92 Q300 100 292 215 Q270 160 250 175 Q235 140 200 150 Q165 140 150 175 Q130 160 108 215 Z"
            : "M105 230 Q95 95 200 88 Q305 95 295 230 Q280 150 255 170 Q240 130 205 145 Q170 128 150 170 Q125 150 105 230 Z"
        }
        fill={hair}
        stroke={ink}
        strokeWidth={3}
      />
      {style === "bob" ? <path d="M108 200 Q100 320 150 340 L140 220 Z M292 200 Q300 320 250 340 L260 220 Z" fill={hair} /> : null}
    </svg>
  );
};

/** Visual-novel shot: soft blurred room, big half-body character; the dialogue box is the caption. */
export const NovelScene: React.FC<{ visual: NovelVisual }> = ({ visual }) => {
  const L = useLayout();
  const frame = useCurrentFrame();
  const { fps } = useSceneConfig();
  const exit = useExit();
  const captions = useSceneCaptions();
  const ms = (frame / fps) * 1000;
  const speaking = captions.some((c) => ms >= c.startMs && ms < c.endMs);
  const talk = speaking ? Math.abs(Math.sin(frame * 0.7)) : 0;
  const blink = frame % 96 < 4 ? 1 : 0;
  const room = ROOMS[visual.room ?? "bedroom"];
  const W = L.width;
  const H = L.height;
  const bh = L.vertical ? H * 0.62 : H * 0.95;
  const bw = bh * (400 / 520);
  const pos = visual.position ?? (visual.other ? "left" : "center");
  // 9:16: shoulders and hair stay inside the side margins for every position
  const cx = pos === "left" ? W * (L.vertical ? 0.37 : 0.3) : pos === "right" ? W * (L.vertical ? 0.63 : 0.7) : W / 2;
  const enter = ramp(frame, 0, 12);
  const bob = Math.sin(frame / 20) * L.unit * 0.3;
  const bottom = L.vertical ? H * 0.82 : H;
  return (
    <AbsoluteFill style={{ opacity: exit }}>
      <AbsoluteFill style={{ filter: `blur(${L.unit * 0.7}px)`, transform: "scale(1.05)" }}>
        <AbsoluteFill style={{ background: room.wall }} />
        <div style={{ position: "absolute", left: W * 0.12, top: H * 0.12, width: W * 0.36, height: H * 0.3, background: room.win, border: `${L.unit * 1.5}px solid #fff` }} />
        <div style={{ position: "absolute", left: W * 0.05, top: H * 0.1, width: W * 0.1, height: H * 0.36, background: "#f4a7b9", borderRadius: L.unit * 2 }} />
        <div style={{ position: "absolute", right: W * 0.06, top: H * 0.2, width: W * 0.26, height: H * 0.46, background: "#c49a6c" }}>
          {[0, 1, 2].map((i) => <div key={i} style={{ height: "25%", borderBottom: `${L.unit}px solid #9b7450`, background: `linear-gradient(90deg, #e57373 0 15%, #64b5f6 15% 30%, #ffd54f 30% 40%, transparent 40%)` }} />)}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: H * 0.7, bottom: 0, background: room.floor }} />
        <AbsoluteFill style={{ background: `radial-gradient(circle at 30% 25%, rgba(255,255,255,0.6), transparent 50%)` }} />
      </AbsoluteFill>
      {visual.other ? (
        <div style={{ position: "absolute", left: (pos === "left" ? W * (L.vertical ? 0.66 : 0.75) : W * (L.vertical ? 0.34 : 0.25)) - bw * 0.45, top: bottom - bh * 0.9, width: bw * 0.9, height: bh * 0.9 }}>
          <Bust c={visual.other} talk={0} blink={blink} dim />
        </div>
      ) : null}
      <div style={{ position: "absolute", left: cx - bw / 2, top: bottom - bh + bob + (1 - enter) * L.unit * 6, width: bw, height: bh, opacity: enter }}>
        <Bust c={visual.character ?? {}} talk={talk} blink={blink} />
        {visual.character?.sparkle ? (
          <div style={{ position: "absolute", right: bw * 0.08, top: bh * 0.12, fontSize: bw * 0.1, color: "#ffd23f", opacity: interpolate(frame % 30, [0, 15, 30], [0.4, 1, 0.4], clamp) }}>✦<span style={{ fontSize: bw * 0.06 }}>✦</span></div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
