# rick3d — RicksClips-style replica pipeline

Topic in → 60s vertical short out, matching the refs frame-for-frame
(see [STYLE-BIBLE.md](STYLE-BIBLE.md)).

## The style in one line
Fully-textured **3D sets** (Earth/ISS, tile station, night camp, city, car interior)
+ flat **2D stickmen in costume** (huge white head, tiny tunic body, expressive faces,
gesturing hands) + word-by-word white captions. Script: 200w, hook → "You see..."
setup → escalation → dawn consequence → "But how...?" → mechanism → cliffhanger.

## Quickstart
```bash
# 1. topic -> timed plan (beats follow the hook map automatically)
python3 scripts/plan_from_topic.py --topic "Why astronauts can't flush in space" --out plans/flush.json

# 2. voiceover + caption timings (Kokoro am_adam; --estimate for a silent preview)
pip install kokoro-onnx soundfile   # once
python3 scripts/kokoro_tts.py --plan plans/flush.json --out public/voices/flush.wav

# 3. render (local Chrome Headless Shell) or push to the GH Actions farm
bash scripts/render.sh plans/flush.json output/flush.mp4
bash scripts/preview.sh plans/flush.json 90   # still-frame critique check
```

## Layout
- `src/components/Stickman.tsx` — rigged 2D stickman (faces, costumes, gestures, sweat)
- `src/components/Caption.tsx` — karaoke word captions
- `src/scenes/sets.tsx` — procedural textured worlds: EarthOrbit, StationInterior, NightCamp, CityStreet, CarInterior
- `src/scenes/Rick3D.tsx` — beat player: camera moves, actor sync, audio
- `scripts/plan_from_topic.py` — topic/script → Plan beats (sets auto-picked by keyword)
- `scripts/kokoro_tts.py` — Kokoro VO + word timings; `--estimate` = silent timing preview
- `scripts/render.sh` / `preview.sh` — local render + critique stills

## Adding a new set
Add a component in `src/scenes/sets.tsx`, register it in `SetWorld`, and the
plan builder will route beats to it by keyword. Keep the lighting presets:
night = deep blue + practicals, day = bright sky + warm key, interior = cool tiles.

## First full render
`output/rick3d-flush-60s.mp4` — 80.4s, 1080x1920, 6-chunk GH Actions render
(run 48691196230), real Kokoro VO (am_adam). Preview stills in `previews/`.
Topic -> video: `python3 scripts/plan_from_topic.py --script-file <script.txt> --out plans/<x>.json`
then dispatch `render.yml` with `-f plan=plans/<x>.json -f duration=<frames> -f chunks=6`.
