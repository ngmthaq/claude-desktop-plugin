// Exploded View (#11): a device turns, then splits into labelled layers. Each layer is a real part
// (back glass with camera bump, metal frame, battery, logic board with chips, OLED panel, front
// glass) unless it is "generic"; studio reflections and a soft shadow under the stack.
import { useMemo } from "react";
import * as THREE from "three";
import { interpolate, useCurrentFrame } from "remotion";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { clamp, ramp, rng, useCueAt } from "../../../shared/lib/kit";
import { useLayout, useTheme } from "../../../shared/theme";
import { roundedRect, ShadowCatcher } from "../materials";
import { textTexture, type ShapeDef, type ShapeProps } from "../kit";

export type Part = "back" | "frame" | "battery" | "board" | "screen" | "glass" | "generic";
export type ExplodedLayer = { label: string; part?: Part; color?: string; sub?: string; cue?: string };
const DEFAULT: ExplodedLayer[] = [
  { label: "Mặt lưng", part: "back" },
  { label: "Pin", part: "battery", sub: "4.500 mAh" },
  { label: "Bo mạch", part: "board" },
  { label: "Khung", part: "frame" },
  { label: "Màn hình", part: "screen" },
  { label: "Kính", part: "glass" },
];
const W = 2.3, D = 4.6, R = 0.32;

const gap = (s: ShapeProps) => {
  const open = interpolate(s.p, [0.18, 0.5], [0, 1], { ...clamp, easing: (x) => 1 - (1 - x) ** 3 });
  return 0.1 + open * 0.8;
};
const layersOf = (s: ShapeProps): ExplodedLayer[] => (s.v.layers ?? DEFAULT).slice(0, 7);
const slab = (w: number, d: number, h: number, r: number) => {
  const g = new THREE.ExtrudeGeometry(roundedRect(w, d, r), { depth: h, bevelEnabled: true, bevelThickness: h * 0.25, bevelSize: Math.min(r * 0.3, 0.05), bevelSegments: 4, curveSegments: 16 });
  g.rotateX(-Math.PI / 2);
  g.translate(0, -h / 2, 0);
  return g;
};

const Back: React.FC<{ color?: string }> = ({ color = "#2c3e5a" }) => {
  const g = useMemo(() => slab(W, D, 0.08, R), []);
  return (
    <group>
      <mesh geometry={g}><meshPhysicalMaterial color={color} roughness={0.12} metalness={0.2} clearcoat={1} clearcoatRoughness={0.05} /></mesh>
      <group position={[-0.5, 0.07, -1.55]}>
        <mesh><boxGeometry args={[1.05, 0.08, 1.05]} /><meshPhysicalMaterial color={color} roughness={0.25} metalness={0.4} clearcoat={1} /></mesh>
        {[[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22]].map(([x, z], i) => (
          <group key={i} position={[x, 0.06, z]}>
            <mesh><cylinderGeometry args={[0.19, 0.19, 0.06, 40]} /><meshStandardMaterial color="#9aa0a8" metalness={1} roughness={0.25} /></mesh>
            <mesh position={[0, 0.035, 0]}><cylinderGeometry args={[0.13, 0.13, 0.02, 40]} /><meshPhysicalMaterial color="#05070c" roughness={0.05} clearcoat={1} iridescence={1} iridescenceIOR={1.6} /></mesh>
          </group>
        ))}
        <mesh position={[0.22, 0.06, 0.22]}><cylinderGeometry args={[0.07, 0.07, 0.03, 24]} /><meshStandardMaterial color="#fff3d0" emissive="#fff0c0" emissiveIntensity={0.6} /></mesh>
      </group>
    </group>
  );
};

const Frame: React.FC<{ color?: string }> = ({ color = "#c9ccd3" }) => {
  const g = useMemo(() => {
    const outer = roundedRect(W + 0.06, D + 0.06, R + 0.03);
    outer.holes.push(roundedRect(W - 0.16, D - 0.16, R - 0.06) as unknown as THREE.Path);
    const e = new THREE.ExtrudeGeometry(outer, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 4, curveSegments: 24 });
    e.rotateX(-Math.PI / 2);
    e.translate(0, -0.11, 0);
    return e;
  }, []);
  return <mesh geometry={g}><meshPhysicalMaterial color={color} metalness={1} roughness={0.22} clearcoat={0.4} /></mesh>;
};

