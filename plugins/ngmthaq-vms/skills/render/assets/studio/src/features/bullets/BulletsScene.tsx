import { useRef } from "react";
import { useSceneConfig } from "../../shared/lib/anim";
import { SceneShell } from "../../shared/components/SceneShell";
import { useGsap, useStagger } from "../../shared/lib/anim";
import { useLayout, useTheme } from "../../shared/theme";

export type BulletsVisual = { heading?: string; items: string[] };

/** Items appear one by one across the scene, driven by a frame-seeked GSAP timeline. */
export const BulletsScene: React.FC<{ visual: BulletsVisual }> = ({ visual }) => {
  const t = useTheme();
  const { unit, vertical } = useLayout();
  const { fps } = useSceneConfig();
  const at = useStagger(visual.items.length);
  const refs = useRef<(HTMLDivElement | null)[]>([]);

  useGsap((tl) => {
    refs.current.forEach((el, i) => {
      if (!el) return;
      tl.fromTo(
        el,
        vertical ? { opacity: 0, y: unit * 5 } : { opacity: 0, x: -unit * 6 },
        { opacity: 1, x: 0, y: 0, duration: 0.45, ease: "back.out(1.6)" },
        at(i) / fps,
      );
    });
  });

  return (
    <SceneShell heading={visual.heading}>
      <div style={{ display: "flex", flexDirection: "column", gap: unit * 3 }}>
        {visual.items.map((item, i) => (
          <div
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            style={{
              display: "flex",
              gap: unit * 2.5,
              alignItems: "flex-start",
              fontSize: vertical ? unit * 5.6 : unit * 4.6,
              lineHeight: 1.3,
              opacity: 0,
            }}
          >
            <div
              style={{
                flex: "none",
                width: unit * 6,
                height: unit * 6,
                borderRadius: unit * 1.5,
                background: t.accent,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 800,
                fontSize: unit * 3.4,
              }}
            >
              {i + 1}
            </div>
            <div style={{ paddingTop: unit * 0.3 }}>{item}</div>
          </div>
        ))}
      </div>
    </SceneShell>
  );
};
