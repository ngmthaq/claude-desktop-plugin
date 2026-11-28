// Custom, per-video scenes live in src/custom/<slug>/<Name>.tsx.
// Register each one here so a scene with { "type": "custom", "visual": { "component": "<Name>", ... } }
// can find it. Component receives { visual } (the whole visual object).
//
// Example:
//   import { DockerShipping } from "./docker-60s/DockerShipping";
//   export const customScenes = { DockerShipping };

import type React from "react";

export const customScenes: Record<string, React.FC<{ visual: any }>> = {};
