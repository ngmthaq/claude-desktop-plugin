#!/usr/bin/env bash
# vms-studio: start Remotion Studio in the background with one video loaded, plus the live panel:
# one page with Studio on the left and this Claude Code session (feed + message box) on the right.
#
# Usage: scripts/studio.sh <slug> [--port N] [--horizontal] [--no-panel]   start (restarts if running)
#        scripts/studio.sh stop                                           stop Studio and the panel
#        scripts/studio.sh status                                         print the URLs if running
#
# Prints, once ready:
#   VMS_LIVE_URL=http://localhost:<port>/__vms/live?token=…   ← open this (Studio + Claude panel)
#   VMS_STUDIO_URL=http://localhost:<port>/<Vertical|Horizontal>  ← bare Studio
#   SCENES …                                                  ← scene map for seeking
# The panel follows the Claude Code session that ran this script ($CLAUDE_CODE_SESSION_ID); set
# VMS_TRANSCRIPT=/path/session.jsonl to follow another one.
# Logs/PIDs: out/.studio.* and out/.bridge.* · Only one studio per folder.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p out
pidfile="out/.studio.pid"; urlfile="out/.studio.url"; log="out/.studio.log"
bpid="out/.bridge.pid"; blog="out/.bridge.log"; burl="out/.bridge.url"

alive() { [[ -f "$1" ]] && kill -0 "$(cat "$1")" 2>/dev/null; }
kill_pidfile() {
  if alive "$1"; then
    local pid; pid="$(cat "$1")"
    pkill -P "$pid" 2>/dev/null || true
    kill "$pid" 2>/dev/null || true
    for _ in $(seq 1 20); do kill -0 "$pid" 2>/dev/null || break; sleep 0.25; done
  fi
  rm -f "$1"
}
stop() {
  local was=false; { alive "$pidfile" || alive "$bpid"; } && was=true
  kill_pidfile "$bpid"; kill_pidfile "$pidfile"
  rm -f "$urlfile" "$burl"
  $was && echo "Studio stopped." || true
}

case "${1:-}" in
  ""|-h|--help) sed -n '2,17p' "$0"; exit 1 ;;
  stop) stop; exit 0 ;;
  status)
    if alive "$pidfile" && [[ -f "$urlfile" ]]; then
      [[ -f "$burl" ]] && alive "$bpid" && echo "VMS_LIVE_URL=$(cat "$burl")"
      echo "VMS_STUDIO_URL=$(cat "$urlfile")"; exit 0
    fi
    echo "Studio not running."; exit 1 ;;
esac

slug="$1"; shift
port=3000; comp=Vertical; panel=true
while [[ $# -gt 0 ]]; do
  case "$1" in
    --port) port="$2"; shift ;;
    --horizontal) comp=Horizontal ;;
    --no-panel) panel=false ;;
    *) echo "unknown option: $1" >&2; exit 1 ;;
  esac
  shift
done

if [[ ! -f "public/videos/$slug/timeline.json" ]]; then
  echo "Missing public/videos/$slug/timeline.json — run: node scripts/build-timeline.mjs $slug" >&2
  exit 1
fi
[[ -d node_modules ]] || { echo "Run npm install in the studio first." >&2; exit 1; }

stop >/dev/null
port_busy() { (exec 3<>"/dev/tcp/127.0.0.1/$1") 2>/dev/null; }
free_port() { local p="$1"; while port_busy "$p"; do p=$((p + 1)); done; echo "$p"; }
port="$(free_port "$port")"

nohup npx remotion studio src/index.ts --no-open --port "$port" \
  --props="{\"slug\":\"$slug\"}" >"$log" 2>&1 &
echo $! >"$pidfile"

ready=false
for _ in $(seq 1 120); do
  if ! alive "$pidfile"; then echo "Studio exited — see $log:" >&2; tail -20 "$log" >&2; rm -f "$pidfile"; exit 1; fi
  if curl -fsS -o /dev/null "http://localhost:$port" 2>/dev/null; then ready=true; break; fi
  sleep 0.5
done
$ready || { echo "Studio did not answer within 60s — see $log" >&2; exit 1; }
echo "http://localhost:$port/$comp" >"$urlfile"

if $panel; then
  transcript="${VMS_TRANSCRIPT:-}"
  if [[ -z "$transcript" && -n "${CLAUDE_CODE_SESSION_ID:-}" ]]; then
    transcript="$(ls "${CLAUDE_CONFIG_DIR:-$HOME/.claude}"/projects/*/"$CLAUDE_CODE_SESSION_ID".jsonl 2>/dev/null | head -1 || true)"
  fi
  [[ -n "$transcript" ]] || echo "NOTE: no Claude Code session transcript found — the panel will show only messages typed in it." >&2
  token="$(node -e 'console.log(require("crypto").randomBytes(16).toString("hex"))')"
  bport="$(free_port $((port + 100)))"
  # Messages from earlier runs were already handled: start the inbox fresh.
  mkdir -p out/.live && : >out/.live/inbox.jsonl && echo 0 >out/.live/inbox.cursor
  nohup node scripts/live-bridge.mjs serve --studio-port "$port" --port "$bport" --token "$token" \
    --comp "$comp" ${transcript:+--transcript "$transcript"} >"$blog" 2>&1 &
  echo $! >"$bpid"
  for _ in $(seq 1 40); do curl -fs -o /dev/null "http://localhost:$bport/__vms/live?token=$token" && break; sleep 0.25; done
  if alive "$bpid"; then
    echo "http://localhost:$bport/__vms/live?token=$token" >"$burl"
    echo "VMS_LIVE_URL=$(cat "$burl")"
  else
    echo "Live panel failed to start — see $blog (Studio is still running)" >&2; rm -f "$bpid"
  fi
fi
echo "VMS_STUDIO_URL=$(cat "$urlfile")"

# Scene map for seeking: in the live page window.vmsSeek(<frame>); in bare Studio
# window.remotion_setFrame(<frame>, "<comp>", 0).
node -e '
  const t = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8"));
  const fps = t.fps || 30; let f = 0;
  console.log(`SCENES (fps ${fps}) — id  type  startFrame  endFrame  seconds`);
  for (const s of t.scenes) {
    console.log(`${s.id}  ${s.type}  ${f}  ${f + s.durationInFrames - 1}  ${(f / fps).toFixed(1)}–${((f + s.durationInFrames) / fps).toFixed(1)}s`);
    f += s.durationInFrames;
  }' "public/videos/$slug/timeline.json"
