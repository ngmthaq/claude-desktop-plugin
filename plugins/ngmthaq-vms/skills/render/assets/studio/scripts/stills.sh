#!/usr/bin/env bash
# Grab one still frame from the middle and end of every scene, so the agent can
# LOOK at the result (Read the PNGs) before a full render.
#
# Usage: scripts/stills.sh <slug> [Vertical|Horizontal]
# Output: out/<slug>/stills/<Comp>-<sceneId>-mid.png, -end.png
set -euo pipefail
cd "$(dirname "$0")/.."
slug="${1:?usage: scripts/stills.sh <slug> [Vertical|Horizontal]}"
comp="${2:-Vertical}"
tl="public/videos/$slug/timeline.json"
[[ -f "$tl" ]] || { echo "Missing $tl" >&2; exit 1; }
mkdir -p "out/$slug/stills"

browser=()
for c in "${REMOTION_BROWSER:-}" /usr/bin/google-chrome /usr/bin/chromium /usr/bin/chromium-browser \
         "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"; do
  [[ -n "$c" && -x "$c" ]] && { browser=(--browser-executable="$c"); break; }
done

# Bundle once (includes public/), then grab stills from the bundle — much faster
# than letting every `remotion still` call re-bundle.
bundle="out/$slug/.bundle"
rm -rf "$bundle"
npx remotion bundle src/index.ts --out-dir="$bundle" --log=error >/dev/null

# frame list: "<id> <midFrame> <endFrame>" per scene
node -e '
const t=require(process.argv[1]); let start=0;
for (const s of t.scenes){ const d=s.durationInFrames;
  console.log(s.id, start+Math.floor(d*0.5), start+Math.max(0,d-12)); start+=d; }' "$PWD/$tl" |
while read -r id mid end; do
  for pair in "mid:$mid" "end:$end"; do
    tag="${pair%%:*}"; f="${pair##*:}"
    npx remotion still "$bundle" "$comp" "out/$slug/stills/$comp-$id-$tag.png" \
      --frame="$f" --props="{\"slug\":\"$slug\"}" --gl=angle --scale=0.5 "${browser[@]}" --log=error
  done
  echo "stills: $id"
done
rm -rf "$bundle"
echo "→ out/$slug/stills/"
