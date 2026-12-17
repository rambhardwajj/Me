#!/usr/bin/env python3
"""
Speaks lines with Kokoro, an open-source text-to-speech voice, into WAV files.

  ~/.cache/uber-film/venv/bin/python scripts/uber-film/kokoro_say.py <voice> <jobs.json> [speed]

jobs.json is a list of [text, output path]. The model is loaded once for all of them.
Setup (once): a Python environment with `kokoro-onnx` and `soundfile`, and the two model files
kokoro-v1.0.onnx and voices-v1.0.bin from the kokoro-onnx project's releases, in ~/.cache/uber-film/models.
"""
import json, sys
from pathlib import Path
import soundfile as sf
from kokoro_onnx import Kokoro

MODELS = Path.home() / '.cache' / 'uber-film' / 'models'

def main():
    voice, jobs = sys.argv[1], json.loads(Path(sys.argv[2]).read_text())
    speed = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
    k = Kokoro(str(MODELS / 'kokoro-v1.0.onnx'), str(MODELS / 'voices-v1.0.bin'))
    lang = 'en-gb' if voice.startswith('b') else 'en-us'
    for text, out in jobs:
        samples, rate = k.create(text, voice=voice, speed=speed, lang=lang)
        sf.write(out, samples, rate)
        print('spoke', out)

if __name__ == '__main__':
    main()
