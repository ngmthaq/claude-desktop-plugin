#!/usr/bin/env bash
# Create (or update the engine of) a vms studio — the Remotion project all vms-* skills work in.
#
# Usage: init-studio.sh [target-dir=~/vms-studio] [--update]   (args in any order)
#   new dir   : copies the template and runs npm install
#   --update  : refreshes the engine (src/App.tsx, src/index.ts, src/features, src/shared), docs, scripts/ and config
#               from the template, leaving public/videos/*, src/custom/* and out/ untouched; custom scenes written
#               for the old layout (src/scenes, src/lib, src/story, src/theme.ts…) get their imports rewritten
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
  # engine files of the old flat layout (before features/ + shared/)
  for p in src/scenes src/components src/lib src/story src/styles src/Video.tsx src/Root.tsx src/theme.ts src/types.ts; do
    rm -rf "${target:?}/$p"
  done
  for p in SCENES.md STYLES.md src/App.tsx src/index.ts src/features src/shared scripts remotion.config.ts tsconfig.json package.json package-lock.json; do
    [[ -e "$tpl/$p" ]] || continue
    rm -rf "${target:?}/$p"; mkdir -p "$(dirname "$target/$p")"; cp -R "$tpl/$p" "$target/$p"
  done
  [[ -f "$target/src/custom/index.ts" ]] || { mkdir -p "$target/src/custom"; cp "$tpl/src/custom/index.ts" "$target/src/custom/"; }
  # custom scenes written for the old layout: point their imports at shared/ and features/
  node - "$target/src/custom" <<'JS'
const fs = require("fs"), path = require("path");
const root = process.argv[2];
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const rules = [
  [/((?:\.\.\/)+)components\//g, "$1shared/components/"],
  [/((?:\.\.\/)+)lib\//g, "$1shared/lib/"],
  [/((?:\.\.\/)+)styles\//g, "$1shared/styles/"],
  [/((?:\.\.\/)+)theme(["'])/g, "$1shared/theme$2"],
  [/((?:\.\.\/)+)types(["'])/g, "$1shared/types$2"],
  [/((?:\.\.\/)+)story\/(Character|Creatures)(["'])/g, "$1shared/characters/$2$3"],
  [/((?:\.\.\/)+)story\/(Backdrop|Cinematic)(["'])/g, "$1features/story/$2$3"],
  [/((?:\.\.\/)+)scenes\/variants\/(\w+)(["'])/g, "$1features/$2$3"],
  [/((?:\.\.\/)+)scenes\/(\w+)Scene(["'])/g, (m, up, n, q) => `${up}features/${n.toLowerCase()}/${n}Scene${q}`],
];
let changed = 0;
for (const f of walk(root).filter((f) => /\.(tsx?|jsx?)$/.test(f))) {
  const src = fs.readFileSync(f, "utf8");
  let out = src;
  for (const [re, to] of rules) out = out.replace(re, to);
  if (out !== src) { fs.writeFileSync(f, out); changed++; console.log("updated imports:", path.relative(root, f)); }
}
if (changed) console.log(`${changed} custom scene file(s) moved to the features/ + shared/ layout — run: npx tsc --noEmit`);
JS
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
