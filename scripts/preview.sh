#!/usr/bin/env bash
# One still frame for the critique loop. Usage: bash scripts/preview.sh plans/x.json 90
set -euo pipefail
cd "$(dirname "$0")/.."
PLAN="${1:?plan json required}"
FRAME="${2:-90}"
mkdir -p output previews
NAME=$(basename "$PLAN" .json)
python3 scripts/kokoro_tts.py --plan "$PLAN" --out "public/voices/$NAME.wav" --estimate >/dev/null 2>&1 || true
python3 - "$PLAN" "$NAME" <<'PY'
import json, sys
plan = json.load(open(sys.argv[1])); plan["audioSrc"] = f"voices/{sys.argv[2]}.wav"; plan["wordsSrc"] = f"voices/{sys.argv[2]}.json"; json.dump({"plan": plan}, open("output/props.json", "w"))
PY
npx remotion still src/index.ts Rick3D "previews/${NAME}-f${FRAME}.png" --frame="$FRAME" --gl=swangle --props=output/props.json --scale=0.5
echo "preview -> previews/${NAME}-f${FRAME}.png"
