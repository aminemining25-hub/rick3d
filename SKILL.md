---
name: rick3d-replica-video
description: Build 60-second vertical Shorts in the RicksClips replica style — fully textured 3D sets (Three.js) + flat 2D stickmen in costume + word-by-word captions, Kokoro voiceover, rendered on free GitHub Actions runners (Remotion). Use whenever the user gives a topic/script and wants a video "in this style" / "1 of 1 replica" / Three.js code video.
---

# Rick3D — RicksClips-Style Replica Video Pipeline

Topic or script in → ~60–80s vertical Short out. Repo: `aminemining25-hub/rick3d`
(local: `~/projects/rick3d`). Style bible: `STYLE-BIBLE.md` in that repo —
read it before writing any script.

## 1. The style (never break these)

**Format:** 9:16 vertical, 1080×1920, 30fps, ~60–80s.

**Script (180–230 words — the beat map):**
1. **HOOK (0–8%)** — conditional or result-first: *"If you flush the toilet on a spaceship, you'll never make it back to Earth."*
2. **"You see…" setup (8–20%)** — stakes + authority who controls the rule.
3. **Escalation (20–35%)** — rule stated → someone dismisses it in dialogue (*"It's a toilet. What's it going to do?"*) → they do the forbidden thing at night.
4. **Dawn consequence (35–50%)** — visual shock + short dialogue beat (*"Who flushed?"*).
5. **"But how…?" turn (50–65%)** — question, then *"Well,…"* mechanism starts.
6. **Mechanism (65–95%)** — stepwise cause→effect, numbers everywhere, a simile (*"like a tiny rocket"*). Third *"You see,"* = the general principle.
7. **Cliffhanger punch-out (95–100%)** — ends mid-action. **No warm summary.**

Refs used to build this: Ricks Clips — `fRiuArwaa5E` (spike-on-wheel), `NpRAk-5VKlo`
(astronaut flush), `R-mWVMM-LAs` (samurai bomb). Fetch a ref's script with
`yt-dlp --write-auto-subs` (VTT lines repeat 3× — dedup triples) and its frames with
`ffmpeg -vf fps=1/5` to extend the bible.

**Visuals:** background = FULL 3D textured set (Earth limb + shuttle, tiled station
interior, night camp with moon/fire, city street, car interior). Characters = flat 2D
stickman ON TOP: huge white round head, thick black outline, dot/arc eyes, expressive
brows, thin black pipe limbs, spotted costume (yellow flightsuit / white suit / kimono /
hi-vis vest), gesturing hands, sweat-drop = anxiety. Camera always drifts/pushes in;
hard cuts between beats; diegetic text in-world (`OFF COURSE`, `GO AUTHORIZED`, signs).
**Caption:** white bold lowercase, heavy black outline, bottom ~72–76% height, 1–3 words
synced to the voice (current word pops).

## 2. Build a video from a topic

```bash
cd ~/projects/rick3d

# 1) write the script to the beat map above (180–230 words), save as plans/<name>-script.txt
#    --topic works but only seeds a stub; --script-file is the real path
python3 scripts/plan_from_topic.py --script-file plans/<name>-script.txt --out plans/<name>.json

# 2) dispatch the full render on GitHub Actions (6 parallel runners)
#    frames = duration_seconds × 30   (e.g. 80s → 2408)
gh workflow run render.yml --repo aminemining25-hub/rick3d \
  -f composition=Rick3D -f plan=plans/<name>.json \
  -f duration=<frames> -f chunks=6 -f fps=30 -f scale=1

# 3) poll + download
gh run list --repo aminemining25-hub/rick3d --limit 3
gh run download <run_id> --repo aminemining25-hub/rick3d -n final-video -D output/
#    → output/final.mp4 (copy to output/rick3d-<name>-60s.mp4)
```

Commit + push the plan first (`git add plans/<name>.json … && git push`) — CI checks
out the repo; nothing runs from the phone's disk.

Voiceover is generated **on CI** by `scripts/kokoro_tts.py` (voice `am_adam` from the
plan): model fetched from `thewh1teagle/kokoro-onnx` release `model-files-v1.0`
(`kokoro-v1.0.onnx` + `voices-v1.0.bin` — note: tag is `model-files-v1.0`, **not** `v1.0.0`),
`KOKORO_MODEL_DIR=kokoro-models`. If Kokoro fails it falls back to a silent
`--estimate` wav + evenly-timed `words.json` so the render never blocks. **Verify real
audio after every render:** `ffmpeg -af volumedetect` — a silent placeholder reads
mean −inf; real VO reads ≈ −22 dB.

Preview one frame before a full render (1 min, catches framing/label bugs):

```bash
gh workflow run preview.yml --repo aminemining25-hub/rick3d \
  -f composition=Rick3D -f frame=90 -f plan=plans/<name>.json -f scale=0.5
gh run download <run_id> --repo aminemining25-hub/rick3d -n preview -D previews/
```

## 3. Code layout (what to edit for what)

