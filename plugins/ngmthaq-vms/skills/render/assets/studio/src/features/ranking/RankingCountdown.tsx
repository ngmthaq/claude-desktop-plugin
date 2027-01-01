import { AbsoluteFill, useCurrentFrame } from "remotion";
import { useSceneConfig } from "../../shared/lib/anim";
import { fitSize, useExit } from "../../shared/lib/anim";
import { popIn, ramp, useAppear, Visual } from "../../shared/lib/kit";
import { useLayout, useTheme } from "../../shared/theme";
import type { RankingVisual, RankItem } from "./RankingScene";

// ---- ranking · countdown (Top 5 Countdown) ---------------------------------------------------
/** One item at a time, #N → #1: a huge rank number slams in next to an illustrated card. */
export const RankingCountdown: React.FC<{ visual: RankingVisual & { items: (RankItem & { icon?: string; image?: string })[] } }> = ({ visual }) => {
  const t = useTheme();
  const L = useLayout();
  const frame = useCurrentFrame();
  const { durationInFrames } = useSceneConfig();
  const exit = useExit();
  const items = (visual.items ?? []).slice(0, 6);
  const order = (visual.order ?? "countdown") === "countdown" ? [...items.keys()].reverse() : [...items.keys()];
  const at = useAppear(order.map((i) => ({ cue: items[i].cue })), 0.9, 4);
  const cur = Math.max(0, at.reduce((acc, a, k) => (frame >= a ? k : acc), 0));
  const idx = order[cur];
  const it = items[idx];
  const since = frame - at[cur];
  const words = (visual.heading ?? "").split(" ");
  const top = L.unit * 4;
  const card = L.height * 0.5;
  const rankSize = L.unit * 30;
  if (!it) return null;

  if (L.vertical) {
    // 9:16: heading, rank number and card stacked between the margins; every part appears in place
    const inK = ramp(since, 4, 12);
    const cardH = L.unit * 36;
    return (
      <AbsoluteFill style={{ opacity: exit, fontFamily: t.font, color: "#fff" }}>
        <div style={{ position: "absolute", top: L.padTop + L.unit * 1.5, left: L.padX, width: L.contentW, display: "flex", flexDirection: "column", gap: L.unit * 2 }}>
          {visual.heading ? (
            <div style={{ fontFamily: t.impact, fontSize: fitSize(visual.heading, L.unit * 8, 30, 0.7), lineHeight: 1.06, textTransform: "uppercase" }}>
              {words.map((w, i) => <span key={i} style={{ color: i >= Math.ceil(words.length / 2) ? t.accent : "#fff" }}>{w} </span>)}
            </div>
          ) : null}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ fontFamily: t.impact, fontSize: L.unit * 22, lineHeight: 1, padding: `0 ${L.unit * 0.5}px`, color: "transparent", WebkitTextStroke: `${L.unit * 0.5}px ${t.accent}`, transform: `scale(${popIn(since, 0, 10)})`, transformOrigin: "0 50%" }}>
              #{idx + 1}
            </div>
            <div style={{ display: "flex", gap: L.unit * 1.4 }}>
              {order.map((ix, k) => (
                <div key={ix} style={{ width: L.unit * 3.4, height: L.unit * 3.4, borderRadius: "50%", background: k === cur ? t.accent : k < cur ? "rgba(255,255,255,0.6)" : "rgba(255,255,255,0.2)", fontSize: L.unit * 2, display: "flex", alignItems: "center", justifyContent: "center", color: "#000", fontWeight: 800 }}>{ix + 1}</div>
              ))}
            </div>
          </div>
          <div style={{ opacity: inK, transform: `scale(${0.94 + 0.06 * inK})` }}>
            <div style={{ width: "100%", height: cardH, borderRadius: L.unit * 2, overflow: "hidden", background: `linear-gradient(160deg, ${t.bg2}, #3b6fb6)`, display: "flex", alignItems: "center", justifyContent: "center", border: `${L.unit * 0.5}px solid rgba(255,255,255,0.85)` }}>
              <Visual image={it.image} icon={it.icon ?? "🏔️"} size={cardH * 0.84} fit="cover" />
            </div>
            <div style={{ marginTop: L.unit * 2, fontFamily: t.impact, fontSize: fitSize(it.name, L.unit * 9, 15), lineHeight: 1.1, textTransform: "uppercase" }}>{it.name}</div>
            <div style={{ fontSize: L.unit * 3.6, fontWeight: 600, color: "rgba(255,255,255,0.8)", marginTop: L.unit * 0.6 }}>
              {it.value != null ? <b style={{ color: t.accent2 }}>{it.value}{visual.unit ?? ""}</b> : null}
              {it.value != null && it.note ? " · " : ""}
              {it.note}
            </div>
          </div>
        </div>
        <div style={{ position: "absolute", left: 0, bottom: 0, height: L.unit * 0.8, width: `${(frame / durationInFrames) * 100}%`, background: t.accent }} />
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ opacity: exit, fontFamily: t.font, color: "#fff" }}>
      {visual.heading ? (
        <div style={{ position: "absolute", top, left: L.padX * 0.6, right: L.padX * 0.6, fontFamily: t.impact, fontSize: L.unit * 6, lineHeight: 1.02, textTransform: "uppercase" }}>
          {words.map((w, i) => <span key={i} style={{ color: i >= Math.ceil(words.length / 2) ? t.accent : "#fff" }}>{w} </span>)}
        </div>
      ) : null}
      <div style={{ position: "absolute", left: L.width * 0.12, top: L.height * 0.24, fontFamily: t.impact, fontSize: rankSize, lineHeight: 0.9, color: "transparent", WebkitTextStroke: `${L.unit * 0.5}px ${t.accent}`, transform: `scale(${popIn(since, 0, 10)})`, transformOrigin: "0 50%" }}>
        #{idx + 1}
      </div>
      <div style={{ position: "absolute", right: L.width * 0.14, top: L.height * 0.22, width: card, transform: `translateX(${(1 - ramp(since, 4, 12)) * L.width * 0.5}px)` }}>
        <div style={{ width: card, height: card * 0.78, borderRadius: L.unit * 2, overflow: "hidden", background: `linear-gradient(160deg, ${t.bg2}, #3b6fb6)`, display: "flex", alignItems: "center", justifyContent: "center", border: `${L.unit * 0.5}px solid rgba(255,255,255,0.85)` }}>
          <Visual image={it.image} icon={it.icon ?? "🏔️"} size={card * 0.6} fit="cover" />
        </div>
        <div style={{ marginTop: L.unit * 2, fontFamily: t.impact, fontSize: fitSize(it.name, L.unit * 7, 12), lineHeight: 1, textTransform: "uppercase" }}>{it.name}</div>
        <div style={{ fontSize: L.unit * 3.4, fontWeight: 600, color: "rgba(255,255,255,0.8)", marginTop: L.unit }}>
          {it.value != null ? <b style={{ color: t.accent2 }}>{it.value}{visual.unit ?? ""}</b> : null}
          {it.value != null && it.note ? " · " : ""}
          {it.note}
        </div>
      </div>
      <div style={{ position: "absolute", right: L.unit * 3, top: L.height * 0.3, display: "flex", flexDirection: "column", gap: L.unit * 1.4 }}>
        {order.map((ix, k) => (
          <div key={ix} style={{ width: L.unit * 2.4, height: L.unit * 2.4, borderRadius: "50%", background: k === cur ? t.accent : k < cur ? "rgba(255,255,255,0.6)" : "rgba(255,255,255,0.2)", fontSize: L.unit * 1.6, display: "flex", alignItems: "center", justifyContent: "center", color: "#000", fontWeight: 800 }}>{ix + 1}</div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 0, bottom: 0, height: L.unit * 0.8, width: `${(frame / durationInFrames) * 100}%`, background: t.accent }} />
    </AbsoluteFill>
  );
};
