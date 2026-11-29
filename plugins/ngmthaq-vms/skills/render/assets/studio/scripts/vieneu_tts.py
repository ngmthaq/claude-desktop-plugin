#!/usr/bin/env python3
"""vms-voice helper: voice scenes with VieNeu-TTS (https://github.com/pnnbao97/VieNeu-TTS).

Called by build-timeline.mjs, not by hand:
    python vieneu_tts.py --check          # exit 0 if `vieneu` imports
    python vieneu_tts.py jobs.json        # voice every job, loading the model once

jobs.json: {"mode": "v3turbo", "gap": 0.25,
            "jobs": [{"id": "s01", "voice": "Mai Anh", "sentences": ["…", "…"],
                      "wav": "/abs/s01.wav", "cues": "/abs/s01.cues.json"}]}

Each sentence is voiced separately and joined with `gap` seconds of silence, so the cue file holds
exact per-sentence timings: [{"text": "…", "start": 0.0, "end": 1.9}, …] (seconds).
Output: 16-bit mono WAV at the model's sample rate (48 kHz Turbo, 24 kHz Nano).
"""
import json
import sys
import wave


def main() -> int:
    if len(sys.argv) > 1 and sys.argv[1] == "--check":
        import vieneu  # noqa: F401
        return 0
    if len(sys.argv) != 2:
        print(__doc__, file=sys.stderr)
        return 1

    import numpy as np
    from vieneu import Vieneu

    spec = json.load(open(sys.argv[1], encoding="utf-8"))
    mode = spec.get("mode", "v3turbo")
    gap = float(spec.get("gap", 0.25))
    tts = Vieneu(mode=mode)
    sr = int(getattr(tts, "sample_rate", 0) or (24000 if mode == "v3nano" else 48000))

    for job in spec["jobs"]:
        print(f"TTS {job['id']} … ", end="", flush=True)
        parts, cues, t = [], [], 0.0
        silence = np.zeros(int(gap * sr), dtype=np.float32)
        for i, text in enumerate(job["sentences"]):
            audio = np.asarray(tts.infer(text, voice=job["voice"]), dtype=np.float32).reshape(-1)
            if i:
                parts.append(silence)
                t += gap
            parts.append(audio)
            dur = len(audio) / sr
            cues.append({"text": text, "start": round(t, 3), "end": round(t + dur, 3)})
            t += dur
        pcm = np.clip(np.concatenate(parts) if parts else silence, -1.0, 1.0)
        with wave.open(job["wav"], "wb") as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(sr)
            w.writeframes((pcm * 32767).astype("<i2").tobytes())
        with open(job["cues"], "w", encoding="utf-8") as f:
            json.dump(cues, f, ensure_ascii=False)
        print("ok", flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
