// Deep Layers (#19): an earth cross-section — a little house and trees on the grass, textured
// strata below (pebbles and a fossil in the cut face), a glowing drill probe diving to a depth with
// sparks at its tip and a depth counter; warm magma glow under the deepest layer.
import { useMemo } from "react";
import * as THREE from "three";
import { interpolate } from "remotion";
import { clamp, rng } from "../../../shared/lib/kit";
import { useLayout, useTheme } from "../../../shared/theme";
import { fbm, Glow, paintTexture } from "../materials";
import type { ShapeDef, ShapeProps, V3 } from "../kit";

type Layer = { label: string; depth: number; color?: string; sub?: string };
const DEFAULT: Layer[] = [
  { label: "Đất mặt", depth: 5, color: "#7a4f2e" },
  { label: "Đất sét", depth: 60, color: "#c27a48" },
  { label: "Đá trầm tích", depth: 1200, color: "#a8916e" },
  { label: "Đá granite", depth: 12262, color: "#6b6676" },
];
const K = 1.4; // world units per decade of depth (log scale keeps 5 m and 12 km on one screen)
const yOf = (d: number) => -Math.log10(1 + d) * K;
const layers = (s: ShapeProps): Layer[] => s.v.layers ?? DEFAULT;
const probe = (s: ShapeProps) => {
  const L = layers(s);
  const max = s.v.target?.depth ?? L[L.length - 1].depth;
  const k = interpolate(s.p, [0.12, 0.8], [0, 1], { ...clamp, easing: (x) => x * x * (3 - 2 * x) });
  return Math.pow(10, Math.log10(1 + max) * k) - 1;
};

const strataTexture = (hex: string, seed: number) => {
  const c = new THREE.Color(hex);
  return paintTexture(512, 256, (u, v) => {
    const band = 0.85 + 0.15 * Math.sin((v + fbm(u * 3 + seed, v * 2, 3, 8) * 0.3) * 40);
    const grain = 0.8 + fbm(u * 40 + seed, v * 40, 3, 64) * 0.35;
    const k = band * grain;
    return [c.r * 255 * k, c.g * 255 * k, c.b * 255 * k];
  });
};

