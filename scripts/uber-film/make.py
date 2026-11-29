#!/usr/bin/env python3
"""
Records the film of "The 20 idle minutes" for /uber, with a spoken commentary.

  python3 scripts/uber-film/make.py            (the site must be running on http://localhost:3000)

What it does:
  1. Speaks each line below with a text-to-speech voice (Kokoro by default; VOICE=Rishi uses the Mac's own voice instead).
  2. Photographs /uber/film for each shot, many times a second, with headless Chrome, so the page's own
     animations become the video's motion.
  3. Joins pictures and speech with ffmpeg into public/uber/idea-film.mp4, with a poster and captions beside it.

Every sentence of the commentary restates something the page already says. Do not add a fact here that the page does not carry.
Needs: macOS, Google Chrome, ffmpeg.
"""
import os, subprocess, sys, shutil, json, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'public' / 'uber'
WORK = Path(os.environ.get('FILM_WORK', '/tmp/uber-film'))
SITE = os.environ.get('FILM_SITE', 'http://localhost:3000')
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
# 'kokoro:<voice>' for the open-source voice (am_michael, af_heart, bm_george ...), or the name of a macOS voice such as Rishi
VOICE = os.environ.get('VOICE', 'kokoro:am_michael')
RATE = os.environ.get('RATE', '172')
FPS_IN = 8          # pictures taken per second of page time
ANIM_S = 3.5        # how long each shot's entrance animation is recorded for
PAD_S = 0.55        # silence after each line

# (shot id, address of the frame, what is said)
SHOTS = [
    ('intro', 'scene=intro', 'The twenty idle minutes. An idea for Uber, by Ram Bhardwaj. It is a concept, not an Uber programme.'),
    ('idle', 'scene=idle', 'Here is the problem. Drivers cancel, or ask for extra cash, when the fare does not justify the distance. On that same trip, the rider in the back seat has about twenty free minutes. And brands pay for that attention.'),
    ('tablet0', 'scene=tablet&survey=0', 'So, the idea. A tablet in the back seat. It greets the rider by name, shows the trip, and offers a short, paid brand survey.'),
    ('tablet1', 'scene=tablet&survey=1', 'The survey is three short questions.'),
    ('tablet2', 'scene=tablet&survey=2', 'The rider can mute the screen, or switch it off.'),
    ('tablet3', 'scene=tablet&survey=3', 'One more answer.'),
    ('tablet4', 'scene=tablet&survey=4', 'And fifteen rupees goes to the driver, for this trip.'),
    ('split', 'scene=split', 'Where the money goes. The brand pays twenty five rupees for each completed survey. Fifteen goes to that driver, on that trip. Ten stays with Uber. On an eight kilometre trip, that is twelve and a half percent more for the driver. The rider pays nothing extra.'),
    ('month', 'scene=month', 'For one driver, it adds up. Twenty rides a day. If one rider in three answers, that is about six surveys a day, over twenty six working days. About two thousand, three hundred and forty rupees more a month. This is an illustration, not a measured result.'),
    ('scale', 'scene=scale', 'Across one thousand cabs, the same assumptions give about six thousand surveys a day. Drivers share ninety thousand rupees a day, and Uber keeps sixty thousand.'),
    ('pilot', 'scene=pilot', 'The first step is small. Twenty to thirty cabs in Gurugram, for four to six weeks. It has worked if thirty percent of riders answer, one brand orders again, and the drivers stay on.'),
    ('risks', 'scene=risks', 'There are four risks to design for from the first day, each with an answer.'),
    ('outro', 'scene=outro', 'That is the twenty idle minutes. Every number in it is an estimate or an illustration, and says so. To talk about it, reserve Ram from the phone.'),
]

def run(*a, **k):
    return subprocess.run(a, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, **k)

def dur(p):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(p)]).strip())

KOKORO_PY = Path.home() / '.cache' / 'uber-film' / 'venv' / 'bin' / 'python'

def sound(sid):
    return WORK / f"{sid}.{'wav' if VOICE.startswith('kokoro:') else 'aiff'}"

def speak_all():
    """Every line into its own sound file; returns how long each one runs."""
    if VOICE.startswith('kokoro:'):
        # Kokoro: an open-source voice that runs on this machine (see kokoro_say.py for the one-time setup)
        jobs = WORK / 'jobs.json'
        jobs.write_text(json.dumps([[text, str(sound(sid))] for sid, _, text in SHOTS]))
        run(str(KOKORO_PY), '-I', str(Path(__file__).with_name('kokoro_say.py')), VOICE.split(':', 1)[1], str(jobs))
    else:
        for sid, _, text in SHOTS:
            run('say', '-v', VOICE, '-r', RATE, '-o', str(sound(sid)), text)
    return [dur(sound(sid)) for sid, _, _ in SHOTS]

