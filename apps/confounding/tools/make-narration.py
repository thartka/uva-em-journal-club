"""
Makes the film's narration: one MP3 per line, spoken by the Kokoro voice model,
which runs on this computer (nothing is sent anywhere).

Run from apps/confounding, with the Python that has kokoro-onnx and lameenc:

    %LOCALAPPDATA%\\film-voice\\venv\\Scripts\\python tools\\make-narration.py

Run it again after changing any narration in js/film-scenes.js. Only lines that
changed are spoken again, and clips no longer used are deleted. The film falls
back to the browser's own voice for any line that has no clip.

Options:  --voice af_heart   which Kokoro voice
          --speed 1.0        how fast it talks
"""
import argparse
import hashlib
import json
import os
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent.parent          # apps/confounding
AUDIO = HERE / 'audio'
MANIFEST = AUDIO / 'clips.js'
PREFIX = 'window.FilmClips = '
MODELS = Path(os.environ.get('FILM_VOICE_DIR') or Path(os.environ['LOCALAPPDATA']) / 'film-voice')

# Said differently from how it is written (a pattern, then what the voice is given instead).
# The film still looks a clip up by the written line.
SPOKEN = [
    ('’', "'"),
    (r'\blive\b', 'liv'),       # "live" as in "where I live": the model says it like "live wire" before "longer"
]


def spoken(text):
    for written, said in SPOKEN:
        text = re.sub(written, said, text)
    return text


def trim(samples, rate, quiet=0.01, keep=0.06):
    """Cuts the silence off both ends, leaving a short breath."""
    loud = np.flatnonzero(np.abs(samples) > quiet)
    if not len(loud):
        return samples
    pad = int(keep * rate)
    return samples[max(0, loud[0] - pad):loud[-1] + pad]


def mp3(samples, rate):
    import lameenc
    enc = lameenc.Encoder()
    enc.set_bit_rate(64)
    enc.set_in_sample_rate(rate)
    enc.set_channels(1)
    enc.set_quality(2)
    pcm = (np.clip(samples, -1, 1) * 32767).astype(np.int16)
    return bytes(enc.encode(pcm.tobytes())) + bytes(enc.flush())


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--voice', default='af_heart')
    ap.add_argument('--speed', type=float, default=1.0)
    args = ap.parse_args()

    lines = json.loads(subprocess.run(
        ['node', str(HERE / 'tools' / 'narration-lines.js')], check=True, capture_output=True, encoding='utf-8'
    ).stdout)
    lines = list(dict.fromkeys(lines))                  # each different line once, in film order

    old = {}
    if MANIFEST.exists():
        old = json.loads(MANIFEST.read_text(encoding='utf-8')[len(PREFIX):].rstrip().rstrip(';')).get('clips', {})
    AUDIO.mkdir(exist_ok=True)

    kokoro = None
    clips = {}
    made = 0
    for text in lines:
        name = hashlib.sha1(f'{args.voice}|{args.speed}|{spoken(text)}'.encode('utf-8')).hexdigest()[:12] + '.mp3'
        known = old.get(text)
        if known and known['file'] == name and (AUDIO / name).exists():
            clips[text] = known
            continue
        if kokoro is None:
            from kokoro_onnx import Kokoro
            kokoro = Kokoro(str(MODELS / 'kokoro-v1.0.onnx'), str(MODELS / 'voices-v1.0.bin'))
        samples, rate = kokoro.create(spoken(text), voice=args.voice, speed=args.speed, lang='en-us')
        samples = trim(np.asarray(samples, dtype=np.float32).flatten(), rate)
        (AUDIO / name).write_bytes(mp3(samples, rate))
        clips[text] = {'file': name, 'secs': round(len(samples) / rate, 2)}
        made += 1
        print(f'  {clips[text]["secs"]:5.1f}s  {text[:70]}')

    used = {c['file'] for c in clips.values()}
    stale = [f for f in AUDIO.glob('*.mp3') if f.name not in used]
    for f in stale:
        f.unlink()

    MANIFEST.write_text(
        PREFIX + json.dumps({'voice': args.voice, 'speed': args.speed, 'clips': clips}, ensure_ascii=False, indent=1) + ';\n',
        encoding='utf-8', newline='\n')
    total = sum(c['secs'] for c in clips.values())
    size = sum((AUDIO / c['file']).stat().st_size for c in clips.values())
    print(f'{len(clips)} lines, {made} spoken now, {len(stale)} old clips removed. '
          f'{total:.0f} seconds of narration, {size / 1e6:.1f} MB.')


if __name__ == '__main__':
    sys.exit(main())
