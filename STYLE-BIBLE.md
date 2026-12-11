# RicksClips 3D Style Bible — studied 2026-12-11 from 3 refs

Refs (all @UC_VeFWlNnRIg558hAeIpJ4w "Ricks Clips", 720×1280, 30fps, ~60s):
1. `fRiuArwaa5E` "The Spike Effect" (999k views) — city/highway/car interior
2. `NpRAk-5VKlo` "Why Astronauts Can't Flush in Space" (1.18M) — station/ISS/bathroom
3. `R-mWVMM-LAs` "Why Samurai Feared The Flying Thunder" (1.85M) — feudal interior + night camp

## Script structure (205-225 words, 59-61s, NEVER break this)

Beat map (percentages of runtime):
1. **00-08% HOOK**: Conditional or result-first. "If you flush the toilet on a spaceship, you'll never make it back to Earth." / "He rolled the bomb into the enemy camp, but made sure it wouldn't go off."
2. **08-20% "You see..." setup**: stakes + authority. "You see, mission control tells astronauts exactly when they're allowed to flush."
3. **20-35% Problem escalation**: rule stated → someone dismisses it ("It's a toilet. What's it going to do?") → action taken at night.
4. **35-50% Consequence at dawn**: visual shock (new stars / crowd outside office / sword snaps). Dialogue beat: "Who flushed?"/"Are you insane?"/"Get out of my tent."
5. **50-65% Authority call + "But how...?" turn**: question, then "Well,..." explanation starts.
6. **65-95% Mechanism**: stepwise cause→effect, numbers, "like X" simile. Third "You see," pivot returns for the *principle* (general law).
7. **95-100% Punch-out**: ends mid-action on a cliffhanger ("it finally reaches the powder.") — *no warm summary*.

Rules:
- 180-230 words. Numbers everywhere (ten thousand, twenty years, hundreds, millions).
- Dialogue lines are own sentences, question short.
- Every sentence plants a visual. If it's not filmable in a still, cut it.

## Visuals — the replica recipe

- **Format**: 9:16 vertical, 720×1280 base (render 1080×1920, deliver scaled).
- **Background = FULL 3D textured set** (procedural Three.js): Earth limb + ISS hull, checkered-tile walls, night camp with moon+fire glow, city street with STOP signs + glass towers, car interiors with leather seats/dash (real-time materials, soft shadows, emissive accents).
- **Characters = flat 2D stickmen ON TOP of 3D world**: white round head, thick black outline, dot/arc eyes, expressive brows; thin black stick limbs; **costume is 3D-ish flat**: colored tunic/suit with patterns (stripes, kimono trim, hi-vis vest, astronaut yellow flight suit with flag+patch). Hair caps (brown/black, bun). Props in hand: sword, hammer, stop sign, phone, stool. Faces change per beat: angry (angled brows, grit teeth), smug (half-lidded + sweat drop), shocked (wide eyes, open mouth), calm (closed arc eyes).
- **Cameras**: slow push-in / drift always moving; MCU on speaker; cutaways to inserts (spool wrap, snowflake crystal, OFF COURSE screen, GO stamp, blinds crowd). No locked-off static wide for >2s.
- **Caption**: white bold lowercase sans, black outline/shadow, bottom-center ~78% height, 1-3 words per beat synced to VO, last word pops. Lowercase, punctuation on.
- **Color/lighting**: night scenes deep blue + practical fire/moon; day scenes bright blue sky, warm key. High contrast, saturated costumes pop against muted sets.
- **Text-in-world**: signs/screens diegetic ("OFF COURSE", "GO AUTHORIZED", "SEAT BELT CHECKPOINT", "days since last crash: 0").

## Animation rules (stickman physics)
- Idle: gentle bob, head tilt. Speak: mouth opens (line→oval), brows move, arm gesture (point/raise/shrug).
- Beat actions: roll eyes, whack swing, toss, peek, shake, dive. Overshoot ease, hold 300ms on key pose.
- Sweat drop = anxiety cue. Exclamation beats = scale pop 1.0→1.08.

## Pipeline (topic → video)
1. Write beat script 200w (hook template above).
2. Kokoro VO `am_adam` + word timings (whisper-tiny fallback if no timestamps).
3. Plan JSON → Remotion+Three.js: `sets/*.tsx` (worlds) + `Stickman.tsx` (rigged) + `Caption.tsx`.
4. Render local still-check → GH Actions farm (`remotion-render-farm` pattern, chunks=6) → critique vs this bible → fix → ship.
