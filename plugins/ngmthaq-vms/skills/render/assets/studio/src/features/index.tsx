// Scene registry: every scene type is a feature folder (features/<type>/) with an index.ts barrel.
// A scene with visual.style set to one of a feature's variants renders that variant instead.
import type React from "react";
import { customScenes } from "../custom";
import type { SceneType } from "../shared/types";
import { TitleScene } from "./title";
import { BulletsScene } from "./bullets";
import { CodeScene } from "./code";
import { DiagramScene } from "./diagram";
import { CompareScene } from "./compare";
import { StatScene } from "./stat";
import { ThreeScene } from "./three";
import { OutroScene } from "./outro";
import { QuoteScene, QuoteCinema } from "./quote";
import { StoryScene } from "./story";
import { ImageScene } from "./image";
import { TimelineScene, TimelineRail } from "./timeline";
import { ChartScene } from "./chart";
import { RankingScene, RankingCountdown } from "./ranking";
import { MapScene, ParchmentFrame } from "./map";
import { QuizScene, QuizCountdown } from "./quiz";
import { NewsScene } from "./news";
import { CollageScene } from "./collage";
import { HookScene } from "./hook";
import { FootageScene } from "./footage";
import { ChatScene } from "./chat";
import { TierListScene } from "./tierlist";
import { VersusScene } from "./versus";
import { MythFactScene } from "./mythfact";
import { RecipeScene } from "./recipe";
import { TerminalScene } from "./terminal";
import { PixelScene } from "./pixel";
import { SketchScene } from "./sketch";
import { SwissScene } from "./swiss";
import { MathScene } from "./math";
import { TacticsScene } from "./tactics";
import { MarketScene } from "./market";
import { IsotypeScene } from "./isotype";
import { ComicScene } from "./comic";
import { ZineScene } from "./zine";
import { EvidenceScene } from "./evidence";
import { StorybookScene } from "./storybook";
import { PaperCraftScene } from "./papercraft";
import { PopInfoScene } from "./popinfo";
import { NovelScene } from "./novel";

type SceneComponent = React.FC<{ visual: any }>;

/** Built-in scene that switches to a style variant when visual.style names one. */
const variant =
  (Base: SceneComponent, styles: Record<string, SceneComponent>): SceneComponent =>
  ({ visual }) => {
    const V = styles[String(visual?.style ?? "")];
    return V ? <V visual={visual} /> : <Base visual={visual} />;
  };

const ParchmentMap: SceneComponent = ({ visual }) => (
  <ParchmentFrame title={visual.heading} subtitle={visual.subtitle}>
    <MapScene visual={{ ...visual, heading: undefined }} />
  </ParchmentFrame>
);

const builtIn: Record<Exclude<SceneType, "custom">, SceneComponent> = {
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
  footage: FootageScene,
  chat: ChatScene,
  tierlist: TierListScene,
  versus: VersusScene,
  mythfact: MythFactScene,
  recipe: RecipeScene,
  terminal: TerminalScene,
  pixel: PixelScene,
  sketch: SketchScene,
  swiss: SwissScene,
  math: MathScene,
  tactics: TacticsScene,
  market: MarketScene,
  isotype: IsotypeScene,
  comic: ComicScene,
  zine: ZineScene,
  evidence: EvidenceScene,
  storybook: StorybookScene,
  papercraft: PaperCraftScene,
  popinfo: PopInfoScene,
  novel: NovelScene,
};
builtIn.quiz = variant(QuizScene, { countdown: QuizCountdown });
builtIn.ranking = variant(RankingScene, { countdown: RankingCountdown });
builtIn.timeline = variant(TimelineScene, { rail: TimelineRail });
builtIn.quote = variant(QuoteScene, { cinema: QuoteCinema });
builtIn.map = variant(MapScene, { parchment: ParchmentMap });

export const resolveScene = (type: SceneType, visual: Record<string, unknown>): SceneComponent => {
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

export { TitleScene };
