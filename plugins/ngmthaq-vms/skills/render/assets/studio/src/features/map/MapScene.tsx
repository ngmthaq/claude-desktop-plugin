import { geoNaturalEarth1, geoPath, geoInterpolate } from "d3-geo";
import { useSceneConfig } from "../../shared/lib/anim";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import { useMemo } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import world from "world-atlas/countries-110m.json";
import { SceneShell } from "../../shared/components/SceneShell";
import { useCue, useStagger } from "../../shared/lib/anim";
import { nearVietnam, VN_ISLANDS } from "../../shared/lib/vnIslands";
import { useLayout, useTheme } from "../../shared/theme";

// World map from Natural Earth (public domain) via the world-atlas package — bundled, works offline.
// Country names are Natural Earth's English names ("Vietnam", "United States of America"…);
// common Vietnamese names are accepted too (see ALIASES).

export type MapPin = { lon: number; lat: number; label?: string; cue?: string };
export type MapVisual = {
  heading?: string;
  /** countries to colour: names, or { name, color } */
  highlight?: (string | { name: string; color?: string; cue?: string })[];
  pins?: MapPin[];
  /** arcs that draw from one place to another: [lon, lat] pairs */
  routes?: { from: [number, number]; to: [number, number]; cue?: string }[];
  /** "auto" (default: zoom to the highlights and pins) | "world" | { lon, lat, zoom } */
  focus?: "auto" | "world" | { lon: number; lat: number; zoom?: number };
  /** Hoàng Sa and Trường Sa are always drawn as part of Việt Nam. true also keeps them in the camera
   *  frame (automatic when Việt Nam is highlighted or a pin/route is in or near Việt Nam). */
  vnIslands?: boolean;
  caption?: string;
};

const ALIASES: Record<string, string> = {
  "việt nam": "Vietnam", "viet nam": "Vietnam", "mỹ": "United States of America", "hoa kỳ": "United States of America",
  usa: "United States of America", "trung quốc": "China", "nhật bản": "Japan", "hàn quốc": "South Korea",
  "triều tiên": "North Korea", "lào": "Laos", "campuchia": "Cambodia", "thái lan": "Thailand",
  "philippines": "Philippines", "malaysia": "Malaysia", "singapore": "Singapore", "indonesia": "Indonesia",
  "myanmar": "Myanmar", "ấn độ": "India", "nga": "Russia", "anh": "United Kingdom", "pháp": "France",
  "đức": "Germany", "ý": "Italy", "tây ban nha": "Spain", "úc": "Australia", "canada": "Canada",
  "brazil": "Brazil", "ai cập": "Egypt", "nam phi": "South Africa", "mexico": "Mexico", "đài loan": "Taiwan",
};
const canon = (name: string) => ALIASES[name.toLocaleLowerCase().trim()] ?? name;