def snap(job):
    sid, q, i, worker = job
    png = WORK / sid / f'{i:03d}.png'
    if png.exists():
        return
    t = int((i + 1) * 1000 / FPS_IN)
    # Chrome now and then refuses to start (a profile still held by the run before); a second try is enough
    for attempt in range(4):
        try:
            run(CHROME, '--headless=new', f'--user-data-dir={WORK}/prof{worker}', '--no-first-run', '--hide-scrollbars', '--window-size=1280,720',
                '--force-device-scale-factor=1.5', f'--virtual-time-budget={t}', f'--screenshot={png}', f'{SITE}/uber/film?{q}')
            if png.exists():
                return
        except subprocess.CalledProcessError:
            pass
        shutil.rmtree(WORK / f'prof{worker}', ignore_errors=True)
        time.sleep(1 + attempt)
    sys.exit(f'Could not photograph {sid} frame {i}')

def main():
    if not shutil.which('ffmpeg') or not Path(CHROME).exists():
        sys.exit('This needs ffmpeg and Google Chrome.')
    WORK.mkdir(parents=True, exist_ok=True)
    OUT.mkdir(parents=True, exist_ok=True)
    print('1/3 speaking', len(SHOTS), 'lines with', VOICE)
    spoken = speak_all()

    n = int(ANIM_S * FPS_IN)
    print('2/3 photographing', len(SHOTS) * n, 'frames')
    workers = 4
    for w in range(workers):
        shutil.rmtree(WORK / f'prof{w}', ignore_errors=True)
    jobs = [[] for _ in range(workers)]
    k = 0
    for sid, q, _ in SHOTS:
        (WORK / sid).mkdir(exist_ok=True)
        for i in range(n):
            jobs[k % workers].append((sid, q, i, k % workers))
            k += 1
    # each worker has its own Chrome profile, so four can run side by side
    with ThreadPoolExecutor(workers) as ex:
        list(ex.map(lambda js: [snap(j) for j in js], jobs))

    print('3/3 joining')
    parts, cues, at = [], [], 0.0
    for (sid, _, text), said in zip(SHOTS, spoken):
        length = max(ANIM_S, said + PAD_S)
        mp4 = WORK / f'{sid}.mp4'
        # the recorded animation, smoothed up to 30 pictures a second, then its last picture held while the line finishes
        run('ffmpeg', '-y', '-v', 'error', '-framerate', str(FPS_IN), '-i', str(WORK / sid / '%03d.png'), '-i', str(sound(sid)),
            '-filter_complex', f"[0:v]minterpolate=fps=30:mi_mode=blend,tpad=stop_mode=clone:stop_duration={length},trim=duration={length:.3f},format=yuv420p[v];[1:a]loudnorm=I=-16:TP=-1.5:LRA=11,apad,atrim=duration={length:.3f}[a]",
            '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-r', '30', '-c:a', 'aac', '-b:a', '128k', '-ar', '44100', '-ac', '2', str(mp4))
        parts.append(mp4)
        cues.append((at, at + said, text))
        at += length
    lst = WORK / 'list.txt'
    lst.write_text(''.join(f"file '{p}'\n" for p in parts))
    film = OUT / 'idea-film.mp4'
    run('ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', str(lst), '-c', 'copy', '-movflags', '+faststart', str(film))
    run('ffmpeg', '-y', '-v', 'error', '-i', str(WORK / 'intro' / f'{n - 1:03d}.png'), '-vf', 'scale=1280:-1', '-q:v', '4', str(OUT / 'idea-film.jpg'))

    def stamp(t):
        return f'{int(t // 3600):02d}:{int(t % 3600 // 60):02d}:{t % 60:06.3f}'
    (OUT / 'idea-film.vtt').write_text('WEBVTT\n\n' + ''.join(f'{stamp(a)} --> {stamp(b)}\n{t}\n\n' for a, b, t in cues))
    # where each chapter starts, so the page can show which one is playing
    starts = {}
    t = 0.0
    for (sid, _, _), said in zip(SHOTS, spoken):
        starts.setdefault(sid.rstrip('01234'), round(t, 2))
        t += max(ANIM_S, said + PAD_S)
    (OUT / 'idea-film.json').write_text(json.dumps({'seconds': round(t, 2), 'voice': VOICE, 'starts': starts}, indent=2) + '\n')
    print('done:', film, f'{t:.1f}s', f'{film.stat().st_size / 1e6:.1f} MB')

if __name__ == '__main__':
    main()
