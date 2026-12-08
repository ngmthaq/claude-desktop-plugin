// Low-Poly Atlas (#12): faceted terrain in golden light — beaches, forests, snow caps, faceted
// water that moves, low-poly trees and drifting clouds; a glowing route draws across it and
// teardrop pins drop on the stops.
import { useMemo } from "react";
import * as THREE from "three";
import { interpolate, spring } from "remotion";
import { clamp, rng } from "../../../shared/lib/kit";
import { lathe } from "../materials";
import { noise2, type ShapeDef, type V3 } from "../kit";

const SIZE = 10;
const height = (x: number, z: number) => {
  const n = noise2(x * 0.33 + 3, z * 0.33 + 7) * 1.8 + noise2(x * 0.85, z * 0.85) * 0.5 + noise2(x * 2, z * 2) * 0.12 - 0.62;
  const edge = Math.max(0, Math.hypot(x, z) / (SIZE * 0.5) - 0.7) * 2.2;
  return Math.max(0.05, n - edge);
};
const toWorld = (pt: [number, number]): V3 => {
  const x = pt[0] * SIZE * 0.42;
  const z = pt[1] * SIZE * 0.42;
  return [x, height(x, z) + 0.06, z];
};
const DEFAULT_ROUTE: [number, number][] = [[-0.8, 0.6], [-0.45, 0.25], [-0.05, 0.12], [0.3, -0.25], [0.72, -0.62]];
const WATER = 0.3;

const colorAt = (y: number, n: number) =>
  y < WATER + 0.06 ? "#f0d9a0" : y < 0.75 ? (n > 0.5 ? "#7cbf4f" : "#6aae45") : y < 1.15 ? "#4c8a3c" : y < 1.45 ? "#8d7f6c" : "#f4f6f8";

