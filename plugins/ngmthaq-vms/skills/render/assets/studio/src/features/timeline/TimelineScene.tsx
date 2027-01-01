import { interpolate, useCurrentFrame } from "remotion";
import { SceneShell } from "../../shared/components/SceneShell";
import { fitSize, useCue, useStagger } from "../../shared/lib/anim";
import { useLayout, useTheme } from "../../shared/theme";

export type TimelineEvent = {
  /** short label on the axis: a year, a date, "Bước 1"… */
  label: string;
  /** what happened — keep it short (≤ 40 chars) */
  text: string;
  /** narration word that reveals this event (default: even spread) */
  cue?: string;
  /** style "rail": emoji on the event card */
  icon?: string;
};
export type TimelineVisual = { heading?: string; events: TimelineEvent[]; /** rail (Timeline Rail look) */ style?: string };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Events appear along a line that draws itself — vertical on 9:16, horizontal on 16:9. */
export const TimelineScene: React.FC<{ visual: TimelineVisual }> = ({ visual }) => {
  const t = useTheme();
  const L = useLayout();
  const frame = useCurrentFrame();
  const events = (visual.events ?? []).slice(0, 6);
  const n = events.length;
  const stagger = useStagger(n, 0.75, 8);
  // hooks can't be called in a loop of varying length; cap at 6 and call them all
  const cues = [0, 1, 2, 3, 4, 5].map((i) => {
    const c = useCue(events[i]?.cue ?? "\u0000", 0);
    return events[i]?.cue && c > 0 ? c : stagger(i);
  });
  const reveal = (i: number) => interpolate(frame, [cues[i], cues[i] + 10], [0, 1], clamp);
  const lastShown = cues.slice(0, n).filter((c) => frame >= c).length - 1;
  const line = interpolate(frame, [cues[0] ?? 0, (cues[n - 1] ?? 0) + 10], [0, 1], clamp);
  const dot = L.unit * (L.vertical ? 4 : 3);

  if (L.vertical) {
    // more events → tighter rows, so the list still ends above the captions
    const k = n > 4 ? (n > 5 ? 0.74 : 0.84) : 1;
    return (
      <SceneShell heading={visual.heading}>
        <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: L.unit * (n < 4 ? 6 : n === 4 ? 4 : 2.6), paddingLeft: L.unit * 4 }}>
          <div
            style={{
              position: "absolute",
              left: L.unit * 4 + dot / 2 - L.unit * 0.5,
              top: dot / 2,
              width: L.unit * 1,
              height: `calc((100% - ${dot}px) * ${line})`,
              background: `linear-gradient(${t.accent}, ${t.accent2})`,
              borderRadius: L.unit,
            }}
          />
          {events.map((e, i) => {
            const r = reveal(i);
            const active = i === lastShown;
            return (
              <div key={i} style={{ display: "flex", gap: L.unit * 3.5, alignItems: "flex-start", opacity: r, transform: `translateY(${(1 - r) * L.unit * 4}px)` }}>
                <div
                  style={{
                    flex: "none",
                    width: dot,
                    height: dot,
                    borderRadius: "50%",
                    marginTop: L.unit * 2,
                    background: active ? t.accent2 : t.accent,
                    boxShadow: active ? `0 0 0 ${L.unit * 1.2}px ${t.accent2}44` : undefined,
                    transform: `scale(${0.6 + 0.4 * r})`,
                  }}
                />
                <div>
                  <div style={{ fontSize: L.unit * 7.5 * k, fontWeight: 800, lineHeight: 1.1, color: active ? t.accent2 : t.accent }}>{e.label}</div>
                  <div style={{ fontSize: fitSize(e.text, L.unit * 5.6 * k, 28), lineHeight: 1.25, color: active ? t.fg : t.muted }}>{e.text}</div>
                </div>
              </div>
            );
          })}
        </div>
      </SceneShell>
    );
  }

  // horizontal: axis across the middle, labels above, text alternating below/above
  return (
    <SceneShell heading={visual.heading}>
      <div style={{ position: "relative", height: L.unit * 56 }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: "50%",
            height: L.unit * 0.7,
            width: `${line * 100}%`,
            background: `linear-gradient(90deg, ${t.accent}, ${t.accent2})`,
            borderRadius: L.unit,
            transform: "translateY(-50%)",
          }}
        />
        {events.map((e, i) => {
          const r = reveal(i);
          const active = i === lastShown;
          const x = n === 1 ? 50 : 6 + (88 * i) / (n - 1);
          const up = i % 2 === 0;
          return (
            <div key={i} style={{ position: "absolute", left: `${x}%`, top: "50%", width: 0, opacity: r }}>
              <div
                style={{
                  position: "absolute",
                  left: -dot / 2,
                  top: -dot / 2,
                  width: dot,
                  height: dot,
                  borderRadius: "50%",
                  background: active ? t.accent2 : t.accent,
                  boxShadow: active ? `0 0 0 ${L.unit}px ${t.accent2}44` : undefined,
                  transform: `scale(${0.6 + 0.4 * r})`,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: -L.unit * 16,
                  width: L.unit * 32,
                  textAlign: "center",
                  ...(up ? { bottom: dot } : { top: dot }),
                  transform: `translateY(${(1 - r) * (up ? 1 : -1) * L.unit * 3}px)`,
                }}
              >
                <div style={{ fontSize: L.unit * 6, fontWeight: 800, color: active ? t.accent2 : t.accent }}>{e.label}</div>
                <div style={{ fontSize: fitSize(e.text, L.unit * 4, 26), lineHeight: 1.25, color: active ? t.fg : t.muted }}>{e.text}</div>
              </div>
            </div>
          );
        })}
      </div>
    </SceneShell>
  );
};
