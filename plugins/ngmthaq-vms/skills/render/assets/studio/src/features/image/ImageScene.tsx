import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { useSceneConfig } from "../../shared/lib/anim";
import { fitSize, useEnter, useExit } from "../../shared/lib/anim";
import { useLayout, useTheme } from "../../shared/theme";

export type KenBurns = "zoom-in" | "zoom-out" | "pan-left" | "pan-right" | "pan-up" | "pan-down" | "still";

export type ImageItem = {
  /** file under public/ (e.g. "videos/<slug>/img/s03.jpg") or an https URL */
  src: string;
  /** optional landscape version used in 16:9 renders (e.g. a second AI image made with --aspect 16:9) */
  wide?: string;
  /** Ken Burns move; default rotates through zoom-in, pan-left, zoom-out, pan-right… */
  move?: KenBurns;
  /** point to keep in frame / zoom towards, 0…1 each: [x, y]. Default [0.5, 0.5] */
  focus?: [number, number];
  /** small credit line, e.g. "Ảnh: Wikimedia Commons / CC0" */
  credit?: string;
  /** optional caption for this image (overrides the scene caption) */
  caption?: string;
};

export type ImageVisual = {
  images?: ImageItem[];
  /** shorthand for one image */
  src?: string;
  move?: KenBurns;
  credit?: string;
  heading?: string;
  /** big text in the lower part of the frame (keywords, not the narration) */
  caption?: string;
  /** full: image fills the frame (default) · card: framed photo over the background */
  style?: "full" | "card";
  /** darken the image so text reads well; default true when there is text */
  shade?: boolean;
};

const MOVES: KenBurns[] = ["zoom-in", "pan-left", "zoom-out", "pan-right", "pan-up"];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const resolveSrc = (src: string) => (/^(https?:|data:)/.test(src) ? src : staticFile(src.replace(/^\/+/, "")));

const transformFor = (move: KenBurns, p: number) => {
  // p: 0 → 1 across the image's time on screen
  switch (move) {
    case "zoom-in":
      return `scale(${interpolate(p, [0, 1], [1.02, 1.18])})`;
    case "zoom-out":
      return `scale(${interpolate(p, [0, 1], [1.18, 1.02])})`;
    case "pan-left":
      return `scale(1.16) translateX(${interpolate(p, [0, 1], [5, -5])}%)`;
    case "pan-right":
      return `scale(1.16) translateX(${interpolate(p, [0, 1], [-5, 5])}%)`;
    case "pan-up":
      return `scale(1.16) translateY(${interpolate(p, [0, 1], [5, -5])}%)`;
    case "pan-down":
      return `scale(1.16) translateY(${interpolate(p, [0, 1], [-5, 5])}%)`;
    default:
      return "scale(1.02)";
  }
};

