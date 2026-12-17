#!/usr/bin/env python3
"""Topic -> script (STYLE-BIBLE beat map) -> plan.json.

Usage:
  python3 scripts/plan_from_topic.py --topic "Why X..." --out plans/topic.json
  python3 scripts/plan_from_topic.py --script-file script.txt --set night-camp --out plans/x.json

Writes a Plan with beats timed by estimated speech (2.6 wps). The render uses
those times; when Kokoro word timings exist they override the caption sync.
"""
import argparse, json, re, sys
from pathlib import Path

FPS = 30

def hero_for(set_id, i, s):
    base = {"id": "hero", "pos": [0, -0.78, 0], "scale": 1.0,
            "hair": "#6b4a2b", "hairStyle": "cap",
            "pose": "talk" if i % 3 == 0 else "idle",
            "gesture": "point" if "?" in s else "none"}
    if set_id in ("station-bathroom", "earth-orbit"):
        base.update(outfitStyle="flightsuit", outfit="#f2c418", trim="#ffffff")
    elif set_id == "station-control":
        base.update(outfitStyle="suit", outfit="#eef1f6", trim="#1c2f52")
    elif set_id == "night-camp":
        base.update(outfitStyle="kimono", outfit="#7a2e22", trim="#e8d9b0")
    elif set_id == "city-street":
        base.update(outfitStyle="vest", outfit="#3d6fb4", trim="#c8e64a")
    elif set_id == "railway-canyon":
        base.update(pos=[-1.3, -0.78, 0], scale=0.65,
                    outfitStyle="vest", outfit="#b84b32", trim="#f2c418")
    else:
        base.update(outfitStyle="tunic", outfit="#3d6fb4", trim="#ffffff")
    return base

def beats_from_script(script: str, default_set: str, wps: float = 2.6):
    sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+", script.strip()) if s.strip()]
    beats, t = [], 0.0
    # camera/set hints by keyword (keeps the replica variety the refs use)
    SET_MAP = [
        (("toilet", "flush"), "station-bathroom"),
        (("mission control", "navigator", "radio", "drifting", "course"), "station-control"),
        (("samurai", "bomb", "camp", "fire"), "night-camp"),
        (("steering", "wheel"), "car-interior"),
        (("car", "taxi", "driver", "traffic"), "city-street"),
        (("rail", "railroad", "track", "train", "canyon", "steel", "engineer", "heat", "summer"), "railway-canyon"),
        (("earth", "orbit", "ship"), "earth-orbit"),
        (("spaceship", "astronaut", "space", "gps", "stars", "home", "lost"), "earth-orbit"),
    ]
    def pick_set(text):
        low = text.lower()
        for keys, s in SET_MAP:
            if any(k in low for k in keys):
                return s
        return default_set
    cam_cycle = ["wide", "medium", "close", "medium", "insert", "medium", "close", "pushin"]
    for i, s in enumerate(sentences):
        dur = max(1.6, len(s.split()) / wps)
        beats.append({
            "at": round(t, 2), "dur": round(dur, 2),
            "set": pick_set(s), "cam": cam_cycle[i % len(cam_cycle)],
            "say": s,
            "actors": [
                hero_for(pick_set(s), i, s),
            ] + ([{"id": "buddy", "pos": [1.25 if pick_set(s) == "railway-canyon" else -1.35, -0.78, -0.6], "scale": 0.72 if pick_set(s) == "railway-canyon" else 0.92,
                   "hair": "#2b2b2b", "hairStyle": "spiky",
                   "outfitStyle": "suit", "outfit": "#5a4632", "trim": "#ffffff",
                   "pose": "idle", "gesture": "none"}] if i % 4 == 2 else []),
            "note": ""
        })
        t += dur
    return beats

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--topic", default="")
    ap.add_argument("--script-file", default="")
    ap.add_argument("--set", default="city-street")
    ap.add_argument("--out", required=True)
    ap.add_argument("--voice", default="am_adam")
    ap.add_argument("--title", default="")
    ap.add_argument("--wps", type=float, default=2.6, help="estimated narration pace in words per second")
    a = ap.parse_args()
    if a.script_file:
        script = Path(a.script_file).read_text(encoding="utf-8").strip()
    elif a.topic:
        # Hook template from the refs: conditional/result-first, then "You see,..."
        script = (f"If you do this wrong, you'll never come back. You see, {a.topic} "
                  f"happens for one reason nobody expects. So tonight they'll be told not to. "
                  f"But how do you get lost from one small mistake? Well, it works like this. "
                  f"Every safety feature makes you feel a little safer, so you act a little worse.")
    else:
        sys.exit("pass --topic or --script-file")
    words = len(script.split())
    if not (150 <= words <= 260):
        print(f"WARN: {words} words — refs run 180-230. Adjust the script.", file=sys.stderr)
    plan = {"title": a.title or a.topic or Path(a.script_file).stem, "voice": a.voice,
            "beats": beats_from_script(script, a.set, a.wps)}
    out = Path(a.out); out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(plan, indent=2), encoding="utf-8")
    total = sum(b["dur"] for b in plan["beats"])
    print(f"{out}: {len(plan['beats'])} beats, ~{total:.1f}s, {words} words")

if __name__ == "__main__":
    main()
