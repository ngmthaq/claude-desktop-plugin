// Glass Icons (#15): frosted, iridescent glass app icons floating over a pastel gradient. Real
// refraction: glowing colour orbs drift behind the glass; soft shadows below; symbols on top.
import { useMemo } from "react";
import { spring, useCurrentFrame } from "remotion";
import { useSceneConfig } from "../../../shared/lib/anim";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { ramp, useAppear } from "../../../shared/lib/kit";
import { useLayout, useTheme } from "../../../shared/theme";
import { Glow, ShadowCatcher } from "../materials";
import type { ShapeDef, ShapeProps, V3 } from "../kit";

type Icon = { symbol: string; color?: string; label?: string; sub?: string; cue?: string };
const PALETTE = ["#8b5cf6", "#f472b6", "#60a5fa", "#34d399", "#fbbf24"];
const icons = (s: ShapeProps): Icon[] => (s.v.icons ?? [{ symbol: "✦", label: "Design", sub: "Mockup từ một câu lệnh" }, { symbol: "✎" }, { symbol: "♪" }, { symbol: "⌘" }]).slice(0, 5);
const posOf = (i: number, n: number, frame: number, vertical: boolean): V3 => {
  if (i === 0) return [0, 0.5 + Math.sin(frame / 25) * 0.08, 0];
  const a = ((i - 1) / Math.max(1, n - 1)) * Math.PI * 2 + 0.6;
  const r = vertical ? 1.6 : 2.7;
  return [Math.cos(a) * r, 0.4 + Math.sin(a) * r * 0.75 + Math.sin(frame / 22 + i) * 0.1, -1.1];
};

export const glass: ShapeDef = {
  lights: "studio",
  lightSize: 5,
  look: { env: 1.1, exposure: 1.05, bloom: { strength: 0.4, radius: 0.7, threshold: 0.85 }, vignette: 0.5 },
  shot: ({ vertical, frame }) => ({ pos: [Math.sin(frame / 80) * 0.6, 0.6, vertical ? 9.5 : 8.4], look: [0, vertical ? 0.35 : -0.15, 0], fov: 38 }),
  World: (s) => {
    const list = icons(s);
    const geo = useMemo(() => new RoundedBoxGeometry(1.6, 1.6, 0.42, 8, 0.38), []);
    return (
      <group>
        <ShadowCatcher y={-2.2} opacity={0.12} />
        {/* colour orbs behind the glass (what the glass refracts) */}
        {PALETTE.map((c, k) => {
          const a = k * 1.3 + s.frame / 70;
          return (
            <group key={k} position={[Math.cos(a) * 2.2, 0.4 + Math.sin(a * 1.3) * 1.4, -3.2 - (k % 2)]}>
              <mesh userData={{ noShadow: true }}><sphereGeometry args={[0.55, 32, 24]} /><meshBasicMaterial color={c} toneMapped={false} /></mesh>
              <Glow position={[0, 0, 0]} size={3.4} color={c} opacity={0.5} />
            </group>
          );
        })}
        {list.map((ic, i) => {
          const pop = spring({ frame: s.frame - 4 - i * 6, fps: s.fps, config: { damping: 11 } });
          const [x, y, z] = posOf(i, list.length, s.frame, s.vertical);
          const sc = (i === 0 ? 1.35 : 0.8) * pop;
          const col = ic.color ?? PALETTE[i % PALETTE.length];
          return (
            <mesh key={i} geometry={geo} position={[x, y, z]} scale={sc} rotation={[0.18 + Math.sin(s.frame / 40 + i) * 0.08, -0.28 + Math.sin(s.frame / 50 + i) * 0.15, 0]}>
              <meshPhysicalMaterial color="#ffffff" attenuationColor={col} attenuationDistance={2.6} transmission={1} thickness={0.6} roughness={0.12} ior={1.45} iridescence={0.7} iridescenceIOR={1.3} clearcoat={1} clearcoatRoughness={0.05} specularIntensity={1} />
            </mesh>
          );
        })}
      </group>
    );
  },
  Overlay: ({ v, project }) => {
    const t = useTheme();
    const L = useLayout();
    const frame = useCurrentFrame();
    const { fps } = useSceneConfig();
    const s = { v, frame } as ShapeProps;
    const list = icons(s);
    const at = useAppear(list, 0.5, 12);
    return (
      <>
        {list.map((ic, i) => {
          const p = project(posOf(i, list.length, frame, L.vertical));
          const pop = spring({ frame: frame - 4 - i * 6, fps, config: { damping: 11 } });
          return (
            <div key={i} style={{ position: "absolute", left: p.x, top: p.y, transform: `translate(-50%,-50%) scale(${pop})`, color: "#fff", fontSize: L.unit * (i === 0 ? 11 : 6), lineHeight: 1, textShadow: "0 2px 14px rgba(60,20,120,0.35)", opacity: 0.95 }}>{ic.symbol}</div>
          );
        })}
        {list[0]?.label ? (
          <div style={{ position: "absolute", left: "50%", top: L.vertical ? Math.min(project([0, -1.1, 0]).y, L.height - L.padBottom - L.unit * (v.value != null ? 32 : 14)) : project([0, -1.1, 0]).y, maxWidth: L.vertical ? L.contentW : undefined, transform: `translateX(-50%) translateY(${(1 - ramp(frame, at[0] + 10, 12)) * L.unit * 3}px)`, opacity: ramp(frame, at[0] + 10, 12), background: "rgba(255,255,255,0.55)", backdropFilter: "blur(16px)", border: "1px solid rgba(255,255,255,0.8)", borderRadius: L.unit * 2.4, padding: `${L.unit * 1.3}px ${L.unit * 3.2}px`, fontFamily: t.font, textAlign: "center", boxShadow: "0 12px 36px rgba(120,80,200,0.18)" }}>
            <div style={{ fontWeight: 800, fontSize: L.unit * 4.6, color: "#1d1b22" }}>{list[0].label}</div>
            {list[0].sub ? <div style={{ fontWeight: 600, fontSize: L.unit * 3, color: "#5b5566" }}>{list[0].sub}</div> : null}
          </div>
        ) : null}
      </>
    );
  },
};
