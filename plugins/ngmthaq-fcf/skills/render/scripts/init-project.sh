#!/usr/bin/env bash
# init-project.sh [dir]  create the fcf project, or bring its scripts to this plugin's version. Never touches the user's work.
set -euo pipefail
HERE=$(cd "$(dirname "$0")/.." && pwd); V=$(python3 -c "import json,sys;print(json.load(open(sys.argv[1]))['version'])" "$HERE/../../.claude-plugin/plugin.json")
D=${1:-$HOME/fcf-studio}; mkdir -p "$D"; cd "$D"; OLD=$(cat .fcf-version 2>/dev/null || echo none)
mkdir -p creatures arenas fights lib assets/{audio,hdri,models}
if [ "$OLD" = "$V" ] && [ -d scripts ]; then echo "fcf project v$V is up to date: $PWD"; else
  [ -d scripts ] && mv scripts "scripts.backup-v$OLD-$(date +%Y%m%d%H%M%S)"
  cp -R "$HERE/assets/project/scripts" scripts; chmod +x scripts/*.sh; echo "$V" > .fcf-version; echo "fcf project v$V ready: $PWD (was: $OLD)"; fi
[ -f lib/fcf_style.py ] || cp "$HERE/assets/project/lib/fcf_style.py" lib/   # yours to edit afterwards
[ -f .gitignore ] || printf 'fights/*/frames/\nfights/*/out/\nfights/*/logs/\n*.blend1\n__pycache__/\nscripts.backup-*\n' > .gitignore
[ -d .git ] || git init -q 2>/dev/null || true
if [ ! -f assets/audio/impact_big.wav ]; then python3 -c "import numpy,scipy" 2>/dev/null && python3 scripts/make_sfx.py assets/audio || echo "sound library not made: python3 -m pip install numpy scipy, then python3 scripts/make_sfx.py assets/audio"; fi
for c in ffmpeg python3 git; do command -v $c >/dev/null || echo "missing: $c"; done
[ -x /Applications/Blender.app/Contents/MacOS/Blender ] || command -v blender >/dev/null || [ -n "${BLENDER:-}" ] || echo "missing: Blender"
