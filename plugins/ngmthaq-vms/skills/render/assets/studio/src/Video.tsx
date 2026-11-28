import { AbsoluteFill, Html5Audio, Series, staticFile } from "remotion";
import { Background } from "./components/Background";
import { Captions } from "./components/Captions";
import { resolveScene } from "./scenes";
import { SceneCaptionsContext } from "./lib/anim";
import { setTheme } from "./theme";
import type { VideoProps } from "./types";

export const Video: React.FC<VideoProps> = ({ timeline, hideCaptions }) => {
  if (!timeline) return null;
  setTheme(timeline.theme);
  return (
    <AbsoluteFill>
      <Background />
      {timeline.music ? (
        <Html5Audio src={staticFile(timeline.music.src)} volume={timeline.music.volume ?? 0.08} loop />
      ) : null}
      <Series>
        {timeline.scenes.map((s) => {
          const Scene = resolveScene(s.type, s.visual);
          return (
            <Series.Sequence key={s.id} durationInFrames={s.durationInFrames} name={`${s.id} · ${s.type}`}>
              <SceneCaptionsContext.Provider value={s.captions}>
                <Scene visual={s.visual} />
              </SceneCaptionsContext.Provider>
              {s.audio ? <Html5Audio src={staticFile(s.audio)} /> : null}
              {hideCaptions ? null : <Captions captions={s.captions} />}
            </Series.Sequence>
          );
        })}
      </Series>
    </AbsoluteFill>
  );
};
