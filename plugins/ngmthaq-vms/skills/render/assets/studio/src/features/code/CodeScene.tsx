import { interpolate, useCurrentFrame } from "remotion";
import { useSceneConfig } from "../../shared/lib/anim";
import { Card, SceneShell } from "../../shared/components/SceneShell";
import { useLayout, useTheme } from "../../shared/theme";

export type CodeVisual = {
  heading?: string;
  filename?: string;
  code: string;
  /** 1-based line numbers to highlight after typing finishes */
  highlight?: number[];
};

/** Code types itself in over the first ~60% of the scene, then highlights lines. */
export const CodeScene: React.FC<{ visual: CodeVisual }> = ({ visual }) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const { durationInFrames } = useSceneConfig();
  const { unit, vertical, contentW } = useLayout();
  const code = visual.code.replace(/\t/g, "  ");
  const typed = Math.round(
    interpolate(frame, [6, durationInFrames * 0.6], [0, code.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );
  const shown = code.slice(0, typed);
  const done = typed >= code.length;
  const lines = shown.split("\n");
  const longest = Math.max(...code.split("\n").map((l) => l.length), 20);
  // shrink font so the longest line fits
  // (9:16 also counts the 2-character line-number column and the paddings, so nothing is cut off)
  const fontSize = vertical
    ? Math.min(unit * 4.2, (contentW - unit * 8.8) / ((longest + 2) * 0.602))
    : Math.min(unit * 3.6, (80 * unit) / (longest * 0.62));
  const blink = Math.floor(frame / 15) % 2 === 0;

  return (
    <SceneShell heading={visual.heading}>
      <Card style={{ padding: 0, overflow: "hidden", background: "#0d1117" }}>
        <div
          style={{
            display: "flex",
            gap: unit,
            alignItems: "center",
            padding: `${unit * 1.4}px ${unit * 2}px`,
            background: "rgba(255,255,255,0.05)",
          }}
        >
          {["#ff5f56", "#ffbd2e", "#27c93f"].map((c) => (
            <div key={c} style={{ width: unit * 1.6, height: unit * 1.6, borderRadius: "50%", background: c }} />
          ))}
          <div style={{ marginLeft: unit, color: t.muted, fontFamily: t.mono, fontSize: unit * 2.6 }}>
            {visual.filename ?? ""}
          </div>
        </div>
        <div style={{ padding: unit * 2.5, fontFamily: t.mono, fontSize, lineHeight: 1.55 }}>
          {lines.map((line, i) => {
            const hl = done && visual.highlight?.includes(i + 1);
            return (
              <div
                key={i}
                style={{
                  whiteSpace: "pre",
                  background: hl ? "rgba(79,140,255,0.22)" : "transparent",
                  borderLeft: `${unit * 0.5}px solid ${hl ? t.accent : "transparent"}`,
                  paddingLeft: unit,
                  color: line.trim().startsWith("#") || line.trim().startsWith("//") ? t.muted : t.fg,
                }}
              >
                <span style={{ color: "rgba(255,255,255,0.25)", marginRight: unit * 2 }}>
                  {String(i + 1).padStart(2, " ")}
                </span>
                {line}
                {i === lines.length - 1 && !done && blink ? <span style={{ color: t.accent2 }}>▍</span> : null}
              </div>
            );
          })}
        </div>
      </Card>
    </SceneShell>
  );
};
