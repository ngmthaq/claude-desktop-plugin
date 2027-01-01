import { interpolate, useCurrentFrame } from "remotion";
import { SceneShell } from "../../shared/components/SceneShell";
import { useStagger } from "../../shared/lib/anim";
import { useLayout, useTheme } from "../../shared/theme";

export type DiagramVisual = {
  heading?: string;
  nodes: { id: string; label: string; note?: string }[];
  edges?: { from: string; to: string; label?: string }[];
  /** "flow" = nodes in a line (default). "hub" = first node in the center, others around it. */
  layout?: "flow" | "hub";
};

/** Boxes pop in one at a time, arrows draw themselves between them. */
export const DiagramScene: React.FC<{ visual: DiagramVisual }> = ({ visual }) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const L = useLayout();
  const { unit, vertical } = L;
  const nodes = visual.nodes;
  const edges: { from: string; to: string; label?: string }[] =
    visual.edges ??
    (visual.layout === "hub"
      ? nodes.slice(1).map((n) => ({ from: nodes[0].id, to: n.id }))
      : nodes.slice(1).map((n, i) => ({ from: nodes[i].id, to: n.id })));

  const W = L.width - L.padX * 2;
  const H = L.height - L.padTop - L.padBottom - (visual.heading ? unit * 16 : 0);
  const boxW = vertical ? W * 0.7 : Math.min(W / Math.max(nodes.length, 1) - unit * 4, unit * 38);
  const boxH = unit * (vertical ? 13 : 15);

  const pos: Record<string, { x: number; y: number }> = {};
  // 9:16 hub: the centre box in the middle row, the others in rows above and below it
  const vhub = vertical && visual.layout === "hub" && nodes.length > 1;
  const above = Math.ceil((nodes.length - 1) / 2);
  const cellW = Math.min((W - unit * 3 * (Math.max(above, 2) - 1)) / Math.max(above, 2), unit * 40);
  if (vhub) {
    pos[nodes[0].id] = { x: W / 2, y: H / 2 };
    nodes.slice(1).forEach((n, i, arr) => {
      const up = i < above;
      const count = up ? above : arr.length - above;
      const k = up ? i : i - above;
      pos[n.id] = { x: W / 2 + (k - (count - 1) / 2) * (cellW + unit * 3), y: up ? boxH : H - boxH };
    });
  } else if (visual.layout === "hub") {
    const r = Math.min(W, H) * 0.38;
    pos[nodes[0].id] = { x: W / 2, y: H / 2 };
    nodes.slice(1).forEach((n, i, arr) => {
      const a = -Math.PI / 2 + (i / arr.length) * Math.PI * 2;
      pos[n.id] = { x: W / 2 + Math.cos(a) * r * (vertical ? 0.9 : 1.6), y: H / 2 + Math.sin(a) * r };
    });
  } else {
    nodes.forEach((n, i) => {
      const f = nodes.length === 1 ? 0.5 : i / (nodes.length - 1);
      pos[n.id] = vertical
        ? { x: W / 2, y: boxH / 2 + f * (H - boxH) }
        : { x: boxW / 2 + f * (W - boxW), y: H / 2 };
    });
  }

  const steps = nodes.length + edges.length;
  const at = useStagger(steps, 0.75);
  // order: node0, edge0, node1, edge1, ...
  const nodeAt = (i: number) => at(i * 2);
  const edgeAt = (i: number) => at(i * 2 + 1);
  const hw = (vertical || visual.layout === "hub" ? Math.min(boxW, unit * 48) : boxW) / 2;
  const hwOf = (id: string) => (vhub && id !== nodes[0].id ? cellW / 2 : hw);

  return (
    <SceneShell heading={visual.heading}>
      <div style={{ position: "relative", width: W, height: H }}>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill={t.accent2} />
            </marker>
          </defs>
          {edges.map((e, i) => {
            const a = pos[e.from];
            const b = pos[e.to];
            if (!a || !b) return null;
            // shorten line so it starts/ends at box borders (approx.)
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const len = Math.hypot(dx, dy) || 1;
            const ux = dx / len;
            const uy = dy / len;
            const padOf = (id: string) =>
              Math.min(Math.abs(ux) > 1e-3 ? hwOf(id) / Math.abs(ux) : Infinity, Math.abs(uy) > 1e-3 ? boxH / 2 / Math.abs(uy) : Infinity) + unit;
            const pa = padOf(e.from);
            const pb = padOf(e.to);
            const x1 = a.x + ux * pa;
            const y1 = a.y + uy * pa;
            const x2 = b.x - ux * pb;
            const y2 = b.y - uy * pb;
            const segLen = Math.hypot(x2 - x1, y2 - y1);
            const p = interpolate(frame, [edgeAt(i), edgeAt(i) + 12], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return (
              <g key={i}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={t.accent2}
                  strokeWidth={unit * 0.6}
                  strokeDasharray={segLen}
                  strokeDashoffset={segLen * (1 - p)}
                  markerEnd={p > 0.95 ? "url(#arrow)" : undefined}
                />
                {e.label ? (
                  <text
                    x={(x1 + x2) / 2 + (vertical ? unit * 2 : 0)}
                    y={(y1 + y2) / 2 - (vertical ? 0 : unit * 1.5)}
                    fill={t.muted}
                    fontSize={unit * 2.8}
                    fontFamily={t.font}
                    textAnchor={vertical ? "start" : "middle"}
                    opacity={p}
                  >
                    {e.label}
                  </text>
                ) : null}
              </g>
            );
          })}
        </svg>
        {nodes.map((n, i) => {
          const p = pos[n.id];
          const s = interpolate(frame, [nodeAt(i), nodeAt(i) + 10], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const isHub = visual.layout === "hub" && i === 0;
          return (
            <div
              key={n.id}
              style={{
                position: "absolute",
                left: p.x - hwOf(n.id),
                top: p.y - boxH / 2,
                width: hwOf(n.id) * 2,
                height: boxH,
                borderRadius: unit * 2.5,
                background: isHub ? t.accent : t.bg2,
                border: `${unit * 0.4}px solid ${isHub ? t.accent : "rgba(255,255,255,0.18)"}`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                padding: unit,
                opacity: s,
                transform: `scale(${interpolate(s, [0, 1], [0.6, 1])})`,
              }}
            >
              <div style={{ fontWeight: 800, fontSize: vhub && !isHub && above > 2 ? unit * 3.6 : unit * 4.4, lineHeight: 1.15 }}>{n.label}</div>
              {n.note ? <div style={{ fontSize: unit * 2.8, color: isHub ? "#fff" : t.muted, marginTop: unit * 0.6 }}>{n.note}</div> : null}
            </div>
          );
        })}
      </div>
    </SceneShell>
  );
};
