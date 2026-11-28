import { AbsoluteFill, interpolate } from "remotion";
import { fitSize, useEnter, useExit } from "../lib/anim";
import { useLayout, useTheme } from "../theme";

/** Common wrapper: safe-area padding, optional heading, enter/exit fade. */
export const SceneShell: React.FC<{
  heading?: string;
  children?: React.ReactNode;
  center?: boolean;
}> = ({ heading, children, center }) => {
  const t = useTheme();
  const { padX, padTop, padBottom, unit, vertical } = useLayout();
  const enter = useEnter(0);
  const exit = useExit();
  return (
    <AbsoluteFill
      style={{
        padding: `${padTop}px ${padX}px ${padBottom}px`,
        opacity: exit,
        fontFamily: t.font,
        color: t.fg,
        display: "flex",
        flexDirection: "column",
        gap: unit * 4,
        justifyContent: center ? "center" : "flex-start",
      }}
    >
      {heading ? (
        <div
          style={{
            fontSize: fitSize(heading, vertical ? unit * 8 : unit * 6.5, vertical ? 18 : 34),
            fontWeight: 800,
            lineHeight: 1.15,
            opacity: enter,
            transform: `translateY(${interpolate(enter, [0, 1], [unit * 4, 0])}px)`,
          }}
        >
          {heading}
        </div>
      ) : null}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", minHeight: 0 }}>
        {children}
      </div>
    </AbsoluteFill>
  );
};

export const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({
  children,
  style,
}) => {
  const t = useTheme();
  const { unit } = useLayout();
  return (
    <div
      style={{
        background: t.card,
        border: `1px solid rgba(255,255,255,0.12)`,
        borderRadius: unit * 2.5,
        padding: unit * 3,
        ...style,
      }}
    >
      {children}
    </div>
  );
};
