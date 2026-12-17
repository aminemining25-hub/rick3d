#!/usr/bin/env python3
"""Fit the railroad plan to its recorded VO and write estimated caption cues."""
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
plan_path = ROOT / "plans/perfect-railroads.json"
audio_path = ROOT / "public/voices/perfect-railroads.wav"
plan = json.loads(plan_path.read_text(encoding="utf-8"))
duration = float(subprocess.check_output([
    "ffprobe", "-v", "error", "-show_entries", "format=duration",
    "-of", "default=nw=1:nk=1", str(audio_path),
], text=True).strip())
beats = plan["beats"]
estimated = sum(beat["dur"] for beat in beats)
scale = duration / estimated
notes = [
    "Finished opening composition: canyon, both lines, engineer; hook reads muted.",
    "Establish the race and keep both tracks visible as the camera pushes.",
    "Close insert on the engineer's small rail joints.",
    "Boss points at the joints; reaction stays readable.",
    "Hold the accusation, then return to the engineer's refusal.",
    "Show the rival line as an unbroken parallel route.",
    "Quiet train passes on the rival line; let the smoothness read.",
    "Cut back to the jointed line and its clattering train.",
    "Warm light and the summer shift cue the time change.",
    "The joint gaps visibly narrow as the steel warms.",
    "Boss reacts, then frame the rival rails as they begin to strain.",
    "Mechanism insert: thermal expansion, restrained rail, lateral force.",
    "Pull back to the vulnerable curve and its limited lateral support.",
    "The engineer's illustrative joints close as heat builds.",
    "Rival line shifts sideways at the curve; one controlled visual peak.",
    "Readable qualification: modern continuously welded rail needs managed stability.",
    "Locomotive approaches the moving bend; end before the outcome.",
]
words = []
t = 0.0
for i, beat in enumerate(beats):
    beat["at"] = round(t, 4)
    beat["dur"] = round(beat["dur"] * scale, 4)
    beat["note"] = notes[i]
    tokens = (beat.get("say") or "").split()
    per_word = beat["dur"] / max(1, len(tokens))
    for j, token in enumerate(tokens):
        start = t + j * per_word
        words.append({"text": token.lower(), "start": round(start, 4), "end": round(start + per_word, 4)})
    t += beat["dur"]
plan["title"] = "Why Perfect Railroads Don't Work"
plan["audioSrc"] = "voices/perfect-railroads.wav"
plan["wordsSrc"] = "voices/perfect-railroads.json"
plan["captionTimingStatus"] = "estimated evenly within spoken sentence beats; not forced-aligned"
plan_path.write_text(json.dumps(plan, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
(ROOT / "public/voices/perfect-railroads.json").write_text(json.dumps(words, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
print(f"prepared {len(beats)} beats, {len(words)} approximate captions, {duration:.3f}s VO")
