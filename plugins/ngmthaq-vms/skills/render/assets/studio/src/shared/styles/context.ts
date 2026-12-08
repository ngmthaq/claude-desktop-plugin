import { createContext, useContext } from "react";
import type { StylePreset } from "./presets";

/** The video's style preset (null = classic vms look). Scenes read it to match the video's style. */
export const StyleContext = createContext<StylePreset | null>(null);
export const useStyle = () => useContext(StyleContext);
