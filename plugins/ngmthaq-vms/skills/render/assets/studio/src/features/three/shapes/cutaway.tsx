// Iso Cutaway (#16): an isometric doll-house cutaway — floors of furnished rooms (two walls with
// windows, plank floors, warm lamps, people at work), a tiled roof, a little garden around it.
import { useMemo } from "react";
import * as THREE from "three";
import { spring } from "remotion";
import { rng } from "../../../shared/lib/kit";
import { fbm, Glow, paintTexture } from "../materials";
import type { ShapeDef, ShapeProps, V3 } from "../kit";

type Room = "kitchen" | "bakery" | "shop" | "office" | "living" | "bedroom" | "storage";
type Floor = { label: string; color?: string; sub?: string; cue?: string; room?: Room };
const FH = 1.15;
const S = 3;
const floors = (s: ShapeProps): Floor[] =>
  (s.v.floors ?? [{ label: "Nhập bột", sub: "5:00", color: "#f6d5a8", room: "storage" }, { label: "Nướng", sub: "7:00", color: "#f4b183", room: "bakery" }, { label: "Bán hàng", sub: "10:00", color: "#bfe3e0", room: "shop" }]).slice(0, 5);

const Mat: React.FC<{ c: string; r?: number; e?: string; ei?: number }> = ({ c, r = 0.75, e, ei = 0 }) => <meshStandardMaterial color={c} roughness={r} emissive={e ?? "#000"} emissiveIntensity={ei} />;
const Box: React.FC<{ p: V3; s: V3; c: string; r?: number; e?: string; ei?: number }> = ({ p, s, c, r, e, ei }) => (
  <mesh position={p}><boxGeometry args={s} /><Mat c={c} r={r} e={e} ei={ei} /></mesh>
);

