#!/usr/bin/env python3
"""Lembar sampel: satu bingkai tiap 1 detik dari tiap klip stok, untuk memilih detik potong."""
import glob, json, os, subprocess
from PIL import Image, ImageDraw, ImageFont
m = json.load(open("stock-manifest.json"))
os.makedirs("out/sampel", exist_ok=True)
F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 26)
SET = os.environ.get("SET")
for k in m["klip"]:
    if SET and k.get("set") != SET:
        continue
    d = f"out/sampel/{k['id']}"; os.makedirs(d, exist_ok=True)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-i", f"public/stock/{k['id']}.mp4",
                    "-vf", "fps=1,scale=384:216", f"{d}/%03d.png"], check=True)
    fs = sorted(glob.glob(f"{d}/*.png"))
    kol = 6; br = (len(fs) + kol - 1) // kol
    img = Image.new("RGB", (kol * 392 + 8, br * 224 + 8), (20, 20, 20)); dr = ImageDraw.Draw(img)
    for i, p in enumerate(fs):
        x, y = 8 + (i % kol) * 392, 8 + (i // kol) * 224
        img.paste(Image.open(p), (x, y))
        dr.rectangle([x, y, x + 90, y + 36], fill=(255, 215, 0)); dr.text((x + 6, y + 3), f"{i}s", font=F, fill=(0, 0, 0))
    img.save(f"out/sampel/{k['kode']}-{k['id']}.jpg", quality=80)