export const depth: ShapeDef = {
  lights: "studio",
  lightSize: 7,
  sideLabels: true,
  look: { env: 0.4, ao: true, bloom: { strength: 0.6, radius: 0.5, threshold: 0.8 }, vignette: 0.9, sky: ["#bfe3ff", "#eaf6ff"] },
  shot: (s) => {
    const bottom = yOf(layers(s).at(-1)!.depth);
    // 9:16 is tall enough to hold the whole column; 16:9 follows the probe down
    if (s.vertical) return { pos: [7.7, bottom / 2 + 2.2, 22], look: [0.3, bottom / 2 - 0.1, 0], fov: 40 };
    const y = Math.min(0, yOf(probe(s)) + 1);
    return { pos: [5.2, y + 2, 8.5], look: [0.4, y - 0.6, 0], fov: 40 };
  },
  World: (s) => {
    const L = layers(s);
    const d = probe(s);
    const texes = useMemo(() => L.map((l, i) => strataTexture(l.color ?? "#999", i * 13)), [JSON.stringify(L)]);
    const rocks = useMemo(() => Array.from({ length: 34 }).map((_, k) => ({ li: k % L.length, u: rng(k) * 3.6 - 1.8, v: rng(k + 40), r: 0.04 + rng(k + 80) * 0.08 })), [L.length]);
    const tip = yOf(d);
    let top = 0;
    const bottom = yOf(L[L.length - 1].depth);
    return (
      <group>
        {L.map((l, i) => {
          const y0 = top;
          const y1 = yOf(l.depth);
          top = y1;
          texes[i].repeat.set(1, Math.max(0.3, (y0 - y1) / 2));
          return (
            <mesh key={i} position={[0, (y0 + y1) / 2, 0]}>
              <boxGeometry args={[4, y0 - y1, 2.4]} />
              <meshStandardMaterial map={texes[i]} bumpMap={texes[i]} bumpScale={1.5} roughness={0.95} />
            </mesh>
          );
        })}
        {/* pebbles and a fossil in the cut face */}
        {rocks.map((r, k) => {
          const y0 = r.li ? yOf(L[r.li - 1].depth) : 0;
          const y1 = yOf(L[r.li].depth);
          return (
            <mesh key={k} position={[r.u, y0 + (y1 - y0) * (0.15 + r.v * 0.7), 1.2]} scale={[r.r, r.r * 0.7, 0.03]} rotation={[0, 0, k]}>
              <dodecahedronGeometry args={[1, 0]} />
              <meshStandardMaterial color={r.li > 1 ? "#d9d4cc" : "#8a6a4a"} roughness={0.8} />
            </mesh>
          );
        })}
        <mesh position={[-1.2, yOf(L[Math.min(2, L.length - 1)].depth) * 0.75, 1.21]} rotation={[0, 0, 0.4]}>
          <torusGeometry args={[0.16, 0.035, 8, 24, Math.PI * 1.6]} />
          <meshStandardMaterial color="#efe6d4" roughness={0.6} />
        </mesh>
        {/* magma glow under the column */}
        <Glow position={[0, bottom - 0.2, 0.6]} size={6} color="#ff5a1a" opacity={0.5} />
        <mesh position={[0, bottom - 0.08, 0]}><boxGeometry args={[4, 0.16, 2.4]} /><meshStandardMaterial color="#ff6a1a" emissive="#ff4a00" emissiveIntensity={1.6} /></mesh>
        {/* grass cap + scenery */}
        <mesh position={[0, 0.05, 0]}><boxGeometry args={[4.04, 0.1, 2.44]} /><meshStandardMaterial color="#5fbf5a" roughness={0.9} /></mesh>
        <group position={[-1, 0.1, -0.2]}>
          <mesh position={[0, 0.3, 0]}><boxGeometry args={[0.7, 0.6, 0.6]} /><meshStandardMaterial color="#f6e7c8" /></mesh>
          <mesh position={[0, 0.78, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[0.6, 0.42, 4]} /><meshStandardMaterial color="#e4572e" /></mesh>
          <mesh position={[0, 0.2, 0.301]}><boxGeometry args={[0.16, 0.3, 0.01]} /><meshStandardMaterial color="#7a4a2c" /></mesh>
        </group>
        {[[1.3, 0.3], [1.7, -0.5], [0.9, -0.7]].map(([x, z], k) => (
          <group key={k} position={[x, 0.1, z]} scale={0.8 + rng(k) * 0.4}>
            <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.05, 0.07, 0.5, 8]} /><meshStandardMaterial color="#7a5232" /></mesh>
            <mesh position={[0, 0.65, 0]}><sphereGeometry args={[0.3, 18, 14]} /><meshStandardMaterial color={k % 2 ? "#4f9a48" : "#5fae52"} /></mesh>
          </group>
        ))}
        {Array.from({ length: 9 }).map((_, k) => <mesh key={k} position={[-1.9 + k * 0.2, 0.22, 1.1]}><boxGeometry args={[0.04, 0.24, 0.04]} /><meshStandardMaterial color="#ffffff" /></mesh>)}
        {/* drill rig + probe */}
        <group position={[0.3, 0.1, 1.0]}>
          <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.03, 0.03, 1, 8]} /><meshStandardMaterial color="#8892b0" metalness={1} roughness={0.3} /></mesh>
          <mesh position={[0, 1.0, 0]}><boxGeometry args={[0.3, 0.12, 0.3]} /><meshStandardMaterial color="#ffb400" /></mesh>
        </group>
        <mesh position={[0.3, tip / 2, 1.22]}>
          <cylinderGeometry args={[0.04, 0.04, Math.max(0.01, -tip), 12]} />
          <meshStandardMaterial color="#c9ccd3" metalness={1} roughness={0.25} />
        </mesh>
        <mesh position={[0.3, tip, 1.22]} rotation={[Math.PI, s.frame * 0.4, 0]}><coneGeometry args={[0.1, 0.28, 12]} /><meshStandardMaterial color="#ff7a1a" emissive="#ff4a00" emissiveIntensity={2} /></mesh>
        <Glow position={[0.3, tip, 1.3]} size={0.9} color="#ffb04a" opacity={0.8} />
        {Array.from({ length: 6 }).map((_, k) => {
          const a = (k / 6) * Math.PI * 2 + s.frame * 0.3;
          const r = 0.12 + ((s.frame + k * 5) % 10) * 0.02;
          return <mesh key={k} position={[0.3 + Math.cos(a) * r, tip + 0.05 + ((s.frame + k * 3) % 8) * 0.02, 1.3 + Math.sin(a) * r * 0.3]}><sphereGeometry args={[0.015, 6, 4]} /><meshBasicMaterial color="#ffd27a" toneMapped={false} /></mesh>;
        })}
      </group>
    );
  },
  labels: (s) => layers(s).map((l) => ({ text: l.label, sub: l.sub ?? `${l.depth.toLocaleString("vi-VN")} m`, at: [-2, yOf(l.depth) + 0.15, 1.2] as V3 })),
  Overlay: (s) => {
    const t = useTheme();
    const L = useLayout();
    const d = probe(s);
    return (
      <div style={{ position: "absolute", left: L.padX * (L.vertical ? 1 : 0.6), ...(L.vertical ? { top: L.padTop + L.unit * 21 } : { bottom: L.unit * 22 }), fontFamily: t.font, fontWeight: 800 }}>
        <div style={{ display: "inline-block", background: "rgba(20,24,40,0.82)", backdropFilter: "blur(10px)", borderRadius: L.unit * 1.6, padding: `${L.unit * 0.6}px ${L.unit * 2}px`, color: t.accent, fontSize: L.unit * (L.vertical ? 7 : 8), fontVariantNumeric: "tabular-nums", boxShadow: "0 10px 30px rgba(0,0,0,0.25)" }}>
          −{Math.round(d).toLocaleString("vi-VN")} m
        </div>
        {s.v.target?.label ? <div style={{ fontSize: L.unit * 3, color: "#1d1b22", letterSpacing: 1, marginTop: L.unit * 0.8 }}>{s.v.target.label}</div> : null}
      </div>
    );
  },
};
