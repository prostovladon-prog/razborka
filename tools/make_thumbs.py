"""Превью машин для списков: 480x360 WebP.
Запуск: python tools/make_thumbs.py
Полноразмерные PNG остаются для карточки машины."""
import os
from PIL import Image

SRC = os.path.join("assets", "cars")
DST = os.path.join(SRC, "thumbs")
os.makedirs(DST, exist_ok=True)

made = 0
for name in sorted(os.listdir(SRC)):
    if not name.endswith(".png"):
        continue
    src = os.path.join(SRC, name)
    dst = os.path.join(DST, name[:-4] + ".webp")
    im = Image.open(src).convert("RGBA")
    im.thumbnail((480, 360), Image.LANCZOS)
    im.save(dst, "WEBP", quality=82, method=6)
    made += 1

total = sum(os.path.getsize(os.path.join(DST, f)) for f in os.listdir(DST))
print("thumbs:", made, "total MB:", round(total / 1024 / 1024, 1))
