"""Decode every shipped film and measure real frame changes and the circular join."""
from pathlib import Path
import concurrent.futures, hashlib, json, re, shutil, subprocess
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
FF = shutil.which('ffmpeg') or str(ROOT / '.tools/audio/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v7.1.exe')

def inspect(record):
    name = f"{record['scene']}-{record['variant']}.mp4"
    file = ROOT / 'public/motion' / name
    assert file.stat().st_size == record['bytes'] < 4_000_000, name
    assert hashlib.sha256(file.read_bytes()).hexdigest() == record['sha256'], name
    probe = subprocess.run([FF, '-hide_banner', '-i', str(file)], capture_output=True).stderr.decode()
    assert 'Video: h264' in probe and 'Audio:' not in probe, name
    assert f"{record['size'][0]}x{record['size'][1]}" in probe and '24 fps' in probe, name
    assert re.search(r'Duration: 00:00:08\.00', probe), name
    decoded = subprocess.run([FF, '-v', 'error', '-i', str(file), '-vf', 'scale=160:90',
                              '-f', 'rawvideo', '-pix_fmt', 'gray', 'pipe:1'], capture_output=True, check=True)
    assert not decoded.stderr, name
    frames = np.frombuffer(decoded.stdout, dtype=np.uint8).reshape(-1, 90, 160).astype(float)
    assert len(frames) == record['frames'] == 192, name
    steps = np.abs(np.diff(frames, axis=0)).mean(axis=(1, 2))
    seam = float(np.abs(frames[0] - frames[-1]).mean())
    movement = float(np.abs(frames[0] - frames[48]).mean())
    assert movement > .5, f'{name}: stationary'
    assert seam < float(np.max(steps)) * 2 + 1, f'{name}: discontinuous join'
    return {'file': name, 'bytes': record['bytes'], 'decodedFrames': len(frames),
            'quarterLoopMeanPixelChange': round(movement, 3),
            'joinMeanPixelChange': round(seam, 3),
            'maximumAdjacentFrameChange': round(float(np.max(steps)), 3)}

if __name__ == '__main__':
    manifest = json.loads((ROOT / 'public/motion/manifest.json').read_text())
    assert len(manifest) == 48
    with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
        records = list(pool.map(inspect, manifest))
    output = {'codec': 'H.264/yuv420p, no audio stream', 'files': len(records),
              'totalBytes': sum(r['bytes'] for r in records), 'records': records}
    dest = ROOT / 'docs/film/validation.json'
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(json.dumps(output, indent=2) + '\n')
    print(f"Decoded {len(records)} films / {output['totalBytes']:,} bytes; motion and loop joins pass.")
