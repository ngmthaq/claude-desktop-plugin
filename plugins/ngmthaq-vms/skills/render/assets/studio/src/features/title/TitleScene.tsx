import { interpolate } from "remotion";
import { SceneShell } from "../../shared/components/SceneShell";
import { fitSize, useEnter } from "../../shared/lib/anim";
import { useLayout, useTheme } from "../../shared/theme";

export type TitleVisual = { heading: string; subheading?: string; kicker?: string };

export const TitleScene: React.FC<{ visual: TitleVisual }> = ({ visual }) => {
  const t = useTheme();
  const { unit, vertical } = useLayout();
  const a = useEnter(0, 12);
  const b = useEnter(10);
  const c = useEnter(18);
  return (
    <SceneShell center>
      {visual.kicker ? (
        <div
          style={{
            alignSelf: "flex-start",
            background: t.accent,
            color: "#fff",
            fontWeight: 800,
            fontSize: unit * 3.6,
            padding: `${unit * 0.8}px ${unit * 2}px`,
            borderRadius: unit * 1.2,
            opacity: c,
            marginBottom: unit * 3,
          }}
        >
          {visual.kicker}
        </div>
      ) : null}
      <div
        style={{
          fontSize: fitSize(visual.heading, vertical ? unit * 12 : unit * 10, vertical ? 20 : 30),
          fontWeight: 800,
          lineHeight: 1.08,
          opacity: a,
          transform: `scale(${interpolate(a, [0, 1], [0.85, 1])})`,
          transformOrigin: "left center",
        }}
      >
        {visual.heading}
      </div>
      <div
        style={{
          height: unit * 1,
          width: `${interpolate(b, [0, 1], [0, 40])}%`,
          background: t.accent2,
          borderRadius: unit,
          margin: `${unit * 3}px 0`,
        }}
      />
      {visual.subheading ? (
        <div style={{ fontSize: unit * 5, color: t.muted, opacity: b, lineHeight: 1.3 }}>
          {visual.subheading}
        </div>
      ) : null}
    </SceneShell>
  );
};