export const lowpoly: ShapeDef = {
  lights: "sun",
  lightSize: 7,
  look: { env: 0.35, ao: true, bloom: { strength: 0.5, radius: 0.5, threshold: 0.88 }, vignette: 0.8, sky: ["#8fc6ff", "#fbe6c4"] },
  shot: ({ p, vertical }) => {
    const a = 0.5 + p * 0.35;
    const r = vertical ? 14 : 10.5;
    return { pos: [Math.sin(a) * r, vertical ? 10 : 7, Math.cos(a) * r], look: [0, 0.2, 0], fov: 38 };
  },
  World: ({ v, frame, dur, fps }) => {
    const terrain = useMemo(() => {
      const g = new THREE.PlaneGeometry(SIZE, SIZE, 44, 44).toNonIndexed();
      g.rotateX(-Math.PI / 2);
      const pos = g.attributes.position;
      const colors: number[] = [];
      for (let i = 0; i < pos.count; i++) pos.setY(i, height(pos.getX(i), pos.getZ(i)));
      for (let i = 0; i < pos.count; i += 3) {
        const y = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3;
        const c = new THREE.Color(colorAt(y, rng(i))).offsetHSL(0, 0, (rng(i + 1) - 0.5) * 0.05);
        for (let k = 0; k < 3; k++) colors.push(c.r, c.g, c.b);
      }
      g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
      g.computeVertexNormals();
      return g;
    }, []);
    // faceted water: a low-res plane whose vertices bob with the frame
    const water = useMemo(() => new THREE.PlaneGeometry(SIZE * 1.6, SIZE * 1.6, 30, 30).toNonIndexed(), []);
    {
      const pos = water.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), y = pos.getY(i);
        pos.setZ(i, Math.sin(x * 1.3 + frame / 12) * 0.035 + Math.cos(y * 1.1 + frame / 15) * 0.035);
      }
      pos.needsUpdate = true;
      water.computeVertexNormals();
    }
    // trees on mid-height land, away from the route
    const trees = useMemo(() => {
      const out: { x: number; z: number; y: number; s: number; pine: boolean }[] = [];
      for (let k = 0; k < 400 && out.length < 70; k++) {
        const x = (rng(k * 3) - 0.5) * SIZE * 0.9, z = (rng(k * 3 + 1) - 0.5) * SIZE * 0.9;
        const y = height(x, z);
        if (y < WATER + 0.12 || y > 1.25) continue;
        out.push({ x, z, y, s: 0.6 + rng(k * 3 + 2) * 0.6, pine: y > 0.8 || rng(k) > 0.55 });
      }
      return out;
    }, []);
    const route: [number, number][] = v.route ?? DEFAULT_ROUTE;
    const tube = useMemo(() => {
      const curve = new THREE.CatmullRomCurve3(route.map((r) => {
        const w = toWorld(r);
        return new THREE.Vector3(w[0], w[1] + 0.12, w[2]);
      }));
      // lift the path over hills between the stops
      const pts = curve.getPoints(200).map((p) => new THREE.Vector3(p.x, Math.max(p.y, height(p.x, p.z) + 0.12), p.z));
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, 0.05, 10, false);
    }, [JSON.stringify(route)]);
    const draw = interpolate(frame, [dur * 0.15, dur * 0.75], [0, 1], clamp);
    tube.setDrawRange(0, Math.floor(draw * tube.index!.count / 6) * 6);
    const pin = useMemo(() => lathe([[0.001, 0], [0.06, 0.12], [0.16, 0.34], [0.2, 0.5], [0.16, 0.64], [0.001, 0.7]], 32), []);
    return (
      <group>
        <mesh geometry={terrain}>
          <meshStandardMaterial vertexColors flatShading roughness={0.9} />
        </mesh>
        <mesh geometry={water} rotation={[-Math.PI / 2, 0, 0]} position={[0, WATER, 0]} userData={{ noShadow: true }} onUpdate={(m) => (m.receiveShadow = true)}>
          <meshPhysicalMaterial color="#2f8fd8" flatShading roughness={0.15} metalness={0.1} clearcoat={1} transparent opacity={0.88} />
        </mesh>
        {trees.map((t, i) => (
          <group key={i} position={[t.x, t.y, t.z]} scale={t.s * 0.28}>
            <mesh position={[0, 0.35, 0]}><cylinderGeometry args={[0.08, 0.12, 0.7, 5]} /><meshStandardMaterial color="#7a5232" flatShading /></mesh>
            {t.pine ? (
              <mesh position={[0, 1.1, 0]}><coneGeometry args={[0.55, 1.4, 6]} /><meshStandardMaterial color={i % 3 ? "#2f7a3f" : "#3c8f48"} flatShading /></mesh>
            ) : (
              <mesh position={[0, 1.0, 0]}><icosahedronGeometry args={[0.55, 0]} /><meshStandardMaterial color={i % 2 ? "#6bb44a" : "#86c650"} flatShading /></mesh>
            )}
          </group>
        ))}
        {[0, 1, 2].map((k) => {
          // small clouds drifting over the far half of the island (never between camera and land)
          const x = ((k * 3.7 + frame * 0.008) % 10) - 5;
          return (
            <group key={k} position={[x, 2.1 + k * 0.2, -2.6 - k * 0.9]} scale={0.55}>
              {[[-0.4, 0, 0, 0.5], [0.15, 0.15, 0, 0.65], [0.65, 0, 0.1, 0.45]].map(([cx, cy, cz, r], j) => (
                <mesh key={j} position={[cx, cy, cz]}><icosahedronGeometry args={[r, 0]} /><meshStandardMaterial color="#eef2f6" flatShading roughness={1} /></mesh>
              ))}
            </group>
          );
        })}
        <mesh geometry={tube} userData={{ noShadow: true }}>
          <meshStandardMaterial color={v.routeColor ?? "#ff4d3d"} emissive={v.routeColor ?? "#ff4d3d"} emissiveIntensity={1.4} toneMapped={false} />
        </mesh>
        {route.map((r, i) => {
          const w = toWorld(r);
          const at = dur * (0.15 + 0.6 * (i / Math.max(1, route.length - 1)));
          const drop = spring({ frame: frame - at, fps, config: { damping: 10 } });
          if (frame < at) return null;
          return (
            <group key={i} position={[w[0], w[1] + 0.05 + (1 - drop) * 1.5, w[2]]} scale={0.7}>
              <mesh geometry={pin} rotation={[Math.PI, 0, 0]} position={[0, 0.72, 0]}><meshPhysicalMaterial color="#e8392b" roughness={0.25} clearcoat={1} /></mesh>
              <mesh position={[0, 0.5, 0]}><sphereGeometry args={[0.07, 16, 12]} /><meshStandardMaterial color="#ffffff" /></mesh>
            </group>
          );
        })}
      </group>
    );
  },
  labels: ({ v }) => {
    const pins: { at: [number, number]; text: string; cue?: string }[] = v.pins ?? [];
    return pins.map((p) => {
      const w = toWorld(p.at);
      return { text: p.text, cue: p.cue, at: [w[0], w[1] + 0.75, w[2]] as V3 };
    });
  },
};
