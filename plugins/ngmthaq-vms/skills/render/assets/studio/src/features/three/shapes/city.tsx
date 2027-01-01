// Data City (#14): a bar chart as a night skyline. Each value is a tower (setbacks, crown, antenna
// with a blinking beacon, lit windows) that grows in; neon trim glows; a wet mirror street
// reflects it all; a dim skyline fades into the haze behind.
import { useMemo } from "react";
import * as THREE from "three";
import { interpolate, useCurrentFrame } from "remotion";
import { clamp, popIn, rng, useCueAt } from "../../../shared/lib/kit";
import { useLayout, useTheme } from "../../../shared/theme";
import { MirrorFloor, Stars } from "../materials";
import type { ShapeDef, ShapeProps, V3 } from "../kit";

type Datum = { label: string; value: number; cue?: string };
const data = (s: ShapeProps): Datum[] => (s.v.data ?? [{ label: "T2", value: 1.2 }, { label: "T3", value: 1.9 }, { label: "T4", value: 2.8 }, { label: "T5", value: 3.6 }, { label: "T6", value: 4.3 }, { label: "T7", value: 5 }]).slice(0, 8);
const GAP = 1.3;
const xOf = (i: number, n: number) => (i - (n - 1) / 2) * GAP;
const hOf = (frame: number, d: Datum[], i: number) => {
  const max = Math.max(...d.map((x) => x.value));
  const grow = interpolate(frame, [8 + i * 6, 34 + i * 6], [0, 1], { ...clamp, easing: (x) => 1 - (1 - x) ** 3 });
  return Math.max(0.05, (d[i].value / max) * 5.2 * grow);
};

/** Window grid: warm lit / cool lit / dark, with a few that change over time (seeded). */
const windowsTexture = (seed: number) => {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = "#0a1030";
  g.fillRect(0, 0, 128, 512);
  for (let y = 0; y < 48; y++)
    for (let x = 0; x < 6; x++) {
      const r = rng(seed * 997 + x * 31 + y * 7);
      g.fillStyle = r > 0.55 ? (r > 0.9 ? "#bfe3ff" : "#ffd98a") : r > 0.45 ? "#3a4a80" : "#141c48";
      g.fillRect(8 + x * 20, 4 + y * 10.6, 13, 6.5);
    }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};

const Tower: React.FC<{ h: number; i: number; top: THREE.Color; hi: boolean; frame: number }> = ({ h, i, top, hi, frame }) => {
  const tex = useMemo(() => windowsTexture(i + 1), [i]);
  const w = 0.9;
  // body + one setback section on top (for taller towers)
  const lower = h * (h > 2 ? 0.78 : 1);
  const upper = h - lower;
  tex.repeat.set(1, Math.max(0.2, lower / 5));
  const blink = Math.sin(frame / 6 + i) > 0.2 ? 1 : 0.15;
  const mat = <meshStandardMaterial color="#111a44" emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.55} map={tex} roughness={0.35} metalness={0.4} />;
  return (
    <group>
      <mesh position={[0, lower / 2, 0]}><boxGeometry args={[w, lower, w]} />{mat}</mesh>
      {upper > 0 ? <mesh position={[0, lower + upper / 2, 0]}><boxGeometry args={[w * 0.72, upper, w * 0.72]} />{mat}</mesh> : null}
      {/* neon trim at each roof edge */}
      {[[lower, w], ...(upper > 0 ? [[h, w * 0.72]] : [])].map(([y, ww], k) => (
        <mesh key={k} position={[0, y + 0.02, 0]} userData={{ noShadow: true }}>
          <boxGeometry args={[ww + 0.04, 0.05, ww + 0.04]} />
          <meshBasicMaterial color={top} toneMapped={false} />
        </mesh>
      ))}
      <mesh position={[0, h + 0.35, 0]}><cylinderGeometry args={[0.015, 0.025, 0.7, 6]} /><meshStandardMaterial color="#8892b0" metalness={1} roughness={0.3} /></mesh>
      <mesh position={[0, h + 0.72, 0]} userData={{ noShadow: true }}><sphereGeometry args={[0.04, 10, 8]} /><meshBasicMaterial color={new THREE.Color("#ff3355").multiplyScalar(blink * 3)} toneMapped={false} /></mesh>
      <pointLight position={[0, h + 0.3, 0.7]} intensity={hi ? 10 : 3} color={top} distance={3.5} />
    </group>
  );
};

