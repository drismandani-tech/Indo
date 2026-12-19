"""Waktu PERKIRAAN (sebelum ada voiceover): 2,6 kata/detik, jeda 0,35 dtk antar kalimat.
Nanti diganti oleh waktu dari whisper (scripts/baduy/waktu_dari_whisper.py).
python3 -I waktu_perkiraan.py <script.txt> <waktu.json>"""
import json, re, sys
rows = [l for l in open(sys.argv[1], encoding='utf-8') if l.strip() and not l.startswith('#')]
t = 0.3; lines = []; words = []
for i, r in enumerate(rows, 1):
    who, txt = r.split(':', 1)
    txt = re.sub(r'\[[^\]]*\]', '', txt).strip()
    ws = txt.split()
    start = t
    for w in ws:
        d = 0.1 + 0.038 * len(w)
        words.append({'text': ' ' + w, 'startMs': round(t * 1000), 'endMs': round((t + d) * 1000), 'baris': i})
        t += d + 0.03
    lines.append({'no': i, 'tokoh': who.strip(), 'teks': txt, 'mulai': round(start, 3), 'selesai': round(t, 3)})
    t += 0.3
json.dump({'sumber': 'perkiraan', 'durasi': round(t + 1.2, 2), 'baris': lines, 'kata': words}, open(sys.argv[2], 'w'), ensure_ascii=False, indent=1)
print('durasi', round(t + 1.2, 2))
