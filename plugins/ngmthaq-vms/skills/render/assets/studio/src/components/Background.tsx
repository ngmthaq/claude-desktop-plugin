import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { useLayout, useTheme } from "../theme";

/** Slow-moving gradient + grid so frames never look static. */
export const Background: React.FC = () => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const { unit } = useLayout();
  const shift = interpolate(frame, [0, 900], [0, 100]);
  const grid = unit * 6;
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at ${30 + shift * 0.2}% ${20 + shift * 0.1}%, ${t.bg2} 0%, ${t.bg} 60%)`,
      }}
    >
      <AbsoluteFill
        style={{
          opacity: 0.08,
          backgroundImage: `linear-gradient(${t.fg} 1px, transparent 1px), linear-gradient(90deg, ${t.fg} 1px, transparent 1px)`,
          backgroundSize: `${grid}px ${grid}px`,
          backgroundPosition: `0 ${(shift * 2) % grid}px`,
        }}
      />
    </AbsoluteFill>
  );
};
