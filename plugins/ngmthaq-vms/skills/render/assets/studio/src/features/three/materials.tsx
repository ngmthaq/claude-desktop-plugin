// Surfaces and set pieces shared by the 3D style shapes. All textures are generated from seeded
// noise (no files, no Math.random), once per mount.
import { useMemo } from "react";
import * as THREE from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { rng } from "../../shared/lib/kit";

/** Value noise 0…1 with octaves, tileable on [0, period). */
export const fbm = (x: number, y: number, oct = 4, period = 64) => {
  const h = (i: number, j: number) => {
    i = ((i % period) + period) % period;
    j = ((j % period) + period) % period;
    const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const n = (px: number, py: number) => {
    const i = Math.floor(px), j = Math.floor(py);
    const fx = px - i, fy = py - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v;
  };
  let a = 0.5, f = 1, sum = 0, norm = 0;
  for (let o = 0; o < oct; o++) {
    sum += a * n(x * f, y * f);
    norm += a;
    a *= 0.5;
    f *= 2;
  }
  return sum / norm;
};

/** A canvas texture painted pixel by pixel: paint(u, v) → [r, g, b] 0…255. */
export const paintTexture = (w: number, h: number, paint: (u: number, v: number) => [number, number, number], srgb = true) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  const img = g.createImageData(w, h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const [r, gg, b] = paint(x / w, y / h);
      const k = (y * w + x) * 4;
      img.data[k] = r;
      img.data[k + 1] = gg;
      img.data[k + 2] = b;
      img.data[k + 3] = 255;
    }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
};

/** Hand-made unevenness for clay/plastic: a soft noise bump map (grey). */
export const useBumpNoise = (scale = 6) =>
  useMemo(() => paintTexture(256, 256, (u, v) => {
    const n = fbm(u * scale * 4, v * scale * 4, 4, scale * 4) * 255;
    return [n, n, n];
  }, false), [scale]);

/** Random stars on a big sphere (points), seeded. */
export const Stars: React.FC<{ count?: number; radius?: number; size?: number; color?: string }> = ({ count = 1500, radius = 400, size = 1.6, color = "#ffffff" }) => {
  const pos = useMemo(() => {
    const p = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const u = rng(i * 3 + 1) * 2 - 1;
      const a = rng(i * 3 + 2) * Math.PI * 2;
      const r = radius * (0.85 + rng(i * 3 + 3) * 0.15);
      const s = Math.sqrt(1 - u * u);
      p.set([r * s * Math.cos(a), r * u, r * s * Math.sin(a)], i * 3);
    }
    return p;
  }, [count, radius]);
  return (
    <points userData={{ noShadow: true }}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[pos, 3]} />
      </bufferGeometry>
      <pointsMaterial color={color} size={size} sizeAttenuation={false} transparent opacity={0.85} fog={false} depthWrite={false} />
    </points>
  );
};

/** A mirror floor (real reflections) tinted toward `color`: wet streets, glossy studio floors. */
export const MirrorFloor: React.FC<{ size?: number; color?: string; y?: number; resolution?: number }> = ({ size = 200, color = "#222233", y = 0, resolution = 1024 }) => {
  const mirror = useMemo(() => {
    const m = new Reflector(new THREE.PlaneGeometry(size, size), { textureWidth: resolution, textureHeight: resolution, color: new THREE.Color(color), clipBias: 0.003 });
    m.rotation.x = -Math.PI / 2;
    m.userData.noShadow = true;
    return m;
  }, [size, color, resolution]);
  mirror.position.y = y;
  return <primitive object={mirror} />;
};

/** An invisible floor that only shows the shadows falling on it. */
export const ShadowCatcher: React.FC<{ size?: number; y?: number; opacity?: number }> = ({ size = 60, y = 0, opacity = 0.28 }) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]} receiveShadow userData={{ noShadow: true }} onUpdate={(m) => (m.receiveShadow = true)}>
    <planeGeometry args={[size, size]} />
    <shadowMaterial transparent opacity={opacity} />
  </mesh>
);

/** Glowing atmosphere shell (fresnel), additive: planets, globes, the sun's corona. */
export const Atmosphere: React.FC<{ radius: number; color?: string; power?: number; intensity?: number; scale?: number }> = ({ radius, color = "#5fb3ff", power = 3, intensity = 1.2, scale = 1.12 }) => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { c: { value: new THREE.Color(color) }, p: { value: power }, k: { value: intensity } },
        vertexShader: `varying vec3 vN; varying vec3 vV;
          void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
        fragmentShader: `uniform vec3 c; uniform float p; uniform float k; varying vec3 vN; varying vec3 vV;
          // clamp before pow: a slightly negative base gives NaN, and bloom smears NaN across the frame
          void main(){ float f = pow(clamp(1.0 - abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0), p); gl_FragColor = vec4(c * f * k, f); }`,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.BackSide,
      }),
    [color, power, intensity],
  );
  return (
    <mesh scale={scale} material={mat} userData={{ noShadow: true }}>
      <sphereGeometry args={[radius, 64, 64]} />
    </mesh>
  );
};

/** A lathe (turned) geometry from a 2D profile [radius, height]…, smoothed with a Catmull-Rom curve. */
export const lathe = (profile: [number, number][], segments = 64, smooth = 64) => {
  const curve = new THREE.SplineCurve(profile.map(([r, h]) => new THREE.Vector2(r, h)));
  // the spline can overshoot past the axis; keep radii positive so no triangle collapses
  const pts = curve.getPoints(smooth).map((p) => new THREE.Vector2(Math.max(1e-3, p.x), p.y));
  const g = new THREE.LatheGeometry(pts, segments);
  g.computeVertexNormals();
  // a zero-length normal turns into NaN in the shader, and bloom spreads it over the frame
  const n = g.attributes.normal;
  for (let i = 0; i < n.count; i++) {
    if (!(Math.hypot(n.getX(i), n.getY(i), n.getZ(i)) > 1e-6)) n.setXYZ(i, 0, 1, 0);
  }
  return g;
};

/** Rounded-rectangle 2D shape (for frames, cards, phone bodies). */
export const roundedRect = (w: number, h: number, r: number) => {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
};

/** Soft round sprite texture (glows, bokeh, particles). */
export const glowTexture = (() => {
  let cached: THREE.Texture | null = null;
  return () => {
    if (cached) return cached;
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.25, "rgba(255,255,255,0.55)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    cached = new THREE.CanvasTexture(c);
    return cached;
  };
})();

/** A soft glowing sprite (fake volumetric light, lamp halo, lava glow). */
export const Glow: React.FC<{ position: [number, number, number]; size: number; color: string; opacity?: number }> = ({ position, size, color, opacity = 0.8 }) => (
  <sprite position={position} scale={[size, size, 1]} userData={{ noShadow: true }}>
    <spriteMaterial map={glowTexture()} color={color} transparent opacity={opacity} blending={THREE.AdditiveBlending} depthWrite={false} />
  </sprite>
);
