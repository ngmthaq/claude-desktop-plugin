import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import type { CaptionChunk } from "../types";
import { useLayout, useTheme } from "../theme";

/**
 * Phrase-level captions. The active chunk is shown; the word currently being
 * spoken (estimated by character position inside the chunk) is highlighted.
 */
export const Captions: React.FC<{
  captions: CaptionChunk[];
  /** name tag above the caption (story dialogue) */
  speaker?: string;
  /** film-subtitle look: no box, white text with a soft shadow, inside the letterbox area */
  cinematic?: boolean;
  /** paper look (collage scenes): no box, dark ink text, active word in red */
  paper?: boolean;
}> = ({ captions, speaker, cinematic, paper }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = useTheme();
  const { vertical, unit, height } = useLayout();
  const ms = (frame / fps) * 1000;
  const chunk = captions.find((c) => ms >= c.startMs && ms < c.endMs);
  if (!chunk) return null;

  const words = chunk.text.split(/\s+/).filter(Boolean);
  const total = chunk.text.replace(/\s+/g, "").length || 1;
  const progress = (ms - chunk.startMs) / Math.max(1, chunk.endMs - chunk.startMs);
  let acc = 0;

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom: cinematic ? (vertical ? height * 0.2 : unit * 3) : vertical ? height * 0.2 : unit * 5,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          maxWidth: vertical ? "86%" : "75%",
          textAlign: "center",
          fontFamily: t.font,
          fontWeight: 800,
          fontSize: vertical ? unit * 6.2 : unit * 4.6,
          lineHeight: 1.25,
          color: t.fg,
          padding: `${unit * 1.2}px ${unit * 2.4}px`,
          borderRadius: unit * 2,
          background: cinematic || paper ? "transparent" : "rgba(0,0,0,0.55)",
          textShadow: paper
            ? "0 0 10px rgba(255,255,255,0.95), 0 0 22px rgba(255,255,255,0.9)"
            : cinematic
              ? "0 2px 6px rgba(0,0,0,0.9), 0 0 24px rgba(0,0,0,0.6)"
              : undefined,
        }}
      >
        {speaker ? (
          <div
            style={{
              fontSize: (vertical ? unit * 6.2 : unit * 4.6) * 0.6,
              fontWeight: 800,
              color: cinematic ? "#e8c07a" : t.accent,
              letterSpacing: cinematic ? 3 : 1,
              textTransform: cinematic ? "uppercase" : undefined,
              marginBottom: unit * 0.4,
            }}
          >
            {speaker}
          </div>
        ) : null}
        {words.map((w, i) => {
          const startFrac = acc / total;
          acc += w.length;
          const active = progress >= startFrac;
          return (
            <span
              key={i}
              style={{
                color: paper
                  ? active ? "#161412" : "rgba(22,20,18,0.32)"
                  : active ? (cinematic ? "#fff6dc" : t.accent2) : cinematic ? "rgba(255,255,255,0.72)" : t.fg,
              }}
            >
              {w}
              {i < words.length - 1 ? " " : ""}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
