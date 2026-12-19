"""Cocokkan kata naskah dengan timestamp whisper -> waktu.json.
Ejaan caption diambil dari naskah (bukan tebakan whisper), waktunya dari whisper.
python3 -I waktu_dari_whisper.py <script.txt> <whisper-mentah.json> <susunan.json> <durasi audio> <waktu.json>"""
import difflib, json, re, sys
SCRIPT, WH, SUS, DUR, OUT = sys.argv[1:6]
rows = [l for l in open(SCRIPT, encoding='utf-8') if l.strip() and not l.startswith('#')]
sus = json.load(open(SUS))
norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
kata = []
for i, r in enumerate(rows, 1):
    who, txt = r.split(':', 1)
    txt = re.sub(r'\[[^\]]*\]', '', txt).strip()
    for w in txt.split(): kata.append({'text': ' ' + w, 'baris': i, 'who': who.strip()})
wh = [w for w in json.load(open(WH)) if norm(w['text'])]
A = [norm(k['text']) for k in kata]; B = [norm(w['text']) for w in wh]
sm = difflib.SequenceMatcher(None, A, B, autojunk=False)
for blok in sm.get_opcodes():
    tag, a0, a1, b0, b1 = blok
    if tag == 'equal' or (tag == 'replace' and a1 - a0 == b1 - b0):
        for k in range(a1 - a0):
            kata[a0 + k]['startMs'] = wh[b0 + k]['startMs']; kata[a0 + k]['endMs'] = wh[b0 + k]['endMs']
cocok = sum('startMs' in k for k in kata)
# isi yang belum cocok: bagi rata di dalam rentang kalimat (dari susunan.json)
for i, s in enumerate(sus, 1):
    ks = [k for k in kata if k['baris'] == i]
    lo, hi = s['mulai'] * 1000, s['selesai'] * 1000
    for j, k in enumerate(ks):
        if 'startMs' not in k or not (lo - 300 <= k['startMs'] <= hi + 300):
            k['startMs'] = round(lo + (hi - lo) * j / len(ks)); k['endMs'] = round(lo + (hi - lo) * (j + 1) / len(ks))
# rapikan urutan
for a, b in zip(kata, kata[1:]):
    if b['startMs'] < a['startMs']: b['startMs'] = a['startMs'] + 20
    a['endMs'] = max(a['startMs'] + 60, min(a['endMs'], b['startMs'] if b['baris'] == a['baris'] else a['endMs']))
baris = []
for i, r in enumerate(rows, 1):
    ks = [k for k in kata if k['baris'] == i]
    who, txt = r.split(':', 1)
    baris.append({'no': i, 'tokoh': who.strip(), 'teks': re.sub(r'\[[^\]]*\]', '', txt).strip(), 'mulai': ks[0]['startMs'] / 1000, 'selesai': ks[-1]['endMs'] / 1000})
for k in kata: k.pop('who')
json.dump({'sumber': 'whisper', 'durasi': round(float(DUR), 2), 'baris': baris, 'kata': kata}, open(OUT, 'w'), ensure_ascii=False, indent=1)
print(f'kata cocok dengan whisper: {cocok}/{len(kata)}')
