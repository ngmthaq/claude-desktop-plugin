// Clay Diorama (#08): a tiny claymation world on a round, layered base, slow turntable. Every
// surface is velvety clay with a handmade bump; the volcano's lava glows.
import { createContext, useContext, useMemo } from "react";
import * as THREE from "three";
import { interpolate, spring } from "remotion";
import { clamp, rng } from "../../../shared/lib/kit";
import { lathe, useBumpNoise } from "../materials";
import type { ShapeDef, ShapeProps } from "../kit";

export type ClayItem = { kind: "tree" | "pine" | "house" | "mountain" | "volcano" | "rock" | "cloud" | "lake" | "person" | "bush" | "flower"; x?: number; z?: number; scale?: number; color?: string };

const DEFAULT: ClayItem[] = [
  { kind: "volcano", x: 0.2, z: -0.6 },
  { kind: "tree", x: -1.7, z: 0.3 }, { kind: "pine", x: 1.9, z: 0.1 }, { kind: "tree", x: -1.1, z: 1.6 },
  { kind: "house", x: 1.2, z: 1.3 }, { kind: "lake", x: -0.4, z: 1.2 }, { kind: "cloud", x: -1.2, z: -1.4 },
  { kind: "rock", x: 2.1, z: -1.0 }, { kind: "person", x: 0.5, z: 1.7 },
];

const Bump = createContext<THREE.Texture | null>(null);

const Clay: React.FC<{ color: string; children: React.ReactNode; position?: [number, number, number]; scale?: number | [number, number, number]; rotation?: [number, number, number]; emissive?: string; ei?: number }> = ({ color, children, position, scale, rotation, emissive, ei = 0 }) => {
  const bump = useContext(Bump);
  return (
    <mesh position={position} scale={scale} rotation={rotation}>
      {children}
      <meshPhysicalMaterial color={color} roughness={0.78} metalness={0} sheen={0.6} sheenRoughness={0.6} sheenColor="#ffffff" bumpMap={bump} bumpScale={0.6} emissive={emissive ?? "#000"} emissiveIntensity={ei} />
    </mesh>
  );
};

/** A rounded clay blob cluster (tree crowns, bushes, clouds). */
const Blobs: React.FC<{ color: string; seed: number; n?: number; r?: number; spread?: number }> = ({ color, seed, n = 5, r = 0.32, spread = 0.28 }) => (
  <>
    {Array.from({ length: n }).map((_, k) => {
      const a = (k / n) * Math.PI * 2 + rng(seed + k);
      const y = k === 0 ? spread * 0.8 : rng(seed + k * 7) * spread * 0.6;
      const d = k === 0 ? 0 : spread;
      return (
        <Clay key={k} color={color} position={[Math.cos(a) * d, y, Math.sin(a) * d]} scale={r * (0.8 + rng(seed + k * 3) * 0.4)}>
          <sphereGeometry args={[1, 28, 20]} />
        </Clay>
      );
    })}
  </>
);

const PROFILE: [number, number][] = [[1.5, 0], [1.35, 0.25], [1.0, 0.8], [0.62, 1.35], [0.42, 1.6], [0.34, 1.55], [0.2, 1.4]];
const VolcanoGeo = () => useMemo(() => lathe(PROFILE, 48), []);
/** radius of the volcano's outer slope at height h (linear between profile points) */
const slopeR = (h: number) => {
  for (let k = 0; k < 4; k++) {
    const [r0, h0] = PROFILE[k], [r1, h1] = PROFILE[k + 1];
    if (h >= h0 && h <= h1) return r0 + ((h - h0) / (h1 - h0)) * (r1 - r0);
  }
  return PROFILE[0][0];
};
/** Lava streams: tubes that hug the slope from the crater rim down, wiggling a little. */
const useLavaFlows = () =>
  useMemo(
    () =>
      [0.5, 2.4, 4.3].map((a0, k) => {
        const pts: THREE.Vector3[] = [];
        for (let j = 0; j <= 12; j++) {
          const h = 1.58 - j * (0.75 + k * 0.12) / 12;
          const a = a0 + Math.sin(j * 0.9 + k) * 0.12;
          const r = slopeR(h) + 0.035;
          pts.push(new THREE.Vector3(Math.cos(a) * r, h, Math.sin(a) * r));
        }
        return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.055 - k * 0.006, 10, false);
      }),
    [],
  );