export const ImageScene: React.FC<{ visual: ImageVisual }> = ({ visual }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useSceneConfig();
  const t = useTheme();
  const L = useLayout();
  const exit = useExit(8);
  const enterText = useEnter(6);
  const items: ImageItem[] =
    visual.images && visual.images.length
      ? visual.images
      : visual.src
        ? [{ src: visual.src, move: visual.move, credit: visual.credit }]
        : [];
  const n = Math.max(1, items.length);
  const slot = durationInFrames / n;
  const fade = Math.min(12, slot / 3);
  const card = visual.style === "card";
  const hasText = Boolean(visual.heading || visual.caption || items.some((i) => i.caption));
  const shade = visual.shade ?? hasText;

  const current = Math.min(n - 1, Math.floor(frame / slot));
  const caption = items[current]?.caption ?? visual.caption;
  const credit = items[current]?.credit ?? visual.credit;

  // 9:16: the credit sits in the top margin row, so the heading (and the card) start below it
  const headTop = L.padTop + (L.vertical && (visual.credit || items.some((i) => i.credit)) ? L.unit * 5 : 0);

  const frameBox = card
    ? {
        left: L.padX,
        right: L.padX,
        top: headTop + (visual.heading ? L.unit * 14 : 0),
        bottom: L.padBottom + (caption ? L.unit * (L.vertical && caption.length > 19 ? 17 : 10) : 0),
      }
    : { left: 0, right: 0, top: 0, bottom: 0 };

  return (
    <AbsoluteFill style={{ opacity: exit, fontFamily: t.font, color: t.fg }}>
      <div
        style={{
          position: "absolute",
          ...frameBox,
          overflow: "hidden",
          borderRadius: card ? L.unit * 3 : 0,
          boxShadow: card ? "0 30px 80px rgba(0,0,0,0.45)" : undefined,
          border: card ? `${L.unit * 0.6}px solid rgba(255,255,255,0.9)` : undefined,
          background: "#000",
        }}
      >
        {items.map((it, i) => {
          const start = i * slot;
          const end = start + slot;
          if (frame < start - fade || frame > end + fade) return null;
          // each image fades in on top of the previous one (no dip to black)
          const opacity = i === 0 ? 1 : interpolate(frame, [start - fade, start], [0, 1], clamp);
          const p = interpolate(frame, [start - fade, end + fade], [0, 1], clamp);
          const move = it.move ?? (visual.move && n === 1 ? visual.move : MOVES[i % MOVES.length]);
          const [fx, fy] = it.focus ?? [0.5, 0.5];
          return (
            <Img
              key={i}
              src={resolveSrc(!L.vertical && it.wide ? it.wide : it.src)}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: `${fx * 100}% ${fy * 100}%`,
                transformOrigin: `${fx * 100}% ${fy * 100}%`,
                transform: transformFor(move, p),
                opacity,
              }}
            />
          );
        })}
        {shade ? (
          <AbsoluteFill
            style={{
              background:
                "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.05) 28%, rgba(0,0,0,0.05) 52%, rgba(0,0,0,0.7) 100%)",
            }}
          />
        ) : null}
      </div>

      {visual.heading ? (
        <div
          style={{
            position: "absolute",
            left: L.padX,
            right: L.padX,
            top: headTop,
            fontSize: fitSize(visual.heading, L.vertical ? L.unit * 8 : L.unit * 6.5, L.vertical ? 18 : 34),
            fontWeight: 800,
            lineHeight: 1.15,
            textShadow: "0 4px 24px rgba(0,0,0,0.6)",
            opacity: enterText,
            transform: `translateY(${interpolate(enterText, [0, 1], [L.unit * 3, 0])}px)`,
          }}
        >
          {visual.heading}
        </div>
      ) : null}

      {caption ? (
        <div
          key={caption}
          style={{
            position: "absolute",
            left: L.padX,
            right: L.padX,
            bottom: L.padBottom - (card ? 0 : L.unit * 2),
            textAlign: card ? "center" : "left",
            fontSize: fitSize(caption, L.vertical ? L.unit * 7 : L.unit * 5.5, L.vertical ? 22 : 36),
            fontWeight: 800,
            lineHeight: 1.15,
            textShadow: "0 4px 24px rgba(0,0,0,0.7)",
            opacity: enterText,
          }}
        >
          <span style={{ borderLeft: card ? undefined : `${L.unit * 1}px solid ${t.accent2}`, paddingLeft: card ? 0 : L.unit * 2 }}>
            {caption}
          </span>
        </div>
      ) : null}

      {credit ? (
        <div
          style={{
            position: "absolute",
            right: L.vertical ? L.padX : L.unit * 3,
            top: L.vertical ? L.padTop : L.unit * 2.5,
            fontSize: L.unit * 2.2,
            color: "rgba(255,255,255,0.8)",
            background: "rgba(0,0,0,0.35)",
            padding: `${L.unit * 0.4}px ${L.unit * 1.2}px`,
            borderRadius: L.unit,
          }}
        >
          {credit}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
