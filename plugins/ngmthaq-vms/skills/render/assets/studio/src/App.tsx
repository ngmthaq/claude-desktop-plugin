// The studio app: the two compositions (9:16 and 16:9) and the video built from one timeline.json.
import { AbsoluteFill, CalculateMetadataFunction, Composition, Html5Audio, Series, staticFile } from "remotion";
import { resolveScene, TitleScene } from "./features";
import {
  Background, Captions, Fx, getStyle, SceneCaptionsContext, SceneDurationContext, SceneMetaContext, setTheme, StyleContext,
  type CaptionLook, type Timeline, type VideoProps,
} from "./shared";

/** One video: style → theme, background, film fx; scenes in a row; voice + captions on top. */
export const Video: React.FC<VideoProps> = ({ timeline, hideCaptions, coverOnly }) => {
  if (!timeline) return null;
  // ONE style per video: its theme sits under the script's own theme overrides
  const style = getStyle(timeline.style);
  setTheme({ ...(style?.theme ?? {}), ...(timeline.theme ?? {}) });
  const bg = style?.bg ?? "grid";
  if (coverOnly && timeline.cover) {
    // Cover / thumbnail: the classic title card, so viewers browsing the profile see what the video is about.
    return (
      <StyleContext.Provider value={style}>
        <AbsoluteFill>
          <Background kind={bg} />
          <TitleScene visual={timeline.cover} />
        </AbsoluteFill>
      </StyleContext.Provider>
    );
  }
  const cast = timeline.cast ?? {};
  const storyStyle = timeline.storyStyle ?? "cinematic";
  const captionLook = (timeline.captionStyle ?? style?.captions) as CaptionLook | undefined;
  const scenes = timeline.scenes.map((s) => ({
    ...s,
    // the style's defaults for this scene type sit under the scene's own visual
    visual: { ...(style?.defaults?.[s.type] ?? {}), ...s.visual },
  }));
  return (
    <StyleContext.Provider value={style}>
      <AbsoluteFill>
        <Fx kind={timeline.fx ?? style?.fx}>
          <Background kind={bg} />
          <Series>
            {scenes.map((s) => {
              const Scene = resolveScene(s.type, s.visual);
              const speaker = s.speaker ?? null;
              return (
                <Series.Sequence key={s.id} durationInFrames={s.durationInFrames} name={`${s.id} · ${s.type}${speaker ? ` · ${speaker}` : ""}`}>
                  <SceneDurationContext.Provider value={s.durationInFrames}>
                    <SceneMetaContext.Provider value={{ audio: s.audio, speaker, cast, storyStyle }}>
                      <SceneCaptionsContext.Provider value={s.captions}>
                        <Scene visual={s.visual} />
                      </SceneCaptionsContext.Provider>
                    </SceneMetaContext.Provider>
                  </SceneDurationContext.Provider>
                </Series.Sequence>
              );
            })}
          </Series>
        </Fx>
        {timeline.music ? (
          <Html5Audio src={staticFile(timeline.music.src)} volume={timeline.music.volume ?? 0.08} loop />
        ) : null}
        {/* audio + captions on their own layer, outside the film effect so captions stay sharp */}
        <Series>
          {scenes.map((s) => {
            const speaker = s.speaker ?? null;
            const storyCine = storyStyle === "cinematic" && (s.type === "story" || s.type === "image");
            return (
              <Series.Sequence key={s.id} durationInFrames={s.durationInFrames} name={`${s.id} · audio`} layout="none">
                {s.audio ? <Html5Audio src={staticFile(s.audio)} /> : null}
                {hideCaptions ? null : (
                  <Captions
                    captions={s.captions}
                    look={captionLook ?? (s.type === "collage" ? "paper" : storyCine ? "cinematic" : undefined)}
                    speaker={speaker && cast[speaker]?.kind !== "none" ? cast[speaker]?.name ?? speaker : undefined}
                  />
                )}
              </Series.Sequence>
            );
          })}
        </Series>
      </AbsoluteFill>
    </StyleContext.Provider>
  );
};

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

export const App: React.FC = () => (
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
