// Full-frame 3D style shapes: three scene `shape` → ShapeDef.
import { arcs } from "./arcs";
import { bio } from "./bio";
import { city } from "./city";
import { clay } from "./clay";
import { cutaway } from "./cutaway";
import { depth } from "./depth";
import { exploded } from "./exploded";
import { glass } from "./glass";
import { lineup } from "./lineup";
import { lowpoly } from "./lowpoly";
import { scale } from "./scale";
import { synth } from "./synth";
import { toybox } from "./toybox";
import { turntable } from "./turntable";
import type { ShapeDef } from "../kit";

export const STYLE_SHAPES: Record<string, ShapeDef> = { clay, bio, scale, exploded, lowpoly, lineup, city, glass, cutaway, arcs, toybox, depth, synth, turntable };
