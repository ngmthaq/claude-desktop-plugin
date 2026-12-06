import { AbsoluteFill, Html5Audio, Series, staticFile } from "remotion";
import { Background } from "./components/Background";
import { Captions } from "./components/Captions";
import { resolveScene } from "./scenes";
import { TitleScene } from "./scenes/TitleScene";
import { SceneCaptionsContext, SceneMetaContext } from "./lib/anim";
import { setTheme } from "./theme";
import type { VideoProps } from "./types";

export const Video: React.FC<VideoProps> = ({ timeline, hideCaptions, coverOnly }) => {
  if (!timeline) return null;
  setTheme(timeline.theme);
  if (coverOnly && timeline.cover) {
    // Cover / thumbnail: the classic title card, so viewers browsing the profile see what the video is about.
    return (
      <AbsoluteFill>
        <Background />
        <TitleScene visual={timeline.cover} />
      </AbsoluteFill>
    );
  }
  const cast = timeline.cast ?? {};
  return (
    <AbsoluteFill>
      <Background />
      {timeline.music ? (
        <Html5Audio src={staticFile(timeline.music.src)} volume={timeline.music.volume ?? 0.08} loop />
      ) : null}
      <Series>
        {timeline.scenes.map((s) => {
          const Scene = resolveScene(s.type, s.visual);
          const speaker = s.speaker ?? null;
          return (
            <Series.Sequence key={s.id} durationInFrames={s.durationInFrames} name={`${s.id} · ${s.type}${speaker ? ` · ${speaker}` : ""}`}>
              <SceneMetaContext.Provider value={{ audio: s.audio, speaker, cast, storyStyle: timeline.storyStyle ?? "cinematic" }}>
                <SceneCaptionsContext.Provider value={s.captions}>
                  <Scene visual={s.visual} />
                </SceneCaptionsContext.Provider>
              </SceneMetaContext.Provider>
              {s.audio ? <Html5Audio src={staticFile(s.audio)} /> : null}
              {hideCaptions ? null : (
                <Captions
                  captions={s.captions}
                  cinematic={(timeline.storyStyle ?? "cinematic") === "cinematic" && (s.type === "story" || s.type === "image")}
                  paper={s.type === "collage"}
                  speaker={speaker && cast[speaker]?.kind !== "none" ? cast[speaker]?.name ?? speaker : undefined} />
              )}
            </Series.Sequence>
          );
        })}
      </Series>
    </AbsoluteFill>
  );
};
