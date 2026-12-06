import type React from "react";
import { customScenes } from "../custom";
import type { SceneType } from "../types";
import { BulletsScene } from "./BulletsScene";
import { CodeScene } from "./CodeScene";
import { CompareScene } from "./CompareScene";
import { DiagramScene } from "./DiagramScene";
import { OutroScene } from "./OutroScene";
import { QuoteScene } from "./QuoteScene";
import { StatScene } from "./StatScene";
import { ThreeScene } from "./ThreeScene";
import { TitleScene } from "./TitleScene";
import { StoryScene } from "./StoryScene";
import { ImageScene } from "./ImageScene";
import { TimelineScene } from "./TimelineScene";
import { ChartScene } from "./ChartScene";
import { RankingScene } from "./RankingScene";
import { MapScene } from "./MapScene";
import { QuizScene } from "./QuizScene";
import { NewsScene } from "./NewsScene";
import { CollageScene } from "./CollageScene";
import { HookScene } from "./HookScene";

const builtIn: Record<Exclude<SceneType, "custom">, React.FC<{ visual: any }>> = {
  title: TitleScene,
  bullets: BulletsScene,
  code: CodeScene,
  diagram: DiagramScene,
  compare: CompareScene,
  stat: StatScene,
  three: ThreeScene,
  outro: OutroScene,
  quote: QuoteScene,
  story: StoryScene,
  image: ImageScene,
  timeline: TimelineScene,
  chart: ChartScene,
  ranking: RankingScene,
  map: MapScene,
  quiz: QuizScene,
  news: NewsScene,
  collage: CollageScene,
  hook: HookScene,
};

export const resolveScene = (type: SceneType, visual: Record<string, unknown>): React.FC<{ visual: any }> => {
  if (type === "custom") {
    const name = String(visual.component ?? "");
    const C = customScenes[name];
    if (!C) throw new Error(`Custom scene "${name}" is not registered in src/custom/index.ts`);
    return C;
  }
  const C = builtIn[type];
  if (!C) throw new Error(`Unknown scene type "${type}"`);
  return C;
};
