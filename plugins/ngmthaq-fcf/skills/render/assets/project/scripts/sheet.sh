#!/usr/bin/env bash
# scripts/sheet.sh <fight> <draft|final> <shot> [count]  -> fights/<fight>/out/sheet-<shot>.png
set -euo pipefail; cd "$(dirname "$0")/.."
D="fights/$1/frames/$2/$3"; N=${4:-12}; T=$(ls "$D"/[0-9]*.png | wc -l | tr -d ' '); [ "$T" -gt 0 ]
ST=$(( T > N ? (T + N - 1) / N : 1 )); mkdir -p "fights/$1/out"
ffmpeg -v error -y -pattern_type glob -i "$D/[0-9]*.png" -vf "select='not(mod(n,$ST))',scale=640:-2,tile=3x$(( (N + 2) / 3 ))" -vsync 0 -frames:v 1 "fights/$1/out/sheet-$3.png"
echo "fights/$1/out/sheet-$3.png"