export const city: ShapeDef = {
  lights: "night",
  dark: true,
  fog: ["#0a0f2e", 14, 42],
  look: { env: 0.4, bloom: { strength: 0.75, radius: 0.5, threshold: 0.72 }, vignette: 1.2, shadows: false, sky: ["#03051a", "#1a1f55"] },
  shot: ({ p, vertical, v }) => {
    const n = (v.data ?? []).length || 6;
    const a = -0.38 + p * 0.28;
    const r = vertical ? 7.5 + n * 1.3 : 13;
    return { pos: [Math.sin(a) * r, vertical ? 2.6 : 3.2, Math.cos(a) * r], look: [0, vertical ? 2.3 : 2.9, 0], fov: 40 };
  },
  World: (s) => {
    const t = useTheme();
    const d = data(s);
    const skyline = useMemo(
      () => Array.from({ length: 46 }).map((_, k) => ({ x: (rng(k) - 0.5) * 50, z: -9 - rng(k + 50) * 16, w: 0.8 + rng(k + 100) * 1.6, h: 1.5 + rng(k + 150) * 7 })),
      [],
    );
    const far = useMemo(() => windowsTexture(99), []);
    return (
      <group>
        <Stars count={900} radius={300} size={1.2} />
        <MirrorFloor size={160} color="#5a6290" resolution={1024} />
        {/* faint road markings on the wet street */}
        {Array.from({ length: 12 }).map((_, k) => (
          <mesh key={k} position={[-7 + k * 1.3, 0.005, 2.2]} rotation={[-Math.PI / 2, 0, 0]} userData={{ noShadow: true }}>
            <planeGeometry args={[0.6, 0.06]} />
            <meshBasicMaterial color="#c9d2ff" transparent opacity={0.25} />
          </mesh>
        ))}
        {skyline.map((b, k) => (
          <mesh key={k} position={[b.x, b.h / 2, b.z]}>
            <boxGeometry args={[b.w, b.h, b.w]} />
            <meshStandardMaterial color="#0d1438" emissive="#ffffff" emissiveMap={far} emissiveIntensity={0.35} />
          </mesh>
        ))}
        {d.map((_, i) => {
          const h = hOf(s.frame, d, i);
          const top = new THREE.Color(t.accent).lerp(new THREE.Color(t.accent2), i / Math.max(1, d.length - 1)).multiplyScalar(1.6);
          return (
            <group key={i} position={[xOf(i, d.length), 0, 0]}>
              <Tower h={h} i={i} top={top} hi={s.v.highlight === i} frame={s.frame} />
            </group>
          );
        })}
      </group>
    );
  },
  labels: (s) => {
    const d = data(s);
    return d.map((x, i) => ({ text: `${x.value}${s.v.unit ?? ""}`, sub: x.label, cue: x.cue, at: [xOf(i, d.length), hOf(1e6, d, i) + 0.95, 0] as V3 }));
  },
  Overlay: ({ v }) => {
    const t = useTheme();
    const L = useLayout();
    const frame = useCurrentFrame();
    const at = useCueAt(v.badge?.cue, 0.65);
    if (!v.badge) return null;
    return (
      <div style={{ position: "absolute", left: L.padX, top: L.vertical ? L.padTop + L.unit * 22 : L.unit * 18, transform: `scale(${popIn(frame, at, 10)})`, transformOrigin: "0 50%", background: "rgba(255,255,255,0.1)", backdropFilter: "blur(14px)", border: `1px solid ${t.accent}`, color: "#fff", borderRadius: L.unit * 1.6, padding: `${L.unit * 1}px ${L.unit * 2.2}px`, fontFamily: t.font, boxShadow: `0 0 ${L.unit * 4}px ${t.accent}66` }}>
        <span style={{ fontWeight: 800, fontSize: L.unit * 6.5, color: t.accent2, textShadow: `0 0 ${L.unit * 2}px ${t.accent2}` }}>{v.badge.text}</span>
        {v.badge.sub ? <span style={{ fontWeight: 600, fontSize: L.unit * 2.8, marginLeft: L.unit, opacity: 0.85 }}>{v.badge.sub}</span> : null}
      </div>
    );
  },
};
