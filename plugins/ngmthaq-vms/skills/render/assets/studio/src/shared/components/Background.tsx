import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { halftone, PaperTexture, rng } from "../lib/kit";
import type { BackgroundKind } from "../styles/presets";
import { useLayout, useTheme } from "../theme";

/** The video background. `kind` comes from the video's style; default is the classic gradient + grid. */
export const Background: React.FC<{ kind?: BackgroundKind }> = ({ kind = "grid" }) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const { unit, width, height } = useLayout();
  const shift = interpolate(frame, [0, 900], [0, 100]);
  const fill = (background: string, children?: React.ReactNode) => <AbsoluteFill style={{ background }}>{children}</AbsoluteFill>;

  switch (kind) {
    case "flat":
      return fill(t.bg);
    case "studio":
      return fill(`radial-gradient(ellipse at 50% 35%, #ffffff 0%, ${t.bg} 55%, ${shade(t.bg, -0.08)} 100%)`);
    case "space":
      return fill(`radial-gradient(circle at 50% 40%, ${t.bg2} 0%, ${t.bg} 70%)`, <Stars n={160} />);
    case "deepred":
      return fill(`radial-gradient(circle at 50% 45%, #7a0d16 0%, #2a0508 75%)`);
    case "sky":
      return fill(`linear-gradient(180deg, #8ec5ff 0%, #d7ecff 55%, ${t.bg} 100%)`);
    case "navy":
      return fill(`radial-gradient(circle at 50% 30%, ${t.bg2} 0%, ${t.bg} 75%)`, <Stars n={60} dim />);
    case "gradient":
      return fill(`linear-gradient(${135 + shift * 0.3}deg, #f6d5ff 0%, #d9e4ff 50%, #ffe3ef 100%)`);
    case "sunny":
      return fill(`radial-gradient(circle at 70% 10%, #fff6d0 0%, ${t.bg} 55%, #f7c873 100%)`);
    case "neon":
      return fill(`linear-gradient(180deg, #12021f 0%, #3a0a5e 55%, #ff3fd8 100%)`, <Stars n={80} />);
    case "black":
      return fill("#000");
    case "warmblack":
      return fill(`radial-gradient(ellipse at 30% 20%, #3a2414 0%, ${t.bg} 60%, #050302 100%)`);
    case "paper":
      return fill(t.bg, <PaperTexture opacity={0.22} />);
    case "paper-sky":
      return fill(`linear-gradient(180deg, #a8d8f0 0%, #d4eefa 100%)`, <PaperTexture opacity={0.25} seed={7} />);
    case "whiteboard":
      return fill(
        `linear-gradient(180deg, #ffffff 0%, ${t.bg} 100%)`,
        <AbsoluteFill style={{ boxShadow: `inset 0 0 0 ${unit * 1.6}px #c9ccd3, inset 0 0 ${unit * 6}px rgba(0,0,0,0.08)` }} />,
      );
    case "blueprint": {
      const g = unit * 4;
      return fill(
        t.bg,
        <AbsoluteFill
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.18) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.18) 1px, transparent 1px),
              linear-gradient(rgba(255,255,255,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.07) 1px, transparent 1px)`,
            backgroundSize: `${g * 4}px ${g * 4}px, ${g * 4}px ${g * 4}px, ${g}px ${g}px, ${g}px ${g}px`,
          }}
        />,
      );
    }
    case "kraft":
      return fill(t.bg, <PaperTexture opacity={0.45} seed={11} scale={0.09} />);
    case "halftone":
      return fill(`${halftone("rgba(230,57,70,0.22)", unit * 2.2, 0.3)}, ${t.bg}`);
    case "parchment":
      return fill(
        `radial-gradient(ellipse at 50% 50%, #f3e6c4 0%, ${t.bg} 55%, #b98f55 100%)`,
        <>
          <PaperTexture opacity={0.4} seed={5} scale={0.02} />
          <AbsoluteFill style={{ boxShadow: `inset 0 0 ${unit * 14}px rgba(90,50,10,0.55)` }} />
        </>,
      );
    case "forest":
      return fill(`radial-gradient(circle at 50% 20%, ${t.bg2} 0%, ${t.bg} 70%)`);
    case "cork":
      return fill(
        `radial-gradient(circle, #a87a4c 0%, #8d6239 100%)`,
        <>
          <PaperTexture opacity={0.6} seed={2} scale={0.25} />
          <AbsoluteFill style={{ boxShadow: `inset 0 0 0 ${unit * 2}px #6b4423, inset 0 0 ${unit * 10}px rgba(0,0,0,0.5)` }} />
        </>,
      );
    case "watercolor":
      return fill(t.bg, <PaperTexture opacity={0.3} seed={9} scale={0.05} />);
    case "pixel": {
      const px = Math.round(unit * 1.2);
      return fill(
        "#5c94fc",
        <svg width={width} height={height} style={{ position: "absolute", inset: 0, imageRendering: "pixelated" }}>
          {Array.from({ length: 5 }).map((_, i) => {
            const x = ((rng(i) * width - frame * (0.6 + i * 0.15)) % (width + px * 40) + width + px * 40) % (width + px * 40) - px * 20;
            const y = height * (0.08 + rng(i + 9) * 0.3);
            return <Cloud key={i} x={x} y={y} px={px} />;
          })}
        </svg>,
      );
    }
    case "terminal":
      return fill(
        `radial-gradient(ellipse at 50% 50%, #062a12 0%, ${t.bg} 75%)`,
        <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.35) 0 2px, transparent 2px 4px)" }} />,
      );
    case "swiss":
      return fill(t.bg, <PaperTexture opacity={0.12} seed={4} />);
    case "chalk":
      return fill(`radial-gradient(circle at 50% 40%, ${t.bg2} 0%, ${t.bg} 80%)`, <PaperTexture opacity={0.15} seed={13} scale={0.6} />);
    case "pitch": {
      const s = unit * 12;
      return fill(`repeating-linear-gradient(180deg, #1f7a3a 0 ${s}px, #1a6b33 ${s}px ${s * 2}px)`);
    }
    case "sunburst": {
      const rays = Array.from({ length: 24 }, (_, i) => `${i % 2 ? "#ff8f2e" : "#ff7a1a"} ${i * 15}deg ${(i + 1) * 15}deg`).join(",");
      return fill(
        "#ff7a1a",
        <AbsoluteFill
          style={{
            background: `conic-gradient(from ${frame * 0.25}deg at 50% 40%, ${rays})`,
            maskImage: "radial-gradient(circle at 50% 40%, #000 30%, rgba(0,0,0,0.5) 100%)",
          }}
        />,
      );
    }
    case "charcoal":
      return fill(`radial-gradient(circle at 50% 30%, ${t.bg2} 0%, ${t.bg} 80%)`);
    case "phone":
      return fill(`linear-gradient(180deg, #dfe7ee 0%, ${t.bg} 100%)`);
    case "split":
      return fill(`linear-gradient(${interpolate(frame, [0, 20], [90, 104], { extrapolateRight: "clamp" })}deg, ${t.bg} 0 50%, ${t.bg2} 50% 100%)`);
    case "wood": {
      const s = unit * 9;
      return fill(
        `repeating-linear-gradient(90deg, #7a4a24 0 ${s}px, #6f4220 ${s}px ${s + 3}px, #8b5a2b ${s + 3}px ${s * 2}px, #6f4220 ${s * 2}px ${s * 2 + 3}px)`,
        <PaperTexture opacity={0.35} seed={21} scale={0.015} />,
      );
    }
    case "grid":
    default: {
      const grid = unit * 6;
      return fill(
        `radial-gradient(circle at ${30 + shift * 0.2}% ${20 + shift * 0.1}%, ${t.bg2} 0%, ${t.bg} 60%)`,
        <AbsoluteFill
          style={{
            opacity: 0.08,
            backgroundImage: `linear-gradient(${t.fg} 1px, transparent 1px), linear-gradient(90deg, ${t.fg} 1px, transparent 1px)`,
            backgroundSize: `${grid}px ${grid}px`,
            backgroundPosition: `0 ${(shift * 2) % grid}px`,
          }}
        />,
      );
    }
  }
};

