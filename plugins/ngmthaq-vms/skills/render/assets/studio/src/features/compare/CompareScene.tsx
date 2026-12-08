import { interpolate, useCurrentFrame } from "remotion";
import { Card, SceneShell } from "../../shared/components/SceneShell";
import { useStagger } from "../../shared/lib/anim";
import { useLayout, useTheme } from "../../shared/theme";

type Side = { title: string; points: string[] };
export type CompareVisual = { heading?: string; left: Side; right: Side };

/** Two columns (stacked on vertical video); points alternate left/right. */
export const CompareScene: React.FC<{ visual: CompareVisual }> = ({ visual }) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const { unit, vertical } = useLayout();
  const n = Math.max(visual.left.points.length, visual.right.points.length);
  const at = useStagger(2 + n * 2);
  const show = (k: number) =>
    interpolate(frame, [at(k), at(k) + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const col = (side: Side, which: 0 | 1, color: string) => (
    <Card style={{ flex: 1, borderTop: `${unit * 0.8}px solid ${color}`, opacity: show(which) }}>
      <div style={{ fontWeight: 800, fontSize: vertical ? unit * 6 : unit * 5, color, marginBottom: unit * 2 }}>
        {side.title}
      </div>
      {side.points.map((p, i) => {
        const o = show(2 + i * 2 + which);
        return (
          <div
            key={i}
            style={{
              fontSize: vertical ? unit * 4.6 : unit * 4.2,
              lineHeight: 1.35,
              marginTop: unit * 1.6,
              opacity: o,
              transform: `translateY(${(1 - o) * unit * 3}px)`,
            }}
          >
            • {p}
          </div>
        );
      })}
    </Card>
  );

  return (
    <SceneShell heading={visual.heading}>
      <div style={{ display: "flex", flexDirection: vertical ? "column" : "row", gap: unit * 3 }}>
        {col(visual.left, 0, t.accent)}
        {col(visual.right, 1, t.accent2)}
      </div>
    </SceneShell>
  );
};
