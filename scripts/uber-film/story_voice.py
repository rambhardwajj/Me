#!/usr/bin/env python3
"""
Speaks the captions of the ride through Ram's story (lib/uber-story.json) into public/uber/story/<stop>.mp3,
and writes how long each one runs back into that file, so the ride waits at each picture until its line is said.

  python3 scripts/uber-film/story_voice.py

Needs ffmpeg and the Kokoro setup described in kokoro_say.py.
"""
import json, subprocess, tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / 'lib' / 'uber-story.json'
OUT = ROOT / 'public' / 'uber' / 'story'
KOKORO_PY = Path.home() / '.cache' / 'uber-film' / 'venv' / 'bin' / 'python'

def main():
    data = json.loads(SRC.read_text())
    OUT.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        jobs = [[line.get('speak', line['text']), str(Path(tmp) / f'{sid}.wav')] for sid, line in data['lines'].items()]
        (Path(tmp) / 'jobs.json').write_text(json.dumps(jobs))
        subprocess.run([str(KOKORO_PY), '-I', str(Path(__file__).with_name('kokoro_say.py')), data['voice'], str(Path(tmp) / 'jobs.json'), str(data.get('speed', 1.0))], check=True)
        for sid, line in data['lines'].items():
            mp3 = OUT / f'{sid}.mp3'
            subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(Path(tmp) / f'{sid}.wav'), '-ac', '1', '-b:a', '64k', str(mp3)], check=True)
            secs = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(mp3)], check=True, capture_output=True, text=True).stdout
            line['seconds'] = round(float(secs), 2)
    SRC.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')
    print('total', round(sum(l['seconds'] for l in data['lines'].values()), 1), 'seconds')

if __name__ == '__main__':
    main()
