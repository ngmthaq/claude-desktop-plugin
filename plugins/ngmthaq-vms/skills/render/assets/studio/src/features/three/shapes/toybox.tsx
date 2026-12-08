// Physics Toybox (#18): bright, glossy plastic toys on a warm wooden floor — a striped ball rolls
// down a railed ramp and topples a chain of rounded dominoes; stacking rings, letter blocks and a
// toy car sit around; soft shadows and contact occlusion.
import { useMemo } from "react";
import * as THREE from "three";
import { interpolate } from "remotion";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { clamp, rng } from "../../../shared/lib/kit";
import { fbm, paintTexture } from "../materials";
import { textTexture, type ShapeDef } from "../kit";

const COLORS = ["#ff4d5e", "#ffb400", "#2f7dff", "#1fc8a8", "#9b5cff", "#ff74b4"];
const N = 15;
const path = (i: number) => {
  const u = i / (N - 1);
  return { x: -1.2 + u * 4.8, z: Math.sin(u * Math.PI * 1.2) * 1.1, a: Math.atan2(Math.cos(u * Math.PI * 1.2) * 1.1 * Math.PI * 1.2, 4.8) };
};
const Plastic: React.FC<{ c: string }> = ({ c }) => <meshPhysicalMaterial color={c} roughness={0.22} clearcoat={1} clearcoatRoughness={0.12} />;

