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
  const top = L.vertical ? L.height * 0.07 : L.unit * 4;
  const card = L.vertical ? L.width * 0.62 : L.height * 0.5;
  const rankSize = L.unit * (L.vertical ? 34 : 30);
  if (!it) return null;
  return (
    <AbsoluteFill style={{ opacity: exit, fontFamily: t.font, color: "#fff" }}>
      {visual.heading ? (
        <div style={{ position: "absolute", top, left: L.padX * 0.6, right: L.padX * 0.6, fontFamily: t.impact, fontSize: L.unit * (L.vertical ? 8 : 6), lineHeight: 1.02, textTransform: "uppercase" }}>
          {words.map((w, i) => <span key={i} style={{ color: i >= Math.ceil(words.length / 2) ? t.accent : "#fff" }}>{w} </span>)}
        </div>
      ) : null}
      <div style={{ position: "absolute", left: L.vertical ? L.padX * 0.5 : L.width * 0.12, top: L.vertical ? L.height * 0.2 : L.height * 0.24, fontFamily: t.impact, fontSize: rankSize, lineHeight: 0.9, color: "transparent", WebkitTextStroke: `${L.unit * 0.5}px ${t.accent}`, transform: `scale(${popIn(since, 0, 10)})`, transformOrigin: "0 50%" }}>
        #{idx + 1}
      </div>
      <div style={{ position: "absolute", right: L.vertical ? L.padX * 0.6 : L.width * 0.14, top: L.vertical ? L.height * 0.22 + rankSize * 0.4 : L.height * 0.22, width: card, transform: `translateX(${(1 - ramp(since, 4, 12)) * L.width * 0.5}px)` }}>
        <div style={{ width: card, height: card * 0.78, borderRadius: L.unit * 2, overflow: "hidden", background: `linear-gradient(160deg, ${t.bg2}, #3b6fb6)`, display: "flex", alignItems: "center", justifyContent: "center", border: `${L.unit * 0.5}px solid rgba(255,255,255,0.85)` }}>
          <Visual image={it.image} icon={it.icon ?? "🏔️"} size={card * 0.6} fit="cover" />
        </div>
        <div style={{ marginTop: L.unit * 2, fontFamily: t.impact, fontSize: fitSize(it.name, L.unit * (L.vertical ? 9 : 7), 12), lineHeight: 1, textTransform: "uppercase" }}>{it.name}</div>
        <div style={{ fontSize: L.unit * 3.4, fontWeight: 600, color: "rgba(255,255,255,0.8)", marginTop: L.unit }}>
          {it.value != null ? <b style={{ color: t.accent2 }}>{it.value}{visual.unit ?? ""}</b> : null}
          {it.value != null && it.note ? " · " : ""}
          {it.note}
        </div>
      </div>
      <div style={{ position: "absolute", right: L.unit * 3, top: L.vertical ? L.height * 0.24 : L.height * 0.3, display: "flex", flexDirection: "column", gap: L.unit * 1.4 }}>
        {order.map((ix, k) => (
          <div key={ix} style={{ width: L.unit * 2.4, height: L.unit * 2.4, borderRadius: "50%", background: k === cur ? t.accent : k < cur ? "rgba(255,255,255,0.6)" : "rgba(255,255,255,0.2)", fontSize: L.unit * 1.6, display: "flex", alignItems: "center", justifyContent: "center", color: "#000", fontWeight: 800 }}>{ix + 1}</div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 0, bottom: 0, height: L.unit * 0.8, width: `${(frame / durationInFrames) * 100}%`, background: t.accent }} />
    </AbsoluteFill>
  );
};