const Battery: React.FC<{ color?: string; label?: string; sub?: string }> = ({ color = "#20242c", label, sub }) => {
  const g = useMemo(() => new RoundedBoxGeometry(W * 0.78, 0.12, D * 0.55, 4, 0.06), []);
  const tex = useMemo(() => textTexture(["Li-ion", sub ?? "4.500 mAh"], { w: 512, h: 512, bg: "#1b1e25", fg: "#d7dbe3" }), [sub]);
  return (
    <group position={[0.1, 0, 0.55]}>
      <mesh geometry={g}><meshPhysicalMaterial color={color} roughness={0.45} clearcoat={0.6} /></mesh>
      <mesh position={[0, 0.062, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[W * 0.6, D * 0.4]} /><meshStandardMaterial map={tex} roughness={0.6} /></mesh>
      <mesh position={[0, 0.03, -D * 0.29]}><boxGeometry args={[0.4, 0.04, 0.12]} /><meshStandardMaterial color="#c8a24a" metalness={1} roughness={0.3} /></mesh>
    </group>
  );
};

const Board: React.FC<{ color?: string }> = ({ color = "#1f7a4a" }) => {
  const g = useMemo(() => slab(W * 0.86, D * 0.36, 0.04, 0.12), []);
  const chips = useMemo(() => Array.from({ length: 14 }).map((_, i) => ({ x: (rng(i) - 0.5) * W * 0.7, z: (rng(i + 30) - 0.5) * D * 0.3, w: 0.12 + rng(i + 60) * 0.25, d: 0.1 + rng(i + 90) * 0.2 })), []);
  return (
    <group position={[0, 0, -1.25]}>
      <mesh geometry={g}><meshPhysicalMaterial color={color} roughness={0.35} clearcoat={0.8} clearcoatRoughness={0.2} /></mesh>
      <mesh position={[-0.1, 0.05, 0]}><boxGeometry args={[0.62, 0.06, 0.62]} /><meshStandardMaterial color="#c9ccd3" metalness={1} roughness={0.35} /></mesh>
      <mesh position={[-0.1, 0.085, 0]}><boxGeometry args={[0.5, 0.01, 0.5]} /><meshStandardMaterial color="#d4b15a" metalness={1} roughness={0.25} /></mesh>
      {chips.map((c, i) => (
        <mesh key={i} position={[c.x, 0.04, c.z]}><boxGeometry args={[c.w, 0.04, c.d]} /><meshStandardMaterial color={i % 4 ? "#15171c" : "#c9ccd3"} metalness={i % 4 ? 0.2 : 1} roughness={0.35} /></mesh>
      ))}
      {[-0.7, 0.7].map((x) => <mesh key={x} position={[x, 0.03, 0.42]}><boxGeometry args={[0.3, 0.03, 0.08]} /><meshStandardMaterial color="#d4b15a" metalness={1} roughness={0.3} /></mesh>)}
    </group>
  );
};

const Screen: React.FC<{ on: number }> = ({ on }) => {
  const g = useMemo(() => slab(W - 0.08, D - 0.08, 0.05, R - 0.04), []);
  const ui = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 1024;
    const x = c.getContext("2d")!;
    const grad = x.createLinearGradient(0, 0, 512, 1024);
    grad.addColorStop(0, "#5b3cff");
    grad.addColorStop(0.5, "#ff4fa0");
    grad.addColorStop(1, "#ffb347");
    x.fillStyle = grad;
    x.fillRect(0, 0, 512, 1024);
    x.fillStyle = "rgba(255,255,255,0.9)";
    x.font = "600 120px sans-serif";
    x.textAlign = "center";
    x.fillText("9:41", 256, 300);
    for (let i = 0; i < 12; i++) {
      x.fillStyle = "rgba(255,255,255,0.28)";
      const cx = 70 + (i % 4) * 124, cy = 600 + Math.floor(i / 4) * 130;
      x.beginPath();
      x.roundRect(cx - 40, cy - 40, 80, 80, 20);
      x.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  return (
    <group>
      <mesh geometry={g}><meshPhysicalMaterial color="#07080c" roughness={0.2} clearcoat={1} /></mesh>
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, Math.PI]}>
        <planeGeometry args={[W - 0.3, D - 0.3]} />
        <meshBasicMaterial map={ui} color={new THREE.Color(on, on, on)} toneMapped={false} />
      </mesh>
    </group>
  );
};

