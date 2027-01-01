import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Grain, rng } from "../lib/kit";
import type { FxKind } from "../styles/presets";
import { TopInsetContext, useLayout, useTheme } from "../theme";

/**
 * A film effect over the whole video (the video style's `fx`): glitch | vhs | doc | film1930 | grain.
 * The video goes in as children so the effect can filter it; overlays (bars, stamps, noise) sit on top.
 */
export const Fx: React.FC<{ kind?: FxKind | string | null; children: React.ReactNode; date?: string }> = ({ kind, children, date }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const t = useTheme();
  if (!kind || kind === "none") return <>{children}</>;

  if (kind === "glitch") {
    // short bursts every ~1.5 s, plus a burst at every cut-ish moment (deterministic from the frame)
    const cycle = frame % 45;
    const burst = cycle < 5 || (rng(Math.floor(frame / 3)) > 0.93);
    const k = burst ? 0.4 + rng(frame) * 0.6 : 0.08;
    const dx = burst ? (rng(frame + 7) - 0.5) * L.unit * 3 : 0;
    return (
      <AbsoluteFill>
        <svg width={0} height={0} style={{ position: "absolute" }}>
          <filter id="vms-rgb" x="-5%" y="0" width="110%" height="100%">
            <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
            <feOffset in="r" dx={L.unit * 0.9 * k} dy={0} result="r2" />
            <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" result="gb" />
            <feOffset in="gb" dx={-L.unit * 0.9 * k} dy={0} result="gb2" />
            <feBlend in="r2" in2="gb2" mode="screen" />
          </filter>
        </svg>
        <AbsoluteFill style={{ filter: "url(#vms-rgb)", transform: `translateX(${dx}px)` }}>{children}</AbsoluteFill>
        {burst
          ? Array.from({ length: 7 }).map((_, i) => {
              const r = rng(frame * 13 + i);
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: `${rng(frame + i * 3) * 70}%`,
                    top: `${r * 100}%`,
                    width: `${10 + rng(frame * 5 + i) * 40}%`,
                    height: L.unit * (0.4 + rng(i + frame) * 2.2),
                    background: i % 2 ? t.accent : t.accent2,
                    mixBlendMode: "screen",
                    opacity: 0.75,
                  }}
                />
              );
            })
          : null}
        <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.25) 0 2px, transparent 2px 4px)", pointerEvents: "none" }} />
        <Grain opacity={0.1} />
      </AbsoluteFill>
    );
  }

  if (kind === "vhs") {
    const sec = Math.floor(frame / fps);
    const clock = (() => {
      const s0 = 16 * 3600 + 32 * 60 + 8 + sec;
      const h = Math.floor(s0 / 3600) % 12 || 12;
      const m = Math.floor((s0 % 3600) / 60);
      const s = s0 % 60;
      return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")} PM`;
    })();
    const band = ((frame * 7) % (L.height * 1.4)) - L.height * 0.2;
    const txt: React.CSSProperties = {
      position: "absolute", fontFamily: t.pixel, color: "#fff", fontSize: L.unit * 6, lineHeight: 1,
      textShadow: "2px 2px 0 rgba(0,0,0,0.6), -1px 0 0 rgba(255,0,80,0.6), 1px 0 0 rgba(0,200,255,0.6)",
    };
    // 9:16: the camcorder text follows the safe area; the scenes start one row lower (TopInsetContext)
    const side = L.vertical ? L.padX : L.unit * 6;
    const top = L.vertical ? L.padTop : L.unit * 5;
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{ filter: "saturate(1.25) contrast(1.05) blur(0.6px)" }}>
          <TopInsetContext.Provider value={L.vertical ? L.unit * 8 : 0}>{children}</TopInsetContext.Provider>
        </AbsoluteFill>
        <div style={{ position: "absolute", left: 0, right: 0, top: band, height: L.unit * 3, background: "linear-gradient(180deg, transparent, rgba(255,255,255,0.18), transparent)", filter: "blur(2px)" }} />
        <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.18) 0 1px, transparent 1px 3px)" }} />
        <div style={{ ...txt, left: side, top }}>PLAY ▶</div>
        <div style={{ ...txt, right: side, top, display: "flex", alignItems: "center", gap: L.unit * 1.5 }}>
          <span style={{ color: "#ff3b30", opacity: frame % 30 < 18 ? 1 : 0 }}>●</span>REC
        </div>
        <div style={{ position: "absolute", ...(L.vertical ? { right: side + L.unit * 21, top: top + L.unit * 1.2 } : { right: L.unit * 6, top: top + L.unit * 7.5 }), width: L.unit * 8, height: L.unit * 3.6, border: `${L.unit * 0.5}px solid #fff`, padding: L.unit * 0.4, display: "flex", gap: L.unit * 0.4 }}>
          {[0, 1, 2].map((i) => <div key={i} style={{ flex: 1, background: "#fff", opacity: i === 2 && frame % 40 < 20 ? 0.2 : 1 }} />)}
        </div>
        <div style={{ ...txt, left: side, bottom: L.vertical ? L.height * 0.31 : L.unit * 16, fontSize: L.unit * 5 }}>
          {date ?? "JUN 14 1997"}
          <br />
          {clock}
        </div>
        <Grain opacity={0.14} />
      </AbsoluteFill>
    );
  }

  if (kind === "doc") {
    // letterbox to ~2.39:1 inside 16:9, slimmer bars on 9:16
    const bar = L.vertical ? L.height * 0.06 : (L.height - L.width / 2.39) / 2;
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{ filter: "contrast(1.08) saturate(0.82) sepia(0.12) brightness(0.97)" }}>{children}</AbsoluteFill>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,0.55) 100%)" }} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,60,90,0.12), rgba(255,150,60,0.1))", mixBlendMode: "soft-light" }} />
        <Grain opacity={0.22} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: bar, background: "#000" }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: bar, background: "#000" }} />
      </AbsoluteFill>
    );
  }

  if (kind === "film1930") {
    const flicker = 0.92 + rng(frame) * 0.12;
    const weaveX = (rng(frame + 3) - 0.5) * L.unit * 0.4;
    const weaveY = (rng(frame + 5) - 0.5) * L.unit * 0.5;
    return (
      <AbsoluteFill style={{ background: "#000" }}>
        <AbsoluteFill style={{ filter: `grayscale(1) contrast(1.35) brightness(${flicker})`, transform: `translate(${weaveX}px, ${weaveY}px)` }}>{children}</AbsoluteFill>
        {Array.from({ length: 3 }).map((_, i) =>
          rng(frame * 3 + i) > 0.55 ? (
            <div key={i} style={{ position: "absolute", top: 0, bottom: 0, left: `${rng(frame * 7 + i) * 100}%`, width: 1.5, background: "rgba(255,255,255,0.35)" }} />
          ) : null,
        )}
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={`d${i}`}
            style={{
              position: "absolute", left: `${rng(frame * 11 + i) * 100}%`, top: `${rng(frame * 17 + i) * 100}%`,
              width: L.unit * (0.3 + rng(i + frame) * 0.8), height: L.unit * (0.3 + rng(i * 2 + frame) * 0.8), borderRadius: "50%",
              background: rng(i + frame * 2) > 0.5 ? "rgba(0,0,0,0.7)" : "rgba(255,255,255,0.6)",
            }}
          />
        ))}
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 45%, rgba(0,0,0,0.85) 100%)" }} />
        <Grain opacity={0.3} />
      </AbsoluteFill>
    );
  }

  // grain: soft vignette + grain only
  return (
    <AbsoluteFill>
      {children}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,0.45) 100%)" }} />
      <Grain opacity={0.16} />
    </AbsoluteFill>
  );
};
