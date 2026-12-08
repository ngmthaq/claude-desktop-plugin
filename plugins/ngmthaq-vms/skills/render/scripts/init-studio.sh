#!/usr/bin/env bash
# Create a vms studio — the Remotion project all vms-* skills work in — and keep it on the latest
# plugin version.
#
# Usage: init-studio.sh [target-dir=~/vms-studio] [--update]   (args in any order)
#   no studio yet       : copies the template, stamps .vms-version, runs npm install
#   studio up to date   : does nothing (its .vms-version matches this plugin's version)
#   studio out of date  : (or --update to force it) moves the existing studio to a backup next to it
#                         (<dir>.backup-v<old version>-<timestamp>), creates a fresh studio from the
#                         template, and carries over the user's work:
#                           public/videos/* (except the template's example-*), other files the user
#                           added under public/, and src/custom/* (imports rewritten to the current
#                           layout). out/ stays in the backup. node_modules is moved over to save
#                           the download, then npm install brings it up to date.
set -euo pipefail
here="$(cd "$(dirname "$0")/.." && pwd)"
tpl="$here/assets/studio"
plugin_json="$here/../../.claude-plugin/plugin.json"
target="$HOME/vms-studio"; force=false
for a in "$@"; do
  if [[ "$a" == "--update" ]]; then force=true; else target="$a"; fi
done
target="${target%/}"

need() { command -v "$1" >/dev/null 2>&1 || { echo "Missing dependency: $1 — $2" >&2; exit 1; }; }
need node "install Node.js 20+ (https://nodejs.org)"
need npm  "comes with Node.js"
need ffmpeg "macOS: brew install ffmpeg · Ubuntu: sudo apt install ffmpeg · Windows: winget install ffmpeg"
need ffprobe "comes with ffmpeg"

version="$(node -p 'require(process.argv[1]).version' "$plugin_json" 2>/dev/null || echo unknown)"

backup=""
if [[ -f "$target/package.json" ]]; then
  have="$(cat "$target/.vms-version" 2>/dev/null || echo unknown)"
  if [[ "$have" == "$version" && "$force" != true ]]; then
    echo "Studio at $target is up to date (v$version)."
    exit 0
  fi
  [[ -x "$target/scripts/studio.sh" ]] && bash "$target/scripts/studio.sh" stop >/dev/null 2>&1 || true
  backup="$target.backup-v$have-$(date +%Y%m%d-%H%M%S)"
  mv "$target" "$backup"
  echo "Studio v$have moved to backup: $backup"
fi

mkdir -p "$target"
# the template, minus anything generated inside it (its own node_modules/out when the plugin is a dev checkout)
for p in "$tpl"/* "$tpl"/.[!.]*; do
  [[ -e "$p" ]] || continue
  case "$(basename "$p")" in node_modules|out|.DS_Store) continue ;; esac
  cp -R "$p" "$target/"
done
mkdir -p "$target/out"
echo "$version" > "$target/.vms-version"

if [[ -n "$backup" ]]; then
  # the user's videos (the template's examples stay fresh)
  if [[ -d "$backup/public/videos" ]]; then
    for d in "$backup"/public/videos/*/; do
      [[ -d "$d" ]] || continue
      name="$(basename "$d")"
      [[ "$name" == example-* ]] && continue
      cp -R "$d" "$target/public/videos/$name"
      echo "carried over video: $name"
    done
  fi
  # anything else the user put under public/ that the template doesn't have
  if [[ -d "$backup/public" ]]; then
    for p in "$backup"/public/*; do
      [[ -e "$p" ]] || continue
      name="$(basename "$p")"
      [[ "$name" == videos || -e "$target/public/$name" ]] && continue
      cp -R "$p" "$target/public/$name"
      echo "carried over public/$name"
    done
  fi
  # custom scenes, with their imports pointed at the current layout
  if [[ -d "$backup/src/custom" ]]; then
    rm -rf "$target/src/custom"; cp -R "$backup/src/custom" "$target/src/custom"
    [[ -f "$target/src/custom/index.ts" ]] || cp "$tpl/src/custom/index.ts" "$target/src/custom/"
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
if (changed) console.log(`${changed} custom scene file(s) moved to the features/ + shared/ layout`);
JS
    echo "carried over src/custom/ — check it with: npx tsc --noEmit"
  fi
  # reuse the installed packages (and Remotion's Chrome) instead of downloading them again
  if [[ -d "$backup/node_modules" ]]; then mv "$backup/node_modules" "$target/node_modules"; fi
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
echo "Studio v$version ready at $target"
if [[ -n "$backup" ]]; then echo "Previous studio kept at $backup (its out/ folder holds the old renders)."; fi
