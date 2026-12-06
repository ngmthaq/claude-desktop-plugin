import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { mesh as topoMesh } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import world from "world-atlas/countries-110m.json";
import { cancelRender, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneShell } from "../components/SceneShell";
import { useEnter } from "../lib/anim";
import { nearVietnam, VN_ISLANDS } from "../lib/vnIslands";
import { useLayout, useTheme } from "../theme";

export type ThreeVisual = {
  heading?: string;
  /** cube | sphere | torus | network | stack | globe | orbit | model */
  shape?: "cube" | "sphere" | "torus" | "network" | "stack" | "globe" | "orbit" | "model";
  /** labels for "stack" layers (bottom → top) */
  layers?: string[];
  caption?: string;
  /** spin (default: object turns slowly) | orbit (camera circles) | dolly (camera moves in) | flyby (camera slides past) | static */
  camera?: "spin" | "orbit" | "dolly" | "flyby" | "static";
  /** globe: places to mark; the globe turns to face the first one */
  pins?: { lat: number; lon: number; label?: string }[];
  /** orbit: bodies circling the centre */
  bodies?: { size?: number; distance?: number; speed?: number; color?: string }[];
  /** model: .glb/.gltf file under public/ (e.g. "models/fox.glb") */
  src?: string;
  /** model: animation clip name to play (default: the first clip, if any) */
  clip?: string;
  /** model: start rotation in degrees around the vertical axis */
  rotateY?: number;
};

