// Size Lineup (#13): things lined up small → big on a clean studio floor with a fading grid; a
// height bar beside each and a ruler underneath; the camera trucks along and pulls back.
import { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { lathe } from "../materials";
import type { ShapeDef, ShapeProps, V3 } from "../kit";
import { easeInOut, lerp } from "../kit";

export type LineupItem = { name: string; size: number; shape?: "human" | "car" | "whale" | "tower" | "tree" | "ball" | "box" | "dog" | "bus"; color?: string; sub?: string; cue?: string };
const DEFAULT: LineupItem[] = [
  { name: "Người", size: 1.7, shape: "human", sub: "≈ 1,7 m" },
  { name: "Ô tô", size: 4.5, shape: "car", sub: "≈ 4,5 m" },
  { name: "Xe buýt", size: 12, shape: "bus", sub: "≈ 12 m" },
  { name: "Cá voi xanh", size: 27, shape: "whale", sub: "24 – 30 m" },
];

const items = (s: ShapeProps): LineupItem[] => s.v.items ?? DEFAULT;
/** footprint along x and height of each shape, as fractions of `size` */
const dims = (it: LineupItem) => {
  switch (it.shape) {
    case "human": return { w: 0.3, h: 1 };
    case "car": case "bus": return { w: 1, h: it.shape === "bus" ? 0.27 : 0.33 };
    case "whale": return { w: 1, h: 0.2 };
    case "tower": return { w: 0.22, h: 1 };
    case "dog": return { w: 1, h: 0.75 };
    default: return { w: 0.6, h: 1 };
  }
};
const layout = (list: LineupItem[]) => {
  let x = 0;
  return list.map((it, i) => {
    if (i) x += (dims(list[i - 1]).w * list[i - 1].size) / 2 + (dims(it).w * it.size) / 2 + Math.max(1, it.size * 0.18);
    return x;
  });
};
const focusAt = (list: LineupItem[], p: number) => {
  const xs = layout(list);
  const seg = Math.min(list.length - 1, p * (list.length - 0.3));
  const i = Math.floor(seg);
  const j = Math.min(list.length - 1, i + 1);
  const k = easeInOut(Math.min(1, (seg - i) * 1.5));
  return { x: lerp(xs[i], xs[j], k), s: Math.exp(lerp(Math.log(list[i].size), Math.log(list[j].size), k)) };
};

const Plastic: React.FC<{ color: string; children: React.ReactNode; position?: V3; rotation?: V3; scale?: V3 | number; geometry?: THREE.BufferGeometry }> = ({ color, children, ...rest }) => (
  <mesh {...rest}>
    {children}
    <meshPhysicalMaterial color={color} roughness={0.42} clearcoat={0.3} clearcoatRoughness={0.4} />
  </mesh>
);

const Shape: React.FC<{ it: LineupItem; frame: number }> = ({ it, frame }) => {
  const s = it.size;
  const c = it.color;
  const box = useMemo(() => new RoundedBoxGeometry(1, 1, 1, 4, 0.12), []);
  const whale = useMemo(() => lathe([[0.001, -0.5], [0.07, -0.44], [0.12, -0.3], [0.13, -0.1], [0.12, 0.15], [0.08, 0.35], [0.03, 0.47], [0.001, 0.5]], 40), []);
  switch (it.shape) {
    case "human":
      return (
        <group>
          {[-0.05, 0.05].map((x) => <Plastic key={x} color="#2d3a55" position={[x * s, s * 0.24, 0]}><capsuleGeometry args={[s * 0.045, s * 0.36, 6, 12]} /></Plastic>)}
          <Plastic color={c ?? "#3d7dff"} position={[0, s * 0.6, 0]}><capsuleGeometry args={[s * 0.11, s * 0.22, 8, 16]} /></Plastic>
          {[-0.15, 0.15].map((x) => <Plastic key={x} color={c ?? "#3d7dff"} position={[x * s, s * 0.6, 0]} rotation={[0, 0, x > 0 ? 0.12 : -0.12]}><capsuleGeometry args={[s * 0.035, s * 0.3, 6, 10]} /></Plastic>)}
          <Plastic color="#f2c9a0" position={[0, s * 0.9, 0]}><sphereGeometry args={[s * 0.09, 24, 20]} /></Plastic>
          <Plastic color="#2b211c" position={[0, s * 0.94, -s * 0.01]} scale={[1, 0.7, 1]}><sphereGeometry args={[s * 0.092, 24, 20, 0, Math.PI * 2, 0, Math.PI / 2]} /></Plastic>
        </group>
      );
    case "car":
    case "bus": {
      const bus = it.shape === "bus";
      const h = bus ? 0.25 : 0.2;
      return (
        <group>
          <Plastic color={c ?? (bus ? "#ffb020" : "#e63946")} geometry={box} position={[0, s * (0.06 + h / 2), 0]} scale={[s, s * h, s * (bus ? 0.21 : 0.42)]}>{null}</Plastic>
          {!bus ? <Plastic color={c ?? "#e63946"} geometry={box} position={[-s * 0.04, s * 0.31, 0]} scale={[s * 0.52, s * 0.14, s * 0.38]}>{null}</Plastic> : null}
          <mesh geometry={box} position={bus ? [0, s * 0.24, 0] : [-s * 0.04, s * 0.315, 0]} scale={bus ? [s * 0.92, s * 0.08, s * 0.215] : [s * 0.48, s * 0.1, s * 0.385]}>
            <meshPhysicalMaterial color="#1a2a3a" roughness={0.05} metalness={0.3} clearcoat={1} />
          </mesh>
          {[[-0.32, 1], [0.32, 1], [-0.32, -1], [0.32, -1]].map(([x, z], i) => (
            <group key={i} position={[x * s, s * 0.07, z * s * (bus ? 0.1 : 0.2)]} rotation={[Math.PI / 2, frame * 0.2, 0]}>
              <mesh><cylinderGeometry args={[s * 0.07, s * 0.07, s * 0.05, 32]} /><meshStandardMaterial color="#1b1b1e" roughness={0.8} /></mesh>
              <mesh position={[0, z > 0 ? s * 0.026 : -s * 0.026, 0]}><cylinderGeometry args={[s * 0.04, s * 0.04, s * 0.005, 24]} /><meshStandardMaterial color="#c9ccd3" metalness={1} roughness={0.25} /></mesh>
            </group>
          ))}
          {[0.5, -0.5].map((z) => <mesh key={z} position={[s * 0.5, s * 0.17, z * s * (bus ? 0.14 : 0.3)]}><sphereGeometry args={[s * 0.025, 16, 12]} /><meshStandardMaterial color="#fff6d0" emissive="#fff0b0" emissiveIntensity={1.5} /></mesh>)}
        </group>
      );
    }
    case "whale": {
      const sw = Math.sin(frame / 14) * 0.08;
      return (
        <group position={[0, s * 0.13, 0]} rotation={[0, 0, sw * 0.2]}>
          <mesh geometry={whale} rotation={[0, 0, Math.PI / 2]} scale={[s, s, s * 0.9]}>
            <meshPhysicalMaterial color={c ?? "#46628f"} roughness={0.35} clearcoat={0.7} />
          </mesh>
          <group position={[-s * 0.5, s * 0.01, 0]} rotation={[0, 0, sw]}>
            {[1, -1].map((k) => (
              <mesh key={k} position={[-s * 0.04, 0, k * s * 0.07]} rotation={[0, k * 0.5, 0]} scale={[s * 0.1, s * 0.012, s * 0.06]}><sphereGeometry args={[1, 20, 12]} /><meshPhysicalMaterial color={c ?? "#46628f"} roughness={0.35} /></mesh>
            ))}
          </group>
          {[1, -1].map((k) => (
            <mesh key={k} position={[s * 0.18, -s * 0.06, k * s * 0.11]} rotation={[0.2 * k, k * -0.6, -0.4]} scale={[s * 0.09, s * 0.01, s * 0.035]}><sphereGeometry args={[1, 20, 12]} /><meshPhysicalMaterial color={c ?? "#46628f"} roughness={0.35} /></mesh>
          ))}
          <mesh position={[s * 0.4, s * 0.04, s * 0.055]}><sphereGeometry args={[s * 0.008, 12, 10]} /><meshStandardMaterial color="#111" /></mesh>
        </group>
      );
    }
    case "tower":
      return (
        <group>
          <Plastic color={c ?? "#90a4ae"} geometry={box} position={[0, s * 0.45, 0]} scale={[s * 0.2, s * 0.9, s * 0.2]}>{null}</Plastic>
          <Plastic color={c ?? "#90a4ae"} position={[0, s * 0.95, 0]}><coneGeometry args={[s * 0.02, s * 0.1, 12]} /></Plastic>
        </group>
      );
    case "tree":
      return (
        <group>
          <Plastic color="#8b5a2b" position={[0, s * 0.2, 0]}><cylinderGeometry args={[s * 0.035, s * 0.05, s * 0.4, 12]} /></Plastic>
          {[0, 1, 2].map((k) => <Plastic key={k} color={c ?? "#3f9d5a"} position={[(k - 1) * s * 0.1, s * (0.6 + (k % 2) * 0.12), 0]}><sphereGeometry args={[s * 0.2, 24, 18]} /></Plastic>)}
        </group>
      );
    case "ball":
      return <Plastic color={c ?? "#f59e0b"} position={[0, s / 2, 0]}><sphereGeometry args={[s / 2, 48, 32]} /></Plastic>;
    default:
      return <Plastic color={c ?? "#1f6feb"} geometry={box} position={[0, s / 2, 0]} scale={[s * 0.6, s, s * 0.6]}>{null}</Plastic>;
  }
};

/** Floor grid that fades out with distance (shader), so the studio floor feels endless. */
const FadeGrid: React.FC<{ cell: number; radius: number; center: number }> = ({ cell, radius, center }) => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { cell: { value: cell }, radius: { value: radius }, cx: { value: center }, col: { value: new THREE.Color("#6f7c92") } },
        vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
        fragmentShader: `uniform float cell; uniform float radius; uniform float cx; uniform vec3 col; varying vec3 vW;
          void main(){
            vec2 g = abs(fract(vW.xz / cell - 0.5) - 0.5) / fwidth(vW.xz / cell);
            float line = 1.0 - min(min(g.x, g.y), 1.0);
            float fade = 1.0 - smoothstep(radius * 0.3, radius, length(vec2(vW.x - cx, vW.z)));
            gl_FragColor = vec4(col, line * fade * 0.45);
          }`,
      }),
    [],
  );
  mat.uniforms.cell.value = cell;
  mat.uniforms.radius.value = radius;
  mat.uniforms.cx.value = center;
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[center, 0.002, 0]} material={mat} userData={{ noShadow: true }}>
      <planeGeometry args={[radius * 2.4, radius * 2.4]} />
    </mesh>
  );
};

