# Lullock — turn the Chromium PNGs in screenshots/ into the JPEGs the gate
# wants: crop each to the 1280x800 viewport (the window is 87 px taller than
# its viewport), save as JPEG, check the 256 KiB cap, and remove the PNG, so
# screenshots/ holds exactly the three JPEGs that are handed in.
import sys
from pathlib import Path
from PIL import Image

SHOTS = Path(__file__).resolve().parent / 'screenshots'
VIEWPORT = (1280, 800)
MAX_BYTES = 262144

for png in sorted(SHOTS.glob('*.png')):
    jpg = png.with_suffix('.jpg')
    with Image.open(png) as im:
        im = im.convert('RGB').crop((0, 0, VIEWPORT[0], VIEWPORT[1]))
        quality = 84
        while True:
            im.save(jpg, 'JPEG', quality=quality, optimize=True)
            if jpg.stat().st_size <= MAX_BYTES or quality <= 40:
                break
            quality -= 8
    size = jpg.stat().st_size
    print(f'{jpg.name}: {size} bytes, quality {quality}, '
          f'{"OK" if size <= MAX_BYTES else "OVER CAP"}')
    if size > MAX_BYTES:
        sys.exit(1)
    png.unlink()
print('all screenshots within the cap')
