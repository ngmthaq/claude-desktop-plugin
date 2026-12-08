// Globe Arcs (#17): a deep navy globe with land drawn as glowing dots, an atmosphere halo and a
// starfield; light arcs fly between places with a comet head and landing rings. Hoàng Sa and
// Trường Sa are always drawn as part of Việt Nam (accent dots).
import { useMemo } from "react";
import * as THREE from "three";
import { geoContains } from "d3-geo";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import land from "world-atlas/land-110m.json";
import { interpolate } from "remotion";
import { clamp, rng } from "../../../shared/lib/kit";
import { VN_ISLANDS } from "../../../shared/lib/vnIslands";
import { Atmosphere, Stars } from "../materials";
import type { ShapeDef, ShapeProps, V3 } from "../kit";

type Route = { from: [number, number]; to: [number, number]; cue?: string };
type Pin = { lon: number; lat: number; label: string; cue?: string };
const R = 1.7;
const ARC = "#ffb547";
const onSphere = (lon: number, lat: number, r = R) => {
  const la = (lat * Math.PI) / 180;
  const lo = (lon * Math.PI) / 180;
  return new THREE.Vector3(r * Math.cos(la) * Math.sin(lo), r * Math.sin(la), r * Math.cos(la) * Math.cos(lo));
};
const target = (s: ShapeProps): [number, number] => {
  const r: Route | undefined = s.v.routes?.[0];
  if (r) return [(r.from[0] + r.to[0]) / 2, (r.from[1] + r.to[1]) / 2];
  const p: Pin | undefined = s.v.pins?.[0];
  return p ? [p.lon, p.lat] : [108, 14];
};
const rotation = (s: ShapeProps) => {
  const [lon, lat] = target(s);
  const k = interpolate(s.p, [0, 0.35], [0, 1], { ...clamp, easing: (x) => 1 - (1 - x) ** 3 });
  return { x: ((lat * Math.PI) / 180) * k + 0.15 * (1 - k), y: interpolate(k, [0, 1], [(-lon * Math.PI) / 180 - 1.2, (-lon * Math.PI) / 180]) + s.frame * 0.0006 };
};
const toWorld = (v: THREE.Vector3, s: ShapeProps) => {
  const r = rotation(s);
  return v.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), r.y).applyAxisAngle(new THREE.Vector3(1, 0, 0), r.x);
};
const arcCurve = (r: Route) => {
  const a = onSphere(r.from[0], r.from[1], R * 1.005);
  const b = onSphere(r.to[0], r.to[1], R * 1.005);
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const lift = R * (1.06 + a.distanceTo(b) * 0.3);
  return new THREE.CubicBezierCurve3(a, a.clone().lerp(mid, 0.5).normalize().multiplyScalar(lift), b.clone().lerp(mid, 0.5).normalize().multiplyScalar(lift), b);
};

/** Instanced land dots, oriented to the surface, a few brighter "city" dots. */
const LandDots: React.FC = () => {
  const { mesh } = useMemo(() => {
    const topo = land as unknown as Topology<{ land: GeometryCollection }>;
    const geo = feature(topo, topo.objects.land);
    const pts: { v: THREE.Vector3; city: boolean }[] = [];
    const N = 16000;
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const lat = (Math.asin(y) * 180) / Math.PI;
      const lon = ((((i * 137.508) % 360) + 360) % 360) - 180;
      if (geoContains(geo, [lon, lat])) pts.push({ v: onSphere(lon, lat, R * 1.002), city: rng(i) > 0.988 });
    }
    for (const g of VN_ISLANDS) for (const [lon, lat] of g.pts) pts.push({ v: onSphere(lon, lat, R * 1.002), city: true });
    const m = new THREE.InstancedMesh(new THREE.CircleGeometry(0.0115, 8), new THREE.MeshBasicMaterial({ toneMapped: false }), pts.length);
    const o = new THREE.Object3D();
    const c = new THREE.Color();
    pts.forEach((p, i) => {
      o.position.copy(p.v);
      o.lookAt(p.v.clone().multiplyScalar(2));
      o.scale.setScalar(p.city ? 1.5 : 1);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, p.city ? c.set(ARC).multiplyScalar(2.2) : c.set("#5ad1ff").multiplyScalar(0.75 + rng(i + 7) * 0.5));
    });
    m.userData.noShadow = true;
    return { mesh: m };
  }, []);
  return <primitive object={mesh} />;
};

