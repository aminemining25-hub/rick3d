#!/usr/bin/env python3
"""Kokoro TTS -> wav + words.json (word timings from whisper-tiny if present).

Usage:
  python3 scripts/kokoro_tts.py --plan plans/x.json --out public/voices/x.wav
Env/flags:
  KOKORO_VOICE (default from plan, fallback am_adam)
  KOKORO_MODEL_DIR (optional local model path)

If the kokoro-onnx stack is not installed, pass --estimate to write a silent
placeholder wav (correct duration) + evenly-timed words.json so the visuals
can be previewed before spending render time.
"""
import argparse, json, math, os, struct, wave
from pathlib import Path

def write_silent_wav(path: Path, seconds: float, rate=24000):
    path.parent.mkdir(parents=True, exist_ok=True)
    n = int(seconds * rate)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(rate)
        wf.writeframes(b"\x00\x00" * n)

def evenly_words(text: str, seconds: float):
    raw = text.split()
    if not raw: return []
    per = seconds / len(raw)
    return [{"text": w.lower(), "start": round(i * per, 3), "end": round((i + 1) * per, 3)} for i, w in enumerate(raw)]

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--plan", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--voice", default="")
    ap.add_argument("--estimate", action="store_true", help="silent placeholder + estimated timings")
    a = ap.parse_args()
    plan = json.loads(Path(a.plan).read_text(encoding="utf-8"))
    voice = a.voice or os.environ.get("KOKORO_VOICE") or plan.get("voice") or "am_adam"
    text = " ".join(b.get("say", "") for b in plan["beats"]).strip()
    out = Path(a.out)
    total = sum(b.get("dur", 0) for b in plan["beats"]) or max(2, len(text.split()) / 2.6)

    if a.estimate:
        write_silent_wav(out, total)
        (out.with_suffix(".json")).write_text(json.dumps(evenly_words(text, total), indent=1), encoding="utf-8")
        print(f"ESTIMATE voice={voice} -> {out} ({total:.1f}s silent) + words.json")
        return

    try:
        from kokoro_onnx import Kokoro  # type: ignore
    except ImportError:
        print("kokoro-onnx not installed. Run with --estimate, or: pip install kokoro-onnx soundfile")
        raise SystemExit(2)
    import soundfile as sf  # type: ignore
    model_dir = os.environ.get("KOKORO_MODEL_DIR", "")
    model_path = os.path.join(model_dir, "kokoro-v1.0.onnx") if model_dir else "kokoro-v1.0.onnx"
    voices_path = os.path.join(model_dir, "voices-v1.0.bin") if model_dir else "voices-v1.0.bin"
    kokoro = Kokoro(model_path, voices_path)
    samples, rate = kokoro.create(text, voice=voice, speed=1.0, lang="en-us")
    out.parent.mkdir(parents=True, exist_ok=True)
    sf.write(str(out), samples, rate)
    # word timings: use whisper if available, else even split over real duration
    try:
        import whisper  # type: ignore
        model = whisper.load_model("tiny")
        res = model.transcribe(str(out), word_timestamps=True)
        words = []
        for seg in res.get("segments", []):
            for w in seg.get("words", []):
                words.append({"text": w["word"].strip().lower(), "start": round(w["start"], 3), "end": round(w["end"], 3)})
        if words:
            out.with_suffix(".json").write_text(json.dumps(words, indent=1), encoding="utf-8")
            print(f"KOKORO+WHISPER voice={voice} -> {out} ({len(samples)/rate:.1f}s, {len(words)} words)")
            return
    except Exception as e:
        print(f"whisper unavailable ({e}); evenly-timed fallback")
    out.with_suffix(".json").write_text(json.dumps(evenly_words(text, len(samples) / rate), indent=1), encoding="utf-8")
    print(f"KOKORO voice={voice} -> {out}")

if __name__ == "__main__":
    main()