const Stars: React.FC<{ n: number; dim?: boolean }> = ({ n, dim }) => {
  const frame = useCurrentFrame();
  const { width, height, unit } = useLayout();
  return (
    <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: n }).map((_, i) => (
        <circle
          key={i}
          cx={rng(i) * width}
          cy={rng(i + 500) * height}
          r={unit * (0.08 + rng(i + 900) * 0.18)}
          fill="#fff"
          opacity={(dim ? 0.35 : 0.8) * (0.5 + 0.5 * Math.sin(frame * 0.05 + i))}
        />
      ))}
    </svg>
  );
};

const Cloud: React.FC<{ x: number; y: number; px: number }> = ({ x, y, px }) => {
  // a blocky 8-bit cloud: rows of white pixels
  const rows = ["  ####  ", " ###### ", "########", " ###### "];
  return (
    <g transform={`translate(${Math.round(x)},${Math.round(y)})`}>
      {rows.flatMap((r, j) => [...r].map((c, i) => (c === "#" ? <rect key={`${i}-${j}`} x={i * px * 2} y={j * px * 2} width={px * 2} height={px * 2} fill="#fff" /> : null)))}
    </g>
  );
};

/** Lighten (+) or darken (−) a #rrggbb colour by a fraction. */
export const shade = (hex: string, k: number) => {
  const m = hex.replace("#", "").match(/^([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
  if (!m) return hex;
  const ch = (v: string) => {
    const n = parseInt(v, 16);
    const out = k >= 0 ? n + (255 - n) * k : n * (1 + k);
    return Math.round(Math.max(0, Math.min(255, out))).toString(16).padStart(2, "0");
  };
  return `#${ch(m[1])}${ch(m[2])}${ch(m[3])}`;
};
