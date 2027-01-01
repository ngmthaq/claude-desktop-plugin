import { AbsoluteFill, Img, interpolate, OffthreadVideo, useCurrentFrame } from "remotion";
import { useSceneConfig } from "../../shared/lib/anim";
import { fitSize, useExit, useSceneCaptions } from "../../shared/lib/anim";
import { clamp, popIn, ramp, rng, src, useAppear, useCueAt } from "../../shared/lib/kit";
import { Character } from "../../shared/characters/Character";
import { useLayout, useTheme } from "../../shared/theme";

export type Presenter = { hair?: "short" | "long" | "bun" | "bald"; color?: string; color2?: string; outfit?: string; accessory?: "hat" | "bow" | "glasses" | "scarf" | "crown" | "none" };
export type FootageKit = "breaking" | "podcast" | "callout" | "lowerThird" | "headline" | "stack" | "sticker";
export type FootageVisual = {
  /** the footage: an image or a video file under public/ (the user's own clip) … */
  src?: string;
  video?: string;
  /** volume of the clip's own sound (default 0: the voiceover carries the audio) */
  videoVolume?: number;
  /** start the clip at this second */
  videoStart?: number;
  /** … or, with no file, a drawn presenter talking in front of a blurred bokeh room */
  presenter?: Presenter;
  /** slow push-in on the footage (default true) */
  push?: boolean;
  /** overlay kits (from the video style; add more here) */
  kit?: FootageKit[];
  // breaking
  channel?: string;
  tag?: string;
  headline?: string;
  ticker?: string[];
  // lower third
  name?: string;
  role?: string;
  handle?: string;
  // callouts: x, y, w, h are fractions of the frame
  callouts?: { type?: "circle" | "arrow" | "box"; x: number; y: number; w?: number; h?: number; label?: string; cue?: string }[];
  // headline backdrop
  article?: { outlet?: string; headline: string; mark?: string };
  reaction?: string;
  // stack split
  bottom?: "sand" | "rainbow" | "marble" | "waves";
  topText?: string;
  // stickers
  stickers?: { text?: string; icon?: string; x: number; y: number; rotate?: number; cue?: string }[];
  // podcast
  show?: string;
  episode?: string;
  host?: Presenter & { name?: string; src?: string };
  guest?: Presenter & { name?: string; src?: string };
  /** who talks in this scene: host | guest */
  talking?: "host" | "guest";
};

const useTalking = () => {
  const frame = useCurrentFrame();
  const { fps } = useSceneConfig();
  const caps = useSceneCaptions();
  const ms = (frame / fps) * 1000;
  return caps.some((c) => ms >= c.startMs && ms < c.endMs) ? Math.abs(Math.sin(frame * 0.7)) : 0;
};