export const lineup: ShapeDef = {
  lights: "studio",
  lightSize: (s) => focusAt(items(s), s.p).s * 1.6 + 4,
  lightAt: (s) => [focusAt(items(s), s.p).x, 0, 0],
  look: { env: 0.28, exposure: 0.82, ao: false, bloom: { strength: 0.15, radius: 0.4, threshold: 0.95 }, vignette: 0.9, sky: ["#dfe5ee", "#b8c1cf"] },
  shot: (s) => {
    const f = focusAt(items(s), s.p);
    const d = f.s * (s.vertical ? 3.4 : 2) + 2.5;
    return { pos: [f.x + f.s * 0.35, f.s * 0.55 + 0.8, d], look: [f.x, f.s * (s.vertical ? 0.2 : 0.3), 0], fov: 38 };
  },
  World: (s) => {
    const list = items(s);
    const xs = layout(list);
    const f = focusAt(list, s.p);
    const cell = Math.pow(10, Math.floor(Math.log10(Math.max(1, f.s))));
    return (
      <group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[f.x, 0, 0]} userData={{ noShadow: true }} onUpdate={(m) => (m.receiveShadow = true)}>
          <planeGeometry args={[4000, 4000]} />
          <meshStandardMaterial color="#b8c1cf" roughness={0.8} />
        </mesh>
        <FadeGrid cell={cell} radius={f.s * 6 + 10} center={f.x} />
        {list.map((it, i) => {
          const h = dims(it).h * it.size;
          const w = dims(it).w * it.size;
          return (
            <group key={i} position={[xs[i], 0, 0]}>
              <Shape it={it} frame={s.frame} />
              {/* height bar beside the item */}
              <group position={[w / 2 + Math.max(0.15, it.size * 0.05), 0, it.size * 0.15]}>
                <mesh position={[0, h / 2, 0]} userData={{ noShadow: true }}><boxGeometry args={[it.size * 0.006 + 0.01, h, it.size * 0.006 + 0.01]} /><meshBasicMaterial color="#ff5a36" /></mesh>
                {[0, h].map((y) => <mesh key={y} position={[0, y, 0]} userData={{ noShadow: true }}><boxGeometry args={[it.size * 0.05 + 0.06, it.size * 0.006 + 0.01, it.size * 0.006 + 0.01]} /><meshBasicMaterial color="#ff5a36" /></mesh>)}
              </group>
            </group>
          );
        })}
      </group>
    );
  },
  labels: (s) => {
    const list = items(s);
    const xs = layout(list);
    return list.map((it, i) => ({ text: it.name, sub: it.sub, cue: it.cue, at: [xs[i] + (dims(it).w * it.size) / 2 + Math.max(0.15, it.size * 0.05), dims(it).h * it.size * 1.04, it.size * 0.15] as V3 }));
  },
};