export const arcs: ShapeDef = {
  lights: "none",
  dark: true,
  look: { env: 0, bloom: { strength: 1.2, radius: 0.6, threshold: 0.55 }, vignette: 1.2, shadows: false, sky: ["#02040f", "#071433"] },
  shot: ({ vertical }) => ({ pos: [0, 0, vertical ? 11 : 5.8], look: [0, vertical ? -0.7 : 0, 0], fov: 40 }),
  World: (s) => {
    const routes: Route[] = s.v.routes ?? [];
    const tubes = useMemo(() => routes.map((r) => new THREE.TubeGeometry(arcCurve(r), 160, 0.012, 8, false)), [JSON.stringify(routes)]);
    const rot = rotation(s);
    return (
      <group>
        <Stars count={1600} radius={60} size={1.3} />
        <group rotation={[rot.x, 0, 0]}>
          <group rotation={[0, rot.y, 0]}>
            <ambientLight intensity={0.5} />
            <directionalLight position={[-4, 3, 5]} intensity={1.2} color="#9fc7ff" />
            <mesh userData={{ noShadow: true }}>
              <sphereGeometry args={[R, 96, 96]} />
              <meshPhysicalMaterial color="#071a44" roughness={0.55} metalness={0.2} clearcoat={0.6} clearcoatRoughness={0.4} emissive="#03102e" />
            </mesh>
            <Atmosphere radius={R} color="#3a8bff" power={2.2} intensity={1.8} scale={1.09} />
            <LandDots />
            {tubes.map((g, i) => {
              const start = s.dur * (0.32 + i * 0.12);
              const k = interpolate(s.frame, [start, start + 32], [0, 1], { ...clamp, easing: (x) => 1 - (1 - x) ** 2 });
              g.setDrawRange(0, Math.floor((g.index!.count / 6) * k) * 6);
              const curve = arcCurve(routes[i]);
              const head = curve.getPoint(Math.max(0.001, k));
              const land = interpolate(s.frame, [start + 30, start + 54], [0, 1], clamp);
              const to = onSphere(routes[i].to[0], routes[i].to[1], R * 1.004);
              return (
                <group key={i}>
                  <mesh geometry={g} userData={{ noShadow: true }}><meshBasicMaterial color={new THREE.Color(ARC).multiplyScalar(1.8)} toneMapped={false} /></mesh>
                  {k > 0 && k < 1 ? <mesh position={head} userData={{ noShadow: true }}><sphereGeometry args={[0.035, 16, 12]} /><meshBasicMaterial color={new THREE.Color("#fff3c4").multiplyScalar(3)} toneMapped={false} /></mesh> : null}
                  {[routes[i].from, routes[i].to].map(([lo, la], e) => (
                    <mesh key={e} position={onSphere(lo, la, R * 1.006)} scale={k > (e ? 0.99 : 0) ? 1 : 0} userData={{ noShadow: true }}>
                      <sphereGeometry args={[0.03, 12, 10]} />
                      <meshBasicMaterial color={new THREE.Color(ARC).multiplyScalar(2.5)} toneMapped={false} />
                    </mesh>
                  ))}
                  {land > 0 && land < 1 ? (
                    <mesh position={to} onUpdate={(m) => m.lookAt(to.clone().multiplyScalar(2))} scale={0.05 + land * 0.25} userData={{ noShadow: true }}>
                      <ringGeometry args={[0.8, 1, 48]} />
                      <meshBasicMaterial color={ARC} transparent opacity={1 - land} side={THREE.DoubleSide} toneMapped={false} />
                    </mesh>
                  ) : null}
                </group>
              );
            })}
          </group>
        </group>
      </group>
    );
  },
  labels: (s) => {
    const pins: Pin[] = s.v.pins ?? [];
    return pins
      .map((p) => {
        const w = toWorld(onSphere(p.lon, p.lat, R * 1.03), s);
        return w.z > 0.4 ? { text: p.label, cue: p.cue, at: [w.x, w.y, w.z] as V3 } : null;
      })
      .filter((x): x is NonNullable<typeof x> => x != null);
  },
};
