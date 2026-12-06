// Fonts are bundled locally (@fontsource) so rendering works offline and is
// deterministic. Be Vietnam Pro has full Vietnamese diacritics support.
import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/600.css";
import "@fontsource/be-vietnam-pro/800.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/oswald/500.css";
import "@fontsource/oswald/700.css";
import "@fontsource/noto-serif/400.css";
import "@fontsource/noto-serif/400-italic.css";
import "@fontsource/noto-serif/700.css";
import "@fontsource/noto-serif/900.css";
import { continueRender, delayRender, useVideoConfig } from "remotion";
import type { Theme } from "./types";

const SANS = "Be Vietnam Pro";
const MONO = "JetBrains Mono";
const DISPLAY = "Oswald";
const SERIF = "Noto Serif"; // newspaper clippings; full Vietnamese support // condensed cinematic titles (cinematic story style); has Vietnamese glyphs

// Block the first frame until every face is loaded (otherwise early frames use a fallback font).
if (typeof document !== "undefined") {
  const handle = delayRender("Loading local fonts");
  const sample = "Aa Ăă Ơơ Ưư Đđ ệ ữ ợ";
  Promise.all([
    ...["400", "600", "800"].map((w) => document.fonts.load(`${w} 40px "${SANS}"`, sample)),
    ...["400", "700"].map((w) => document.fonts.load(`${w} 40px "${MONO}"`, "Aa{}")),
    ...["500", "700"].map((w) => document.fonts.load(`${w} 40px "${DISPLAY}"`, sample)),
    ...["400", "700", "900"].map((w) => document.fonts.load(`${w} 40px "${SERIF}"`, sample)),
    document.fonts.load(`italic 400 40px "${SERIF}"`, sample),
  ])
    .catch((e) => console.warn("font load failed", e))
    .finally(() => continueRender(handle));
}

export const defaultTheme: Theme = {
  bg: "#0b1020",
  bg2: "#141b34",
  fg: "#f4f6fb",
  muted: "#9aa4c2",
  accent: "#4f8cff",
  accent2: "#ffb547",
  card: "rgba(255,255,255,0.06)",
  font: `"${SANS}", system-ui, sans-serif`,
  mono: `"${MONO}", ui-monospace, monospace`,
  display: `"${DISPLAY}", "${SANS}", sans-serif`,
  serif: `"${SERIF}", Georgia, serif`,
};

let current: Theme = defaultTheme;
export const setTheme = (t?: Partial<Theme>) => {
  current = { ...defaultTheme, ...(t ?? {}) };
};
export const useTheme = () => current;

// Layout helper: everything is sized relative to the short side so the same
// scene works for 9:16 (1080x1920) and 16:9 (1920x1080).
export const useLayout = () => {
  const { width, height } = useVideoConfig();
  const vertical = height > width;
  const unit = Math.min(width, height) / 100; // 1 unit = 1% of short side
  return {
    vertical,
    width,
    height,
    unit,
    // safe area: TikTok UI covers bottom ~20% and right edge on vertical;
    // captions sit just above that, so content stops at padBottom.
    padX: vertical ? unit * 8 : unit * 10,
    padTop: vertical ? height * 0.12 : unit * 8,
    padBottom: vertical ? height * 0.32 : unit * 20,
  };
};
