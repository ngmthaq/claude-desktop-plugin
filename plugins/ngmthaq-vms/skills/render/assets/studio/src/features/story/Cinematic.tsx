// "Cinematic" look for story scenes (script.json "storyStyle": "cinematic"): an original take on
// prestige cel-shaded animation — hard-edged cel shadows and warm rim light on the characters,
// painterly posterised backgrounds, directional light with soft rays, colour grade, film grain,
// vignette and letterbox bars. All SVG/CSS, all driven by the frame, no extra libraries.

import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

const INK = "#120d18";

/**
 * Filter for one character (viewBox 200×260). Light comes from `light` (unit vector pointing
 * TOWARDS the light, screen coords), so the shadow band sits on the far side and the rim on the near side.
 */
export const CelFilter: React.FC<{ id: string; light: [number, number]; night?: boolean }> = ({ id, light, night }) => {
  const [lx, ly] = light;
  const r = 3.5; // rim-light width (viewBox units)
  return (
    <filter id={id} x="-25%" y="-25%" width="150%" height="150%" colorInterpolationFilters="sRGB">
      {/* bold ink silhouette behind everything */}
      <feMorphology in="SourceAlpha" operator="dilate" radius={3} result="fat" />
      <feFlood floodColor={INK} result="ink" />
      <feComposite in="ink" in2="fat" operator="in" result="inkSil" />
      {/* cel shading: light the blurred silhouette like a rounded surface, then quantise to 3 hard tones */}
      <feGaussianBlur in="SourceAlpha" stdDeviation={13} result="bump" />
      <feDiffuseLighting in="bump" surfaceScale={9} diffuseConstant={1.25} lightingColor="#ffffff" result="diff">
        <feDistantLight azimuth={(Math.atan2(ly, lx) * 180) / Math.PI} elevation={38} />
      </feDiffuseLighting>
      <feComponentTransfer in="diff" result="tones">
        <feFuncR type="discrete" tableValues={night ? "0.42 0.62 0.86 1" : "0.4 0.66 0.9 1"} />
        <feFuncG type="discrete" tableValues={night ? "0.45 0.66 0.88 1" : "0.36 0.62 0.88 1"} />
        <feFuncB type="discrete" tableValues={night ? "0.62 0.78 0.95 1" : "0.56 0.74 0.93 1"} />
      </feComponentTransfer>
      <feBlend in="tones" in2="SourceGraphic" mode="multiply" result="multiplied" />
      <feComposite in="multiplied" in2="SourceAlpha" operator="in" result="shaded" />
      {/* rim light: a thin band on the edges facing the light */}
      <feOffset in="SourceAlpha" dx={-lx * r} dy={-ly * r} result="away" />
      <feComposite in="SourceAlpha" in2="away" operator="out" result="rimBand" />
      <feFlood floodColor={night ? "#9fc4ff" : "#ffdca8"} floodOpacity={0.75} result="rimCol" />
      <feComposite in="rimCol" in2="rimBand" operator="in" result="rim" />
      <feBlend in="rim" in2="shaded" mode="screen" result="lit" />
      <feMerge>
        <feMergeNode in="inkSil" />
        <feMergeNode in="lit" />
      </feMerge>
    </filter>
  );
};

/** Painterly filter for the scenery: hand-painted wobble on edges, posterised colour, canvas grain. */
export const PaintFilter: React.FC<{ id: string; scale: number }> = ({ id, scale }) => (
  <filter id={id} x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency={0.9 / (scale * 12)} numOctaves={2} seed={7} result="warp" />
    <feDisplacementMap in="SourceGraphic" in2="warp" scale={scale * 1.4} xChannelSelector="R" yChannelSelector="G" result="wobbly" />
    {/* posterise: gradients become a few flat, graphic bands */}
    <feComponentTransfer in="wobbly" result="poster">
      <feFuncR type="discrete" tableValues="0 0.14 0.28 0.42 0.56 0.7 0.84 1" />
      <feFuncG type="discrete" tableValues="0 0.14 0.28 0.42 0.56 0.7 0.84 1" />
      <feFuncB type="discrete" tableValues="0 0.14 0.28 0.42 0.56 0.7 0.84 1" />
    </feComponentTransfer>
    <feComposite in="poster" in2="wobbly" operator="arithmetic" k1={0} k2={0.45} k3={0.55} k4={0} result="mix" />
    <feTurbulence type="fractalNoise" baseFrequency={0.55} numOctaves={2} seed={3} result="canvas" />
    <feColorMatrix in="canvas" type="saturate" values="0" result="canvasGrey" />
    <feComponentTransfer in="canvasGrey" result="canvasSoft">
      <feFuncA type="linear" slope={0.16} />
    </feComponentTransfer>
    <feBlend in="canvasSoft" in2="mix" mode="multiply" />
  </filter>
);

