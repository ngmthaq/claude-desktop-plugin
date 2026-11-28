import { CalculateMetadataFunction, Composition, staticFile } from "remotion";
import { Video } from "./Video";
import type { Timeline, VideoProps } from "./types";

// Each video lives in public/videos/<slug>/timeline.json (written by vms-voice).
// Render with:  npx remotion render Vertical out.mp4 --props='{"slug":"<slug>"}'
const calculateMetadata: CalculateMetadataFunction<VideoProps> = async ({ props }) => {
  const res = await fetch(staticFile(`videos/${props.slug}/timeline.json`));
  if (!res.ok) throw new Error(`Missing public/videos/${props.slug}/timeline.json — run: node scripts/build-timeline.mjs ${props.slug}`);
  const timeline = (await res.json()) as Timeline;
  const total = timeline.scenes.reduce((a, s) => a + s.durationInFrames, 0);
  return {
    durationInFrames: Math.max(1, total),
    fps: timeline.fps ?? 30,
    props: { ...props, timeline },
  };
};

export const Root: React.FC = () => (
  <>
    <Composition
      id="Vertical"
      component={Video}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={300}
      defaultProps={{ slug: "demo" } as VideoProps}
      calculateMetadata={calculateMetadata}
    />
    <Composition
      id="Horizontal"
      component={Video}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={300}
      defaultProps={{ slug: "demo" } as VideoProps}
      calculateMetadata={calculateMetadata}
    />
  </>
);
