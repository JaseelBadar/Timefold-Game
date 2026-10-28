"""Create small, self-hosted Latin font subsets from OFL sources."""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools import subset

root = Path(__file__).resolve().parents[1]
for source, target in [
    ('Alegreya.ttf', 'alegreya-regular'),
    ('Alegreya-Italic.ttf', 'alegreya-italic'),
    ('BarlowCondensed-Medium.ttf', 'barlow-condensed-medium'),
]:
    font = TTFont(root / 'art/interface-fonts' / source)
    if 'fvar' in font:
        font = instantiateVariableFont(font, {'wght': 400}, inplace=True)
    options = subset.Options()
    options.flavor = 'woff2'
    sub = subset.Subsetter(options=options)
    sub.populate(unicodes=list(range(0x20, 0x250)) + list(range(0x2000, 0x2070)) + [0x2212])
    sub.subset(font)
    font.flavor = 'woff2'
    out = root / 'public/proof/fonts' / f'{target}.woff2'
    font.save(out)
    print(out.name, out.stat().st_size)
