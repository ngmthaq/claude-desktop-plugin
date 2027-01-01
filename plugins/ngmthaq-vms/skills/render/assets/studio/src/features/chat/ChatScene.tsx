import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { useExit } from "../../shared/lib/anim";
import { clamp, ramp, useAppear } from "../../shared/lib/kit";
import { useLayout, useTheme } from "../../shared/theme";

export type ChatMessage = { from: "me" | "them"; text: string; cue?: string; emoji?: string };
export type ChatVisual = {
  /** name in the header */
  contact: string;
  status?: string;
  /** emoji or 1–2 letters for the avatar */
  avatar?: string;
  /** messages in order; "me" = green bubbles on the right */
  messages: ChatMessage[];
  /** keep earlier messages from previous scene visible at the start (continuing conversation) */
  keep?: ChatMessage[];
};

/** A story told in a messaging app: typing dots, then bubbles pop in (timed by `cue`). */
export const ChatScene: React.FC<{ visual: ChatVisual }> = ({ visual }) => {
  const t = useTheme();
  const L = useLayout();
  const frame = useCurrentFrame();
  const exit = useExit();
  const msgs = visual.messages ?? [];
  const kept = visual.keep ?? [];
  const at = useAppear(msgs, 0.8, 14);
  const pw = L.vertical ? L.contentW : L.height * 0.6;
  const ph = L.vertical ? L.height - L.padTop - L.padBottom : L.height * 0.9;
  const f = pw * 0.05;
  const pad = f * 0.7;
  const header = f * 3.6;
  const inputH = f * 3;
  const area = ph - header - inputH;
  const est = (m: ChatMessage) => {
    const perLine = Math.max(8, Math.floor((pw * 0.7 - pad * 2) / (f * 0.52)));
    const lines = Math.ceil(m.text.length / perLine);
    return lines * f * 1.3 + pad * 1.6 + f * 0.6;
  };
  const all = [...kept.map((m) => ({ m, at: -100 })), ...msgs.map((m, i) => ({ m, at: at[i] }))];
  const visible = all.filter((x) => frame >= x.at - (x.m.from === "them" ? 14 : 0));
  const typing = all.find((x) => x.m.from === "them" && frame >= x.at - 14 && frame < x.at);
  const contentH = visible.filter((x) => frame >= x.at).reduce((a, x) => a + est(x.m), 0) + (typing ? f * 2.6 : 0);
  const scroll = Math.max(0, contentH - area + f);
  const green = t.accent;
  const initial = visual.avatar ?? visual.contact.slice(0, 1).toUpperCase();

  return (
    <AbsoluteFill style={{ justifyContent: L.vertical ? "flex-start" : "center", alignItems: "center", paddingTop: L.vertical ? L.padTop : 0, opacity: exit, fontFamily: t.font }}>
      <div style={{ width: pw, height: ph, background: "#fff", borderRadius: f * 1.6, overflow: "hidden", boxShadow: "0 20px 60px rgba(0,0,0,0.18)", display: "flex", flexDirection: "column" }}>
        <div style={{ height: header, flex: "none", display: "flex", alignItems: "center", gap: f * 0.7, padding: `0 ${f}px`, borderBottom: "1px solid #e8eaee", background: "#fafbfc" }}>
          <div style={{ color: "#0f766e", fontSize: f * 1.4, fontWeight: 800 }}>‹</div>
          <div style={{ width: f * 2.2, height: f * 2.2, borderRadius: "50%", background: `linear-gradient(135deg, #ff8a3d, #ff3d77)`, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: f }}>
            {initial}
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: f * 0.95, color: "#111" }}>{visual.contact}</div>
            <div style={{ fontSize: f * 0.65, color: "#22a559", display: "flex", alignItems: "center", gap: f * 0.25 }}>
              <span style={{ width: f * 0.4, height: f * 0.4, borderRadius: "50%", background: "#22c55e", display: "inline-block" }} />
              {visual.status ?? "Online"}
            </div>
          </div>
        </div>
        <div style={{ flex: 1, position: "relative", overflow: "hidden", background: "#f4f6f8" }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, padding: f * 0.8, display: "flex", flexDirection: "column", gap: f * 0.6, transform: `translateY(${-scroll}px)` }}>
            {visible.map(({ m, at: a }, i) => {
              if (frame < a) return null;
              const r = ramp(frame, a, 8);
              const me = m.from === "me";
              return (
                <div key={i} style={{ alignSelf: me ? "flex-end" : "flex-start", maxWidth: "72%", opacity: r, transform: `scale(${interpolate(r, [0, 1], [0.6, 1])})`, transformOrigin: me ? "100% 100%" : "0% 100%" }}>
                  <div
                    style={{
                      background: me ? green : "#ffffff",
                      color: me ? "#fff" : "#111",
                      fontSize: f,
                      lineHeight: 1.3,
                      padding: `${pad * 0.8}px ${pad}px`,
                      borderRadius: f * 1.1,
                      borderBottomRightRadius: me ? f * 0.25 : f * 1.1,
                      borderBottomLeftRadius: me ? f * 1.1 : f * 0.25,
                      boxShadow: me ? "none" : "0 1px 2px rgba(0,0,0,0.12)",
                      fontWeight: 500,
                    }}
                  >
                    {m.text}
                    {m.emoji ? <span style={{ marginLeft: f * 0.3 }}>{m.emoji}</span> : null}
                  </div>
                </div>
              );
            })}
            {typing ? (
              <div style={{ alignSelf: "flex-start", background: "#fff", borderRadius: f, padding: `${f * 0.6}px ${f * 0.9}px`, display: "flex", gap: f * 0.3, boxShadow: "0 1px 2px rgba(0,0,0,0.12)" }}>
                {[0, 1, 2].map((d) => (
                  <div key={d} style={{ width: f * 0.45, height: f * 0.45, borderRadius: "50%", background: "#9aa0a6", transform: `translateY(${Math.sin(frame * 0.5 - d) * f * 0.15}px)` }} />
                ))}
              </div>
            ) : null}
          </div>
        </div>
        <div style={{ height: inputH, flex: "none", display: "flex", alignItems: "center", gap: f * 0.6, padding: `0 ${f * 0.8}px`, borderTop: "1px solid #e8eaee" }}>
          <div style={{ flex: 1, height: f * 1.9, borderRadius: f, background: "#f1f3f5", color: "#9aa0a6", fontSize: f * 0.8, display: "flex", alignItems: "center", paddingLeft: f * 0.8 }}>Message…</div>
          <div style={{ width: f * 1.9, height: f * 1.9, borderRadius: "50%", background: green, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: f * 0.9, opacity: interpolate(frame % 30, [0, 15, 30], [1, 0.8, 1], clamp) }}>➤</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
