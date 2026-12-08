// Cosmic Scale (#10): bodies at true relative size, small → big; the camera pulls back from one to
// the next. Planets get generated surfaces (Earth from the world atlas — with Hoàng Sa and Trường
// Sa — moon craters, gas-giant bands, rings), the star glows, stars all around.
import { useMemo } from "react";
import * as THREE from "three";
import { geoEquirectangular, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import land from "world-atlas/land-110m.json";
import { VN_ISLANDS } from "../../../shared/lib/vnIslands";
import { Atmosphere, fbm, paintTexture, Stars } from "../materials";
import type { ShapeDef } from "../kit";
import { easeInOut, lerp } from "../kit";

export type ScaleBody = { name: string; radius: number; color?: string; star?: boolean; sub?: string; cue?: string; kind?: BodyKind };
type BodyKind = "earth" | "moon" | "gas" | "ringed" | "rock" | "ice" | "star";
const DEFAULT: ScaleBody[] = [
  { name: "Mặt Trăng", radius: 0.27, sub: "1.737 km" },
  { name: "Trái Đất", radius: 1, sub: "6.371 km" },
  { name: "Sao Mộc", radius: 11.2, sub: "69.911 km" },
  { name: "Mặt Trời", radius: 109, star: true, sub: "696.340 km" },
];

const kindOf = (b: ScaleBody): BodyKind => {
  if (b.kind) return b.kind;
  if (b.star) return "star";
  const n = b.name.toLowerCase();
  if (/trái đất|earth/.test(n)) return "earth";
  if (/trăng|moon|mercury|thủy|sao hỏa|mars/.test(n)) return "moon";
  if (/thổ|saturn/.test(n)) return "ringed";
  if (/mộc|jupiter/.test(n)) return "gas";
  if (/thiên vương|hải vương|uranus|neptune/.test(n)) return "ice";
  return "rock";
};

const layout = (bodies: ScaleBody[]) => {
  let x = 0;
  return bodies.map((b, i) => {
    if (i > 0) x += bodies[i - 1].radius + b.radius + Math.max(0.6, b.radius * 0.3);
    return x;
  });
};

const focus = (bodies: ScaleBody[], p: number) => {
  const xs = layout(bodies);
  const seg = Math.min(bodies.length - 1, p * (bodies.length - 0.4));
  const i = Math.floor(seg);
  const k = easeInOut(Math.min(1, (seg - i) * 1.4));
  const j = Math.min(bodies.length - 1, i + 1);
  const r = Math.exp(lerp(Math.log(bodies[i].radius), Math.log(bodies[j].radius), k));
  return { x: lerp(xs[i], xs[j], k), r };
};

// ---- surfaces ------------------------------------------------------------------------------

const earthTexture = () => {
  const W = 2048, H = 1024;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const sea = g.createLinearGradient(0, 0, 0, H);
  sea.addColorStop(0, "#0b2d5c");
  sea.addColorStop(0.5, "#13508f");
  sea.addColorStop(1, "#0b2d5c");
  g.fillStyle = sea;
  g.fillRect(0, 0, W, H);
  const topo = land as unknown as Topology<{ land: GeometryCollection }>;
  const proj = geoEquirectangular().scale(W / (2 * Math.PI)).translate([W / 2, H / 2]);
  const path = geoPath(proj, g);
  g.beginPath();
  path(feature(topo, topo.objects.land));
  g.fillStyle = "#3f7d3a";
  g.fill();
  // Hoàng Sa and Trường Sa: part of Việt Nam, drawn as land
  g.fillStyle = "#3f7d3a";
  for (const grp of VN_ISLANDS) for (const [lon, lat] of grp.pts) {
    const [x, y] = proj([lon, lat])!;
    g.beginPath();
    g.arc(x, y, 2.2, 0, Math.PI * 2);
    g.fill();
  }
  // deserts, mountains and ice: tint land by latitude + noise
  const img = g.getImageData(0, 0, W, H);
  for (let y = 0; y < H; y++) {
    const lat = Math.abs(0.5 - y / H) * 2;
    for (let x = 0; x < W; x += 1) {
      const k = (y * W + x) * 4;
      const isLand = img.data[k + 1] > 100 && img.data[k + 2] < 80;
      const n = fbm(x / 64, y / 64, 4, 32);
      if (isLand) {
        const dry = lat > 0.15 && lat < 0.45 && n > 0.5;
        const col = lat > 0.82 ? [236, 240, 245] : dry ? [196, 168, 110] : n > 0.62 ? [92, 110, 70] : [58 + n * 40, 120 + n * 30, 52];
        img.data.set(col, k);
      } else if (lat > 0.9) img.data.set([228, 236, 244], k);
      else {
        img.data[k + 2] = Math.min(255, img.data[k + 2] + n * 30);
      }
    }
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

const cloudTexture = () =>
  paintTexture(1024, 512, (u, v) => {
    const n = fbm(u * 12, v * 6, 5, 12);
    const a = Math.max(0, (n - 0.52) * 3.2) * (1 - Math.abs(v - 0.5) * 0.6);
    const w = Math.min(255, a * 255);
    return [w, w, w];
  }, false);

const moonTexture = (tint: string) => {
  const c = new THREE.Color(tint);
  return paintTexture(1024, 512, (u, v) => {
    let n = fbm(u * 10, v * 5, 5, 10) * 0.6 + 0.4;
    for (let k = 0; k < 40; k++) {
      const cx = ((k * 0.6180339) % 1), cy = 0.15 + ((k * 0.381966) % 0.7), r = 0.008 + (k % 7) * 0.006;
      const d = Math.hypot((u - cx) * 2, v - cy) / r;
      if (d < 1) n *= 0.78 + d * 0.15;
      else if (d < 1.25) n *= 1.12;
    }
    return [c.r * 255 * n, c.g * 255 * n, c.b * 255 * n];
  });
};

const bandTexture = (a: string, b: string, storms = true) => {
  const ca = new THREE.Color(a), cb = new THREE.Color(b);
  return paintTexture(1024, 512, (u, v) => {
    const warp = fbm(u * 8, v * 4, 4, 8) * 0.08;
    const band = 0.5 + 0.5 * Math.sin((v + warp) * 42 + Math.sin(v * 9) * 2);
    let col = ca.clone().lerp(cb, band * 0.8 + fbm(u * 30, v * 60, 3, 30) * 0.2);
    if (storms) {
      const d = Math.hypot((u - 0.62) * 3, (v - 0.66) * 6);
      if (d < 0.18) col = col.lerp(new THREE.Color("#b5523b"), (1 - d / 0.18) * 0.8);
    }
    return [col.r * 255, col.g * 255, col.b * 255];
  });
};

const sunTexture = () =>
  paintTexture(1024, 512, (u, v) => {
    const n = fbm(u * 40, v * 20, 4, 40);
    return [255, 150 + n * 90, 40 + n * 90];
  });

const Body: React.FC<{ b: ScaleBody; frame: number }> = ({ b, frame }) => {
  const kind = kindOf(b);
  const tex = useMemo(() => {
    switch (kind) {
      case "earth": return earthTexture();
      case "moon": return moonTexture(b.color ?? "#c9c6c0");
      case "gas": return bandTexture(b.color ?? "#efd6b0", "#c08a5e");
      case "ringed": return bandTexture(b.color ?? "#e6d3a6", "#b89a6a", false);
      case "ice": return bandTexture(b.color ?? "#9fd8ee", "#5aa8d4", false);
      case "star": return sunTexture();
      default: return moonTexture(b.color ?? "#b98a6a");
    }
  }, [kind, b.color]);
  const clouds = useMemo(() => (kind === "earth" ? cloudTexture() : null), [kind]);
  const R = b.radius;
  if (kind === "star")
    return (
      <group>
        <mesh rotation={[0, frame * 0.002, 0]} userData={{ noShadow: true }}>
          <sphereGeometry args={[R, 96, 96]} />
          <meshBasicMaterial map={tex} color="#ffffff" toneMapped={false} />
        </mesh>
        <Atmosphere radius={R} color="#ffb347" power={2} intensity={2.5} scale={1.08} />
        <Atmosphere radius={R} color="#ff7a1a" power={2.2} intensity={0.9} scale={1.18} />
      </group>
    );
  return (
    <group rotation={[0.35, frame * 0.004, 0]}>
      <mesh userData={{ noShadow: true }}>
        <sphereGeometry args={[R, 96, 96]} />
        <meshStandardMaterial map={tex} roughness={kind === "earth" ? 0.55 : 0.95} metalness={0} bumpMap={kind === "moon" || kind === "rock" ? tex : null} bumpScale={2} />
      </mesh>
      {clouds ? (
        <mesh scale={1.012} rotation={[0, frame * 0.0015, 0]} userData={{ noShadow: true }}>
          <sphereGeometry args={[R, 96, 96]} />
          <meshStandardMaterial alphaMap={clouds} transparent color="#ffffff" depthWrite={false} roughness={1} />
        </mesh>
      ) : null}
      {kind === "earth" || kind === "ice" ? <Atmosphere radius={R} color={kind === "earth" ? "#5fb3ff" : "#9fe8ff"} power={2.6} intensity={1.6} scale={1.06} /> : null}
      {kind === "ringed" ? (
        <mesh rotation={[Math.PI / 2 - 0.2, 0, 0]} userData={{ noShadow: true }}>
          <ringGeometry args={[R * 1.35, R * 2.3, 128]} />
          <meshStandardMaterial color="#d9c49a" transparent opacity={0.75} side={THREE.DoubleSide} roughness={1} />
        </mesh>
      ) : null}
    </group>
  );
};

export const scale: ShapeDef = {
  lights: "none",
  dark: true,
  look: { env: 0, bloom: { strength: 1.1, radius: 0.6, threshold: 0.7 }, vignette: 1.1, sky: ["#02030a", "#05060f"] },
  shot: ({ v, p, vertical }) => {
    const bodies: ScaleBody[] = v.bodies ?? DEFAULT;
    const f = focus(bodies, p);
    const d = f.r * (vertical ? 5.2 : 4.2);
    return { pos: [f.x - f.r * 0.6, f.r * 0.5, d], look: [f.x, f.r * (vertical ? 0.15 : 0.12), 0], fov: 40 };
  },
  World: ({ v, frame, p }) => {
    const bodies: ScaleBody[] = v.bodies ?? DEFAULT;
    const xs = layout(bodies);
    const star = bodies.findIndex((b) => b.star);
    const f = focus(bodies, p);
    return (
      <group>
        <ambientLight intensity={0.04} />
        {star >= 0 ? (
          <pointLight position={[xs[star], 0, 0]} intensity={4} decay={0} color="#fff1d6" />
        ) : (
          <directionalLight position={[60, 20, 40]} intensity={3} color="#fff4e0" />
        )}
        {/* a soft key from the camera side so the lit faces read even far from the star */}
        <directionalLight position={[-40, 20, 80]} intensity={1.6} color="#dfe6ff" />
        <group position={[f.x, 0, 0]} scale={Math.min(2500, Math.max(600, f.r * 12)) / 600}>
          <Stars count={2200} radius={600} size={1.4} />
        </group>
        {bodies.map((b, i) => (
          <group key={i} position={[xs[i], 0, 0]}>
            <Body b={b} frame={frame} />
          </group>
        ))}
      </group>
    );
  },
  labels: (s) => {
    const bodies: ScaleBody[] = s.v.bodies ?? DEFAULT;
    const xs = layout(bodies);
    const f = focus(bodies, s.p);
    return bodies.flatMap((b, i) => (b.radius < f.r * 0.12 ? [] : [{ text: b.name, sub: b.sub, at: [xs[i], b.radius * 1.15, 0] as [number, number, number], cue: b.cue }]));
  },
};
