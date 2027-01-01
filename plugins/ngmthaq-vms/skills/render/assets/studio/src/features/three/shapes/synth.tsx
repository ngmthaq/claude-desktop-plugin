// Synth Grid (#20): retro neon — a glowing grid scrolls toward a banded sunset sun (shader), with
// solid mountains traced in neon, a starfield and heavy bloom.
import { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { ramp, rng, useAppear } from "../../../shared/lib/kit";
import { useLayout, useTheme } from "../../../shared/theme";
import { Glow, Stars } from "../materials";
import type { ShapeDef } from "../kit";

const sunMaterial = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    toneMapped: false,
    uniforms: { t: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform float t; varying vec2 vUv;
      void main(){
        vec2 p = vUv * 2.0 - 1.0;
        if (length(p) > 1.0) discard;
        vec3 top = vec3(1.0, 0.92, 0.35), bot = vec3(1.0, 0.18, 0.62);
        vec3 col = mix(bot, top, smoothstep(-0.7, 0.8, p.y)) * 1.0;
        // dark bands below the middle that get thicker toward the bottom and scroll slowly
        float y = (0.15 - p.y);
        float w = smoothstep(0.0, 1.0, y) * 0.9;
        float cut = step(fract(y * 7.0 - t), w * 0.6) * step(0.0, y);
        gl_FragColor = vec4(col, 1.0 - cut);
      }`,
  });

const gridMaterial = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    uniforms: { off: { value: 0 }, col: { value: new THREE.Color("#ff3fd8").multiplyScalar(2.4) } },
    vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float off; uniform vec3 col; varying vec3 vW;
      void main(){
        vec2 c = vec2(vW.x, vW.z + off) / 2.0;
        vec2 g = abs(fract(c - 0.5) - 0.5) / fwidth(c);
        float line = 1.0 - min(min(g.x, g.y) / 1.4, 1.0);
        float glow = 1.0 - min(min(g.x, g.y) / 7.0, 1.0);
        float fade = smoothstep(-60.0, -6.0, vW.z) * 0.85 + 0.15;
        float a = (line + glow * 0.35) * fade;
        gl_FragColor = vec4(col * (line + glow * 0.4), a);
      }`,
  });

export const synth: ShapeDef = {
  lights: "none",
  dark: true,
  fog: ["#2b0548", 16, 70],
  look: { env: 0, bloom: { strength: 0.75, radius: 0.55, threshold: 0.75 }, vignette: 1.3, grain: 0.06, shadows: false, sky: ["#06011a", "#5a0a6e"] },
  shot: ({ frame }) => ({ pos: [Math.sin(frame / 90) * 0.4, 1.3, 8], look: [0, 2.2, -20], fov: 55 }),
  World: ({ frame }) => {
    const sun = useMemo(sunMaterial, []);
    const grid = useMemo(gridMaterial, []);
    sun.uniforms.t.value = frame * 0.01;
    grid.uniforms.off.value = frame * 0.12;
    const hills = useMemo(() => {
      const make = (side: number) => {
        const g = new THREE.PlaneGeometry(40, 14, 40, 10);
        const pos = g.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i);
          const y = pos.getY(i);
          const edge = Math.min(1, Math.max(0, (20 + x * side) / 5)); // flat at the road side, full height 5 units out
          const peak = Math.abs(Math.sin(x * 0.45 + side) * 3.2 + Math.sin(x * 1.3) * 1.2 + rng(i) * 0.8) * edge * 1.6;
          pos.setZ(i, peak * (1 - Math.abs(y) / 7));
        }
        g.computeVertexNormals();
        return g;
      };
      return [make(-1), make(1)];
    }, []);
    return (
      <group>
        <Stars count={1400} radius={120} size={1.4} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, 0]} userData={{ noShadow: true }}><planeGeometry args={[300, 300]} /><meshBasicMaterial color="#0d0118" /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -20]} material={grid} userData={{ noShadow: true }}><planeGeometry args={[160, 120]} /></mesh>
        <group position={[0, 8, -60]}>
          <Glow position={[0, 0, -1]} size={40} color="#ff3f9a" opacity={0.1} />
          <mesh material={sun} userData={{ noShadow: true }}><planeGeometry args={[30, 30]} /></mesh>
        </group>
        {hills.map((g, k) => {
          const side = k ? 1 : -1;
          return (
            <group key={k} position={[side * 23, 0, -40]} rotation={[-Math.PI / 2, 0, 0]}>
              <mesh geometry={g} userData={{ noShadow: true }}><meshBasicMaterial color="#12021f" /></mesh>
              <mesh geometry={g} position={[0, 0, 0.02]} userData={{ noShadow: true }}><meshBasicMaterial color={new THREE.Color("#28e7ff").multiplyScalar(1.6)} wireframe transparent opacity={0.55} toneMapped={false} /></mesh>
            </group>
          );
        })}
      </group>
    );
  },
  Overlay: ({ v }) => {
    const t = useTheme();
    const L = useLayout();
    const frame = useCurrentFrame();
    const items: { text: string; cue?: string }[] = v.items ?? [];
    const at = useAppear(items, 0.7, 16);
    return (
      <>
        {v.title ? (
          <div style={{ position: "absolute", top: L.vertical ? L.padTop + L.unit * 4 : L.unit * 4, left: L.vertical ? L.padX : 0, right: L.vertical ? L.padX : 0, textAlign: "center", fontFamily: t.impact, fontStyle: "italic", fontSize: L.unit * (L.vertical ? 12 : 9), lineHeight: L.vertical ? 1.08 : 0.95, textTransform: "uppercase", background: "linear-gradient(180deg, #ffffff 0%, #9fe8ff 45%, #ff3fd8 52%, #ffb347 100%)", WebkitBackgroundClip: "text", color: "transparent", filter: `drop-shadow(0 0 ${L.unit}px #ff3fd8)`, transform: `scale(${0.9 + ramp(frame, 0, 14) * 0.1})` }}>
            {v.title}
          </div>
        ) : null}
        <div style={{ position: "absolute", left: L.vertical ? L.padX : L.width * 0.3, right: L.vertical ? L.padX : L.width * 0.3, top: L.vertical ? L.height * 0.44 : L.height * 0.45, display: "flex", flexDirection: "column", gap: L.unit * 1.6 }}>
          {items.map((it, i) => (
            <div key={i} style={{ opacity: ramp(frame, at[i], 8), transform: `translate${L.vertical ? "Y" : "X"}(${(1 - ramp(frame, at[i], 8)) * L.unit * (L.vertical ? 4 : -10)}px)`, display: "flex", alignItems: "center", gap: L.unit * 2, border: `2px solid ${t.accent2}`, background: "rgba(20,2,31,0.7)", borderRadius: L.unit, padding: `${L.unit}px ${L.unit * 2}px`, color: "#fff", fontFamily: t.font, fontWeight: 800, fontSize: L.unit * (L.vertical ? 4.4 : 3.4), boxShadow: `0 0 ${L.unit * 2}px ${t.accent2}88` }}>
              <span style={{ color: t.accent, fontFamily: t.mono }}>{String(i + 1).padStart(2, "0")}</span>
              {it.text}
            </div>
          ))}
        </div>
      </>
    );
  },
};
