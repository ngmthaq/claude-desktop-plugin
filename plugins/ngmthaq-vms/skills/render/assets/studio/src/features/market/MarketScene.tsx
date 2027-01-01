import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { useSceneConfig } from "../../shared/lib/anim";
import { useExit } from "../../shared/lib/anim";
import { clamp, popIn, rng, useCueAt } from "../../shared/lib/kit";
import { useLayout, useTheme } from "../../shared/theme";

export type MarketVisual = {
  /** headline; text after "\n" is drawn red (or green on a rally) */
  title?: string;
  /** closing prices in order (real data when you show a real asset) … */
  closes?: number[];
  /** … or an illustrative shape: rally | crash | pump-dump | chop (no real numbers implied) */
  trend?: "rally" | "crash" | "pump-dump" | "chop";
  /** % badge that drops at the end, e.g. "-28%" */
  badge?: string;
  badgeCue?: string;
  /** symbols scrolling in the tape, e.g. ["BTC −4.1%", "ETH +1.2%"] */
  ticker?: string[];
  /** small grey source line */
  source?: string;
};

const makeSeries = (trend: string, n = 40) => {
  const out: number[] = [];
  let v = 100;
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1);
    const drift = trend === "rally" ? 1.2 : trend === "crash" ? (k < 0.6 ? 0.9 : -3.2) : trend === "pump-dump" ? (k < 0.55 ? 2.6 : -3.4) : 0;
    v = Math.max(5, v + drift + (rng(i * 3) - 0.5) * 4);
    out.push(v);
  }
  return out;
};

/** Trading screen: candles print one by one, a ticker tape scrolls, a % badge drops. */
export const MarketScene: React.FC<{ visual: MarketVisual }> = ({ visual }) => {
  const t = useTheme();
  const L = useLayout();
  const frame = useCurrentFrame();
  const { durationInFrames } = useSceneConfig();
  const exit = useExit();
  const closes = visual.closes?.length ? visual.closes : makeSeries(visual.trend ?? "crash");
  const n = closes.length;
  const up = closes[n - 1] >= closes[0];
  const good = t.accent;
  const bad = t.accent2;
  const badgeAt = useCueAt(visual.badgeCue, 0.78);
  const top = L.vertical ? L.padTop + L.unit * 2.2 : L.unit * 5;
  const titleLines = (visual.title ?? "").split("\n");
  const gy = top + (visual.title ? L.unit * (L.vertical ? 10 : 8) * titleLines.length + L.unit * 3 : 0);
  const gh = L.vertical ? L.height * 0.3 : L.height * 0.5;
  // the live price tag hangs off the right edge of the chart (11.5 units): centre chart + tag together
  const gw = L.vertical ? L.contentW - L.unit * 11.5 : L.width * 0.7;
  const gx = (L.width - gw - L.unit * 11.5) / 2;
  const lo = Math.min(...closes) * 0.92;
  const hi = Math.max(...closes) * 1.06;
  const Y = (v: number) => gy + gh - ((v - lo) / (hi - lo)) * gh;
  const cw = gw / n;
  const shown = interpolate(frame, [6, durationInFrames * 0.75], [0, n], clamp);
  const tapeW = L.vertical ? L.contentW : L.width;
  const tape = (visual.ticker ?? []).join("   •   ");

  return (
    <AbsoluteFill style={{ opacity: exit, fontFamily: t.font, color: "#fff" }}>
      {visual.title ? (
        <div style={{ position: "absolute", top, left: gx, right: gx, fontFamily: t.impact, fontSize: L.unit * (L.vertical ? 10 : 8), lineHeight: 1, textTransform: "uppercase" }}>
          {titleLines.map((l, i) => (
            <div key={i} style={{ color: i ? (up ? good : bad) : "#fff" }}>{l}</div>
          ))}
        </div>
      ) : null}
      <svg width={L.width} height={L.height} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 5 }).map((_, i) => (
          <line key={i} x1={gx} x2={gx + gw} y1={gy + (i * gh) / 4} y2={gy + (i * gh) / 4} stroke="rgba(255,255,255,0.06)" />
        ))}
        {closes.map((c, i) => {
          if (i >= shown) return null;
          const o = i ? closes[i - 1] : c;
          const h = Math.max(o, c) * (1 + rng(i + 7) * 0.03);
          const l = Math.min(o, c) * (1 - rng(i + 11) * 0.03);
          const col = c >= o ? good : bad;
          const x = gx + i * cw + cw / 2;
          const grow = Math.min(1, shown - i);
          const yTop = Y(Math.max(o, c));
          const yBot = Y(Math.min(o, c));
          return (
            <g key={i} opacity={grow}>
              <line x1={x} x2={x} y1={Y(h)} y2={Y(l)} stroke={col} strokeWidth={Math.max(1, cw * 0.12)} />
              <rect x={x - cw * 0.32} y={yTop} width={cw * 0.64} height={Math.max(2, (yBot - yTop) * grow)} fill={col} />
            </g>
          );
        })}
        {shown >= 1 ? (() => {
          const i = Math.min(n - 1, Math.floor(shown - 0.01));
          const y = Y(closes[i]);
          return (
            <g>
              <line x1={gx} x2={gx + gw} y1={y} y2={y} stroke={closes[i] >= closes[0] ? good : bad} strokeDasharray="6 6" opacity={0.6} />
              <rect x={gx + gw + L.unit * 0.5} y={y - L.unit * 2} width={L.unit * 11} height={L.unit * 4} rx={L.unit * 0.6} fill={closes[i] >= closes[0] ? good : bad} />
              <text x={gx + gw + L.unit * 6} y={y + L.unit * 1.1} textAnchor="middle" fontSize={L.unit * 2.6} fontWeight={800} fill="#000">{closes[i].toFixed(closes[i] < 10 ? 2 : 0)}</text>
            </g>
          );
        })() : null}
      </svg>
      {visual.badge && frame >= badgeAt ? (
        <div style={{ position: "absolute", left: gx + gw * (L.vertical ? 0.5 : 0.62), top: gy + gh * 0.72, transform: `scale(${popIn(frame, badgeAt, 10)})`, background: up ? good : bad, color: "#fff", fontWeight: 800, fontSize: L.unit * (L.vertical ? 7 : 5.5), padding: `${L.unit * 0.8}px ${L.unit * 2.4}px`, borderRadius: L.unit * 1.4, boxShadow: `0 0 ${L.unit * 4}px ${up ? good : bad}` }}>
          {visual.badge}
        </div>
      ) : null}
      {tape ? (
        <div style={{ position: "absolute", left: (L.width - tapeW) / 2, width: tapeW, top: gy + gh + L.unit * 4, height: L.unit * 5.5, background: "#111", borderTop: "1px solid #333", borderBottom: "1px solid #333", overflow: "hidden", display: "flex", alignItems: "center" }}>
          <div style={{ whiteSpace: "nowrap", fontWeight: 800, fontSize: L.unit * 3, transform: `translateX(${tapeW - frame * L.unit * 0.6}px)` }}>
            {(tape + "   •   " + tape).split("   •   ").map((s, i) => (
              <span key={i} style={{ color: /[-−]/.test(s) ? bad : good, marginRight: L.unit * 4 }}>{s}</span>
            ))}
          </div>
        </div>
      ) : null}
      {visual.source ? <div style={{ position: "absolute", left: gx, top: gy + gh + L.unit * 11, fontSize: L.unit * 2.4, color: "rgba(255,255,255,0.5)" }}>{visual.source}</div> : null}
    </AbsoluteFill>
  );
};
