#!/usr/bin/env bash
# Create (or update the engine of) a vms studio — the Remotion project all vms-* skills work in.
#
# Usage: init-studio.sh [target-dir=~/vms-studio] [--update]   (args in any order)
#   new dir   : copies the template and runs npm install
#   --update  : refreshes src/scenes, src/components, src/lib, src/story, scripts/ and config from the template,
#               leaving public/videos/*, src/custom/* and out/ untouched
set -euo pipefail
here="$(cd "$(dirname "$0")/.." && pwd)"
tpl="$here/assets/studio"
target="$HOME/vms-studio"; update=false
for a in "$@"; do
  if [[ "$a" == "--update" ]]; then update=true; else target="$a"; fi
done

need() { command -v "$1" >/dev/null 2>&1 || { echo "Missing dependency: $1 — $2" >&2; exit 1; }; }
need node "install Node.js 20+ (https://nodejs.org)"
need npm  "comes with Node.js"
need ffmpeg "macOS: brew install ffmpeg · Ubuntu: sudo apt install ffmpeg · Windows: winget install ffmpeg"
need ffprobe "comes with ffmpeg"

if [[ -f "$target/package.json" && "$update" != true ]]; then
  echo "Studio already exists at $target (use --update to refresh the engine files)."
  exit 0
fi

mkdir -p "$target"
if [[ "$update" == true ]]; then
  for p in SCENES.md src/scenes src/components src/lib src/story src/Video.tsx src/Root.tsx src/index.ts src/theme.ts src/types.ts scripts remotion.config.ts tsconfig.json package.json; do
    rm -rf "$target/$p"; mkdir -p "$(dirname "$target/$p")"; cp -R "$tpl/$p" "$target/$p"
  done
  [[ -f "$target/src/custom/index.ts" ]] || { mkdir -p "$target/src/custom"; cp "$tpl/src/custom/index.ts" "$target/src/custom/"; }
else
  cp -R "$tpl/." "$target/"
fi
chmod +x "$target"/scripts/*.sh
(cd "$target" && npm install --no-fund --no-audit)

py="${VIENEU_PYTHON:-$HOME/.vieneu/bin/python}"
if ! "$py" -c "import vieneu" >/dev/null 2>&1 && ! python3 -c "import vieneu" >/dev/null 2>&1; then
  echo
  echo "NOTE: VieNeu-TTS (free local Vietnamese voice) is not installed. Install it once with:"
  echo "      uv venv ~/.vieneu && uv pip install --python ~/.vieneu/bin/python vieneu"
  command -v edge-tts >/dev/null 2>&1 && echo "      (until then the voice step falls back to edge-tts)"
fi
echo "Studio ready at $target"