const Item: React.FC<{ it: ClayItem; i: number; s: ShapeProps }> = ({ it, i, s }) => {
  const pop = spring({ frame: s.frame - 6 - i * 3, fps: s.fps, config: { damping: 9, mass: 0.6 } });
  const sc = (it.scale ?? 1) * pop;
  const sway = Math.sin((s.frame + i * 13) / 14) * 0.04;
  const pos: [number, number, number] = [it.x ?? 0, 0.42, it.z ?? 0];
  const volcano = VolcanoGeo();
  const lavaFlows = useLavaFlows();
  const bump = useContext(Bump);
  switch (it.kind) {
    case "volcano": {
      const puffs = [0, 1, 2, 3, 4].map((k) => ((s.frame / s.fps) * 0.45 + k / 5) % 1);
      const glow = 0.8 + Math.sin(s.frame / 6) * 0.25;
      return (
        <group position={pos} scale={sc}>
          <mesh geometry={volcano}>
            <meshPhysicalMaterial color={it.color ?? "#b8653a"} roughness={0.8} sheen={0.5} bumpMap={bump} bumpScale={0.8} />
          </mesh>
          <Clay color="#ff5a1f" position={[0, 1.47, 0]} emissive="#ff4a00" ei={2.2 * glow}><cylinderGeometry args={[0.34, 0.3, 0.1, 28]} /></Clay>
          {lavaFlows.map((g, k) => (
            <mesh key={k} geometry={g}>
              <meshStandardMaterial color="#ff7a2a" emissive="#ff4a00" emissiveIntensity={1.8 * glow} roughness={0.5} />
            </mesh>
          ))}
          <pointLight position={[0, 1.8, 0]} intensity={6 * glow} color="#ff6a1a" distance={3} />
          {puffs.map((u, k) => (
            <Clay key={k} color={u < 0.15 ? "#8a8a8a" : "#d8d8d8"} position={[Math.sin(k * 2.3) * 0.3 * u, 1.7 + u * 1.5, Math.cos(k * 1.7) * 0.2 * u]} scale={0.14 + u * 0.32 * Math.min(1, (1 - u) * 4)}>
              <sphereGeometry args={[1, 20, 16]} />
            </Clay>
          ))}
        </group>
      );
    }
    case "tree":
      return (
        <group position={pos} scale={sc} rotation={[sway, 0, sway * 0.6]}>
          <Clay color="#8a5a34" position={[0, 0.3, 0]}><cylinderGeometry args={[0.07, 0.11, 0.6, 12]} /></Clay>
          <group position={[0, 0.78, 0]}><Blobs color={it.color ?? "#5fb35a"} seed={i * 11} /></group>
        </group>
      );
    case "pine":
      return (
        <group position={pos} scale={sc} rotation={[sway, 0, 0]}>
          <Clay color="#7a4e2c" position={[0, 0.18, 0]}><cylinderGeometry args={[0.07, 0.09, 0.36, 10]} /></Clay>
          {[0, 1, 2].map((k) => (
            <Clay key={k} color={it.color ?? "#3f9a5c"} position={[0, 0.45 + k * 0.32, 0]} scale={1 - k * 0.25}><coneGeometry args={[0.42, 0.55, 18]} /></Clay>
          ))}
        </group>
      );
    case "bush":
      return <group position={[pos[0], 0.5, pos[2]]} scale={sc * 0.55}><Blobs color={it.color ?? "#6cc06a"} seed={i * 5} n={4} r={0.3} spread={0.22} /></group>;
    case "flower":
      return (
        <group position={pos} scale={sc * 0.6}>
          <Clay color="#4f9a48" position={[0, 0.15, 0]}><cylinderGeometry args={[0.025, 0.025, 0.3, 6]} /></Clay>
          {[0, 1, 2, 3, 4].map((k) => (
            <Clay key={k} color={it.color ?? "#ff8fb1"} position={[Math.cos((k / 5) * 6.28) * 0.08, 0.32, Math.sin((k / 5) * 6.28) * 0.08]} scale={0.065}><sphereGeometry args={[1, 12, 10]} /></Clay>
          ))}
          <Clay color="#ffd84a" position={[0, 0.33, 0]} scale={0.05}><sphereGeometry args={[1, 12, 10]} /></Clay>
        </group>
      );
    case "house":
      return (
        <group position={pos} scale={sc} rotation={[0, -0.5, 0]}>
          <Clay color={it.color ?? "#f6e3c3"} position={[0, 0.32, 0]}><boxGeometry args={[0.8, 0.64, 0.66]} /></Clay>
          <Clay color="#e2583e" position={[0, 0.84, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1.12, 1, 0.95]}><coneGeometry args={[0.66, 0.5, 4]} /></Clay>
          <Clay color="#b5482f" position={[0.2, 0.98, 0.05]}><boxGeometry args={[0.12, 0.3, 0.12]} /></Clay>
          <Clay color="#7a4a2c" position={[0, 0.2, 0.335]}><boxGeometry args={[0.18, 0.34, 0.02]} /></Clay>
          {[-0.26, 0.26].map((x) => (
            <Clay key={x} color="#8fd3ff" emissive="#ffd27a" ei={0.25} position={[x, 0.42, 0.335]}><boxGeometry args={[0.15, 0.15, 0.02]} /></Clay>
          ))}
        </group>
      );
    case "mountain":
      return (
        <group position={pos} scale={sc}>
          <Clay color={it.color ?? "#9aa39b"} position={[0, 0.7, 0]}><coneGeometry args={[1, 1.4, 22]} /></Clay>
          <Clay color="#ffffff" position={[0, 1.18, 0]}><coneGeometry args={[0.38, 0.46, 22]} /></Clay>
        </group>
      );
    case "cloud":
      return (
        <group position={[pos[0], 2.9 + Math.sin(s.frame / 30 + i) * 0.1, pos[2]]} scale={sc * 0.9}>
          <Blobs color="#ffffff" seed={i * 17} n={5} r={0.32} spread={0.32} />
        </group>
      );
    case "lake":
      return (
        <mesh position={[pos[0], 0.425, pos[2]]} rotation={[-Math.PI / 2, 0, 0]} scale={[sc, sc * 0.75, 1]}>
          <circleGeometry args={[0.6, 36]} />
          <meshPhysicalMaterial color="#4fb0ea" roughness={0.08} clearcoat={1} metalness={0.1} />
        </mesh>
      );
    case "person": {
      const hop = Math.abs(Math.sin(s.frame / 8 + i)) * 0.06;
      return (
        <group position={[pos[0], pos[1] + hop, pos[2]]} scale={sc * 0.55}>
          <Clay color={it.color ?? "#3d7dff"} position={[0, 0.36, 0]}><capsuleGeometry args={[0.2, 0.3, 8, 16]} /></Clay>
          <Clay color="#f2c9a0" position={[0, 0.86, 0]}><sphereGeometry args={[0.2, 20, 16]} /></Clay>
          {[-0.07, 0.07].map((x) => <Clay key={x} color="#222" position={[x, 0.9, 0.18]} scale={0.025}><sphereGeometry args={[1, 8, 8]} /></Clay>)}
        </group>
      );
    }
    default:
      return <Clay color={it.color ?? "#a9a39a"} position={[pos[0], 0.52, pos[2]]} scale={[sc * 0.34, sc * 0.24, sc * 0.3]} rotation={[0, i, 0]}><dodecahedronGeometry args={[1, 1]} /></Clay>;
  }
};

