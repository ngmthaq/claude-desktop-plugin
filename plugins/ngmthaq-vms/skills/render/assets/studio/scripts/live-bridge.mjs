#!/usr/bin/env node
// vms live bridge: Remotion Studio (left) + a live Claude Code session panel (right) in one page.
// Started and stopped by scripts/studio.sh, not by hand.
//
//   node scripts/live-bridge.mjs serve --studio-port 3000 --port 3100 --token T [--transcript FILE] [--comp Vertical]
//       Page:   http://localhost:3100/__vms/live?token=T   (everything outside /__vms/ is proxied to Studio,
//               so the Studio iframe is same-origin and the page can seek it: window.vmsSeek(frame)).
//       Feed:   GET  /__vms/events?token=T   server-sent events from the Claude Code transcript (JSONL)
//       Inbox:  POST /__vms/send?token=T     {"text": "..."} → out/.live/inbox.jsonl
//
//   node scripts/live-bridge.mjs wait [--timeout 3600]
//       Blocks until the user sends a message from the panel, prints it and exits. Claude runs this as a
//       background command: when it exits, Claude Code wakes Claude up with the message.
//
// No dependencies. Binds 127.0.0.1 only; /__vms/* needs the per-run token.
import http from "node:http";
import net from "node:net";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const liveDir = path.join(root, "out", ".live");
const inboxFile = path.join(liveDir, "inbox.jsonl");
const cursorFile = path.join(liveDir, "inbox.cursor");

const args = process.argv.slice(2);
const cmd = args[0];
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] !== undefined ? args[i + 1] : def;
};

