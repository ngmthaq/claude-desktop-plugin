// Full-frame 3D for the video styles (clay, bio, scale, exploded, lowpoly, lineup, city, glass,
// cutaway, arcs, toybox, depth, synth, turntable): one ShapeDef each in ./shapes.
import { ThreeCanvas } from "@remotion/three";
import { useSceneConfig } from "../../shared/lib/anim";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { useExit } from "../../shared/lib/anim";
import { useLayout, useTheme } from "../../shared/theme";
import { shade } from "../../shared/components/Background";
import { Look } from "./look";
import { BigValue, Heading3D, Labels, Lights, makeProjector, Rig, type Label3D, type ShapeDef, type ShapeProps } from "./kit";
import { STYLE_SHAPES } from "./shapes";

export type ThreeStyledVisual = {
  shape: string;
  /** big title; text after "\n" (or the last 2 words) in the accent colour */
  heading?: string;
  /** small pill under the heading */
  tag?: string;
  /** big counting number low in the frame + its label */
  value?: string;
  valueLabel?: string;
  /** extra chips pinned on 3D points: { text, at: [x, y, z], cue } */
  labels?: Label3D[];
  [key: string]: unknown;
};

export const isStyledShape = (shape?: string) => !!shape && shape in STYLE_SHAPES;

export const ThreeStyled: React.FC<{ visual: ThreeStyledVisual }> = ({ visual }) => {
  const def: ShapeDef = STYLE_SHAPES[visual.shape];
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useSceneConfig();
  const L = useLayout();
  const exit = useExit();
  const W = Math.round(L.width);
  const H = Math.round(L.height);
  const s: ShapeProps = { v: visual, frame, fps, dur: durationInFrames, p: frame / Math.max(1, durationInFrames - 1), W, H, vertical: L.vertical };
  const shot = def.shot(s);
  const project = makeProjector(shot, W, H);
  const labels = [...(def.labels?.(s) ?? []), ...(visual.labels ?? [])];
  const World = def.World;
  // default sky: the style's background, a little lighter at the top (darker for dark scenes)
  const t = useTheme();
  const sky: [string, string] = [shade(t.bg2 ?? t.bg, def.dark ? 0.08 : 0.35), shade(t.bg, def.dark ? -0.2 : -0.04)];
  const Overlay = def.Overlay;
  return (
    <AbsoluteFill style={{ opacity: exit }}>
      <ThreeCanvas width={W} height={H} shadows camera={{ fov: shot.fov ?? 40, position: shot.pos, near: 0.1, far: 3000 }}>
        <Rig shot={shot} />
        <Look opts={def.look} sky={sky} fog={def.fog} />
        {def.lights !== "none" ? <Lights kind={def.lights} size={typeof def.lightSize === "function" ? def.lightSize(s) : def.lightSize} at={def.lightAt?.(s)} /> : null}
        <World {...s} />
      </ThreeCanvas>
      <Heading3D heading={visual.heading} tag={visual.tag} dark={def.dark} />
      <Labels labels={labels} project={project} dark={def.dark} side={def.sideLabels} headroom={visual.badge ? 34 : visual.heading ? 26 : 0} valued={visual.value != null} />
      <BigValue value={visual.value} label={visual.valueLabel} dark={def.dark} />
      {Overlay ? <Overlay {...s} project={project} /> : null}
    </AbsoluteFill>
  );
};