const rng = (i: number) => {
  const x = Math.sin(i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---- shapes ----------------------------------------------------------------------------------

const Network: React.FC<{ color: string; progress: number }> = ({ color, progress }) => {
  const { points, lines } = useMemo(() => {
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
      const drop = interpolate(frame, [8 + i * 10, 22 + i * 10], [3, 0], clamp);
      return (
        <mesh key={i} position={[0, i * 0.55 + drop, 0]} visible={drop < 2.9}>
          <boxGeometry args={[2.4, 0.42, 1.6]} />
          <meshStandardMaterial color={colors[i % colors.length]} roughness={0.35} />
        </mesh>
      );
    })}
  </group>
);

/** lon/lat (degrees) → point on a sphere; lon 0 faces the camera (+z). */
const onSphere = (lon: number, lat: number, r: number) => {
  const la = (lat * Math.PI) / 180;
  const lo = (lon * Math.PI) / 180;
  return new THREE.Vector3(r * Math.cos(la) * Math.sin(lo), r * Math.sin(la), r * Math.cos(la) * Math.cos(lo));
};

const Globe: React.FC<{ color: string; accent: string; pins: NonNullable<ThreeVisual["pins"]>; frame: number; fps: number; dur: number }> = ({
  color, accent, pins, frame, fps, dur,
}) => {
  const R = 1.6;
  const borders = useMemo(() => {
    const topo = world as unknown as Topology<{ countries: GeometryCollection }>;
    const m = topoMesh(topo, topo.objects.countries);
    const segs: number[] = [];
    for (const line of m.coordinates) {
      for (let i = 1; i < line.length; i++) {
        const a = onSphere(line[i - 1][0], line[i - 1][1], R * 1.002);
        const b = onSphere(line[i][0], line[i][1], R * 1.002);
        segs.push(a.x, a.y, a.z, b.x, b.y, b.z);
      }
    }
    return new Float32Array(segs);
  }, []);
  const grid = useMemo(() => {
    const segs: number[] = [];
    const push = (a: THREE.Vector3, b: THREE.Vector3) => segs.push(a.x, a.y, a.z, b.x, b.y, b.z);
    for (let lon = -180; lon < 180; lon += 30) for (let lat = -80; lat < 80; lat += 5) push(onSphere(lon, lat, R), onSphere(lon, lat + 5, R));
    for (let lat = -60; lat <= 60; lat += 30) for (let lon = -180; lon < 180; lon += 5) push(onSphere(lon, lat, R), onSphere(lon + 5, lat, R));
    return new Float32Array(segs);
  }, []);
  // spin, then settle on the first pin in the first ~45% of the scene
  const target = pins[0];
  const settle = interpolate(frame, [0, dur * 0.45], [0, 1], { ...clamp, easing: (x) => 1 - (1 - x) ** 3 });
  const spin = (frame / fps) * 0.5;
  const rotY = target ? interpolate(settle, [0, 1], [-Math.PI * 1.2, (-target.lon * Math.PI) / 180]) : spin;
  const rotX = target ? interpolate(settle, [0, 1], [0.2, (target.lat * Math.PI) / 180]) : 0.25;
  return (
    <group rotation={[rotX, 0, 0]}>
      <group rotation={[0, rotY, 0]}>
        <mesh>
          <sphereGeometry args={[R, 64, 64]} />
          <meshStandardMaterial color={color} roughness={0.6} metalness={0.1} transparent opacity={0.92} />
        </mesh>
        <lineSegments>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[grid, 3]} />
          </bufferGeometry>
          <lineBasicMaterial color="#ffffff" transparent opacity={0.12} />
        </lineSegments>
        <lineSegments>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[borders, 3]} />
          </bufferGeometry>
          <lineBasicMaterial color="#ffffff" transparent opacity={0.75} />
        </lineSegments>
        {/* Hoàng Sa and Trường Sa: always on the globe as part of Việt Nam */}
        {VN_ISLANDS.flatMap((g) => g.pts).map(([lon, lat], j) => (
          <mesh key={`vn${j}`} position={onSphere(lon, lat, R * 1.004)}>
            <sphereGeometry args={[pins.some((p) => nearVietnam(p.lon, p.lat)) ? 0.018 : 0.012, 8, 8]} />
            <meshBasicMaterial color={pins.some((p) => nearVietnam(p.lon, p.lat)) ? accent : "#ffffff"} />
          </mesh>
        ))}
        {pins.map((p, i) => {
          const pos = onSphere(p.lon, p.lat, R * 1.01);
          const pop = interpolate(frame, [dur * 0.45 + i * 8, dur * 0.45 + i * 8 + 10], [0, 1], clamp);
          return (
            <group key={i} position={pos} scale={pop}>
              <mesh>
                <sphereGeometry args={[0.06, 16, 16]} />
                <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1} />
              </mesh>
              <mesh scale={1 + ((frame * 0.05) % 1) * 2}>
                <sphereGeometry args={[0.06, 16, 16]} />
                <meshBasicMaterial color={accent} transparent opacity={0.5 * (1 - ((frame * 0.05) % 1))} />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
};

const Orbit: React.FC<{ bodies: NonNullable<ThreeVisual["bodies"]>; accent: string; accent2: string; frame: number; fps: number; progress: number }> = ({
  bodies, accent, accent2, frame, fps, progress,
}) => {
  const list = bodies.length ? bodies : [{ distance: 1.3 }, { distance: 2.0, size: 0.16 }, { distance: 2.7, size: 0.11 }];
  const palette = [accent, "#2ec4b6", "#ff6b8b", "#7c5cff", "#9ad14b"];
  return (
    <group rotation={[0.45, 0, 0]} scale={progress}>
      <mesh>
        <sphereGeometry args={[0.45, 48, 48]} />
        <meshStandardMaterial color={accent2} emissive={accent2} emissiveIntensity={0.9} />
      </mesh>
      {list.map((b, i) => {
        const d = b.distance ?? 1.2 + i * 0.7;
        const speed = b.speed ?? 1.2 / Math.sqrt(d);
        const a = (frame / fps) * speed + i * 2.1;
        return (
          <group key={i}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[d, 0.006, 8, 128]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.25} />
            </mesh>
            <mesh position={[Math.cos(a) * d, 0, Math.sin(a) * d]}>
              <sphereGeometry args={[b.size ?? 0.13, 32, 32]} />
              <meshStandardMaterial color={b.color ?? palette[i % palette.length]} roughness={0.4} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/** Load a glTF once per render, blocking the frame until it's loaded AND drawn. */
const useGltf = (src: string) => {
  const [gltf, setGltf] = useState<GLTF | null>(null);
  const [handle] = useState(() => delayRender(`Loading 3D model ${src}`));
  useEffect(() => {
    const url = /^https?:/.test(src) ? src : staticFile(src.replace(/^\/+/, ""));
    new GLTFLoader().load(
      url,
      (g) => setGltf(g),
      undefined,
      (err) => cancelRender(new Error(`Could not load 3D model ${src}: ${String((err as Error)?.message ?? err)}`)),
    );
  }, [src]);
  return { gltf, handle };
};

const Model: React.FC<{ src: string; clip?: string; frame: number; fps: number; rotateY?: number }> = ({ src, clip, frame, fps, rotateY = 0 }) => {
  const { gltf, handle } = useGltf(src);
  const advance = useThree((s) => s.advance);
  const fitted = useMemo(() => {
    if (!gltf) return null;
    const obj = gltf.scene;
    // skinned meshes are culled by their bind-pose bounds — keep everything drawn
    obj.traverse((o) => {
      o.frustumCulled = false;
    });
    obj.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(obj);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const s = 3 / Math.max(size.x, size.y, size.z, 1e-6);
    const mixer = gltf.animations.length ? new THREE.AnimationMixer(obj) : null;
    const anim = mixer ? gltf.animations.find((a) => a.name === clip) ?? gltf.animations[0] : null;
    if (mixer && anim) mixer.clipAction(anim).play();
    return { obj, s, center, mixer };
  }, [gltf, clip]);
  // The canvas only redraws on frame changes; once the model is in the scene, draw it and let the frame be captured.
  useLayoutEffect(() => {
    if (!fitted) return;
    advance(performance.now());
    continueRender(handle);
  }, [fitted, advance, handle]);
  if (!fitted) return null;
  fitted.mixer?.setTime(frame / fps); // deterministic: animation time comes from the frame
  return (
    <group rotation={[0, (rotateY * Math.PI) / 180, 0]} scale={fitted.s}>
      <primitive object={fitted.obj} position={[-fitted.center.x, -fitted.center.y, -fitted.center.z]} />
    </group>
  );
};

/** Moves the camera from the frame number (no useFrame — renders must be deterministic). */
const CameraRig: React.FC<{ mode: string; progress: number; seconds: number }> = ({ mode, progress, seconds }) => {
  const camera = useThree((s) => s.camera);
  const base = new THREE.Vector3(0, 0.6, 5.2);
  let pos = base;
  if (mode === "orbit") {
    const a = seconds * 0.45;
    pos = new THREE.Vector3(Math.sin(a) * 5.2, 1.2, Math.cos(a) * 5.2);
  } else if (mode === "dolly") {
    pos = new THREE.Vector3(0, interpolate(progress, [0, 1], [1.4, 0.3]), interpolate(progress, [0, 1], [8, 3.8]));
  } else if (mode === "flyby") {
    pos = new THREE.Vector3(interpolate(progress, [0, 1], [-4, 4]), interpolate(progress, [0, 1], [1.6, 0.4]), interpolate(progress, [0, 0.5, 1], [5.5, 4, 5.5]));
  }
  camera.position.copy(pos);
  camera.lookAt(0, 0, 0);
  camera.updateProjectionMatrix();
  return null;
};

export const ThreeScene: React.FC<{ visual: ThreeVisual }> = ({ visual }) => {
  const t = useTheme();
  const STACK_COLORS = [t.accent, t.accent2, "#7c5cff", "#2ec4b6"];
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const L = useLayout();
  const enter = useEnter(0, 18);
  const shape = visual.shape ?? "cube";
  const progress = frame / Math.max(1, durationInFrames - 1);
  // object spin only when the camera is not doing the moving
  const camera = visual.camera ?? (shape === "globe" || shape === "orbit" ? "static" : shape === "model" ? "orbit" : "spin");
  const rot = camera === "spin" ? (frame / fps) * 0.6 : 0;
  const W = Math.round(L.width - L.padX * 2);
  const H = Math.round(
    L.height - L.padTop - L.padBottom - (visual.heading ? L.unit * 16 : 0) - (visual.caption ? L.unit * 8 : 0) -
      (shape === "stack" && (visual.layers ?? []).length ? L.unit * (L.vertical ? 14 : 7) : 0),
  );
  const layers = visual.layers ?? [];

  return (
    <SceneShell heading={visual.heading}>
      <div style={{ position: "relative", width: W, height: H }}>
        <ThreeCanvas width={W} height={H} camera={{ position: [0, 0.6, 5.2], fov: 45 }}>
          <CameraRig mode={camera} progress={progress} seconds={frame / fps} />
          <ambientLight intensity={0.6} />
          <directionalLight position={[3, 4, 5]} intensity={1.4} />
          <pointLight position={[-4, -2, 2]} intensity={20} color={t.accent2} />
          <group rotation={[camera === "spin" ? 0.35 : 0, rot, 0]} scale={shape === "model" || shape === "orbit" ? 1 : enter}>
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
            {shape === "globe" && <Globe color={t.accent} accent={t.accent2} pins={visual.pins ?? []} frame={frame} fps={fps} dur={durationInFrames} />}
            {shape === "orbit" && <Orbit bodies={visual.bodies ?? []} accent={t.accent} accent2={t.accent2} frame={frame} fps={fps} progress={enter} />}
            {shape === "model" && visual.src ? <Model src={visual.src} clip={visual.clip} frame={frame} fps={fps} rotateY={visual.rotateY} /> : null}
          </group>
        </ThreeCanvas>
        {shape === "globe" && (visual.pins ?? []).some((p) => p.label) ? (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              display: "flex",
              justifyContent: "center",
              gap: L.unit * 2,
              flexWrap: "wrap",
              fontFamily: t.font,
            }}
          >
            {(visual.pins ?? []).map((p, i) =>
              p.label ? (
                <div
                  key={i}
                  style={{
                    opacity: interpolate(frame, [durationInFrames * 0.45 + i * 8, durationInFrames * 0.45 + i * 8 + 10], [0, 1], clamp),
                    background: t.card,
                    border: `1px solid ${t.accent2}`,
                    borderRadius: L.unit * 2,
                    padding: `${L.unit * 0.8}px ${L.unit * 2}px`,
                    fontSize: L.unit * 3.6,
                    fontWeight: 600,
                  }}
                >
                  📍 {p.label}
                </div>
              ) : null,
            )}
          </div>
        ) : null}
      </div>
      {shape === "stack" && layers.length ? (
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: L.unit * 2 }}>
          {[...layers].reverse().map((l, ri) => {
            const i = layers.length - 1 - ri;
            const o = interpolate(frame, [20 + i * 10, 28 + i * 10], [0, 1], clamp);
            return (
              <div key={i} style={{ opacity: o, display: "flex", alignItems: "center", gap: L.unit, fontSize: L.unit * 3.6, fontWeight: 600 }}>
                <div style={{ width: L.unit * 2.4, height: L.unit * 2.4, borderRadius: L.unit * 0.5, background: STACK_COLORS[i % STACK_COLORS.length] }} />
                {l}
              </div>
            );
          })}
        </div>
      ) : null}
      {visual.caption ? <div style={{ textAlign: "center", fontSize: L.unit * 4.4, color: t.muted }}>{visual.caption}</div> : null}
    </SceneShell>
  );
};
