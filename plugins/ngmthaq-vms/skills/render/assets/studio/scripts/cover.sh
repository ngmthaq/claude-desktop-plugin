#!/usr/bin/env bash
# Export cover/thumbnail stills for publishing (captions hidden).
# Usage: scripts/cover.sh <slug> [sceneId=first scene: h01 hook, or s01]
# Output: out/<slug>/<slug>-cover-9x16.png (TikTok cover), out/<slug>/<slug>-thumb-16x9.png (YouTube)
set -euo pipefail
cd "$(dirname "$0")/.."
slug="${1:?usage: scripts/cover.sh <slug> [sceneId]}"
scene="${2:-}"
tl="public/videos/$slug/timeline.json"
[[ -f "$tl" ]] || { echo "Missing $tl" >&2; exit 1; }
mkdir -p "out/$slug"

browser=()
for c in "${REMOTION_BROWSER:-}" /usr/bin/google-chrome /usr/bin/chromium /usr/bin/chromium-browser \
         "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"; do
  [[ -n "$c" && -x "$c" ]] && { browser=(--browser-executable="$c"); break; }
done

# frame just before the chosen scene's exit fade, when everything has animated in
frame=$(node -e '
const t=require(process.argv[1]); let st=0;
const want=process.argv[2]||t.scenes[0].id;
for (const s of t.scenes){ if(s.id===want){ console.log(st+Math.max(0,s.durationInFrames-12)); process.exit(0);} st+=s.durationInFrames; }
console.error("scene not found"); process.exit(1);' "$PWD/$tl" "$scene")

bundle="out/$slug/.bundle-cover"
rm -rf "$bundle"
npx remotion bundle src/index.ts --out-dir="$bundle" --log=error >/dev/null
props="{\"slug\":\"$slug\",\"hideCaptions\":true}"

npx remotion still "$bundle" Vertical "out/$slug/$slug-cover-9x16.png" --frame="$frame" --props="$props" --gl=angle "${browser[@]}" --log=error
npx remotion still "$bundle" Horizontal "out/$slug/$slug-thumb-16x9.png" --frame="$frame" --props="$props" --gl=angle --scale=0.6667 "${browser[@]}" --log=error
rm -rf "$bundle"
echo "→ out/$slug/$slug-cover-9x16.png, out/$slug/$slug-thumb-16x9.png"
