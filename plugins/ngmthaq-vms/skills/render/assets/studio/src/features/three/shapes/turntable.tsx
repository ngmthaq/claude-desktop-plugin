// Product Turntable (#21): the product turns on a glossy pedestal over a mirror floor in a dark
// studio — spotlight beams from above, an amber rim ring, a soft halo behind and callouts.
import { useMemo } from "react";
import * as THREE from "three";
import { Model } from "../model";
import { Glow, lathe, MirrorFloor } from "../materials";
import { textTexture, type ShapeDef, type V3 } from "../kit";

const DEFAULT_CALLOUTS = [
  { text: "Vòi bơm", sub: "nhấn một lần đủ dùng", at: [0, 2.5, 0] as V3 },
  { text: "200 ml", sub: "dùng 2 tháng", at: [0.55, 1.2, 0] as V3 },
];
/** half-profile of a pump bottle: [radius, y] from the base up */
const BOTTLE: [number, number][] = [[0.001, 0], [0.5, 0], [0.56, 0.06], [0.58, 0.3], [0.58, 1.45], [0.52, 1.68], [0.36, 1.84], [0.22, 1.9], [0.2, 2.0], [0.001, 2.0]];

/** a soft additive light beam (open cone) coming down from above */
const Beam: React.FC<{ position: V3; rotation?: V3; color: string; opacity?: number }> = ({ position, rotation = [0, 0, 0], color, opacity = 0.12 }) => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        uniforms: { c: { value: new THREE.Color(color) }, o: { value: opacity } },
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `uniform vec3 c; uniform float o; varying vec2 vUv; void main(){ float a = pow(vUv.y, 1.6) * o * (1.0 - abs(vUv.x - 0.5) * 0.6); gl_FragColor = vec4(c * a, a); }`,
      }),
    [color, opacity],
  );
  return (
    <mesh position={position} rotation={rotation} material={mat} userData={{ noShadow: true }}>
      <cylinderGeometry args={[0.15, 1.9, 7, 48, 1, true]} />
    </mesh>
  );
};

export const turntable: ShapeDef = {
  lights: "dark",
  dark: true,
  sideLabels: true,
  lightSize: 4,
  look: { env: 0.55, ao: true, bloom: { strength: 0.5, radius: 0.5, threshold: 2.2 }, vignette: 1.3, sky: ["#0a0a0d", "#1c1a20"] },
  shot: ({ vertical, p }) => ({ pos: [0, 2.4, vertical ? 11 : 7.6 - p * 0.6], look: [0, vertical ? 0.1 : 1.0, 0], fov: 36 }),
  World: ({ v, frame, fps }) => {
    const label = useMemo(() => textTexture([v.product ?? "NOA", v.tagline ?? "Daily Skin Wash"], { bg: "#2f5d46", fg: "#f3ead8", w: 512, h: 512 }), [v.product, v.tagline]);
    const bottle = useMemo(() => lathe(BOTTLE, 96), []);
    const rot = frame * 0.02;
    return (
      <group>
        <MirrorFloor size={60} color="#1e1e25" y={-0.4} />
        <Glow position={[0, 1.4, -3]} size={5} color="#f0b35a" opacity={0.18} />
        <Beam position={[0, 3.1, 0]} color="#fff1d6" opacity={0.16} />
        <mesh position={[0, -0.2, 0]}><cylinderGeometry args={[1.7, 1.8, 0.4, 96]} /><meshPhysicalMaterial color="#111114" metalness={0.7} roughness={0.18} clearcoat={1} clearcoatRoughness={0.05} /></mesh>
        <mesh position={[0, 0.005, 0]} rotation={[Math.PI / 2, 0, 0]} userData={{ noShadow: true }}>
          <torusGeometry args={[1.7, 0.018, 12, 128]} />
          <meshBasicMaterial color={new THREE.Color("#f0b35a").multiplyScalar(2.6)} toneMapped={false} />
        </mesh>
        <group rotation={[0, rot, 0]}>
          {v.src ? (
            <group position={[0, 1.2, 0]} scale={0.8}><Model src={v.src} clip={v.clip} frame={frame} fps={fps} /></group>
          ) : (
            <group>
              <mesh geometry={bottle}><meshPhysicalMaterial color={v.color ?? "#f3ead8"} roughness={0.3} clearcoat={0.8} clearcoatRoughness={0.18} /></mesh>
              <mesh position={[0, 0.9, 0]}><cylinderGeometry args={[0.586, 0.586, 0.9, 96, 1, true]} /><meshPhysicalMaterial map={label} roughness={0.45} clearcoat={0.5} /></mesh>
              <mesh position={[0, 2.1, 0]}><cylinderGeometry args={[0.26, 0.28, 0.22, 48]} /><meshPhysicalMaterial color="#141416" roughness={0.25} clearcoat={1} /></mesh>
              <mesh position={[0, 2.33, 0]}><cylinderGeometry args={[0.06, 0.06, 0.26, 24]} /><meshPhysicalMaterial color="#141416" roughness={0.25} /></mesh>
              <mesh position={[0, 2.48, 0]}><cylinderGeometry args={[0.13, 0.13, 0.08, 32]} /><meshPhysicalMaterial color="#141416" roughness={0.25} clearcoat={1} /></mesh>
              <mesh position={[0.2, 2.5, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.035, 0.045, 0.32, 16]} /><meshPhysicalMaterial color="#141416" roughness={0.25} /></mesh>
              <mesh position={[0, 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.5, 0.56, 64]} /><meshStandardMaterial color="#c9a66b" metalness={1} roughness={0.25} /></mesh>
            </group>
          )}
        </group>
      </group>
    );
  },
  labels: ({ v }) => (v.callouts ?? DEFAULT_CALLOUTS).map((c: { text: string; sub?: string; at: V3; cue?: string }) => c),
};
