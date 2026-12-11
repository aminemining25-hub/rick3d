#!/usr/bin/env bash
# Render one plan locally (props via file). Usage: bash scripts/render.sh plans/x.json [out.mp4]
# Local render needs Chrome Headless Shell: npx remotion browser ensure
set -euo pipefail
cd "$(dirname "$0")/.."
PLAN="${1:?plan json required}"
OUT="${2:-output/video.mp4}"
mkdir -p output public/voices
NAME=$(basename "$PLAN" .json)
python3 scripts/kokoro_tts.py --plan "$PLAN" --out "public/voices/$NAME.wav" --estimate
python3 - "$PLAN" "$NAME" <<'PY'
import json, sys
plan = json.load(open(sys.argv[1]))
plan["audioSrc"] = f"voices/{sys.argv[2]}.wav"
plan["wordsSrc"] = f"voices/{sys.argv[2]}.json"
json.dump({"plan": plan}, open("output/props.json", "w"))
PY
npx remotion render src/index.ts Rick3D "$OUT" --gl=swangle --props=output/props.json --crf=18
echo "DONE -> $OUT"
