import { AbsoluteFill, useCurrentFrame } from "remotion";
import { useSceneConfig } from "../../shared/lib/anim";
import { useExit } from "../../shared/lib/anim";
import { useAppear } from "../../shared/lib/kit";
import { useLayout, useTheme } from "../../shared/theme";

export type TermLine = {
  /** a command typed after the prompt */
  cmd?: string;
  /** an output line */
  out?: string;
  /** output colour: ok (green), warn (amber), err (red), dim */
  tone?: "ok" | "warn" | "err" | "dim";
  /** an ASCII table: first row is the header; cells starting with ✓/✗ are coloured */
  table?: string[][];
  cue?: string;
};
export type TerminalVisual = {
  /** big glowing headline typed above the window (use \n for 2 lines) */
  title?: string;
  /** window title, e.g. "bash — 80×24" */
  window?: string;
  prompt?: string;
  lines: TermLine[];
};

/** Glowing green terminal: commands type themselves, logs print, warnings flash, ASCII tables. */
export const TerminalScene: React.FC<{ visual: TerminalVisual }> = ({ visual }) => {
  const t = useTheme();
  const L = useLayout();
  const frame = useCurrentFrame();
  const { fps } = useSceneConfig();
  const exit = useExit();
  const lines = visual.lines ?? [];
  const at = useAppear(lines, 0.8, visual.title ? 18 : 6);
  const f = L.unit * (L.vertical ? 3.6 : 2.8);
  const glow = `0 0 ${f * 0.35}px ${t.accent}`;
  const color = (tone?: string) => (tone === "warn" ? t.accent2 : tone === "err" ? "#ff4d4d" : tone === "dim" ? `${t.accent}99` : t.accent);
  const prompt = visual.prompt ?? "$";
  const titleChars = Math.floor((frame / fps) * 30);
  // 9:16: the window ends where the captions start
  const titleH = visual.title ? visual.title.split("\n").length * L.unit * 9 + L.unit * 3 : 0;
  const roomH = L.vertical ? L.height - L.padTop - L.padBottom - titleH - L.unit * 10 : L.height * 0.5;
  const maxRows = Math.max(3, Math.floor(roomH / (f * 1.25)));
  // rows printed so far (tables count as their height), oldest scroll off the top
  const rows: React.ReactNode[] = [];
  lines.forEach((ln, i) => {
    if (frame < at[i]) return;
    if (ln.cmd != null) {
      const n = Math.floor(((frame - at[i]) / fps) * 26);
      const typed = ln.cmd.slice(0, n);
      const done = typed.length >= ln.cmd.length;
      rows.push(
        <div key={`c${i}`}>
          <span style={{ color: t.accent2 }}>{prompt} </span>
          {typed}
          {!done && frame % 16 < 8 ? "█" : ""}
        </div>,
      );
    } else if (ln.table) {
      const w = ln.table[0].map((_, c) => Math.max(...ln.table!.map((r) => (r[c] ?? "").length)) + 2);
      const sep = "+" + w.map((x) => "-".repeat(x)).join("+") + "+";
      rows.push(<div key={`t${i}a`}>{sep}</div>);
      ln.table.forEach((r, ri) => {
        rows.push(
          <div key={`t${i}r${ri}`} style={{ whiteSpace: "pre" }}>
            |
            {r.map((cell, c) => (
              <span key={c} style={{ color: cell.startsWith("✗") ? "#ff4d4d" : cell.startsWith("✓") ? t.accent : undefined }}>
                {(" " + cell).padEnd(w[c])}
                <span style={{ color: t.accent }}>|</span>
              </span>
            ))}
          </div>,
        );
        if (ri === 0) rows.push(<div key={`t${i}b`}>{sep}</div>);
      });
      rows.push(<div key={`t${i}c`}>{sep}</div>);
    } else {
      const flash = ln.tone === "err" || ln.tone === "warn" ? (frame - at[i] < 12 && frame % 6 < 3 ? 0.35 : 1) : 1;
      rows.push(
        <div key={`o${i}`} style={{ color: color(ln.tone), opacity: flash }}>
          {ln.out}
        </div>,
      );
    }
  });
  const shown = rows.slice(Math.max(0, rows.length - maxRows));
  return (
    <AbsoluteFill style={{ opacity: exit, fontFamily: t.pixel, color: t.accent, textShadow: glow, padding: `${L.vertical ? L.padTop : L.unit * 5}px ${L.padX * (L.vertical ? 1 : 0.6)}px 0` }}>
      {visual.title ? (
        <div style={{ fontSize: L.unit * (L.vertical ? 9 : 7), lineHeight: 1, whiteSpace: "pre-wrap", marginBottom: L.unit * 3, color: "#eafff0", textShadow: `0 0 ${L.unit}px ${t.accent}` }}>
          {visual.title.split("\n").map((l, i, arr) => {
            const before = arr.slice(0, i).join("").length;
            const vis = l.slice(0, Math.max(0, titleChars - before));
            return (
              <div key={i} style={{ color: i === arr.length - 1 && arr.length > 1 ? "#ff4d4d" : undefined }}>
                {vis || " "}
              </div>
            );
          })}
        </div>
      ) : null}
      <div style={{ border: `1px solid ${t.accent}66`, borderRadius: L.unit * 1.2, background: "rgba(0,20,6,0.65)", boxShadow: `0 0 ${L.unit * 4}px ${t.accent}22` }}>
        <div style={{ display: "flex", alignItems: "center", gap: L.unit, padding: `${L.unit * 0.8}px ${L.unit * 1.6}px`, borderBottom: `1px solid ${t.accent}44`, fontSize: f * 0.75 }}>
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
            <span key={c} style={{ width: f * 0.5, height: f * 0.5, borderRadius: "50%", background: c, display: "inline-block", boxShadow: "none" }} />
          ))}
          <span style={{ marginLeft: L.unit, opacity: 0.7 }}>{visual.window ?? "bash"}</span>
        </div>
        <div style={{ padding: L.unit * 2, fontSize: f, lineHeight: 1.25, minHeight: f * 1.25 * Math.min(maxRows, 8), wordBreak: "break-all" }}>
          {shown}
          {lines.length && frame >= at[lines.length - 1] + 20 ? <div>{frame % 20 < 10 ? `${prompt} █` : `${prompt}`}</div> : null}
        </div>
      </div>
    </AbsoluteFill>
  );
};
