import { interpolate, useCurrentFrame } from "remotion";
import { useSceneConfig } from "../../shared/lib/anim";
import { SceneShell } from "../../shared/components/SceneShell";
import { useEnter } from "../../shared/lib/anim";
import { useLayout, useTheme } from "../../shared/theme";

export type StatVisual = { value: string; label: string; heading?: string; /** small source line, e.g. "Nguồn: root-servers.org" */ source?: string };

/** Big number that counts up (if numeric), with a label underneath. */
export const StatScene: React.FC<{ visual: StatVisual }> = ({ visual }) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const { durationInFrames } = useSceneConfig();
  const { unit, vertical } = useLayout();
  const enter = useEnter(0);
  const m = visual.value.match(/^([^\d]*)([\d.,]+)(.*)$/);
  let text = visual.value;
  if (m) {
    const target = parseFloat(m[2].replace(/,/g, ""));
    const decimals = (m[2].split(".")[1] ?? "").length;
    const v = interpolate(frame, [4, Math.min(45, durationInFrames * 0.5)], [0, target], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    text = `${m[1]}${v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${m[3]}`;
  }
  return (
    <SceneShell heading={visual.heading} center>
      <div style={{ textAlign: "center", opacity: enter }}>
        <div
          style={{
            fontSize: vertical ? unit * 24 : unit * 22,
            fontWeight: 800,
            color: t.accent2,
            lineHeight: 1,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {text}
        </div>
        <div style={{ fontSize: vertical ? unit * 6 : unit * 5, marginTop: unit * 3, color: t.fg }}>{visual.label}</div>
        {visual.source ? (
          <div style={{ fontSize: unit * 2.8, marginTop: unit * 2.5, color: t.muted }}>{visual.source}</div>
        ) : null}
      </div>
    </SceneShell>
  );
};
