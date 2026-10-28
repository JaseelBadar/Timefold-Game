"""Lossy distribution copies; preserve full-resolution original PNG plates."""
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parents[1]
for name in ('1986', '1986-dark', '2026-dark', '2026-lit', '2066-dark', '2066-lit'):
    source = root / 'art' / 'room-diorama' / f'{name}-source.png'
    target = root / 'public' / 'proof' / f'{name}.webp'
    with Image.open(source) as image:
        image.convert('RGB').save(target, 'WEBP', quality=86, method=6)
    print(f'{target.name}: {target.stat().st_size:,} bytes')
