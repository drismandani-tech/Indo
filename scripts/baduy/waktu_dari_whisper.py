"""Gabungkan naskah + timestamp whisper voiceover -> waktu.json (dipakai caption & adegan).
Ejaan caption dari naskah, waktu dari whisper (diselaraskan per huruf, lihat selaras.py).
python3 -I waktu_dari_whisper.py <script.txt> <whisper-mentah.json> <voiceover.mp3> <waktu.json>"""
import json, os, re, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from selaras import selaraskan
SCRIPT, WH, VO, OUT = sys.argv[1:5]
rows = [l for l in open(SCRIPT, encoding='utf-8') if l.strip() and not l.startswith('#')]
kata = []
for i, r in enumerate(rows, 1):
    for w in re.sub(r'\[[^\]]*\]', '', r.split(':', 1)[1]).split(): kata.append({'text': ' ' + w, 'baris': i})
h = selaraskan([k['text'] for k in kata], json.load(open(WH)))
for k, (a, b) in zip(kata, h): k['startMs'], k['endMs'] = int(a), int(b)
for a, b in zip(kata, kata[1:]):
    if b['startMs'] <= a['startMs']: b['startMs'] = a['startMs'] + 40
    if b['baris'] == a['baris']: a['endMs'] = min(a['endMs'], b['startMs'])
    a['endMs'] = max(a['endMs'], a['startMs'] + 60)
baris = []
for i, r in enumerate(rows, 1):
    ks = [k for k in kata if k['baris'] == i]
    baris.append({'no': i, 'tokoh': r.split(':', 1)[0].strip(), 'teks': re.sub(r'\[[^\]]*\]', '', r.split(':', 1)[1]).strip(),
                  'mulai': ks[0]['startMs'] / 1000, 'selesai': ks[-1]['endMs'] / 1000})
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', VO]))
json.dump({'sumber': 'whisper', 'durasi': round(dur, 2), 'baris': baris, 'kata': kata}, open(OUT, 'w'), ensure_ascii=False, indent=1)
for b in baris: print(f"{b['no']:2d} {b['mulai']:6.2f}-{b['selesai']:6.2f} {b['tokoh']:10s} {b['teks'][:45]}")
