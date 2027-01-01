import { interpolate, useCurrentFrame } from "remotion";
import { SceneShell } from "../../shared/components/SceneShell";
import { fitSize, useCue, useStagger } from "../../shared/lib/anim";
import { useLayout, useTheme } from "../../shared/theme";

export type RankItem = {
  name: string;
  /** optional number shown on the right ("8.848 m", 95…) — numeric values also size a bar */
  value?: number | string;
  note?: string;
  cue?: string;
  /** style "countdown": picture on the item card (emoji or image file) */
  icon?: string;
  image?: string;
};
export type RankingVisual = {
  heading?: string;
  /** items in rank order: items[0] is #1 */
  items: RankItem[];
  /** countdown (default): reveal from the last place up to #1 · top-down: #1 first */
  order?: "countdown" | "top-down";
  unit?: string;
  /** style variant: countdown (one item at a time, Top 5 Countdown look) */
  style?: string;
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const MEDAL = ["#ffd23f", "#c9d2e3", "#e0a060"];

/** Top-N list. Countdown mode builds suspense: #5 … #2 appear, then #1 lands big. */
export const RankingScene: React.FC<{ visual: RankingVisual }> = ({ visual }) => {
  const t = useTheme();
  const L = useLayout();
  const frame = useCurrentFrame();
  const items = (visual.items ?? []).slice(0, 6);
  const n = items.length;
  const countdown = (visual.order ?? "countdown") === "countdown";
  const stagger = useStagger(n, 0.75, 8);
  const cues = [0, 1, 2, 3, 4, 5].map((i) => {
    const c = useCue(items[i]?.cue ?? "\u0000", 0);
    return items[i]?.cue && c > 0 ? c : null;
  });
  // reveal order position of rank i
  const appearAt = (i: number) => cues[i] ?? stagger(countdown ? n - 1 - i : i);
  const nums = items.map((it) => (typeof it.value === "number" ? it.value : NaN));
  const max = Math.max(...nums.filter((v) => !Number.isNaN(v)), 0);

  return (
    <SceneShell heading={visual.heading}>
      <div style={{ display: "flex", flexDirection: "column", gap: L.unit * (L.vertical ? 3.4 : 2) }}>
        {items.map((it, i) => {
          const r = interpolate(frame, [appearAt(i), appearAt(i) + 12], [0, 1], clamp);
          const first = i === 0;
          const pop = first ? interpolate(frame, [appearAt(0), appearAt(0) + 6, appearAt(0) + 14], L.vertical ? [0.85, 1, 1] : [0.6, 1.08, 1], clamp) : 1; // 9:16: cards fill the width, never grow past it
          const barW = !Number.isNaN(nums[i]) && max > 0 ? (nums[i] / max) * 100 : 0;
          return (
            <div
              key={i}
              style={{
                position: "relative",
                display: "flex",
                alignItems: "center",
                gap: L.unit * 2.5,
                padding: `${L.unit * (first ? 3 : 2.2)}px ${L.unit * 3}px`,
                borderRadius: L.unit * 2.5,
                background: first ? `linear-gradient(90deg, ${t.accent2}33, ${t.card})` : t.card,
                border: first ? `2px solid ${t.accent2}` : "1px solid rgba(255,255,255,0.1)",
                opacity: r,
                transform: `${L.vertical ? `translateY(${(1 - r) * L.unit * 5}px)` : `translateX(${(1 - r) * L.unit * (countdown ? 8 : -8)}px)`} scale(${pop})`,
                overflow: "hidden",
              }}
            >
              {barW ? (
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    bottom: 0,
                    width: `${barW * r}%`,
                    background: first ? `${t.accent2}22` : `${t.accent}1f`,
                  }}
                />
              ) : null}
              <div
                style={{
                  position: "relative",
                  flex: "none",
                  width: L.unit * (first ? 9 : 7),
                  height: L.unit * (first ? 9 : 7),
                  borderRadius: "50%",
                  background: MEDAL[i] ?? t.accent,
                  color: "#2b2230",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 800,
                  fontSize: L.unit * (first ? 4.6 : 3.6),
                }}
              >
                {i + 1}
              </div>
              <div style={{ position: "relative", flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: fitSize(it.name, L.unit * (first ? 6.4 : 5.2), L.vertical ? 18 : 34), fontWeight: 800, lineHeight: 1.2 }}>{it.name}</div>
                {it.note ? <div style={{ fontSize: L.unit * 3.8, color: t.muted, lineHeight: 1.25 }}>{it.note}</div> : null}
              </div>
              {it.value !== undefined ? (
                <div style={{ position: "relative", fontSize: L.unit * (first ? 5.8 : 4.6), fontWeight: 800, color: first ? t.accent2 : t.fg }}>
                  {typeof it.value === "number" ? it.value.toLocaleString("vi-VN") : it.value}
                  {typeof it.value === "number" ? visual.unit ?? "" : ""}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </SceneShell>
  );
};