const Person: React.FC<{ p: V3; c: string; frame: number; i: number }> = ({ p, c, frame, i }) => {
  const bob = Math.abs(Math.sin(frame / 9 + i)) * 0.02;
  return (
    <group position={[p[0], p[1] + bob, p[2]]} rotation={[0, Math.sin(frame / 30 + i) * 0.6, 0]}>
      <mesh position={[0, 0.2, 0]}><capsuleGeometry args={[0.075, 0.18, 6, 12]} /><Mat c={c} /></mesh>
      <mesh position={[0, 0.42, 0]}><sphereGeometry args={[0.075, 16, 12]} /><Mat c="#f1c7a1" /></mesh>
      <mesh position={[0, 0.48, -0.01]} scale={[1, 0.55, 1]}><sphereGeometry args={[0.078, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><Mat c="#3a2a22" /></mesh>
    </group>
  );
};

/** furniture per room type, inside a 3×3 room whose back walls are at x = −1.5 and z = −1.5 */
const Furniture: React.FC<{ room: Room; frame: number; i: number }> = ({ room, frame, i }) => {
  const flick = 0.8 + Math.sin(frame / 4 + i) * 0.2;
  switch (room) {
    case "bakery":
      return (
        <>
          <Box p={[-1.05, 0.38, -0.6]} s={[0.7, 0.66, 0.9]} c="#5f6670" r={0.4} />
          <Box p={[-0.72, 0.42, -0.6]} s={[0.02, 0.32, 0.55]} c="#ff8a3a" e="#ff6a1a" ei={2.4 * flick} />
          <Glow position={[-0.6, 0.42, -0.6]} size={0.9} color="#ff7a2a" opacity={0.5 * flick} />
          <Box p={[0.2, 0.32, -1.1]} s={[1.6, 0.52, 0.5]} c="#c99a6a" />
          {[0, 1, 2, 3].map((k) => <mesh key={k} position={[-0.3 + k * 0.32, 0.62, -1.1]} scale={[1, 0.6, 1]}><sphereGeometry args={[0.1, 16, 12]} /><Mat c="#d99a4e" r={0.6} /></mesh>)}
          <Box p={[0.6, 0.3, 0.4]} s={[0.9, 0.04, 0.6]} c="#e7d3b0" />
        </>
      );
    case "shop":
      return (
        <>
          <Box p={[0, 0.3, 0.45]} s={[1.8, 0.56, 0.45]} c="#ffffff" r={0.3} />
          <mesh position={[0, 0.62, 0.45]}><boxGeometry args={[1.7, 0.1, 0.4]} /><meshPhysicalMaterial color="#e6f4ff" transmission={0.9} roughness={0.05} thickness={0.1} /></mesh>
          {[0, 1, 2, 3, 4].map((k) => <mesh key={k} position={[-0.7 + k * 0.35, 0.47, 0.45]}><cylinderGeometry args={[0.09, 0.07, 0.06, 18]} /><Mat c={["#e8a25a", "#f5d08a", "#c96f3b", "#ffb6c8", "#d9a066"][k]} r={0.6} /></mesh>)}
          {[0, 1, 2].map((k) => <Box key={k} p={[-1.32, 0.35 + k * 0.32, -0.4]} s={[0.3, 0.04, 1.6]} c="#9a6a44" />)}
          <Box p={[-1.32, 0.12, -0.4]} s={[0.3, 0.24, 1.6]} c="#7a5236" />
        </>
      );
    case "office":
      return (
        <>
          {[[-0.5, -0.8], [0.6, -0.8]].map(([x, z], k) => (
            <group key={k}>
              <Box p={[x, 0.36, z]} s={[0.8, 0.04, 0.45]} c="#f2f2f2" r={0.4} />
              <Box p={[x, 0.55, z - 0.12]} s={[0.4, 0.26, 0.02]} c="#1d2333" e="#6fb3ff" ei={0.8} />
            </group>
          ))}
          <mesh position={[1.1, 0.25, 0.9]}><cylinderGeometry args={[0.16, 0.12, 0.3, 16]} /><Mat c="#c96f3b" /></mesh>
          <mesh position={[1.1, 0.55, 0.9]}><sphereGeometry args={[0.25, 16, 12]} /><Mat c="#4f9a48" /></mesh>
        </>
      );
    case "bedroom":
      return (
        <>
          <Box p={[-0.6, 0.18, -0.6]} s={[1.1, 0.24, 1.5]} c="#ffffff" />
          <Box p={[-0.6, 0.32, -0.2]} s={[1.0, 0.06, 0.8]} c="#7fb7e8" />
          <Box p={[-0.6, 0.36, -1.15]} s={[0.6, 0.12, 0.3]} c="#f6f0e6" />
          <Box p={[0.9, 0.2, -1.2]} s={[0.4, 0.36, 0.4]} c="#c99a6a" />
        </>
      );
    case "living":
      return (
        <>
          <Box p={[-0.9, 0.2, -0.2]} s={[0.5, 0.3, 1.4]} c="#e76f51" />
          <Box p={[-1.15, 0.42, -0.2]} s={[0.12, 0.3, 1.4]} c="#d05e43" />
          <Box p={[0.1, 0.16, -0.2]} s={[0.6, 0.04, 0.6]} c="#9a6a44" />
          <Box p={[0.1, 0.6, -1.45]} s={[1.0, 0.56, 0.03]} c="#1d2333" e="#9bd0ff" ei={0.6} />
        </>
      );
    default:
      return (
        <>
          {[0, 1, 2, 3].map((k) => <Box key={k} p={[-1 + (k % 2) * 0.55, 0.18 + Math.floor(k / 2) * 0.34, -1 + rng(k) * 0.2]} s={[0.5, 0.32, 0.5]} c={["#d9b38c", "#c99a6a", "#e8c89a", "#b98a5a"][k]} />)}
          {[0, 1].map((k) => <mesh key={k} position={[0.6 + k * 0.4, 0.2, -1.1]}><cylinderGeometry args={[0.16, 0.16, 0.4, 18]} /><Mat c="#f4efe6" /></mesh>)}
          <Box p={[0.5, 0.3, 0.3]} s={[1.0, 0.04, 0.6]} c="#c99a6a" />
        </>
      );
  }
};

export const cutaway: ShapeDef = {
  lights: "warm",
  lightSize: 7,
  sideLabels: true,
  look: { env: 0.2, exposure: 0.78, ao: true, bloom: { strength: 0.35, radius: 0.45, threshold: 0.9 }, vignette: 0.9, sky: ["#fff4e4", "#f3dcc0"] },
  shot: (s) => {
    const n = floors(s).length;
    const d = s.vertical ? 24 + n * 2.4 : 17 + n * 1.2;
    const a = Math.PI / 4 + Math.sin(s.frame / 90) * 0.06;
    return { pos: [Math.sin(a) * d * 0.88, d * 0.6, Math.cos(a) * d * 0.88], look: [0, (n * FH) / 2 - (s.vertical ? 1.6 : 0.2), 0], fov: 22 };
  },
  World: (s) => {
    const list = floors(s);
    const plank = useMemo(() => paintTexture(256, 256, (u, v) => {
      const row = Math.floor(v * 8);
      const n = fbm(u * 2 + row * 3.1, v * 40, 3, 64) * 0.25 + (rng(row) * 0.15);
      const seam = (v * 8) % 1 < 0.04 ? 0.6 : 1;
      return [(200 - n * 90) * seam, (160 - n * 80) * seam, (115 - n * 60) * seam];
    }), []);
    const wall = useMemo(() => {
      const g = new THREE.Shape();
      g.moveTo(-S / 2, 0); g.lineTo(S / 2, 0); g.lineTo(S / 2, FH); g.lineTo(-S / 2, FH); g.lineTo(-S / 2, 0);
      for (const x of [-0.75, 0.75]) {
        const h = new THREE.Path();
        h.moveTo(x - 0.28, 0.42); h.lineTo(x + 0.28, 0.42); h.lineTo(x + 0.28, 0.88); h.lineTo(x - 0.28, 0.88); h.lineTo(x - 0.28, 0.42);
        g.holes.push(h);
      }
      return new THREE.ExtrudeGeometry(g, { depth: 0.1, bevelEnabled: false });
    }, []);
    const trees = useMemo(() => [[2.6, 1.4], [-2.4, 2.5], [2.4, -1.9], [1.6, 2.6]] as [number, number][], []);
    return (
      <group>
        {/* garden base */}
        <mesh position={[0, -0.16, 0]}><boxGeometry args={[6.2, 0.3, 6.2]} /><Mat c="#86bd5e" /></mesh>
        <mesh position={[0, -0.42, 0]}><boxGeometry args={[6.2, 0.22, 6.2]} /><Mat c="#8a5d3b" /></mesh>
        {Array.from({ length: 6 }).map((_, k) => <mesh key={k} position={[0.6 + (k % 2) * 0.12, 0.0, 1.8 + k * 0.22]} scale={[0.22, 0.02, 0.14]}><sphereGeometry args={[1, 12, 8]} /><Mat c="#e9dcc4" /></mesh>)}
        {trees.map(([x, z], k) => (
          <group key={k} position={[x, 0, z]} scale={0.8 + rng(k) * 0.4}>
            <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.06, 0.09, 0.6, 8]} /><Mat c="#7a5232" /></mesh>
            {[0, 1, 2].map((j) => <mesh key={j} position={[(j - 1) * 0.16, 0.78 + (j % 2) * 0.14, 0]}><sphereGeometry args={[0.3, 18, 14]} /><Mat c={k % 2 ? "#5fae52" : "#4f9a48"} /></mesh>)}
          </group>
        ))}
        {list.map((f, i) => {
          const pop = spring({ frame: s.frame - 4 - i * 8, fps: s.fps, config: { damping: 12 } });
          const wc = f.color ?? "#f6e7c8";
          return (
            <group key={i} position={[0, i * FH + (1 - pop) * 3, 0]} scale={[1, Math.max(0.01, pop), 1]}>
              <mesh position={[0, 0.04, 0]}><boxGeometry args={[S, 0.08, S]} /><meshStandardMaterial map={plank} roughness={0.7} /></mesh>
              {/* back walls with windows */}
              <mesh geometry={wall} position={[0, 0.08, -S / 2]}><Mat c={wc} /></mesh>
              <mesh geometry={wall} position={[-S / 2, 0.08, 0]} rotation={[0, Math.PI / 2, 0]}><Mat c={wc} /></mesh>
              {/* outer slab edge + floor trim */}
              <mesh position={[0, -0.02, 0]}><boxGeometry args={[S + 0.1, 0.06, S + 0.1]} /><Mat c="#e8dfd0" /></mesh>
              <group position={[0, 0.08, 0]}>
                <Furniture room={f.room ?? (["storage", "bakery", "shop", "office", "living"] as Room[])[i % 5]} frame={s.frame} i={i} />
              </group>
              {/* a warm lamp hanging from the ceiling */}
              <mesh position={[0.3, FH - 0.12, 0.1]}><coneGeometry args={[0.14, 0.12, 18, 1, true]} /><meshStandardMaterial color="#2b2b2e" side={THREE.DoubleSide} /></mesh>
              <mesh position={[0.3, FH - 0.18, 0.1]}><sphereGeometry args={[0.05, 12, 10]} /><meshBasicMaterial color="#fff2c8" toneMapped={false} /></mesh>
              <pointLight position={[0.3, FH - 0.3, 0.1]} intensity={1.1} color="#ffd9a0" distance={2.4} />
              <Person p={[0.55, 0.08, 0.6]} c={["#e76f51", "#2a9d8f", "#3d7dff", "#e9c46a", "#264653"][i % 5]} frame={s.frame} i={i} />
            </group>
          );
        })}
        {/* roof: a thin slab + gabled tiles */}
        <group position={[0, list.length * FH + 0.08, 0]}>
          <mesh><boxGeometry args={[S + 0.2, 0.08, S + 0.2]} /><Mat c="#e8dfd0" /></mesh>
          {/* roof garden: a parapet on the two back edges, a water tank and potted plants */}
          <mesh position={[0, 0.16, -S / 2 - 0.05]}><boxGeometry args={[S + 0.2, 0.24, 0.1]} /><Mat c="#c8553d" /></mesh>
          <mesh position={[-S / 2 - 0.05, 0.16, 0]}><boxGeometry args={[0.1, 0.24, S + 0.2]} /><Mat c="#c8553d" /></mesh>
          <mesh position={[-0.9, 0.3, -0.9]}><cylinderGeometry args={[0.3, 0.3, 0.5, 24]} /><Mat c="#dfe6ee" r={0.4} /></mesh>
          {[[0.6, -1], [1.1, -0.4], [0.2, 0.9]].map(([x, z], k) => (
            <group key={k} position={[x, 0.04, z]}>
              <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.13, 0.1, 0.2, 16]} /><Mat c="#c96f3b" /></mesh>
              <mesh position={[0, 0.32, 0]}><sphereGeometry args={[0.2, 16, 12]} /><Mat c="#4f9a48" /></mesh>
            </group>
          ))}
        </group>
      </group>
    );
  },
  labels: (s) => floors(s).map((f, i) => ({ text: f.label, sub: f.sub, cue: f.cue, at: [S / 2, i * FH + 0.55, S / 2] as V3 })),
};