const readInbox = () => {
  try {
    return fs.readFileSync(inboxFile, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
  } catch {
    return [];
  }
};
const readCursor = () => {
  try {
    return Number(fs.readFileSync(cursorFile, "utf8")) || 0;
  } catch {
    return 0;
  }
};

// ───────────────────────────── wait ─────────────────────────────
if (cmd === "wait") {
  const timeout = Number(opt("timeout", 3600)) * 1000;
  const started = Date.now();
  fs.mkdirSync(liveDir, { recursive: true });
  const tick = () => {
    const inbox = readInbox();
    const cursor = readCursor();
    if (inbox.length > cursor) {
      const fresh = inbox.slice(cursor);
      fs.writeFileSync(cursorFile, String(inbox.length));
      console.log(`LIVE PANEL — ${fresh.length} message(s) the user typed in the vms live panel:`);
      for (const m of fresh) console.log(`> ${m.text.replace(/\n/g, "\n> ")}`);
      console.log("(Reply in your normal text — it shows in the panel. Then run `node scripts/live-bridge.mjs wait` again in the background.)");
      process.exit(0);
    }
    if (!fs.existsSync(path.join(root, "out", ".bridge.pid"))) {
      console.log("LIVE_STOPPED — the live panel is not running (scripts/studio.sh stop). Don't re-arm.");
      process.exit(0);
    }
    if (Date.now() - started > timeout) {
      console.log("NO_MESSAGE — timed out with no panel message. Run `node scripts/live-bridge.mjs wait` again in the background if the live session is still on.");
      process.exit(0);
    }
    setTimeout(tick, 500);
  };
  tick();
} else if (cmd === "serve") {
  serve();
} else {
  console.error("usage: live-bridge.mjs serve --studio-port N --port N --token T [--transcript FILE] [--comp Vertical] | wait [--timeout S]");
  process.exit(1);
}

// ───────────────────────────── serve ─────────────────────────────
function serve() {
  const studioPort = Number(opt("studio-port", 3000));
  const port = Number(opt("port", 3100));
  const token = opt("token", "");
  const comp = opt("comp", "Vertical");
  const transcript = opt("transcript", "");
  if (!token) throw new Error("--token is required");
  fs.mkdirSync(liveDir, { recursive: true });

  // ── transcript → events ──
  const events = []; // {kind, text, ts, id}
  const clients = new Set();
  let offset = 0;
  let partial = "";
  let lastWrite = 0;
  let seq = 0;

  const short = (s, n = 140) => {
    s = String(s ?? "").replace(/\s+/g, " ").trim();
    return s.length > n ? s.slice(0, n - 1) + "…" : s;
  };
  const base = (p) => (p ? path.basename(String(p)) : "");
  const describeTool = (name, input = {}) => {
    const n = name.replace(/^mcp__/, "");
    if (name === "Bash") return { icon: "⌘", text: input.description || short(input.command) };
    if (name === "Edit") return { icon: "✎", text: `Edit ${base(input.file_path)}` };
    if (name === "Write") return { icon: "✎", text: `Write ${base(input.file_path)}` };
    if (name === "Read") return { icon: "📄", text: `Read ${base(input.file_path)}` };
    if (name === "Grep" || name === "Glob") return { icon: "🔎", text: `${name} ${short(input.pattern, 60)}` };
    if (name === "Skill") return { icon: "✦", text: `Skill ${input.skill}` };
    if (name === "Agent") return { icon: "⧉", text: `Agent: ${input.description || ""}` };
    if (/claude-in-chrome|Claude_Browser|playwright/i.test(name)) {
      const tool = n.split("__").pop();
      if (tool === "javascript_tool" || tool === "javascript") {
        const m = /vmsSeek\((\d+)/.exec(input.text || "");
        return { icon: "▶", text: m ? `Seek to frame ${m[1]}` : "Run script in page" };
      }
      if (tool === "browser_batch") return { icon: "🖱", text: `Browser: ${(input.actions || []).length} actions` };
      if (tool === "computer") return { icon: "🖱", text: input.action_summary || `Browser ${input.action}` };
      return { icon: "🖱", text: `Browser ${tool}` };
    }
    return { icon: "•", text: n.replace(/__/g, " · ") };
  };
  const isNoise = (s) => /^\s*<(system-reminder|task-notification|command-|local-command|bash-|user-prompt-submit-hook)/.test(s);

  const push = (kind, text, extra = {}) => {
    const ev = { id: ++seq, kind, text, ts: extra.ts || new Date().toISOString(), ...extra };
    events.push(ev);
    if (events.length > 400) events.shift();
    const data = `data: ${JSON.stringify(ev)}\n\n`;
    for (const res of clients) res.write(data);
  };

  const handleLine = (line) => {
    let o;
    try {
      o = JSON.parse(line);
    } catch {
      return;
    }
    if (o.isSidechain || (o.type !== "user" && o.type !== "assistant")) return;
    const c = o.message?.content;
    const ts = o.timestamp;
    if (o.type === "user") {
      if (typeof c === "string") {
        if (!isNoise(c) && !o.isMeta) push("user", c, { ts });
      } else if (Array.isArray(c)) {
        for (const b of c) {
          if (b.type === "text" && !isNoise(b.text) && !o.isMeta) push("user", b.text, { ts });
          if (b.type === "tool_result" && b.is_error) {
            const t = typeof b.content === "string" ? b.content : (b.content || []).map((x) => x.text || "").join(" ");
            push("error", short(t, 200), { ts });
          }
        }
      }
      return;
    }
    if (!Array.isArray(c)) return;
    for (const b of c) {
      if (b.type === "text" && b.text.trim()) push("claude", b.text, { ts });
      else if (b.type === "tool_use") {
        const d = describeTool(b.name, b.input);
        push("action", d.text, { ts, icon: d.icon });
      } else if (b.type === "thinking") push("thinking", "", { ts });
    }
  };

  const pollTranscript = () => {
    if (!transcript) return;
    let st;
    try {
      st = fs.statSync(transcript);
    } catch {
      return;
    }
    if (st.size < offset) offset = 0; // truncated/rotated
    if (st.size === offset) return;
    const fd = fs.openSync(transcript, "r");
    const len = st.size - offset;
    const buf = Buffer.alloc(len);
    fs.readSync(fd, buf, 0, len, offset);
    fs.closeSync(fd);
    offset = st.size;
    lastWrite = Date.now();
    const text = partial + buf.toString("utf8");
    const lines = text.split("\n");
    partial = lines.pop();
    for (const l of lines) if (l.trim()) handleLine(l);
  };

  // Start near the end of a long transcript: the panel shows this session's recent history.
  if (transcript && fs.existsSync(transcript)) {
    const size = fs.statSync(transcript).size;
    const back = 1.5 * 1024 * 1024;
    if (size > back) {
      offset = size - back;
      partial = "";
      const fd = fs.openSync(transcript, "r");
      const buf = Buffer.alloc(back);
      fs.readSync(fd, buf, 0, back, offset);
      fs.closeSync(fd);
      const lines = buf.toString("utf8").split("\n");
      lines.shift(); // first line is cut
      partial = lines.pop();
      for (const l of lines) if (l.trim()) handleLine(l);
      offset = size;
    }
    pollTranscript();
    lastWrite = 0;
  }
  setInterval(pollTranscript, 400);

  // Status ping: busy while the transcript is being written; inbox delivery state.
  setInterval(() => {
    const inbox = readInbox();
    const status = {
      busy: Date.now() - lastWrite < 4000,
      transcript: Boolean(transcript),
      sent: inbox.length,
      delivered: readCursor(),
    };
    const data = `event: status\ndata: ${JSON.stringify(status)}\n\n`;
    for (const res of clients) res.write(data);
  }, 1000);

  // ── http ──
  const localHost = (h = "") => /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(h);
  const send = (res, code, body, type = "text/plain; charset=utf-8") => {
    res.writeHead(code, { "content-type": type, "cache-control": "no-store" });
    res.end(body);
  };

  // Studio's API only accepts requests whose Origin matches its Host. Requests from the live page
  // (origin = this bridge) are re-addressed to Studio; any other origin is passed through untouched,
  // so Studio keeps rejecting cross-site calls.
  const studioOrigin = `http://localhost:${studioPort}`;
  const forwardHeaders = (req) => {
    const h = { ...req.headers, host: `localhost:${studioPort}` };
    const own = localHost(req.headers.host) ? `http://${req.headers.host}` : null;
    if (own && h.origin === own) h.origin = studioOrigin;
    if (own && typeof h.referer === "string" && h.referer.startsWith(own + "/")) h.referer = studioOrigin + h.referer.slice(own.length);
    return h;
  };

  const proxy = (req, res) => {
    const p = http.request(
      { host: "127.0.0.1", port: studioPort, method: req.method, path: req.url, headers: forwardHeaders(req) },
      (pr) => {
        res.writeHead(pr.statusCode || 502, pr.headers);
        pr.pipe(res);
      },
    );
    p.on("error", (e) => send(res, 502, `Remotion Studio is not reachable on port ${studioPort}: ${e.message}`));
    req.pipe(p);
  };

  const server = http.createServer((req, res) => {
    const url = new URL(req.url, "http://localhost");
    if (!url.pathname.startsWith("/__vms/")) return proxy(req, res);
    if (!localHost(req.headers.host)) return send(res, 403, "forbidden host");
    if (url.searchParams.get("token") !== token) return send(res, 403, "bad token");

    if (url.pathname === "/__vms/live") return send(res, 200, page({ comp, token }), "text/html; charset=utf-8");

    if (url.pathname === "/__vms/events") {
      res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-store", connection: "keep-alive" });
      res.write(": hi\n\n");
      for (const ev of events) res.write(`data: ${JSON.stringify(ev)}\n\n`);
      for (const m of readInbox()) res.write(`event: inbox\ndata: ${JSON.stringify(m)}\n\n`);
      clients.add(res);
      req.on("close", () => clients.delete(res));
      return;
    }

    if (url.pathname === "/__vms/send" && req.method === "POST") {
      if (!String(req.headers["content-type"] || "").startsWith("application/json")) return send(res, 415, "json only");
      let body = "";
      req.on("data", (d) => {
        body += d;
        if (body.length > 20000) req.destroy();
      });
      req.on("end", () => {
        let text;
        try {
          text = String(JSON.parse(body).text || "").trim();
        } catch {
          return send(res, 400, "bad json");
        }
        if (!text) return send(res, 400, "empty");
        const m = { text, ts: new Date().toISOString() };
        fs.appendFileSync(inboxFile, JSON.stringify(m) + "\n");
        const data = `event: inbox\ndata: ${JSON.stringify(m)}\n\n`;
        for (const c of clients) c.write(data);
        send(res, 200, "ok");
      });
      return;
    }
    send(res, 404, "not found");
  });

  // WebSocket upgrades (Studio hot reload) go straight to Studio.
  server.on("upgrade", (req, socket, head) => {
    const s = net.connect(studioPort, "127.0.0.1", () => {
      const fwd = forwardHeaders(req);
      const headers = [];
      for (let i = 0; i < req.rawHeaders.length; i += 2) {
        const k = req.rawHeaders[i];
        const lk = k.toLowerCase();
        headers.push(`${k}: ${lk === "host" || lk === "origin" || lk === "referer" ? fwd[lk] : req.rawHeaders[i + 1]}`);
      }
      s.write(`${req.method} ${req.url} HTTP/${req.httpVersion}\r\n${headers.join("\r\n")}\r\n\r\n`);
      if (head?.length) s.write(head);
      s.pipe(socket);
      socket.pipe(s);
    });
    s.on("error", () => socket.destroy());
    socket.on("error", () => s.destroy());
  });

  server.listen(port, "127.0.0.1", () => console.log(`live bridge on http://localhost:${port}/__vms/live`));
}

// ───────────────────────────── page ─────────────────────────────
function page({ comp, token }) {
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>vms live — ${comp}</title>
<style>
  :root{--bg:#1f2428;--panel:#16191c;--line:#2c3238;--fg:#e6e6e6;--dim:#8b949e;--accent:#0b84f3;--you:#2a3a4d;--err:#f0605d}
  *{box-sizing:border-box} html,body{margin:0;height:100%;background:var(--bg);color:var(--fg);font:13px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
  #wrap{display:flex;height:100%}
  #studio{flex:1;border:0;min-width:0;height:100%}
  #side{width:var(--w,380px);display:flex;flex-direction:column;background:var(--panel);border-left:1px solid var(--line)}
  #side.collapsed{width:34px} #side.collapsed>*:not(header){display:none} #side.collapsed header .t{display:none}
  header{display:flex;align-items:center;gap:8px;padding:9px 10px;border-bottom:1px solid var(--line);font-weight:600}
  header button{margin-left:auto;background:none;border:0;color:var(--dim);cursor:pointer;font-size:15px}
  .dot{width:8px;height:8px;border-radius:50%;background:#555;flex:none} .dot.busy{background:#3fb950;animation:p 1s infinite} .dot.idle{background:var(--accent)}
  @keyframes p{50%{opacity:.35}}
  #state{font-weight:400;color:var(--dim);font-size:12px}
  #feed{flex:1;overflow-y:auto;padding:10px;display:flex;flex-direction:column;gap:6px}
  .msg{padding:7px 9px;border-radius:8px;white-space:pre-wrap;word-wrap:break-word}
  .user{background:var(--you);align-self:flex-end;max-width:90%}
  .user .src{display:block;font-size:10px;color:var(--dim);margin-bottom:2px}
  .claude{background:#22272e}
  .claude code,.user code{background:#0006;padding:0 3px;border-radius:3px;font-family:ui-monospace,Menlo,monospace;font-size:12px}
  .action{color:var(--dim);font-size:12px;padding:1px 4px;display:flex;gap:6px} .action .i{width:16px;text-align:center;flex:none}
  .error{color:var(--err);font-size:12px;padding:1px 4px}
  .thinking{color:var(--dim);font-size:12px;font-style:italic;padding:1px 4px}
  .time{font-size:10px;color:#6e7681;margin-left:auto;flex:none}
  footer{border-top:1px solid var(--line);padding:8px;display:flex;flex-direction:column;gap:6px}
  textarea{width:100%;min-height:58px;max-height:160px;resize:vertical;background:#0d1117;color:var(--fg);border:1px solid var(--line);border-radius:6px;padding:7px;font:inherit}
  textarea:focus{outline:1px solid var(--accent)}
  .row{display:flex;align-items:center;gap:8px;color:var(--dim);font-size:11px}
  .row button{margin-left:auto;background:var(--accent);color:#fff;border:0;border-radius:6px;padding:6px 14px;cursor:pointer;font-weight:600}
  #drag{width:5px;cursor:col-resize;background:transparent} #drag:hover{background:var(--line)}
</style></head>
<body><div id="wrap">
  <iframe id="studio" src="/${comp}" allow="autoplay; clipboard-write"></iframe>
  <div id="drag"></div>
  <aside id="side">
    <header><span class="dot" id="dot"></span><span class="t">Claude live <span id="state"></span></span><button id="fold" title="Collapse">⇥</button></header>
    <div id="feed"></div>
    <footer>
      <textarea id="box" placeholder="Ask Claude to change something… (Enter to send, Shift+Enter for a new line)"></textarea>
      <div class="row"><span id="note"></span><button id="sendBtn">Send</button></div>
    </footer>
  </aside>
</div>
<script>
const TOKEN=${JSON.stringify(token)}, COMP=${JSON.stringify(comp)};
const $=s=>document.querySelector(s), feed=$("#feed");
// Seek the Studio player (same origin through the bridge). Used by Claude via the browser tools.
window.vmsSeek=(frame)=>{const w=$("#studio").contentWindow;if(!w||!w.remotion_setFrame)return "studio not ready";w.remotion_setFrame(Number(frame),COMP,0);return "ok"};
const esc=s=>s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fmt=s=>esc(s).replace(/\`([^\`\\n]+)\`/g,"<code>$1</code>").replace(/\\*\\*([^*]+)\\*\\*/g,"<b>$1</b>");
const hhmm=ts=>{try{return new Date(ts).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})}catch{return ""}};
const nearBottom=()=>feed.scrollHeight-feed.scrollTop-feed.clientHeight<80;
let lastThinking=null;
function add(el){const stick=nearBottom();feed.appendChild(el);if(stick)feed.scrollTop=feed.scrollHeight}
function render(ev){
  if(ev.kind==="thinking"){ if(lastThinking&&lastThinking===feed.lastChild)return; const d=document.createElement("div");d.className="thinking";d.textContent="thinking…";lastThinking=d;add(d);return }
  if(lastThinking&&lastThinking===feed.lastChild&&ev.kind!=="thinking"){lastThinking.remove();lastThinking=null}
  const d=document.createElement("div");
  if(ev.kind==="action"){d.className="action";d.innerHTML='<span class="i">'+esc(ev.icon||"•")+'</span><span>'+esc(ev.text)+'</span><span class="time">'+hhmm(ev.ts)+'</span>'}
  else if(ev.kind==="error"){d.className="error";d.textContent="⚠ "+ev.text}
  else{d.className="msg "+ev.kind;d.innerHTML=(ev.kind==="user"?'<span class="src">you · terminal</span>':"")+fmt(ev.text)}
  add(d)
}
function renderInbox(m){const d=document.createElement("div");d.className="msg user";d.innerHTML='<span class="src">you · panel</span>'+fmt(m.text);add(d)}
const es=new EventSource("/__vms/events?token="+encodeURIComponent(TOKEN));
es.onmessage=e=>render(JSON.parse(e.data));
es.addEventListener("inbox",e=>renderInbox(JSON.parse(e.data)));
es.addEventListener("status",e=>{const s=JSON.parse(e.data);
  $("#dot").className="dot "+(s.busy?"busy":"idle");
  $("#state").textContent=s.busy?"· working":"· waiting for you";
  const pending=s.sent-s.delivered;
  $("#note").textContent=!s.transcript?"No transcript found: only panel messages are shown.":pending>0?pending+" message(s) waiting for Claude to pick up…":"";
});
es.onerror=()=>{$("#dot").className="dot";$("#state").textContent="· disconnected"};
async function sendMsg(){const t=$("#box").value.trim();if(!t)return;$("#sendBtn").disabled=true;
  try{const r=await fetch("/__vms/send?token="+encodeURIComponent(TOKEN),{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({text:t})});
    if(r.ok)$("#box").value="";else $("#note").textContent="Send failed: "+await r.text()}
  catch(e){$("#note").textContent="Send failed: "+e.message}
  $("#sendBtn").disabled=false;$("#box").focus()}
$("#sendBtn").onclick=sendMsg;
$("#box").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();sendMsg()}});
$("#fold").onclick=()=>{const c=$("#side").classList.toggle("collapsed");$("#fold").textContent=c?"⇤":"⇥"};
// Resize the panel by dragging its left edge.
$("#drag").onmousedown=e=>{e.preventDefault();$("#studio").style.pointerEvents="none";
  const mv=ev=>document.documentElement.style.setProperty("--w",Math.min(700,Math.max(260,innerWidth-ev.clientX))+"px");
  const up=()=>{removeEventListener("mousemove",mv);removeEventListener("mouseup",up);$("#studio").style.pointerEvents=""};
  addEventListener("mousemove",mv);addEventListener("mouseup",up)};
</script></body></html>`;
}
