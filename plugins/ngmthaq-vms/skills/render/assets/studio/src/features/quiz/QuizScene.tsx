import { interpolate, useCurrentFrame } from "remotion";
import { useSceneConfig } from "../../shared/lib/anim";
import { SceneShell } from "../../shared/components/SceneShell";
import { fitSize, useCue, useStagger } from "../../shared/lib/anim";
import { useLayout, useTheme } from "../../shared/theme";

export type QuizVisual = {
  /** the question on screen (short) */
  question: string;
  /** 2–4 answers */
  options: string[];
  /** index of the correct option (0-based) */
  answer: number;
  /** narration word at which the answer is revealed (e.g. "đáp án"); default 65% of the scene */
  reveal?: string;
  /** one short line shown after the reveal */
  explain?: string;
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const LETTERS = ["A", "B", "C", "D"];
const GOOD = "#2ecc71";

/** Multiple-choice question with a countdown ring, then the correct answer lights up. */
export const QuizScene: React.FC<{ visual: QuizVisual }> = ({ visual }) => {
  const t = useTheme();
  const L = useLayout();
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useSceneConfig();
  const options = (visual.options ?? []).slice(0, 4);
  const at = useStagger(options.length, 0.3, 10);
  const cueFrame = useCue(visual.reveal ?? "\u0000", 0.65);
  const revealAt = visual.reveal ? cueFrame : Math.round(durationInFrames * 0.65);
  const countFrom = at(options.length - 1) + 12;
  const revealed = frame >= revealAt;
  const ring = interpolate(frame, [countFrom, revealAt], [1, 0], clamp);
  const secondsLeft = Math.max(0, Math.ceil((revealAt - frame) / fps));
  const pop = interpolate(frame, [revealAt, revealAt + 5, revealAt + 12], L.vertical ? [1, 1, 1] : [1, 1.07, 1], clamp);
  const size = L.unit * (L.vertical ? 16 : 12);
  const C = 2 * Math.PI * 44;

  return (
    <SceneShell>
      <div style={{ display: "flex", flexDirection: "column", gap: L.unit * 3.5 }}>
        <div style={{ display: "flex", alignItems: "center", gap: L.unit * 3 }}>
          <div
            style={{
              flex: 1,
              fontSize: fitSize(visual.question, L.vertical ? L.unit * 7 : L.unit * 5.4, L.vertical ? 40 : 60),
              fontWeight: 800,
              lineHeight: 1.2,
            }}
          >
            {visual.question}
          </div>
          <div style={{ position: "relative", flex: "none", width: size, height: size, opacity: frame >= countFrom - 6 ? 1 : 0 }}>
            <svg viewBox="0 0 100 100" width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
              <circle cx={50} cy={50} r={44} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={9} />
              <circle
                cx={50}
                cy={50}
                r={44}
                fill="none"
                stroke={revealed ? GOOD : t.accent2}
                strokeWidth={9}
                strokeLinecap="round"
                strokeDasharray={C}
                strokeDashoffset={C * (1 - ring)}
              />
            </svg>
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: size * 0.38, color: revealed ? GOOD : t.fg }}>
              {revealed ? "✓" : secondsLeft}
            </div>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: L.vertical ? "1fr" : "1fr 1fr", gap: L.unit * 2.4 }}>
          {options.map((o, i) => {
            const r = interpolate(frame, [at(i), at(i) + 10], [0, 1], clamp);
            const correct = i === visual.answer;
            const dim = revealed && !correct;
            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: L.unit * 2.2,
                  padding: `${L.unit * 2}px ${L.unit * 2.6}px`,
                  borderRadius: L.unit * 2.5,
                  background: revealed && correct ? `${GOOD}33` : t.card,
                  border: `${L.unit * 0.35}px solid ${revealed && correct ? GOOD : "rgba(255,255,255,0.14)"}`,
                  opacity: r * (dim ? 0.35 : 1),
                  transform: `translateY(${(1 - r) * L.unit * 4}px) scale(${correct ? pop : 1})`,
                }}
              >
                <div
                  style={{
                    flex: "none",
                    width: L.unit * 6.5,
                    height: L.unit * 6.5,
                    borderRadius: L.unit * 1.6,
                    background: revealed && correct ? GOOD : t.accent,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 800,
                    fontSize: L.unit * 3.6,
                  }}
                >
                  {LETTERS[i]}
                </div>
                <div style={{ fontSize: fitSize(o, L.vertical ? L.unit * 5 : L.unit * 3.8, L.vertical ? 26 : 30), fontWeight: 600, lineHeight: 1.2 }}>{o}</div>
              </div>
            );
          })}
        </div>
        {visual.explain ? (
          <div
            style={{
              fontSize: L.vertical ? L.unit * 4.4 : L.unit * 3.4,
              color: t.muted,
              lineHeight: 1.3,
              opacity: interpolate(frame, [revealAt + 8, revealAt + 18], [0, 1], clamp),
            }}
          >
            {visual.explain}
          </div>
        ) : null}
      </div>
    </SceneShell>
  );
};
