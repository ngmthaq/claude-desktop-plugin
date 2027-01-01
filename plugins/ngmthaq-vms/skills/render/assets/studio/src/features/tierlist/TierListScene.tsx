import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { fitSize, useExit } from "../../shared/lib/anim";
import { clamp, ramp, useAppear, Visual } from "../../shared/lib/kit";
import { useLayout, useTheme } from "../../shared/theme";

export type TierItem = { name: string; tier: string; icon?: string; image?: string; cue?: string };
export type TierListVisual = {
  /** title; the last word is drawn in the accent colour */
  heading?: string;
  /** tier labels top → bottom (default S A B C D) */
  tiers?: string[];
  /** items in the order they get placed; `tier` is one of the labels */
  items: TierItem[];
  /** items already placed when the scene starts (from earlier scenes) */
  placed?: TierItem[];
};

const TIER_COLORS = ["#ff7f7f", "#ffbf7f", "#ffdf7f", "#bfff7f", "#7fbfff", "#bf7fff"];

/** S–D tier list: each item pops up big, then drops into its row. */
export const TierListScene: React.FC<{ visual: TierListVisual }> = ({ visual }) => {
  const t = useTheme();
  const L = useLayout();
  const frame = useCurrentFrame();
  const exit = useExit();
  const tiers = visual.tiers ?? ["S", "A", "B", "C", "D"];
  const items = visual.items ?? [];
  const placed = visual.placed ?? [];
  const at = useAppear(items, 0.8, 10);
  const W = L.vertical ? L.contentW : L.width * 0.62;
  const rowH = L.vertical ? L.unit * 13 : L.unit * 12;
  const labelW = rowH;
  // 9:16: a crowded row gets smaller cells instead of running out of the table
  const fullest = Math.max(1, ...tiers.map((tr) => [...placed, ...items].filter((x) => x.tier === tr).length));
  const cell = L.vertical ? Math.min(rowH * 0.78, (W - labelW - L.unit * 1.6) / fullest - L.unit * 1.2) : rowH * 0.78;
  const words = (visual.heading ?? "").split(" ");
  const top = L.vertical ? L.padTop + L.unit * 1.6 : L.unit * 6;
  const headH = visual.heading ? L.unit * (L.vertical ? 20 : 14) : 0;
  const rowsTop = top + headH;

  // slot of every item in its row
  const slotOf = (list: TierItem[], idx: number) => list.slice(0, idx).filter((x) => x.tier === list[idx].tier).length;
  const all = [...placed.map((p) => ({ ...p, at: -100 })), ...items.map((p, i) => ({ ...p, at: at[i] }))];

  return (
    <AbsoluteFill style={{ opacity: exit, fontFamily: t.font, color: t.fg }}>
      {visual.heading ? (
        <div style={{ position: "absolute", top, left: L.vertical ? L.padX : 0, right: L.vertical ? L.padX : 0, textAlign: "center", fontFamily: t.impact, fontSize: L.vertical ? fitSize(visual.heading, L.unit * 9, 36) : L.unit * 7, lineHeight: 1.05, textTransform: "uppercase" }}>
          {words.slice(0, -1).join(" ")} <span style={{ color: t.accent }}>{words.at(-1)}</span>
        </div>
      ) : null}
      <div style={{ position: "absolute", top: rowsTop, left: (L.width - W) / 2, width: W, border: `${L.unit * 0.4}px solid #000`, background: "#1a1a1e" }}>
        {tiers.map((tier, r) => (
          <div key={tier} style={{ display: "flex", height: rowH, borderTop: r ? `${L.unit * 0.4}px solid #000` : undefined }}>
            <div style={{ width: labelW, flex: "none", background: TIER_COLORS[r % TIER_COLORS.length], color: "#111", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: t.impact, fontSize: rowH * 0.5 }}>
              {tier}
            </div>
            <div style={{ flex: 1, background: "#2a2a30" }} />
          </div>
        ))}
      </div>
      {all.map((it, i) => {
        if (frame < it.at) return null;
        const r = tiers.indexOf(it.tier);
        if (r < 0) return null;
        const slot = slotOf(all, i);
        const tx = (L.width - W) / 2 + labelW + L.unit * 1.2 + slot * (cell + L.unit * 1.2);
        const ty = rowsTop + r * (rowH + L.unit * 0.4) + (rowH - cell) / 2 + L.unit * 0.4;
        // pop up in the middle (over the table on 9:16, clear of the captions), then fly into the slot
        const big = L.unit * (L.vertical ? 30 : 22);
        const cx = (L.width - big) / 2;
        const cy = rowsTop + tiers.length * rowH * 0.5 - big / 2;
        const showAt = it.at;
        const fly = it.at < 0 ? 1 : interpolate(frame, [showAt + 14, showAt + 24], [0, 1], clamp);
        const appear = it.at < 0 ? 1 : ramp(frame, showAt, 8);
        const size = interpolate(fly, [0, 1], [big, cell]);
        const x = interpolate(fly, [0, 1], [cx, tx]);
        const y = interpolate(fly, [0, 1], [cy, ty]);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: size, height: size, opacity: appear, transform: `scale(${interpolate(appear, [0, 1], [0.5, 1])})`, background: "#3a3a42", borderRadius: size * 0.12, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 14px rgba(0,0,0,0.4)" }}>
            <Visual image={it.image} icon={it.icon ?? "⭐"} size={size * 0.64} fit="cover" style={{ borderRadius: size * 0.08 }} />
            <div style={{ fontSize: size * 0.13, fontWeight: 800, color: "#fff", marginTop: size * 0.02, maxWidth: "92%", textAlign: "center", lineHeight: 1.1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{it.name}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
