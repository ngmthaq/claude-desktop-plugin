#!/usr/bin/env bash
# init-project.sh [dir]  make the open folder (or dir) an fcf project, or bring its scripts to this plugin's version.
# Never moves or overwrites files that fcf did not create.
set -euo pipefail
HERE=$(cd "$(dirname "$0")/.." && pwd); V=$(python3 -c "import json,sys;print(json.load(open(sys.argv[1]))['version'])" "$HERE/../../.claude-plugin/plugin.json")
D=${1:-$PWD}; mkdir -p "$D"; cd "$D"; OLD=$(cat .fcf-version 2>/dev/null || echo none)
if [ "$OLD" = none ]; then
  [ "$PWD" = "$HOME" ] || [ "$PWD" = / ] && { echo "STOP: $PWD is not a project folder. Open or name another one."; exit 2; }
  [ -e .claude-plugin ] && { echo "STOP: $PWD is a plugin repository. Open or name another folder."; exit 2; }
  for x in creatures arenas fights lib scripts; do [ -e "$x" ] && { echo "STOP: $PWD already has its own '$x'. Ask the user for another folder or a new subfolder."; exit 2; }; done
fi
mkdir -p creatures arenas fights lib assets/{audio,hdri,models}
if [ "$OLD" = "$V" ] && [ -d scripts ]; then echo "fcf project v$V is up to date: $PWD"; else
  [ -d scripts ] && mv scripts "scripts.backup-v$OLD-$(date +%Y%m%d%H%M%S)"
  cp -R "$HERE/assets/project/scripts" scripts; chmod +x scripts/*.sh; echo "$V" > .fcf-version; echo "fcf project v$V ready: $PWD (was: $OLD)"; fi
[ -f lib/fcf_style.py ] || cp "$HERE/assets/project/lib/fcf_style.py" lib/   # yours to edit afterwards
[ -s .gitignore ] && [ -n "$(tail -c1 .gitignore)" ] && echo >> .gitignore
for l in 'fights/*/frames/' 'fights/*/out/' 'fights/*/logs/' '*.blend1' '__pycache__/' 'scripts.backup-*'; do grep -qxF -- "$l" .gitignore 2>/dev/null || echo "$l" >> .gitignore; done
git rev-parse --git-dir >/dev/null 2>&1 || git init -q 2>/dev/null || true
if [ ! -f assets/audio/impact_big.wav ]; then python3 -c "import numpy,scipy" 2>/dev/null && python3 scripts/make_sfx.py assets/audio || echo "sound library not made: python3 -m pip install numpy scipy, then python3 scripts/make_sfx.py assets/audio"; fi
for c in ffmpeg python3 git; do command -v $c >/dev/null || echo "missing: $c"; done
[ -x /Applications/Blender.app/Contents/MacOS/Blender ] || command -v blender >/dev/null || [ -n "${BLENDER:-}" ] || echo "missing: Blender"