/** Deterministic dressing around the given items: flowers, bushes, stepping stones. */
const dressing = (items: ClayItem[]): ClayItem[] => {
  const out: ClayItem[] = [];
  const free = (x: number, z: number) => items.every((it) => Math.hypot((it.x ?? 0) - x, (it.z ?? 0) - z) > (it.kind === "volcano" || it.kind === "mountain" ? 1.6 : 0.6));
  for (let k = 0; out.length < 14 && k < 80; k++) {
    const a = rng(k * 7 + 1) * Math.PI * 2;
    const r = 1 + rng(k * 7 + 2) * 1.75;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (!free(x, z) || out.some((o) => Math.hypot(o.x! - x, o.z! - z) < 0.35)) continue;
    const kind = rng(k * 7 + 3) < 0.55 ? "flower" : "bush";
    out.push({ kind, x, z, color: kind === "flower" ? ["#ff8fb1", "#ffd84a", "#ffffff", "#b69cff"][k % 4] : undefined });
  }
  return out;
};

export const clay: ShapeDef = {
  lights: "warm",
  lightSize: 5,
  look: { env: 0.35, ao: true, bloom: { strength: 0.45, radius: 0.4, threshold: 0.92 }, vignette: 0.7 },
  shot: ({ p, vertical }) => {
    const a = -0.55 + p * 0.8;
    const r = vertical ? 13.5 : 8;
    return { pos: [Math.sin(a) * r, vertical ? 6.6 : 4.1, Math.cos(a) * r], look: [0, vertical ? 1.5 : 1.3, 0], fov: 34 };
  },
  World: (s) => {
    const bump = useBumpNoise(5);
    const items: ClayItem[] = s.v.items ?? DEFAULT;
    const placed = items.map((it, i) => ({ ...it, x: it.x ?? (rng(i) - 0.5) * 4, z: it.z ?? (rng(i + 9) - 0.5) * 4 }));
    const extra = useMemo(() => dressing(placed), [JSON.stringify(placed)]);
    const base = interpolate(s.frame, [0, 12], [0.7, 1], { ...clamp, easing: (x) => 1 - (1 - x) ** 3 });
    const stones = useMemo(() => Array.from({ length: 7 }).map((_, k) => [-0.2 + k * 0.28, 2.2 - k * 0.05 - (k % 2) * 0.12] as [number, number]), []);
    return (
      <Bump.Provider value={bump}>
        <group scale={base}>
          {/* layered base: soil strata under a thick grass cap */}
          <Clay color="#8a5d3b" position={[0, -0.35, 0]}><cylinderGeometry args={[3.05, 2.85, 0.5, 64]} /></Clay>
          <Clay color="#b9845a" position={[0, 0.02, 0]}><cylinderGeometry args={[3.12, 3.05, 0.28, 64]} /></Clay>
          <Clay color={s.v.ground ?? "#86c96a"} position={[0, 0.27, 0]}><cylinderGeometry args={[3.12, 3.14, 0.28, 64]} /></Clay>
          <Clay color={s.v.ground ?? "#86c96a"} position={[0, 0.41, 0]} scale={[1, 0.08, 1]}><sphereGeometry args={[3.12, 64, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /></Clay>
          {stones.map(([x, z], k) => (
            <Clay key={k} color="#e9dcc4" position={[x, 0.44, z * (k % 2 ? 0.95 : 1)]} scale={[0.14, 0.03, 0.11]} rotation={[0, k, 0]}><sphereGeometry args={[1, 14, 10]} /></Clay>
          ))}
          {placed.map((it, i) => <Item key={i} it={it} i={i} s={s} />)}
          {extra.map((it, i) => <Item key={`d${i}`} it={it} i={placed.length + i} s={s} />)}
        </group>
      </Bump.Provider>
    );
  },
};
