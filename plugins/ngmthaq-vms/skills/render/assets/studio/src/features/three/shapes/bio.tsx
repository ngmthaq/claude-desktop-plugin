// Bio Glow (#09): inside a blood vessel. Biconcave red cells tumble toward the camera through a
// veined, wet tunnel, toward a warm glow; a few white cells and platelets, drifting particles.
import { useMemo } from "react";
import * as THREE from "three";
import { rng } from "../../../shared/lib/kit";
import { fbm, Glow, lathe, paintTexture } from "../materials";
import type { ShapeDef } from "../kit";

const LEN = 44;

export const bio: ShapeDef = {
  lights: "none",
  dark: true,
  fog: ["#1e0204", 5, 28],
  look: { env: 0.25, exposure: 0.75, bloom: { strength: 0.55, radius: 0.6, threshold: 0.82 }, vignette: 1.5, grain: 0.03, sky: ["#1a0204", "#2a0306"] },
  shot: ({ frame }) => ({ pos: [Math.sin(frame / 60) * 0.35, Math.cos(frame / 70) * 0.25, 6], look: [Math.sin(frame / 90) * 0.4, 0, -12], fov: 58 }),
  World: ({ frame, v }) => {
    const n = v.count ?? 54;
    const speed = v.speed ?? 0.11;
    // red blood cell: a disc with a dimple on both faces
    const rbc = useMemo(() => {
      const g = lathe([[0.001, 0.09], [0.2, 0.12], [0.42, 0.22], [0.56, 0.18], [0.62, 0], [0.56, -0.18], [0.42, -0.22], [0.2, -0.12], [0.001, -0.09]], 48, 80);
      return g;
    }, []);
    const wall = useMemo(
      () =>
        paintTexture(512, 512, (u, w) => {
          const n1 = fbm(u * 8, w * 16, 5, 8);
          const vein = Math.pow(1 - Math.abs(fbm(u * 4 + 3, w * 10, 4, 4) - 0.5) * 2, 18);
          const r = 110 + n1 * 90 + vein * 80;
          return [Math.min(255, r), 20 + n1 * 25, 28 + n1 * 20 + vein * 30];
        }),
      [],
    );
    wall.repeat.set(2, 3);
    const dust = useMemo(() => {
      const p = new Float32Array(400 * 3);
      for (let i = 0; i < 400; i++) p.set([(rng(i) - 0.5) * 7, (rng(i + 400) - 0.5) * 7, -rng(i + 800) * LEN + 6], i * 3);
      return p;
    }, []);
    return (
      <group>
        <ambientLight intensity={0.12} color="#ff9090" />
        <pointLight position={[0, 2.2, 4]} intensity={22} color="#ffd8d0" distance={14} />
        <pointLight position={[0, -1, -16]} intensity={80} color="#ff3a2a" distance={36} />
        <spotLight position={[0, 0, 7]} angle={0.7} penumbra={1} intensity={18} color="#ffe6e0" target-position={[0, 0, -10]} />
        {/* the vessel wall */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -LEN / 2 + 6]} userData={{ noShadow: true }}>
          <cylinderGeometry args={[4.4, 4.4, LEN + 20, 64, 1, true]} />
          <meshPhysicalMaterial map={wall} bumpMap={wall} bumpScale={3} color="#ffb0a8" side={THREE.BackSide} roughness={0.35} clearcoat={1} clearcoatRoughness={0.25} emissive="#1a0204" />
        </mesh>
        <Glow position={[0, 0, -30]} size={22} color="#ff5a3a" opacity={0.3} />
        {Array.from({ length: n }).map((_, i) => {
          const r = 0.5 + rng(i) * 3;
          const a = rng(i + 50) * Math.PI * 2;
          const z = ((rng(i + 100) * LEN + frame * speed * (0.7 + rng(i + 7) * 0.6)) % LEN) - LEN + 7;
          const kind = i % 13 === 0 ? "white" : i % 7 === 0 ? "platelet" : "red";
          const rot: [number, number, number] = [frame * 0.012 * (1 + rng(i + 3)) + i, frame * 0.01 + i * 2, rng(i + 5) * 3];
          return (
            <group key={i} position={[Math.cos(a) * r, Math.sin(a) * r, z]} rotation={rot}>
              {kind === "red" ? (
                <mesh geometry={rbc} scale={0.95 + rng(i + 9) * 0.2} userData={{ noShadow: true }}>
                  <meshPhysicalMaterial color="#c4101c" roughness={0.32} clearcoat={0.8} clearcoatRoughness={0.3} sheen={1} sheenColor="#ff6a6a" sheenRoughness={0.4} emissive="#4a0006" />
                </mesh>
              ) : kind === "white" ? (
                <mesh scale={0.55} userData={{ noShadow: true }}>
                  <icosahedronGeometry args={[1, 4]} />
                  <meshPhysicalMaterial color="#f3e9e6" roughness={0.5} sheen={1} sheenColor="#ffffff" transmission={0.25} thickness={1} emissive="#2a1414" />
                </mesh>
              ) : (
                <mesh scale={[0.18, 0.07, 0.14]} userData={{ noShadow: true }}>
                  <sphereGeometry args={[1, 16, 12]} />
                  <meshStandardMaterial color="#e8b04a" roughness={0.4} emissive="#4a2a00" />
                </mesh>
              )}
            </group>
          );
        })}
        <points position={[0, 0, (frame * speed * 0.6) % 6]} userData={{ noShadow: true }}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[dust, 3]} />
          </bufferGeometry>
          <pointsMaterial color="#ffb4a0" size={0.05} transparent opacity={0.7} depthWrite={false} blending={THREE.AdditiveBlending} />
        </points>
      </group>
    );
  },
};
