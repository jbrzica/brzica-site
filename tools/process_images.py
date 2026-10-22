#!/usr/bin/env python3
"""Pretvara originalne fotke (JPG/PNG iz Lightrooma) u WebP za stranicu.

Koristenje (iz mape brzica-site):
    pip install pillow
    python3 tools/process_images.py MAPA_S_ORIGINALIMA

Za svaku sliku napravi:
    images/thumb/IME.webp   (mala, za mrezu portfolia, dulja stranica 900 px)
    images/full/IME.webp    (velika, za fullscreen, dulja stranica 2000 px)
i ispisuje HTML redove koje zalijepis u index.html i en/index.html (u <div class="grid">).
Slike se slazu po abecedi, pa ih imenuj 01-venecija.jpg, 02-como.jpg ...
Opis slike (alt) upisi umjesto OPISI-SLIKU: vazno za Google i slabovidne.
"""
import os, re, sys
from PIL import Image, ImageOps

if len(sys.argv) != 2 or not os.path.isdir(sys.argv[1]):
    sys.exit(__doc__)
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = sys.argv[1]
files = sorted(f for f in os.listdir(src) if f.lower().endswith((".jpg", ".jpeg", ".png")))
if not files:
    sys.exit("U mapi nema JPG/PNG slika.")
os.makedirs(root + "/images/thumb", exist_ok=True)
os.makedirs(root + "/images/full", exist_ok=True)
lines = []
for i, f in enumerate(files):
    name = re.sub(r"[^a-z0-9]+", "-", os.path.splitext(f)[0].lower()).strip("-") or "foto%d" % (i + 1)
    im = ImageOps.exif_transpose(Image.open(os.path.join(src, f))).convert("RGB")
    for folder, size, q in (("thumb", 900, 80), ("full", 2000, 82)):
        c = im.copy(); c.thumbnail((size, size), Image.LANCZOS)
        c.save("%s/images/%s/%s.webp" % (root, folder, name), "WEBP", quality=q, method=6)
        if folder == "thumb": w, h = c.size
    lines.append('    <button type="button" class="ph"><img src="/images/thumb/%s.webp" data-full="/images/full/%s.webp" alt="OPISI-SLIKU" width="%d" height="%d"%s></button>'
                 % (name, name, w, h, ' loading="lazy"' if i > 3 else ""))
    print("OK", f, "->", name)
print("\nZalijepi ovo unutar <div class=\"grid\" id=\"grid\"> (zamijeni stare redove):\n")
print("\n".join(lines))
