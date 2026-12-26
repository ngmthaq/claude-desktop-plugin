#!/usr/bin/env bash
# scripts/render.sh <fight> [rough|draft|final] [shot ...]   no shots = all. Safe to stop and run again.
set -uo pipefail; cd "$(dirname "$0")/.."
FIGHT=${1:?fight slug}; Q=${2:-draft}; shift; [ $# -gt 0 ] && shift
BL=${BLENDER:-$(command -v blender || true)}; [ -z "$BL" ] && [ -x /Applications/Blender.app/Contents/MacOS/Blender ] && BL=/Applications/Blender.app/Contents/MacOS/Blender
[ -z "$BL" ] && { echo "Blender not found. Install it or set BLENDER=/path/to/blender"; exit 1; }
[ $# -eq 0 ] && set -- $(python3 -c "import json,sys;print(*[s['id'] for s in json.load(open(f'fights/{sys.argv[1]}/fight.json'))['shots']])" "$FIGHT")
AWAKE=""; command -v caffeinate >/dev/null && AWAKE="caffeinate -i"
fail=0; mkdir -p "fights/$FIGHT/logs"
for s in "$@"; do
  log="fights/$FIGHT/logs/$s-$Q.log"
  $AWAKE "$BL" -b --factory-startup --python-exit-code 1 -P scripts/render_shot.py -- --fight "$FIGHT" --shot "$s" --quality "$Q" >"$log" 2>&1 \
    && grep -E "RENDERED|UP TO DATE" "$log" || { echo "FAILED $s, see $log"; tail -5 "$log"; fail=1; }
done; exit $fail
