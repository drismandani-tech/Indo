"""Waktu mulai tiap shot dari waktu kata + storyboard, lalu diseimbangkan supaya tiap shot 1,5-2,5 detik
(batas shot digeser dari awal kata bila perlu). Hasil: shot-waktu.json (dipakai komposisi & still).
Shot boleh menyeberang baris: kata pertama shot dicari berurutan di seluruh naskah.
python3 -I frame_shot.py <waktu.json> <storyboard.json> <shot-waktu.json>"""
import json, sys, re
W, SB, OUT = sys.argv[1:4]
wj = json.load(open(W)); kata = wj['kata']; shots = json.load(open(SB))['shots']
FPS = 30; total = round(wj['durasi'] * FPS)
norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
i, mulai = 0, []
for s in shots:
    w = s['narasi'].split()
    # cari posisi kata pertama shot mulai dari i
    j = i
    while j < len(kata) and norm(kata[j]['teks']) != norm(w[0]): j += 1
    if j >= len(kata): raise SystemExit(f"{s['id']}: kata '{w[0]}' tidak ditemukan")
    mulai.append(0 if s['id'] == 's01' else round((kata[j]['startMs'] - 120) / 1000 * FPS))
    i = j + len(w)
MIN, MAX = 45, 75
def dur():
    b = mulai + [total]; return [b[k + 1] - b[k] for k in range(len(mulai))]
def pindah(dari, ke, n):
    """Pindahkan n frame durasi dari shot `dari` ke shot `ke` dengan menggeser semua batas di antaranya."""
    if dari > ke:
        for m in range(ke + 1, dari + 1): mulai[m] += n
    else:
        for m in range(dari + 1, ke + 1): mulai[m] -= n
for _ in range(500):
    d = dur(); ubah = False
    for k in range(len(d)):
        if d[k] < MIN:
            cand = sorted((j for j in range(len(d)) if d[j] > MIN and j != 0), key=lambda j: abs(j - k))
            if cand:
                j = cand[0]; n = min(MIN - d[k], d[j] - MIN); pindah(j, k, n); ubah = True; break
        if d[k] > MAX:
            cand = sorted((j for j in range(len(d)) if d[j] < MAX), key=lambda j: abs(j - k))
            if cand:
                j = cand[0]; n = min(d[k] - MAX, MAX - d[j]); pindah(k, j, n); ubah = True; break
    if not ubah: break
b = mulai + [total]
hasil = [{'id': s['id'], 'mulai': m, 'durasi': b[k + 1] - m, 'frame': m + 15} for k, (s, m) in enumerate(zip(shots, mulai))]
json.dump(hasil, open(OUT, 'w'), indent=1)
print(' '.join(f"{h['id']}:{h['durasi']/FPS:.1f}" for h in hasil))
