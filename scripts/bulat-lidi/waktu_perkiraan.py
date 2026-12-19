"""Waktu kata PERKIRAAN dari script.txt (sebelum ada suara). Nanti diganti waktu whisper.
python3 -I waktu_perkiraan.py <script.txt> <waktu.json>"""
import json, re, sys
SCRIPT, OUT = sys.argv[1:3]
GANTI = [('seribu enam ratus enam puluh tujuh', '1667')]
kata, t, baris = [], 0.3, 0
for l in open(SCRIPT, encoding='utf-8'):
    if not l.strip() or l.startswith('#'):
        continue
    w, teks = l.split(':', 1)
    teks = re.sub(r'\[[^\]]*\]', '', teks).strip()
    for a, b in GANTI:
        teks = teks.replace(a, b)
    baris += 1
    for k in teks.split():
        d = 0.07 + 0.042 * len(re.sub(r'\W', '', k))
        if k == '1667': d = 1.4
        kata.append({'teks': k, 'startMs': round(t * 1000), 'endMs': round((t + d) * 1000), 'baris': baris, 'tokoh': w.strip().lower().replace(' ', '-')})
        t += d + (0.15 if k[-1] in ',.?!:' else 0.01)
    t += 0.25
json.dump({'sumber': 'perkiraan', 'durasi': round(t + 0.6, 2), 'kata': kata}, open(OUT, 'w'), ensure_ascii=False, indent=1)
print('durasi', round(t + 0.6, 2), 'kata', len(kata))
