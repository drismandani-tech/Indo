"""Waktu kata dari whisper voiceover gabungan -> waktu.json untuk komposisi Bulat Lidi.
Ejaan dari naskah (angka ditulis huruf digabung jadi angka untuk caption), waktu dari whisper.
python3 -I waktu_whisper.py <script.txt> <whisper.json> <voiceover.mp3> <waktu.json>"""
import json, os, re, subprocess, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'baduy'))
from selaras import selaraskan
SCRIPT, WH, VO, OUT = sys.argv[1:5]
GABUNG = [('seribu enam ratus enam puluh tujuh', '1667')]
rows = [l for l in open(SCRIPT, encoding='utf-8') if l.strip() and not l.startswith('#')]
kata = []
for i, r in enumerate(rows, 1):
    w, teks = r.split(':', 1)
    for k in re.sub(r'\[[^\]]*\]', '', teks).split():
        kata.append({'teks': k, 'baris': i, 'tokoh': w.strip().lower().replace(' ', '-')})
h = selaraskan([' ' + k['teks'] for k in kata], json.load(open(WH)))
for k, (a, b) in zip(kata, h): k['startMs'], k['endMs'] = int(a), int(b)
for a, b in zip(kata, kata[1:]):
    if b['startMs'] <= a['startMs']: b['startMs'] = a['startMs'] + 40
    if b['baris'] == a['baris']: a['endMs'] = min(a['endMs'], b['startMs'])
    a['endMs'] = max(a['endMs'], a['startMs'] + 60)
# gabung angka
for frasa, angka in GABUNG:
    n = len(frasa.split())
    i = 0
    while i <= len(kata) - n:
        if ' '.join(k['teks'].lower().strip(',.') for k in kata[i:i + n]) == frasa:
            akhir = kata[i + n - 1]
            kata[i:i + n] = [{**kata[i], 'teks': angka + (akhir['teks'][-1] if akhir['teks'][-1] in ',.' else ''), 'endMs': akhir['endMs']}]
        i += 1
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', VO]))
json.dump({'sumber': 'whisper', 'durasi': round(dur, 2), 'kata': kata}, open(OUT, 'w'), ensure_ascii=False, indent=1)
for i in range(1, len(rows) + 1):
    ks = [k for k in kata if k['baris'] == i]
    print(f"{i:2d} {ks[0]['startMs']/1000:6.2f}-{ks[-1]['endMs']/1000:6.2f} {ks[0]['tokoh']:10s} {' '.join(k['teks'] for k in ks)[:60]}")
print('durasi', dur, 'kata', len(kata))
