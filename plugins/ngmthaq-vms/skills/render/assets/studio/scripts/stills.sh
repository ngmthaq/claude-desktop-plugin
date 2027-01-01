#!/usr/bin/env bash
# Grab one still frame from the middle and end of every scene, so the agent can
# LOOK at the result (Read the PNGs) before a full render.
#
# Usage: scripts/stills.sh <slug> [Vertical|Horizontal]
# Output: out/<slug>/stills/<Comp>-<sceneId>-mid.png, -end.png
#   Vertical also gets two check images per still (made by ffmpeg from the PNG, never part of the video):
#   …-mid-phone.png  the middle 886x1920 (half size here): all a 19.5:9 phone shows, nothing may be cut
#   …-mid-safe.png   green lines = safe area (sides, top, where captions start), red = phone crop,
#                    yellow = left edge of TikTok's button column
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

# Safe-area numbers come from theme.ts (the same ones the scenes use), halved for the 0.5 scale.
guide=""; crop=""
if [[ "$comp" == "Vertical" ]]; then
  if command -v ffmpeg >/dev/null; then
    filters="$(node -e '
const m=require("fs").readFileSync("src/shared/theme.ts","utf8").match(/SAFE_9X16 = \{([^}]*)\}/);
if(m){ const v=Object.fromEntries(m[1].split(",").map(p=>p.split(":").map(x=>x.trim())).filter(p=>p[1]).map(([k,n])=>[k,+n/2]));
  const box=(x,y,w,h,c)=>`drawbox=x=${Math.round(x)}:y=${Math.round(y)}:w=${w}:h=${h}:color=${c}:t=fill`;
  const vl=(x,c)=>box(x,0,2,"ih",c), hl=(y,c)=>box(0,y,"iw",2,c);
  console.log(`crop=${Math.round(540-2*v.phoneCut)}:960`);
  console.log([vl(v.phoneCut,"red"),vl(540-v.phoneCut,"red"),vl(v.side,"lime"),vl(540-v.side,"lime"),hl(v.top,"lime"),hl(960-v.bottom,"lime"),vl(540-v.captionRight,"yellow")].join(",")); }')"
    crop="$(sed -n 1p <<<"$filters")"; guide="$(sed -n 2p <<<"$filters")"
  fi
  [[ -n "$crop" ]] || echo "No -phone / -safe images: needs ffmpeg and SAFE_9X16 in src/shared/theme.ts" >&2
fi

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
    png="out/$slug/stills/$comp-$id-$tag.png"
    npx remotion still "$bundle" "$comp" "$png" \
      --frame="$f" --props="{\"slug\":\"$slug\"}" --gl=angle --scale=0.5 "${browser[@]}" --log=error
    if [[ -n "$crop" ]]; then
      ffmpeg -nostdin -v error -y -i "$png" -vf "$crop" -frames:v 1 "${png%.png}-phone.png"
      ffmpeg -nostdin -v error -y -i "$png" -vf "$guide" -frames:v 1 "${png%.png}-safe.png"
    fi
  done
  echo "stills: $id"
done
rm -rf "$bundle"
echo "→ out/$slug/stills/"