const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const MapScene: React.FC<{ visual: MapVisual }> = ({ visual }) => {
  const t = useTheme();
  const L = useLayout();
  const frame = useCurrentFrame();
  const { durationInFrames } = useSceneConfig();
  const W = 1000;
  const H = L.vertical ? Math.min(1100, 1237 - (visual.heading ? 175 : 0) - (visual.caption ? 115 : 0)) : 560;

  const countries = useMemo(() => {
    const topo = world as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>;
    return (feature(topo, topo.objects.countries) as FeatureCollection<Geometry, { name: string }>).features;
  }, []);

  const hl = (visual.highlight ?? []).map((h) => (typeof h === "string" ? { name: canon(h) } : { ...h, name: canon(h.name) }));
  const hlNames = new Set(hl.map((h) => h.name.toLowerCase()));
  // Hoàng Sa and Trường Sa are always drawn; this decides whether the camera also frames them.
  const vnFocus =
    visual.vnIslands === true ||
    hlNames.has("vietnam") ||
    (visual.pins ?? []).some((p) => nearVietnam(p.lon, p.lat)) ||
    (visual.routes ?? []).some((r) => nearVietnam(...r.from) || nearVietnam(...r.to));
  const projection = useMemo(() => geoNaturalEarth1().fitExtent([[10, 10], [W - 10, H - 10]], { type: "Sphere" }), [H]);
  const path = geoPath(projection);

  // camera target: bbox of highlighted countries + pins + routes, in projected px
  const target = useMemo(() => {
    const focus = visual.focus ?? "auto";
    if (focus === "world") return { x: W / 2, y: H / 2, k: 1 };
    if (typeof focus === "object") {
      const [x, y] = projection([focus.lon, focus.lat]) ?? [W / 2, H / 2];
      return { x, y, k: focus.zoom ?? 3 };
    }
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    const add = (p: [number, number] | null) => {
      if (!p) return;
      x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]);
    };
    for (const f of countries) {
      if (!hlNames.has(f.properties.name.toLowerCase())) continue;
      const [[a, b], [c, d]] = path.bounds(f as Feature);
      add([a, b]); add([c, d]);
    }
    for (const p of visual.pins ?? []) add(projection([p.lon, p.lat]));
    for (const r of visual.routes ?? []) { add(projection(r.from)); add(projection(r.to)); }
    if (vnFocus) for (const g of VN_ISLANDS) for (const p of g.pts) add(projection(p));
    if (!Number.isFinite(x0)) return { x: W / 2, y: H / 2, k: 1 };
    const bw = Math.max(20, x1 - x0);
    const bh = Math.max(20, y1 - y0);
    const k = Math.max(1, Math.min(10, Math.min(W / bw, H / bh) * 0.62));
    return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, k };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countries, H, projection, JSON.stringify(visual)]);

  // fly from the whole world to the target in the first ~40% of the scene
  const fly = interpolate(frame, [4, Math.min(durationInFrames * 0.4, 70)], [0, 1], { ...clamp, easing: (x) => 1 - (1 - x) ** 3 });
  const k = interpolate(fly, [0, 1], [1, target.k]);
  const cx = interpolate(fly, [0, 1], [W / 2, target.x]);
  const cy = interpolate(fly, [0, 1], [H / 2, target.y]);
  const transform = `translate(${W / 2} ${H / 2}) scale(${k}) translate(${-cx} ${-cy})`;

  const stagger = useStagger(Math.max(1, hl.length + (visual.pins?.length ?? 0) + (visual.routes?.length ?? 0)), 0.75, Math.min(durationInFrames * 0.4, 70));
  const cueOr = (word: string | undefined, i: number) => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const c = useCue(word ?? "\u0000", 0);
    return word && c > 0 ? c : stagger(i);
  };
  const hlAt = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => cueOr(typeof visual.highlight?.[i] === "object" ? (visual.highlight?.[i] as { cue?: string }).cue : undefined, i));
  const pinAt = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => cueOr(visual.pins?.[i]?.cue, hl.length + i));
  const routeAt = [0, 1, 2, 3].map((i) => cueOr(visual.routes?.[i]?.cue, hl.length + (visual.pins?.length ?? 0) + i));
  const palette = [t.accent2, t.accent, "#2ec4b6", "#ff6b8b", "#9ad14b", "#7c5cff"];

  const labelSize = (L.vertical ? 34 : 24) / k;
  return (
    <SceneShell heading={visual.heading}>
      <div style={{ display: "flex", flexDirection: "column", gap: L.unit * 2, alignItems: "center" }}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto", borderRadius: L.unit * 2, background: "rgba(79,140,255,0.08)" }}>
          <defs>
            <clipPath id="vms-map-clip">
              <rect width={W} height={H} rx={20} />
            </clipPath>
          </defs>
          <g clipPath="url(#vms-map-clip)">
            <g transform={transform}>
              <path d={path({ type: "Sphere" }) ?? ""} fill="rgba(79,140,255,0.10)" />
              {countries.map((f, i) => {
                const idx = hl.findIndex((h) => h.name.toLowerCase() === f.properties.name.toLowerCase());
                const on = idx >= 0 ? interpolate(frame, [hlAt[Math.min(idx, 7)], hlAt[Math.min(idx, 7)] + 12], [0, 1], clamp) : 0;
                const color = idx >= 0 ? (hl[idx].color ?? palette[idx % palette.length]) : "";
                return (
                  <path
                    key={i}
                    d={path(f as Feature) ?? ""}
                    fill={idx >= 0 && on > 0 ? color : "rgba(255,255,255,0.16)"}
                    fillOpacity={idx >= 0 ? 0.25 + 0.75 * on : 1}
                    stroke={t.bg}
                    strokeWidth={0.8 / k}
                  />
                );
              })}
              {VN_ISLANDS.map((g) => {
                // same colour and timing as Việt Nam when it is highlighted, plain land colour otherwise
                const vi = hl.findIndex((h) => h.name.toLowerCase() === "vietnam");
                const on = vi >= 0 ? interpolate(frame, [hlAt[vi], hlAt[vi] + 12], [0, 1], clamp) : 0;
                const color = vi >= 0 && on > 0 ? hl[vi].color ?? palette[vi % palette.length] : "rgba(255,255,255,0.55)";
                const [lx, ly] = projection(g.pts[0]) ?? [0, 0];
                return (
                  <g key={g.label}>
                    {g.pts.map((p, j) => {
                      const [x, y] = projection(p) ?? [0, 0];
                      return <circle key={j} cx={x} cy={y} r={2.4 / k + 0.25} fill={color} />;
                    })}
                    {k > 2.5 ? (
                      <text
                        x={lx + 8 / k}
                        y={ly - 6 / k}
                        fill={t.fg}
                        stroke={t.bg}
                        strokeWidth={3 / k}
                        paintOrder="stroke"
                        fontFamily={t.font}
                        fontWeight={600}
                        fontSize={labelSize * 0.7}
                      >
                        {g.label}
                      </text>
                    ) : null}
                  </g>
                );
              })}
              {(visual.routes ?? []).slice(0, 4).map((r, i) => {
                const interp = geoInterpolate(r.from, r.to);
                const prog = interpolate(frame, [routeAt[i], routeAt[i] + 30], [0, 1], clamp);
                const steps = 40;
                const pts: string[] = [];
                for (let s = 0; s <= steps * prog; s++) {
                  const p = projection(interp(s / steps));
                  if (p) pts.push(`${p[0]},${p[1]}`);
                }
                return pts.length > 1 ? (
                  <polyline key={i} points={pts.join(" ")} fill="none" stroke={t.accent2} strokeWidth={4 / k} strokeLinecap="round" strokeDasharray={`${10 / k} ${7 / k}`} />
                ) : null;
              })}
              {(visual.pins ?? []).slice(0, 8).map((p, i) => {
                const [x, y] = projection([p.lon, p.lat]) ?? [0, 0];
                const on = interpolate(frame, [pinAt[i], pinAt[i] + 8, pinAt[i] + 14], [0, 1.25, 1], clamp);
                const r = 9 / k;
                return (
                  <g key={i} transform={`translate(${x} ${y}) scale(${on})`}>
                    <circle r={r * 2.2} fill={t.accent2} opacity={0.25} />
                    <circle r={r} fill={t.accent2} stroke="#fff" strokeWidth={2.5 / k} />
                    {p.label ? (
                      <text
                        y={-r * 1.8}
                        textAnchor="middle"
                        fill="#fff"
                        stroke={t.bg}
                        strokeWidth={4 / k}
                        paintOrder="stroke"
                        fontFamily={t.font}
                        fontWeight={800}
                        fontSize={labelSize}
                      >
                        {p.label}
                      </text>
                    ) : null}
                  </g>
                );
              })}
            </g>
          </g>
        </svg>
        {visual.caption ? <div style={{ fontSize: L.unit * (L.vertical ? 4.6 : 3.6), color: t.muted, textAlign: "center" }}>{visual.caption}</div> : null}
      </div>
    </SceneShell>
  );
};
