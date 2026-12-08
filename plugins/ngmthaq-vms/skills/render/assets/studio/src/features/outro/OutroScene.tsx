import { interpolate, useCurrentFrame } from "remotion";
import { SceneShell } from "../../shared/components/SceneShell";
import { useEnter } from "../../shared/lib/anim";
import { useLayout, useTheme } from "../../shared/theme";

export type OutroVisual = { heading: string; cta?: string };

export const OutroScene: React.FC<{ visual: OutroVisual }> = ({ visual }) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const { unit, vertical } = useLayout();
  const a = useEnter(0);
  const b = useEnter(12);
  const pulse = 1 + Math.sin(frame / 6) * 0.03;
  return (
    <SceneShell center>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: vertical ? unit * 9 : unit * 8, fontWeight: 800, opacity: a, lineHeight: 1.15 }}>
          {visual.heading}
        </div>
        {visual.cta ? (
          <div
            style={{
              display: "inline-block",
              marginTop: unit * 5,
              padding: `${unit * 2}px ${unit * 4}px`,
              borderRadius: unit * 10,
              background: t.accent,
              fontSize: vertical ? unit * 5 : unit * 4,
              fontWeight: 800,
              opacity: b,
              transform: `scale(${interpolate(b, [0, 1], [0.7, 1]) * pulse})`,
            }}
          >
            {visual.cta}
          </div>
        ) : null}
      </div>
    </SceneShell>
  );
};