const Glass: React.FC = () => {
  const g = useMemo(() => slab(W, D, 0.05, R), []);
  return (
    <mesh geometry={g}>
      <meshPhysicalMaterial color="#e8f4ff" transmission={1} thickness={0.3} roughness={0.04} ior={1.5} clearcoat={1} transparent opacity={0.9} />
    </mesh>
  );
};

const Generic: React.FC<{ color: string }> = ({ color }) => {
  const g = useMemo(() => slab(W, D, 0.1, R), []);
  return <mesh geometry={g}><meshPhysicalMaterial color={color} roughness={0.3} metalness={0.2} clearcoat={0.8} /></mesh>;
};

const PALETTE = ["#9aa3b2", "#f5b041", "#2ecc71", "#2f6bff", "#9fd3ff", "#ff7aa2"];

export const exploded: ShapeDef = {
  lights: "studio",
  lightSize: 6,
  sideLabels: true,
  look: { env: 1.0, ao: true, bloom: { strength: 0.35, radius: 0.5, threshold: 0.9 }, vignette: 0.8 },
  shot: ({ vertical, v }) => {
    const n = (v.layers ?? DEFAULT).length;
    const mid = ((n - 1) * 0.9) / 2;
    // 9:16: further back and aimed low, so the whole stack sits between the heading and the captions
    return vertical ? { pos: [8.5, 7 + n * 0.5, 14], look: [0, mid - 1.6, 0], fov: 34 } : { pos: [8.4, 5 + n * 0.45, 10.5], look: [0, mid - 0.6, 0], fov: 34 };
  },
  World: (s) => {
    const layers = layersOf(s);
    const g = gap(s);
    const focus = s.v.focus as number | undefined;
    const rot = -0.55 + s.p * 0.6;
    const on = interpolate(s.p, [0.35, 0.55], [0.15, 1], clamp);
    return (
      <group>
        <ShadowCatcher y={-0.45} opacity={0.22} />
        <group rotation={[0, rot, 0]} position={[0, Math.sin(s.frame / 40) * 0.05, 0]}>
          {layers.map((l, i) => {
            const part = l.part ?? "generic";
            const hi = focus === i ? 0.15 + 0.1 * Math.sin(s.frame / 5) : 0;
            return (
              <group key={i} position={[0, i * g, 0]} scale={1 + hi * 0.15}>
                {part === "back" ? <Back color={l.color} /> : part === "frame" ? <Frame color={l.color} /> : part === "battery" ? <Battery color={l.color} sub={l.sub} /> : part === "board" ? <Board color={l.color} /> : part === "screen" ? <Screen on={on} /> : part === "glass" ? <Glass /> : <Generic color={l.color ?? PALETTE[i % PALETTE.length]} />}
              </group>
            );
          })}
        </group>
      </group>
    );
  },
  labels: (s) => {
    const layers = layersOf(s);
    const g = gap(s);
    const rot = -0.55 + s.p * 0.6;
    return layers.map((l, i) => ({ text: l.label, sub: l.sub, cue: l.cue, at: [Math.cos(rot) * 1.15, i * g, -Math.sin(rot) * 1.15] as [number, number, number] }));
  },
  Overlay: ({ v }) => {
    const t = useTheme();
    const L = useLayout();
    const frame = useCurrentFrame();
    const at = useCueAt(v.answer?.cue, 0.7);
    if (!v.answer) return null;
    return (
      <div style={{ position: "absolute", left: L.padX, right: L.vertical ? L.padX : "auto", maxWidth: L.vertical ? undefined : L.width * 0.4, bottom: L.vertical ? L.height * 0.3 : L.unit * 16, opacity: ramp(frame, at, 10), transform: `translateY(${(1 - ramp(frame, at, 10)) * L.unit * 3}px)`, background: "rgba(255,255,255,0.82)", backdropFilter: "blur(12px)", border: "1px solid rgba(255,255,255,0.9)", borderRadius: L.unit * 2, padding: `${L.unit * 1.6}px ${L.unit * 2.6}px`, boxShadow: "0 12px 40px rgba(20,30,60,0.18)", fontFamily: t.font }}>
        <div style={{ fontSize: L.unit * 2.4, fontWeight: 800, color: t.accent, letterSpacing: 2, textTransform: "uppercase" }}>{v.answer.kicker ?? "Bộ phận quan trọng"}</div>
        <div style={{ fontSize: L.unit * 4.8, fontWeight: 800, color: "#1d1b22" }}>{v.answer.text}</div>
      </div>
    );
  },
};