| File | Role |
|---|---|
| `src/components/Stickman.tsx` | Rigged 2D stickman — faces (idle/talk/angry/smug/shock/calm), hair (cap/bun/spiky), costumes, gestures, sweat. **Built from THREE shapes only** (discs, rings, capsules, ShapeGeometry) — R3F has no SVG tags; `<circle>/<path>/<line>` crashes with `Circle is not part of the THREE namespace`. Designed in SVG Y-down space, flipped upright via `scale=[1,-1,1]`. |
| `src/scenes/sets.tsx` | Procedural worlds: `EarthOrbit`, `StationInterior` (control/bathroom/corridor), `NightCamp`, `CityStreet`, `CarInterior`; canvas textures + diegetic `Label`s. Add a set here + register in `SetWorld`. |
| `src/scenes/Rick3D.tsx` | Beat player: camera moves per beat (`wide/medium/close/insert/pushin`), actor sync, mouth pulse while speaking, `<Audio>`. |
| `src/components/Caption.tsx` | Karaoke word captions. |
| `src/Root.tsx` | Composition `Rick3D` 1080×1920@30; `calculateMetadata` loads `words.json` (via `staticFile()` — bare relative `fetch()` 404s), computes duration from beats (or forced `durationInFrames` from CI props). |
| `src/lib/types.ts` / `words.ts` | `Plan`/`Beat`/`ActorSpec` types; evenly-timed estimate (~2.6 wps). |
| `scripts/plan_from_topic.py` | Script → timed `Plan`. Keyword map picks the set per sentence (toilet/flush → bathroom; mission control/radio → control; samurai/bomb → night-camp; steering → car-interior; car/taxi → city; spaceship/stars/GPS → earth-orbit). Hero costume follows the set; every 4th beat adds a buddy actor. |
| `scripts/kokoro_tts.py` | Kokoro → wav + `words.json`. `--estimate` = silent placeholder for local previews. |
| `.github/workflows/{preview,render}.yml` | Farm: render splits frames into N chunks (`--frames=start-end`), 6 jobs typical, stitch with ffmpeg `-c copy`. Build-props injects `plans/<name>.json` as the `plan` prop + `voices/<name>.{wav,json}`. |

Local check before pushing: `node node_modules/typescript/bin/tsc --noEmit`
(the pnpm-pinned `.bin` shims don't exist on this phone). `.bin/tsc` 404s under
`npx` too — always use the direct path.

## 4. Hard-won lessons (read before debugging)

1. **R3F v9 ≠ SVG.** Any `<circle>/<ellipse>/<path>/<line>/<rect>` inside
   `ThreeCanvas` throws `X is not part of the THREE namespace`. Use
   `circleGeometry`/`ringGeometry`/`capsuleGeometry`/extruded `ShapeGeometry`.
   Three.js is Y-up; SVG-authored shapes come out upside-down unless flipped.
   Capsule axis is **+Y** — a horizontal bar needs `atan2(dy,dx) − π/2`.
2. **`actions/setup-node` with `cache: npm` fails without a lockfile** in the
   repo ("Dependencies lock file is not found"). Either commit
   `package-lock.json` (don't gitignore it!) or drop the `cache:` line.
   Workflows here use plain `corepack enable && pnpm install` (no cache).
3. **Kokoro model tag** is `model-files-v1.0` on `thewh1teagle/kokoro-onnx`
   releases. Model dir env: `KOKORO_MODEL_DIR=kokoro-models`.
4. **`fetch()` in `calculateMetadata`** needs `staticFile()` — a bare relative
   URL 404s in the headless renderer and captions silently fall back.
5. **Label text overflow:** canvas labels must shrink-to-fit
   (`measureText` loop) or long strings clip at the edges.
6. **phone≠CI drift:** always push before dispatching; a cancelled/stale run
   renders the *previous* commit. Verify the run's commit matches HEAD.
7. `grep`/`find -S` etc. intermittently fail on this shell with
   `-G: error while loading shared libraries` — retry, or route through
   `python3` subprocess/`sed`/`head`.

## 5. Add a new set (topic the builder doesn't know yet)

1. Add the world component in `src/scenes/sets.tsx` (boxes + canvas textures +
   `Label`s), register it in `SetWorld`'s switch and the `SetId` union.
2. Add keyword(s) → set id in `plan_from_topic.py`'s `SET_MAP`, and a costume
   branch in `hero_for()` for that set.
3. Preview frame 90 early, critique against the refs (hero size/grounding,
   label fit, lighting: night = deep blue + practicals, day = bright sky +
   warm key, interior = cool tiles + point light), fix, then full render.

## 6. Proven output

`output/rick3d-flush-60s.mp4` — first full render (run 48691196230): 80.4s,
1080×1920, 2408 frames over 6 runners, real Kokoro VO. Preview stills in
`previews/`. Ready-made script example: `plans/flush-script.txt` (205 words,
the astronaut-flush ref retold beat-for-beat).
