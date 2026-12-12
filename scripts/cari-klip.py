#!/usr/bin/env python3
"""Cari kandidat klip stok di Pixabay Videos API lalu buat lembar kontak.

Key dibaca dari env PIXABAY_API_KEY (GitHub Secrets). Key TIDAK pernah dicetak
atau ditulis ke file. Hasil: out/klip/lembar-kontak.jpg + out/klip/kandidat.json
"""
import io, json, os, re, sys, urllib.parse, urllib.request
from PIL import Image, ImageDraw, ImageFont

KEY = os.environ.get("PIXABAY_API_KEY", "").strip()
if not KEY:
    sys.exit("PIXABAY_API_KEY kosong. Isi di Settings > Secrets > Actions.")

# (kode, nama, kata kunci, tag wajib salah satu)
ADEGAN = [
    ("A", "Mata macro", ["eye macro", "eye close up", "human eye", "woman eye close up", "iris eye", "eye vertical", "eye"],
     ["eye", "iris", "pupil", "eyes"]),
    ("B", "Cermin / wajah", ["mirror reflection face", "woman mirror", "man looking mirror", "bathroom mirror face", "mirror", "mirror selfie"],
     ["mirror", "reflection"]),
    ("C", "Pori kulit", ["skin pores macro", "face skin close up", "skin texture macro", "facial skin", "skin care face", "face close up"],
     ["skin", "pores", "face", "facial", "complexion"]),
    ("D", "Mikroskop", ["microscope", "laboratory microscope"], ["microscope", "microscopic", "laboratory"]),
]
HEWAN = {"dog", "cat", "frog", "animal", "bird", "snail", "insect", "fish", "horse", "lizard",
         "reptile", "amphibian", "canine", "puppy", "kitten", "cow", "goat", "chameleon", "owl",
         "spider", "fly", "bee", "butterfly", "gecko", "toad", "mollusk", "gastropod", "pet",
         "eagle", "monkey", "cattle", "sheep", "snake", "crocodile", "wildlife", "feline"}
MANUSIA = {"woman", "man", "girl", "boy", "human", "person", "people", "face", "model", "lady"}
PER_ADEGAN = int(os.environ.get("PER_ADEGAN", "3"))
POTRET = os.environ.get("ORIENTASI", "") == "potret"  # hanya klip tegak asli (tinggi > lebar)
UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) indo-video-bot"}


def ambil(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def cari(q):
    p = urllib.parse.urlencode({"key": KEY, "q": q, "video_type": "film",
                                "per_page": 200 if POTRET else 20, "safesearch": "true"})
    try:
        return json.loads(ambil("https://pixabay.com/api/videos/?" + p)).get("hits", [])
    except Exception as e:  # jangan cetak URL (berisi key)
        print(f"  gagal mencari '{q}': {type(e).__name__} {getattr(e, 'code', '')}")
        return []


def tagset(h):
    return {t.strip().lower() for t in re.split(r"[,]", h.get("tags", "")) for t in [t] + t.split()}


def cocok(h, wajib, kode):
    t = tagset(h)
    if t & HEWAN or not (t & set(wajib)):
        return False
    if POTRET:
        v = h["videos"].get("large") or h["videos"].get("medium") or {}
        if not v.get("width") or v.get("height", 0) <= v["width"]:
            return False
    return kode == "D" or bool(t & MANUSIA)


def skor(h):
    v = h["videos"].get("large") or h["videos"].get("medium") or {}
    w, hh = v.get("width", 0), v.get("height", 1)
    landscape = w >= hh * 1.3
    return (0 if landscape else 1, 0 if h.get("duration", 0) >= 5 else 1)


hasil = {}
for kode, nama, kata, wajib in ADEGAN:
    lihat, daftar = set(), []
    for q in kata:
        hits = cari(q)
        print(f"{kode} '{q}': {len(hits)} hasil")
        for h in hits:
            if h["id"] not in lihat and cocok(h, wajib, kode):
                lihat.add(h["id"]); daftar.append(h)
    daftar.sort(key=skor)  # stabil: urutan relevansi Pixabay tetap dipakai
    hasil[kode] = (nama, daftar[:PER_ADEGAN])

# ---------- lembar kontak ----------
TW, TH, PAD, LBL, KIRI = (300, 533, 24, 70, 230) if POTRET else (480, 270, 24, 70, 230)
baris = [k for k in hasil if hasil[k][1]]
W = KIRI + PER_ADEGAN * (TW + PAD) + PAD
H = 110 + len(baris) * (TH + LBL + PAD) + PAD
img = Image.new("RGB", (W, H), (18, 18, 18))
d = ImageDraw.Draw(img)


def font(size, bold=True):
    for f in (["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"] if bold else []) + \
             ["/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]:
        if os.path.exists(f):
            return ImageFont.truetype(f, size)
    return ImageFont.load_default()


d.text((PAD, 30), "KLIP TEGAK - pilih kode (contoh: A2, B1, C3, D1)" if POTRET else "KAMU TIDAK SENDIRIAN - pilih kode klip (contoh: A2, B1, C3, D1)",
       font=font(40), fill=(255, 215, 0))
kandidat = []
y = 110
for kode in baris:
    nama, daftar = hasil[kode]
    d.text((PAD, y + 20), kode, font=font(110), fill=(255, 255, 255))
    d.text((PAD, y + 150), nama, font=font(24, False), fill=(190, 190, 190))
    for i, h in enumerate(daftar):
        x = KIRI + i * (TW + PAD)
        v = h["videos"]
        thumb = (v.get("medium") or v.get("small") or v.get("tiny") or {}).get("thumbnail")
        try:
            t = Image.open(io.BytesIO(ambil(thumb))).convert("RGB")
            t.thumbnail((TW, TH)); bg = Image.new("RGB", (TW, TH), (40, 40, 40))
            bg.paste(t, ((TW - t.width) // 2, (TH - t.height) // 2)); img.paste(bg, (x, y))
        except Exception:
            d.rectangle([x, y, x + TW, y + TH], fill=(60, 60, 60))
        k = f"{kode}{i + 1}"
        L = v.get("large") or v.get("medium") or {}
        d.rectangle([x, y, x + 110, y + 60], fill=(255, 215, 0))
        d.text((x + 12, y + 6), k, font=font(44), fill=(0, 0, 0))
        info = (f"id {h['id']} | {h.get('duration', 0)} dtk" if POTRET else f"id {h['id']}  |  {h.get('duration', 0)} dtk  |  {L.get('width', '?')}x{L.get('height', '?')}")
        d.text((x, y + TH + 10), info, font=font(24, False), fill=(230, 230, 230))
        d.text((x, y + TH + 40), (h.get("tags") or "")[:26 if POTRET else 42], font=font(20, False), fill=(140, 140, 140))
        kandidat.append({
            "kode": k, "adegan": kode, "id": h["id"], "halaman": h.get("pageURL"),
            "durasi": h.get("duration"), "pembuat": h.get("user"), "tags": h.get("tags"),
            "video": {n: {"url": q.get("url"), "w": q.get("width"), "h": q.get("height")}
                      for n, q in v.items() if q.get("url")},
        })
    y += TH + LBL + PAD

os.makedirs("out/klip", exist_ok=True)
img.save("out/klip/lembar-kontak.jpg", quality=90)
json.dump(kandidat, open("out/klip/kandidat.json", "w"), indent=2, ensure_ascii=False)
print(f"Selesai: {len(kandidat)} kandidat")
