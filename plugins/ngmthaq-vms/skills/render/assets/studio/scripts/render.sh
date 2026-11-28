#!/usr/bin/env bash
# vms-render: render a video in one or both aspect ratios.
#
# Usage: scripts/render.sh <slug> [vertical|horizontal|both] [--preview]
#   --preview renders at half resolution (faster) to <slug>-9x16-preview.mp4 — never upload those.
# Output: out/<slug>/<slug>-9x16.mp4 and/or out/<slug>/<slug>-16x9.mp4
set -euo pipefail
cd "$(dirname "$0")/.."

slug="${1:?usage: scripts/render.sh <slug> [vertical|horizontal|both] [--preview]}"
which="${2:-both}"
preview=""; tag=""
[[ "${*}" == *"--preview"* ]] && { preview="--scale=0.5"; tag="-preview"; }

if [[ ! -f "public/videos/$slug/timeline.json" ]]; then
  echo "Missing public/videos/$slug/timeline.json — run: node scripts/build-timeline.mjs $slug" >&2
  exit 1
fi
mkdir -p "out/$slug"

# Use a system Chrome if one is installed (skips Remotion's browser download).
browser=()
for c in "${REMOTION_BROWSER:-}" /usr/bin/google-chrome /usr/bin/chromium /usr/bin/chromium-browser \
         "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"; do
  [[ -n "$c" && -x "$c" ]] && { browser=(--browser-executable="$c"); break; }
done

render() {
  local comp="$1" suffix="$2"
  npx remotion render src/index.ts "$comp" "out/$slug/$slug-$suffix$tag.mp4" \
    --props="{\"slug\":\"$slug\"}" --gl=angle $preview "${browser[@]}" --log=warn
  echo "→ out/$slug/$slug-$suffix$tag.mp4"
}

case "$which" in
  vertical)   render Vertical 9x16 ;;
  horizontal) render Horizontal 16x9 ;;
  both)       render Vertical 9x16; render Horizontal 16x9 ;;
  *) echo "unknown target: $which" >&2; exit 1 ;;
esac
