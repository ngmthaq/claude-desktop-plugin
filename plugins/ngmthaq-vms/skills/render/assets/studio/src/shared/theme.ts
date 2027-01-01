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
import "@fontsource/anton/400.css";
import "@fontsource/vt323/400.css";
import "@fontsource/patrick-hand/400.css";
import "@fontsource/playfair-display/700.css";
import "@fontsource/playfair-display/900.css";
import "@fontsource/playfair-display/400-italic.css";
import { createContext, useContext } from "react";
import { continueRender, delayRender, useVideoConfig } from "remotion";
import type { Theme } from "./types";

const SANS = "Be Vietnam Pro";
const MONO = "JetBrains Mono";
const DISPLAY = "Oswald";
const SERIF = "Noto Serif";
const IMPACT = "Anton"; // punch captions, glitch titles, tier lists
const PIXEL = "VT323"; // terminal, pixel art
const HAND = "Patrick Hand"; // marker board, comic bubbles, sticky notes
const CLASSIC = "Playfair Display"; // doc cinema, storybook, quote cinema, parchment
 // newspaper clippings; full Vietnamese support // condensed cinematic titles (cinematic story style); has Vietnamese glyphs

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
    document.fonts.load(`400 40px "${IMPACT}"`, sample),
    document.fonts.load(`400 40px "${PIXEL}"`, sample),
    document.fonts.load(`400 40px "${HAND}"`, sample),
    ...["700", "900"].map((w) => document.fonts.load(`${w} 40px "${CLASSIC}"`, sample)),
    document.fonts.load(`italic 400 40px "${CLASSIC}"`, sample),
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
  impact: `"${IMPACT}", "${DISPLAY}", sans-serif`,
  pixel: `"${PIXEL}", "${MONO}", monospace`,
  hand: `"${HAND}", "${SANS}", sans-serif`,
  classic: `"${CLASSIC}", "${SERIF}", serif`,
};

let current: Theme = defaultTheme;
export const setTheme = (t?: Partial<Theme>) => {
  current = { ...defaultTheme, ...(t ?? {}) };
};
export const useTheme = () => current;

/**
 * 9:16 safe area in px on 1080x1920. THE one place these numbers live: scenes and captions read
 * them through useLayout(), scripts/stills.sh reads this line to draw its guide images.
 * A 19.5:9 phone scales the video to its full height and cuts up to `phoneCut` px off each side
 * (only the middle 886x1920 is visible), so text, boxes and characters stay 120 px from both sides
 * and start 260 px down, INCLUDING zooms, shakes, tilts and slide-ins (side and top carry a little
 * slack for rounding and spring overshoot). Only backgrounds and full-bleed pictures touch the edges.
 */
export const SAFE_9X16 = { side: 121, top: 269, bottom: 614, captionRight: 232, phoneCut: 97 };

/** Extra px kept free under the top margin (the VHS effect prints its PLAY / REC row there on 9:16). */
export const TopInsetContext = createContext(0);

// Layout helper: everything is sized relative to the short side so the same
// scene works for 9:16 (1080x1920) and 16:9 (1920x1080).
export const useLayout = () => {
  const { width, height } = useVideoConfig();
  const topInset = useContext(TopInsetContext);
  const vertical = height > width;
  const unit = Math.min(width, height) / 100; // 1 unit = 1% of short side
  const px = width / 1080; // 9:16 only
  const padX = vertical ? SAFE_9X16.side * px : unit * 10;
  return {
    vertical,
    width,
    height,
    unit,
    padX,
    padTop: (vertical ? SAFE_9X16.top * px : unit * 8) + topInset,
    // the app's own text covers the bottom ~20%; captions sit just above it, content stops here
    padBottom: vertical ? SAFE_9X16.bottom * px : unit * 20,
    /** width between the two side margins */
    contentW: width - padX * 2,
    /** caption lane on 9:16: left margin → left of TikTok's button column (the column moves in with the phone crop) */
    captionLeft: vertical ? padX : 0,
    captionRight: vertical ? SAFE_9X16.captionRight * px : 0,
  };
};