/** The footage layer inside a box: image / video (cover) or a drawn presenter with bokeh. */
const Base: React.FC<{ v: { src?: string; video?: string; videoVolume?: number; videoStart?: number; presenter?: Presenter; push?: boolean }; w: number; h: number; talk: number; seed?: number }> = ({ v, w, h, talk, seed = 0 }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useSceneConfig();
  const zoom = v.push === false ? 1 : interpolate(frame, [0, durationInFrames], [1.02, 1.1]);
  if (v.video) {
    return (
      <div style={{ width: w, height: h, overflow: "hidden" }}>
        <OffthreadVideo src={src(v.video)} volume={v.videoVolume ?? 0} startFrom={Math.round((v.videoStart ?? 0) * fps)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` }} />
      </div>
    );
  }
  if (v.src) {
    return (
      <div style={{ width: w, height: h, overflow: "hidden" }}>
        <Img src={src(v.src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` }} />
      </div>
    );
  }
  const p = v.presenter ?? {};
  const ch = Math.min(h * 0.78, w * 1.1);
  const blink = (frame + seed * 17) % 90 < 4 ? 1 : 0;
  return (
    <div style={{ width: w, height: h, overflow: "hidden", position: "relative", background: `radial-gradient(circle at 30% 30%, #6b5a4a, #2a2420 75%)` }}>
      {Array.from({ length: 14 }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: rng(i + seed) * w, top: rng(i + 40 + seed) * h * 0.7, width: w * (0.05 + rng(i + 9) * 0.08), aspectRatio: "1", borderRadius: "50%", background: ["#ffcf7a", "#ffe9b8", "#8fd3ff"][i % 3], opacity: 0.25 + 0.15 * Math.sin(frame / 30 + i), filter: `blur(${w * 0.008}px)` }} />
      ))}
      <div style={{ position: "absolute", left: (w - ch * 0.77) / 2, bottom: -ch * 0.28, width: ch * 0.77, height: ch, transform: `scale(${zoom})`, transformOrigin: "50% 100%" }}>
        <svg viewBox="0 0 200 260" width="100%" height="100%" style={{ overflow: "visible" }}>
          <Character kind="human" color={p.color} color2={p.color2 ?? "#2b2420"} outfit={p.outfit ?? "#3f6e5a"} hair={p.hair ?? "short"} accessory={p.accessory} talk={talk} blink={blink} mood="neutral" />
        </svg>
      </div>
    </div>
  );
};