/** Light, colour grade, rays, haze, grain, vignette and letterbox — drawn over the whole shot. */
export const CinemaOverlay: React.FC<{
  width: number;
  height: number;
  /** light source position in px */
  light: [number, number];
  time: "day" | "sunset" | "night";
  groundY: number;
  vertical: boolean;
  /** extra colour grade: warm | cool | noir | none (default by time of day) */
  grade?: string;
}> = ({ width: W, height: H, light, time, groundY, vertical, grade }) => {
  const frame = useCurrentFrame();
  const [sx, sy] = light;
  const warm = time === "night" ? "rgba(140,170,255,0.55)" : time === "sunset" ? "rgba(255,150,70,0.6)" : "rgba(255,220,150,0.55)";
  const g = grade ?? (time === "night" ? "cool" : "warm");
  const rays = Array.from({ length: 7 }).map((_, i) => {
    const base = Math.atan2(groundY - sy, W / 2 - sx);
    const a = base + (i - 3) * 0.14 + Math.sin(frame / 60 + i) * 0.015;
    const len = Math.hypot(W, H) * 1.2;
    const w = 0.035 + (i % 3) * 0.015;
    const p1 = [sx + Math.cos(a - w) * len, sy + Math.sin(a - w) * len];
    const p2 = [sx + Math.cos(a + w) * len, sy + Math.sin(a + w) * len];
    return `M${sx},${sy} L${p1[0]},${p1[1]} L${p2[0]},${p2[1]} Z`;
  });
  const bar = vertical ? H * 0.045 : (H - W / 2.39) / 2;
  const barIn = interpolate(frame, [0, 10], [0.6, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* light rays + haze */}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, mixBlendMode: "screen" }}>
        <defs>
          <radialGradient id="vms-ray" cx={sx / W} cy={sy / H} r="0.9" gradientUnits="objectBoundingBox">
            <stop offset="0" stopColor={warm} />
            <stop offset="1" stopColor="rgba(0,0,0,0)" />
          </radialGradient>
          <linearGradient id="vms-haze" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="rgba(0,0,0,0)" />
            <stop offset="0.5" stopColor={time === "night" ? "rgba(90,120,200,0.18)" : "rgba(255,230,190,0.22)"} />
            <stop offset="1" stopColor="rgba(0,0,0,0)" />
          </linearGradient>
        </defs>
        <g opacity={time === "night" ? 0.25 : 0.32}>
          {rays.map((d, i) => (
            <path key={i} d={d} fill="url(#vms-ray)" />
          ))}
        </g>
        <rect x={0} y={groundY - H * 0.12} width={W} height={H * 0.2} fill="url(#vms-haze)" />
        <circle cx={sx} cy={sy} r={Math.min(W, H) * 0.35} fill={warm} opacity={0.25} />
      </svg>
      {/* colour grade: warm highlights / teal shadows (or cool night, or noir) */}
      <AbsoluteFill
        style={{
          mixBlendMode: g === "noir" ? "color" : "soft-light",
          background:
            g === "noir"
              ? "linear-gradient(#777, #555)"
              : g === "cool"
                ? "linear-gradient(180deg, rgba(80,120,255,0.55), rgba(10,30,80,0.7))"
                : "linear-gradient(180deg, rgba(255,190,110,0.55) 0%, rgba(255,160,90,0.15) 45%, rgba(20,70,90,0.65) 100%)",
        }}
      />
      {/* film grain (new seed every 2 frames, deterministic) */}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.09, mixBlendMode: "overlay" }}>
        <filter id={`vms-grain-${Math.floor(frame / 2) % 6}`}>
          <feTurbulence type="fractalNoise" baseFrequency={0.85} numOctaves={1} seed={Math.floor(frame / 2) % 6} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width={W} height={H} filter={`url(#vms-grain-${Math.floor(frame / 2) % 6})`} />
      </svg>
      {/* vignette */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.55) 100%)" }} />
      {/* letterbox */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: bar * barIn, background: "#000" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: bar * barIn, background: "#000" }} />
    </AbsoluteFill>
  );
};

/** Cinematic title card text: condensed caps with a gold sheen between two thin rules. */
export const CinemaTitle: React.FC<{ title: string; subtitle?: string; unit: number; vertical: boolean; display: string; body: string }> = ({
  title, subtitle, unit, vertical, display, body,
}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [4, 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const spread = interpolate(frame, [4, 90], [0.04, 0.1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const blur = interpolate(frame, [4, 20], [8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const size = Math.min(vertical ? unit * 13 : unit * 11, (vertical ? unit * 13 : unit * 11) * Math.max(0.5, (vertical ? 12 : 20) / Math.max(1, title.length)));
  const rule = (
    <div style={{ height: Math.max(2, unit * 0.25), width: `${o * 60}%`, background: "linear-gradient(90deg, rgba(232,192,122,0), #e8c07a, rgba(232,192,122,0))" }} />
  );
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: unit * 1.6, opacity: o, filter: `blur(${blur}px)` }}>
      {rule}
      <div
        style={{
          fontFamily: display,
          fontWeight: 700,
          fontSize: size,
          lineHeight: 1.35,
          padding: `${size * 0.12}px ${size * 0.1}px 0`,
          textTransform: "uppercase",
          letterSpacing: `${spread}em`,
          textAlign: "center",
          background: "linear-gradient(180deg, #fff6dc 0%, #f3d08a 55%, #b9873d 100%)",
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
          filter: "drop-shadow(0 6px 18px rgba(0,0,0,0.7))",
        }}
      >
        {title}
      </div>
      {rule}
      {subtitle ? (
        <div
          style={{
            fontFamily: body,
            fontStyle: "italic",
            fontWeight: 600,
            fontSize: vertical ? unit * 5 : unit * 3.8,
            color: "rgba(255,246,220,0.92)",
            textShadow: "0 2px 10px rgba(0,0,0,0.8)",
            textAlign: "center",
          }}
        >
          {subtitle}
        </div>
      ) : null}
    </div>
  );
};