export const toybox: ShapeDef = {
  lights: "warm",
  lightSize: 6,
  look: { env: 0.55, ao: true, bloom: { strength: 0.2, radius: 0.4, threshold: 0.93 }, vignette: 0.9, sky: ["#ffe7b8", "#f4c98a"] },
  shot: ({ p, vertical }) => {
    const a = 0.5 - p * 0.3;
    const r = vertical ? 12.5 : 9;
    return { pos: [Math.sin(a) * r + 0.3, vertical ? 4.6 : 3.6, Math.cos(a) * r], look: [0.9, vertical ? -0.2 : 0.4, -0.2], fov: vertical ? 44 : 38 };
  },
  World: ({ frame, dur }) => {
    const domino = useMemo(() => new RoundedBoxGeometry(0.14, 0.9, 0.46, 4, 0.04), []);
    const block = useMemo(() => new RoundedBoxGeometry(0.62, 0.62, 0.62, 4, 0.08), []);
    const wood = useMemo(() => paintTexture(512, 512, (u, v) => {
      const plank = Math.floor(u * 6);
      const n = fbm(u * 3 + plank * 7.3, v * 26, 4, 64);
      const seam = (u * 6) % 1 < 0.015 ? 0.55 : 1;
      const tone = 0.82 + rng(plank) * 0.18;
      return [(212 - n * 70) * tone * seam, (158 - n * 60) * tone * seam, (102 - n * 45) * tone * seam];
    }), []);
    wood.repeat.set(8, 8);
    const ballTex = useMemo(() => paintTexture(256, 128, (u, v) => (Math.floor(u * 8) % 2 ? [255, 255, 255] : v > 0.35 && v < 0.65 ? [255, 77, 94] : [31, 200, 168])), []);
    const letters = useMemo(() => ["A", "B", "C"].map((l, k) => textTexture([l], { w: 256, h: 256, bg: ["#ffb400", "#2f7dff", "#ff4d5e"][k], fg: "#ffffff" })), []);
    const roll = interpolate(frame, [dur * 0.08, dur * 0.3], [0, 1], clamp);
    const bx = roll < 0.6 ? interpolate(roll, [0, 0.6], [-4.4, -2.3]) : interpolate(roll, [0.6, 1], [-2.3, -1.45]);
    const by = roll < 0.6 ? interpolate(roll, [0, 0.6], [1.8, 0.3]) : 0.3;
    const hit = dur * 0.3;
    return (
      <group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} userData={{ noShadow: true }} onUpdate={(m) => (m.receiveShadow = true)}>
          <planeGeometry args={[40, 40]} />
          <meshStandardMaterial map={wood} color="#d9c2a6" roughness={0.5} />
        </mesh>
        {/* ramp with rails on a block tower */}
        <group position={[-3.4, 0.78, 0]} rotation={[0, 0, -0.55]}>
          <mesh><boxGeometry args={[2.9, 0.12, 0.9]} /><Plastic c="#2f7dff" /></mesh>
          {[0.47, -0.47].map((z) => <mesh key={z} position={[0, 0.1, z]}><boxGeometry args={[2.9, 0.12, 0.06]} /><Plastic c="#ffb400" /></mesh>)}
        </group>
        <mesh geometry={block} position={[-4.55, 0.31, 0]}><Plastic c="#ff4d5e" /></mesh>
        <mesh geometry={block} position={[-4.55, 0.93, 0]}><Plastic c="#9b5cff" /></mesh>
        <mesh geometry={block} position={[-4.55, 1.55, 0]} scale={[1, 0.4, 1]}><Plastic c="#1fc8a8" /></mesh>
        <mesh position={[bx, by, 0]} rotation={[0, 0, -frame * 0.25]}>
          <sphereGeometry args={[0.3, 48, 32]} />
          <meshPhysicalMaterial map={ballTex} roughness={0.2} clearcoat={1} />
        </mesh>
        {Array.from({ length: N }).map((_, i) => {
          const pp = path(i);
          const start = hit + i * 4;
          const fall = interpolate(frame, [start, start + 8], [0, 1], { ...clamp, easing: (x) => x * x });
          const angle = fall * (i === N - 1 ? Math.PI / 2 : 1.12);
          return (
            <group key={i} position={[pp.x, 0, pp.z]} rotation={[0, -pp.a, 0]}>
              <group position={[0.07, 0, 0]} rotation={[0, 0, -angle]}>
                <mesh geometry={domino} position={[-0.07, 0.45, 0]}><Plastic c={COLORS[i % COLORS.length]} /></mesh>
                {[0.2, -0.2].map((y) => <mesh key={y} position={[-0.142, 0.45 + y, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.035, 0.035, 0.01, 16]} /><meshStandardMaterial color="#ffffff" /></mesh>)}
              </group>
            </group>
          );
        })}
        {/* stacking rings */}
        <group position={[2.6, 0, -2.2]}>
          <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.55, 0.6, 0.1, 32]} /><Plastic c="#ffb400" /></mesh>
          <mesh position={[0, 0.7, 0]}><cylinderGeometry args={[0.06, 0.06, 1.2, 16]} /><Plastic c="#ffb400" /></mesh>
          {COLORS.slice(0, 5).map((c, k) => <mesh key={k} position={[0, 0.2 + k * 0.2, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.46 - k * 0.07, 0.1, 18, 40]} /><Plastic c={c} /></mesh>)}
        </group>
        {/* letter blocks */}
        {letters.map((t, k) => (
          <mesh key={k} geometry={block} position={[-1.8 + k * 0.7, 0.31, -2.4 + (k % 2) * 0.2]} rotation={[0, 0.2 * k - 0.2, 0]}>
            <meshPhysicalMaterial map={t} roughness={0.3} clearcoat={0.8} />
          </mesh>
        ))}
        {/* toy car */}
        <group position={[3.3, 0, 1.6]} rotation={[0, -0.8, 0]}>
          <mesh position={[0, 0.3, 0]}><boxGeometry args={[1.0, 0.3, 0.55]} /><Plastic c="#ff4d5e" /></mesh>
          <mesh position={[-0.05, 0.55, 0]}><boxGeometry args={[0.55, 0.25, 0.5]} /><meshPhysicalMaterial color="#bfe6ff" transmission={0.6} roughness={0.05} /></mesh>
          {[[-0.32, 0.29], [0.32, 0.29], [-0.32, -0.29], [0.32, -0.29]].map(([x, z], k) => (
            <mesh key={k} position={[x, 0.14, z]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.14, 0.14, 0.1, 24]} /><meshStandardMaterial color="#222" roughness={0.6} /></mesh>
          ))}
        </group>
      </group>
    );
  },
};