/** Talking footage (your clip, an image, or a drawn presenter) with editing overlay kits. */
export const FootageScene: React.FC<{ visual: FootageVisual }> = ({ visual }) => {
  const t = useTheme();
  const L = useLayout();
  const frame = useCurrentFrame();
  const exit = useExit();
  const talk = useTalking();
  const kit = new Set(visual.kit ?? []);
  const W = L.width;
  const H = L.height;
  const calls = visual.callouts ?? [];
  const callAt = useAppear(calls, 0.7, 10);
  const stickers = visual.stickers ?? [];
  const stickAt = useAppear(stickers, 0.6, 6);
  const reactAt = useCueAt(undefined, 0.3);

  // ---- podcast: two stacked panels ----
  if (kit.has("podcast")) {
    const gap = L.unit * 3;
    const oy = L.vertical ? L.padTop + L.unit * 7 : (H - H * 0.62) / 2 - L.unit * 4;
    const pw = L.vertical ? L.contentW : W * 0.4;
    // 9:16: show name, two panels and the waveform fill the space above the captions
    const ph = L.vertical ? (H - L.padBottom - oy - gap - L.unit * 11) / 2 : H * 0.62;
    const who = visual.talking ?? "host";
    const panels = [
      { key: "host", p: visual.host ?? {}, label: `HOST · ${visual.host?.name ?? "HOST"}` },
      { key: "guest", p: visual.guest ?? { hair: "long" as const, outfit: "#c0392b" }, label: `GUEST · ${visual.guest?.name ?? "GUEST"}` },
    ];
    const waveW = L.vertical ? L.contentW : W * 0.8;
    const waveX = (W - waveW) / 2;
    const ox = L.vertical ? (W - pw) / 2 : (W - pw * 2 - gap) / 2;
    return (
      <AbsoluteFill style={{ opacity: exit, fontFamily: t.font, background: "#0a0a0a" }}>
        {visual.show ? (
          <div style={{ position: "absolute", top: L.vertical ? L.padTop : L.unit * 3, left: L.vertical ? L.padX : 0, right: L.vertical ? L.padX : 0, display: "flex", justifyContent: "center", gap: L.unit, alignItems: "center", color: "#fff", fontWeight: 800, fontSize: L.unit * 3.4 }}>
            {visual.episode ? <span style={{ background: t.accent, color: "#000", padding: `0 ${L.unit}px`, borderRadius: L.unit * 0.6 }}>{visual.episode}</span> : null}
            {visual.show}
          </div>
        ) : null}
        {panels.map((pn, i) => {
          const x = L.vertical ? ox : ox + i * (pw + gap);
          const y = L.vertical ? oy + i * (ph + gap) : oy;
          const on = pn.key === who;
          return (
            <div key={pn.key} style={{ position: "absolute", left: x, top: y, width: pw, height: ph, borderRadius: L.unit * 3, overflow: "hidden", border: `${L.unit * 0.6}px solid ${on ? t.accent : "transparent"}`, boxShadow: on ? `0 0 ${L.unit * 3}px ${t.accent}88` : undefined }}>
              <Base v={{ src: pn.p.src, presenter: pn.p }} w={pw} h={ph} talk={on ? talk : 0} seed={i * 5} />
              <div style={{ position: "absolute", left: L.unit * 2, top: L.unit * 2, background: "rgba(0,0,0,0.6)", color: "#fff", fontSize: L.unit * 2.8, fontWeight: 800, padding: `${L.unit * 0.4}px ${L.unit * 1.4}px`, borderRadius: L.unit }}>{pn.label}</div>
            </div>
          );
        })}
        <svg width={W} height={L.unit * 10} style={{ position: "absolute", left: 0, top: L.vertical ? oy + ph * 2 + gap + L.unit : oy + ph + L.unit * 3 }}>
          {Array.from({ length: 48 }).map((_, i) => {
            const amp = talk > 0 ? 0.2 + Math.abs(Math.sin(frame * 0.4 + i * 0.7)) * rng(i + frame) : 0.1;
            const bh = L.unit * 8 * amp;
            return <rect key={i} x={waveX + (i * waveW) / 48} y={L.unit * 5 - bh / 2} width={waveW / 48 - 3} height={bh} rx={2} fill={t.accent} />;
          })}
        </svg>
      </AbsoluteFill>
    );
  }

  // ---- stack split: footage on top, satisfying loop below ----
  if (kit.has("stack")) {
    const th = H * 0.5;
    return (
      <AbsoluteFill style={{ opacity: exit, fontFamily: t.font }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: W, height: th }}>
          <Base v={visual} w={W} h={th} talk={talk} />
          {visual.topText ? (
            <div style={{ position: "absolute", left: 0, right: 0, bottom: L.unit * 4, display: "flex", justifyContent: "center" }}>
              <div style={{ background: "#fff", color: "#111", fontWeight: 800, fontSize: L.unit * 3.6, padding: `${L.unit * 0.6}px ${L.unit * 2}px`, borderRadius: L.unit, maxWidth: L.vertical ? L.contentW : undefined }}>“{visual.topText}”</div>
            </div>
          ) : null}
        </div>
        <Satisfying kind={visual.bottom ?? "sand"} x={0} y={th} w={W} h={H - th} />
      </AbsoluteFill>
    );
  }

  // ---- headline backdrop: article card behind a cut-out presenter ----
  if (kit.has("headline")) {
    const a = visual.article ?? { headline: visual.headline ?? "" };
    const cw = L.vertical ? L.contentW - L.unit * 3 : W * 0.5;
    const pw = L.vertical ? W * 0.5 : W * 0.3;
    // the presenter cut-out stands clear of the captions: raised above them on 9:16, off to the right on 16:9
    const px = L.vertical ? (W - pw) / 2 : W * 0.66;
    const pb = L.vertical ? L.padBottom : 0;
    const mark = a.mark ?? "";
    const parts = mark && a.headline.includes(mark) ? a.headline.split(mark) : [a.headline];
    return (
      <AbsoluteFill style={{ opacity: exit, fontFamily: t.font }}>
        <div style={{ position: "absolute", left: (W - cw) / 2, top: L.vertical ? L.padTop + L.unit * 1.6 : L.unit * 6, width: cw, background: "#fff", borderRadius: L.unit * 1.6, padding: L.unit * 3.4, boxShadow: "0 16px 40px rgba(0,0,0,0.2)", transform: `rotate(-2deg) translateY(${(1 - ramp(frame, 0, 12)) * L.unit * (L.vertical ? 4 : -20)}px)` }}>
          <div style={{ fontFamily: t.classic, fontWeight: 900, fontSize: L.unit * 3, marginBottom: L.unit }}>{a.outlet ?? "The Daily"}</div>
          <div style={{ fontWeight: 800, fontSize: fitSize(a.headline, L.unit * 7, 34), lineHeight: 1.12, color: "#111" }}>
            {parts[0]}
            {parts.length > 1 ? <span style={{ background: `linear-gradient(transparent 45%, ${t.accent} 45%)`, backgroundSize: `${ramp(frame, 18, 14) * 100}% 100%`, backgroundRepeat: "no-repeat" }}>{mark}</span> : null}
            {parts[1] ?? ""}
          </div>
          {[0.9, 0.75, 0.85].map((w, i) => <div key={i} style={{ height: L.unit * 1.2, width: `${w * 100}%`, background: "#e2e4e8", borderRadius: L.unit, marginTop: L.unit * 1.4 }} />)}
        </div>
        <div style={{ position: "absolute", left: px, bottom: pb, width: pw, height: pw * 1.1, borderRadius: `${pw / 2}px ${pw / 2}px 0 0`, overflow: "hidden", border: `${L.unit * 1.2}px solid #fff`, borderBottom: "none", boxShadow: "0 0 0 4px rgba(0,0,0,0.08)" }}>
          <Base v={visual} w={pw} h={pw * 1.1} talk={talk} />
        </div>
        {visual.reaction ? (
          <div style={{ position: "absolute", left: px - L.unit * 6, bottom: pb + pw * 0.95, background: "#111", color: t.accent, fontWeight: 800, fontSize: L.unit * 4.4, padding: `${L.unit * 0.6}px ${L.unit * 2}px`, borderRadius: L.unit * 1.2, transform: `rotate(-6deg) scale(${popIn(frame, reactAt, 10)})` }}>{visual.reaction}</div>
        ) : null}
      </AbsoluteFill>
    );
  }

  // ---- full-frame footage + overlays ----
  return (
    <AbsoluteFill style={{ opacity: exit, fontFamily: t.font }}>
      <Base v={visual} w={W} h={H} talk={talk} />
      {kit.has("breaking") ? <Breaking v={visual} /> : null}
      {kit.has("lowerThird") ? <LowerThird v={visual} /> : null}
      {kit.has("callout")
        ? calls.map((c, i) => {
            const d = ramp(frame, callAt[i], 12);
            const x = c.x * W;
            const y = c.y * H;
            const w = (c.w ?? 0.3) * W;
            const h = (c.h ?? 0.12) * H;
            const red = t.accent;
            // 9:16: marks may point anywhere on the picture, their text labels stay in the safe area
            const labelW = L.vertical ? Math.min(L.contentW, L.unit * 50, (c.label ?? "").length * L.unit * 3.6 * 0.66 + L.unit * 4) : L.unit * 50;
            const rawX = c.type === "arrow" ? x - w - L.unit * 20 : x - w / 2;
            const rawY = c.type === "arrow" ? y + h : y - h / 2 - L.unit * 8;
            const labelX = L.vertical ? Math.max(L.padX, Math.min(W - L.padX - labelW, rawX)) : rawX;
            const labelY = L.vertical ? Math.max(L.padTop, rawY) : rawY;
            return (
              <svg key={i} width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
                {c.type === "arrow" ? (
                  <path d={`M ${x - w} ${y + h} Q ${x - w * 0.2} ${y + h} ${x} ${y} M ${x - L.unit * 4} ${y + L.unit * 0.5} L ${x} ${y} L ${x - L.unit * 0.5} ${y + L.unit * 4}`} stroke={red} strokeWidth={L.unit * 0.8} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - d} />
                ) : c.type === "box" ? (
                  <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={L.unit} stroke={red} strokeWidth={L.unit * 0.7} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - d} />
                ) : (
                  <ellipse cx={x} cy={y} rx={w / 2} ry={h / 2} stroke={red} strokeWidth={L.unit * 0.8} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - d} transform={`rotate(-4 ${x} ${y})`} />
                )}
                {c.label ? (
                  <foreignObject x={labelX} y={labelY} width={labelW} height={L.unit * 8} opacity={ramp(frame, callAt[i] + 8, 8)}>
                    <div style={{ display: "inline-block", background: t.accent2, color: "#111", fontWeight: 800, fontSize: L.unit * 3.6, padding: `${L.unit * 0.4}px ${L.unit * 1.6}px`, borderRadius: L.unit, fontFamily: t.font }}>{c.label}</div>
                  </foreignObject>
                ) : null}
              </svg>
            );
          })
        : null}
      {kit.has("sticker")
        ? stickers.map((s, i) => {
            if (frame < stickAt[i]) return null;
            const p = popIn(frame, stickAt[i], 10);
            // 9:16: half the sticker's size (pop and tilt included) keeps it inside the safe area
            const halfW = (s.text ? Math.min(L.contentW, s.text.length * L.unit * 4.4 * 0.72 + L.unit * 6) / 2 : L.unit * 6.5) * 1.08;
            const sx = L.vertical ? Math.max(L.padX + halfW, Math.min(W - L.padX - halfW, s.x * W)) : s.x * W;
            const sy = L.vertical ? Math.max(L.padTop + L.unit * 7, s.y * H) : s.y * H;
            return (
              <div key={i} style={{ position: "absolute", left: sx, top: sy, width: L.vertical ? "max-content" : undefined, maxWidth: L.vertical ? L.contentW : undefined, transform: `translate(-50%,-50%) rotate(${s.rotate ?? (rng(i) - 0.5) * 16}deg) scale(${p})`, filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.35))" }}>
                {s.text ? (
                  <div style={{ background: i % 2 ? "#fff" : t.accent, color: i % 2 ? "#111" : "#fff", fontWeight: 800, fontSize: L.unit * 4.4, padding: `${L.unit * 0.8}px ${L.unit * 2.2}px`, borderRadius: L.unit * 3, border: `${L.unit * 0.8}px solid #fff`, textTransform: "uppercase" }}>{s.text}</div>
                ) : (
                  <div style={{ fontSize: L.unit * 10, lineHeight: 1, filter: "drop-shadow(3px 0 0 #fff) drop-shadow(-3px 0 0 #fff) drop-shadow(0 3px 0 #fff) drop-shadow(0 -3px 0 #fff)" }}>{s.icon}</div>
                )}
              </div>
            );
          })
        : null}
      {kit.has("sticker") ? (
        <>
          <div style={{ position: "absolute", left: -L.unit * 4, top: H * 0.04, width: W * 0.34, height: L.unit * 5, background: "repeating-linear-gradient(45deg, #ffb3c7 0 12px, #ffd6e2 12px 24px)", transform: "rotate(-12deg)", opacity: 0.9 }} />
          <div style={{ position: "absolute", right: -L.unit * 4, top: H * 0.06, width: W * 0.3, height: L.unit * 5, background: "repeating-linear-gradient(45deg, #b8f2e6 0 12px, #dff9f3 12px 24px)", transform: "rotate(14deg)", opacity: 0.9 }} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

const Breaking: React.FC<{ v: FootageVisual }> = ({ v }) => {
  const t = useTheme();
  const L = useLayout();
  const frame = useCurrentFrame();
  const red = t.accent;
  const slide = ramp(frame, 4, 12);
  const bottom = L.vertical ? L.height * 0.33 : L.unit * 18;
  const tape = (v.ticker ?? ["TECH", "AI", "STOCKS ▲1.2%", "SPACE", "SCIENCE"]).join("  •  ");
  return (
    <>
      <div style={{ position: "absolute", top: L.vertical ? L.padTop : L.unit * 4, left: L.vertical ? L.padX : L.unit * 5, display: "flex", gap: L.unit, alignItems: "center", fontWeight: 800, fontSize: L.unit * 3.4 }}>
        <span style={{ background: red, color: "#fff", padding: `${L.unit * 0.3}px ${L.unit * 1.2}px`, borderRadius: L.unit * 0.5 }}>● LIVE</span>
        <span style={{ color: "#fff", textShadow: "0 2px 4px #000" }}>{v.channel ?? "NOW 24"}</span>
      </div>
      <div style={{ position: "absolute", bottom, ...(L.vertical ? { left: L.padX, right: L.padX, clipPath: `inset(0 ${(1 - slide) * 100}% 0 0)` } : { left: L.unit * 4, right: L.unit * 4, transform: `translateX(${(1 - slide) * -L.width}px)` }) }}>
        <div style={{ display: "inline-block", background: red, color: "#fff", fontWeight: 800, fontSize: L.unit * 3.6, padding: `${L.unit * 0.4}px ${L.unit * 1.8}px`, letterSpacing: 1 }}>{v.tag ?? "BREAKING"}</div>
        <div style={{ background: "#fff", color: "#0b1530", fontWeight: 800, fontSize: fitSize(v.headline ?? "", L.unit * 5.6, 30), lineHeight: 1.15, padding: `${L.unit}px ${L.unit * 1.8}px`, textTransform: "uppercase" }}>{v.headline}</div>
        <div style={{ background: "#0b1530", color: "#fff", fontWeight: 600, fontSize: L.unit * 2.8, overflow: "hidden", whiteSpace: "nowrap", padding: `${L.unit * 0.5}px 0` }}>
          <div style={{ transform: `translateX(${L.width * 0.6 - frame * L.unit * 0.5}px)` }}>{tape}  •  {tape}</div>
        </div>
      </div>
    </>
  );
};

const LowerThird: React.FC<{ v: FootageVisual }> = ({ v }) => {
  const t = useTheme();
  const L = useLayout();
  const frame = useCurrentFrame();
  const bar = ramp(frame, 6, 10);
  const txt = ramp(frame, 12, 10);
  const bottom = L.vertical ? L.height * 0.34 : L.unit * 18;
  return (
    <>
      {v.handle ? <div style={{ position: "absolute", top: L.vertical ? L.padTop : L.unit * 4, right: L.vertical ? L.padX : L.unit * 5, background: "rgba(0,0,0,0.55)", color: "#fff", fontWeight: 600, fontSize: L.unit * 2.8, padding: `${L.unit * 0.5}px ${L.unit * 1.6}px`, borderRadius: L.unit * 2 }}>{v.handle}</div> : null}
      {v.name ? (
        <div style={{ position: "absolute", left: L.vertical ? L.padX : L.unit * 6, maxWidth: L.vertical ? L.contentW : undefined, bottom, display: "flex", alignItems: "stretch", background: "rgba(15,15,18,0.78)", backdropFilter: "blur(6px)", borderRadius: L.unit, overflow: "hidden", clipPath: `inset(0 ${100 - bar * 100}% 0 0)` }}>
          <div style={{ width: L.unit * 1.2, background: t.accent }} />
          <div style={{ padding: `${L.unit * 1.4}px ${L.unit * 3}px`, opacity: txt }}>
            <div style={{ fontFamily: t.classic, fontWeight: 900, color: "#fff", fontSize: L.unit * 5, letterSpacing: 1, textTransform: "uppercase" }}>{v.name}</div>
            {v.role ? <div style={{ color: t.accent, fontWeight: 600, fontSize: L.unit * 3 }}>{v.role}</div> : null}
          </div>
        </div>
      ) : null}
    </>
  );
};

/** Retention loops for the bottom half of a stack split, all drawn in code. */
const Satisfying: React.FC<{ kind: string; x: number; y: number; w: number; h: number }> = ({ kind, x, y, w, h }) => {
  const frame = useCurrentFrame();
  const cols = ["#ff6b6b", "#ffa94d", "#ffd43b", "#69db7c", "#4dabf7", "#9775fa", "#f783ac"];
  if (kind === "rainbow" || kind === "sand") {
    // kinetic sand: coloured layers, a blade slices one off every second
    const layers = 7;
    const lh = (h * 0.6) / layers;
    const cut = (frame % 30) / 30;
    const n = Math.floor(frame / 30);
    return (
      <div style={{ position: "absolute", left: x, top: y, width: w, height: h, background: kind === "sand" ? "#f3e9dc" : "#1b1b1f", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: w * 0.2, top: h * 0.2, width: w * 0.6, height: lh * layers, borderRadius: w * 0.02, overflow: "hidden" }}>
          {Array.from({ length: layers }).map((_, i) => <div key={i} style={{ height: lh, background: cols[(i + n) % cols.length] }} />)}
        </div>
        <div style={{ position: "absolute", left: w * 0.2 + w * 0.6 * (0.15 + ((n % 5) * 0.14)), top: h * 0.2 - h * 0.1 + interpolate(cut, [0, 0.5, 1], [0, lh * layers + h * 0.1, 0], clamp), width: w * 0.015, height: h * 0.12, background: "#c9ced6", boxShadow: "0 0 8px rgba(0,0,0,0.3)" }} />
        <div style={{ position: "absolute", left: w * 0.2 + w * 0.6 * (0.15 + ((n % 5) * 0.14)) + w * 0.02, top: h * 0.2, width: w * 0.08, height: lh * layers, transform: `rotate(${interpolate(cut, [0.5, 1], [0, 25], clamp)}deg) translateX(${interpolate(cut, [0.5, 1], [0, w * 0.05], clamp)}px)`, transformOrigin: "0 100%", opacity: cut > 0.5 ? 1 : 0, overflow: "hidden" }}>
          {Array.from({ length: layers }).map((_, i) => <div key={i} style={{ height: lh, background: cols[(i + n) % cols.length] }} />)}
        </div>
      </div>
    );
  }
  if (kind === "marble") {
    return (
      <svg style={{ position: "absolute", left: x, top: y }} width={w} height={h}>
        <rect width={w} height={h} fill="#14141a" />
        {Array.from({ length: 5 }).map((_, i) => (
          <path key={i} d={`M ${w * 0.1} ${h * (0.15 + i * 0.16)} L ${w * 0.9} ${h * (0.22 + i * 0.16)}`} stroke="#3a3a48" strokeWidth={6} transform={i % 2 ? `scale(-1,1) translate(${-w},0)` : undefined} />
        ))}
        {Array.from({ length: 6 }).map((_, i) => {
          const tt = ((frame + i * 22) % 130) / 130;
          const row = Math.floor(tt * 5);
          const k = tt * 5 - row;
          const xx = row % 2 ? w * (0.9 - k * 0.8) : w * (0.1 + k * 0.8);
          return <circle key={i} cx={xx} cy={h * (0.13 + row * 0.16 + k * 0.06)} r={w * 0.025} fill={cols[i % cols.length]} />;
        })}
      </svg>
    );
  }
  // waves
  return (
    <svg style={{ position: "absolute", left: x, top: y }} width={w} height={h}>
      <rect width={w} height={h} fill="#0b1d3a" />
      {Array.from({ length: 7 }).map((_, i) => (
        <path key={i} d={Array.from({ length: 41 }, (_, k) => `${k ? "L" : "M"} ${(k / 40) * w} ${h * (0.2 + i * 0.1) + Math.sin(k * 0.4 + frame * 0.12 + i) * h * 0.04}`).join(" ")} stroke={cols[i]} strokeWidth={8} fill="none" strokeLinecap="round" />
      ))}
    </svg>
  );
};
