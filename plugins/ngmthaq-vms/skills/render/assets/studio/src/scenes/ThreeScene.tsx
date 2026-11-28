import { ThreeCanvas } from "@remotion/three";
import { useMemo } from "react";
import * as THREE from "three";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneShell } from "../components/SceneShell";
import { useEnter } from "../lib/anim";
import { useLayout, useTheme } from "../theme";

export type ThreeVisual = {
  heading?: string;
  /** cube | sphere | torus | network | stack */
  shape?: "cube" | "sphere" | "torus" | "network" | "stack";
  /** labels for "stack" layers (bottom → top) */
  layers?: string[];
  caption?: string;
};

const Network: React.FC<{ color: string; progress: number }> = ({ color, progress }) => {
  const { points, lines } = useMemo(() => {
    const rng = (i: number) => {
      const x = Math.sin(i * 12.9898) * 43758.5453;
      return x - Math.floor(x);
    };
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < 40; i++) {
      const u = rng(i) * Math.PI * 2;
      const v = Math.acos(2 * rng(i + 100) - 1);
      pts.push(new THREE.Vector3(Math.sin(v) * Math.cos(u), Math.sin(v) * Math.sin(u), Math.cos(v)).multiplyScalar(1.6));
    }
    const segs: number[] = [];
    pts.forEach((a, i) =>
      pts.forEach((b, j) => {
        if (j > i && a.distanceTo(b) < 0.95) segs.push(a.x, a.y, a.z, b.x, b.y, b.z);
      }),
    );
    return { points: pts, lines: new Float32Array(segs) };
  }, []);
  return (
    <group>
      {points.map((p, i) => (
        <mesh key={i} position={p} scale={progress}>
          <sphereGeometry args={[0.07, 12, 12]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} />
        </mesh>
      ))}
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[lines, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color={color} transparent opacity={0.35 * progress} />
      </lineSegments>
    </group>
  );
};

const Stack: React.FC<{ n: number; colors: string[]; frame: number }> = ({ n, colors, frame }) => (
  <group position={[0, -((n - 1) * 0.55) / 2, 0]}>
    {Array.from({ length: n }).map((_, i) => {
      const drop = interpolate(frame, [8 + i * 10, 22 + i * 10], [3, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      return (
        <mesh key={i} position={[0, i * 0.55 + drop, 0]} visible={drop < 2.9}>
          <boxGeometry args={[2.4, 0.42, 1.6]} />
          <meshStandardMaterial color={colors[i % colors.length]} roughness={0.35} />
        </mesh>
      );
    })}
  </group>
);

export const ThreeScene: React.FC<{ visual: ThreeVisual }> = ({ visual }) => {
  const t = useTheme();
  const STACK_COLORS = [t.accent, t.accent2, "#7c5cff", "#2ec4b6"];
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const enter = useEnter(0, 18);
  const shape = visual.shape ?? "cube";
  const rot = (frame / fps) * 0.6;
  const W = Math.round(L.width - L.padX * 2);
  const H = Math.round(L.height - L.padTop - L.padBottom - (visual.heading ? L.unit * 16 : 0) - (visual.caption ? L.unit * 8 : 0) - (shape === "stack" && (visual.layers ?? []).length ? L.unit * (L.vertical ? 14 : 7) : 0));
  const layers = visual.layers ?? [];

  return (
    <SceneShell heading={visual.heading}>
      <div style={{ position: "relative", width: W, height: H }}>
        <ThreeCanvas width={W} height={H} camera={{ position: [0, 0.6, 5.2], fov: 45 }}>
          <ambientLight intensity={0.6} />
          <directionalLight position={[3, 4, 5]} intensity={1.4} />
          <pointLight position={[-4, -2, 2]} intensity={20} color={t.accent2} />
          <group rotation={[0.35, rot, 0]} scale={enter}>
            {shape === "cube" && (
              <mesh>
                <boxGeometry args={[1.8, 1.8, 1.8]} />
                <meshStandardMaterial color={t.accent} roughness={0.3} metalness={0.2} />
              </mesh>
            )}
            {shape === "sphere" && (
              <mesh>
                <icosahedronGeometry args={[1.5, 1]} />
                <meshStandardMaterial color={t.accent} wireframe />
              </mesh>
            )}
            {shape === "torus" && (
              <mesh>
                <torusKnotGeometry args={[1, 0.32, 160, 24]} />
                <meshStandardMaterial color={t.accent} roughness={0.25} metalness={0.4} />
              </mesh>
            )}
            {shape === "network" && <Network color={t.accent} progress={enter} />}
            {shape === "stack" && <Stack n={Math.max(layers.length, 3)} colors={STACK_COLORS} frame={frame} />}
          </group>
        </ThreeCanvas>
      </div>
      {shape === "stack" && layers.length ? (
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: L.unit * 2 }}>
          {[...layers].reverse().map((l, ri) => {
            const i = layers.length - 1 - ri;
            const o = interpolate(frame, [20 + i * 10, 28 + i * 10], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return (
              <div key={i} style={{ opacity: o, display: "flex", alignItems: "center", gap: L.unit, fontSize: L.unit * 3.6, fontWeight: 600 }}>
                <div style={{ width: L.unit * 2.4, height: L.unit * 2.4, borderRadius: L.unit * 0.5, background: STACK_COLORS[i % STACK_COLORS.length] }} />
                {l}
              </div>
            );
          })}
        </div>
      ) : null}
      {visual.caption ? (
        <div style={{ textAlign: "center", fontSize: L.unit * 4.4, color: t.muted }}>{visual.caption}</div>
      ) : null}
    </SceneShell>
  );
};
