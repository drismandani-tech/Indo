"""Menyelaraskan kata naskah dengan token whisper (per huruf, jadi tahan beda ejaan
seperti 'badui'/'baduy', '80'/'delapan puluh', 'km'/'kilometer')."""
import difflib, re

ANGKA = {'80': 'delapanpuluh', '135': 'seratustigapuluhlima', '500': 'limaratus', 'km': 'kilometer', '1667': 'seribuenamratusenampuluhtujuh', '3': 'tiga'}
GANTI = [('badui', 'baduy'), ('kalo', 'kalau'), ('tetep', 'tetap'), ('enggak', 'nggak')]

def huruf(s):
    s = re.sub(r'[^a-z0-9]', '', s.lower())
    s = ANGKA.get(s, s)
    for a, b in GANTI: s = s.replace(a, b)
    return s

def selaraskan(kata_naskah, token):
    """kata_naskah: list str. token: list dict(text,startMs,endMs).
    Hasil: list (startMs, endMs) per kata naskah (None kalau tidak ketemu)."""
    A, a_idx = '', []
    for i, k in enumerate(kata_naskah):
        h = huruf(k); A += h; a_idx += [i] * len(h)
    B, b_idx = '', []
    for j, t in enumerate(token):
        h = huruf(t['text']); B += h; b_idx += [j] * len(h)
    peta = {}
    for blk in difflib.SequenceMatcher(None, A, B, autojunk=False).get_matching_blocks():
        for d in range(blk.size):
            peta.setdefault(a_idx[blk.a + d], set()).add(b_idx[blk.b + d])
    hasil = []
    for i in range(len(kata_naskah)):
        js = peta.get(i)
        if not js: hasil.append(None); continue
        hasil.append((min(token[j]['startMs'] for j in js), max(token[j]['endMs'] for j in js)))
    # kata yang tidak ketemu: isi dari tetangganya
    for i, h in enumerate(hasil):
        if h is None:
            prev = next((hasil[k] for k in range(i - 1, -1, -1) if hasil[k]), (0, 0))
            nxt = next((hasil[k] for k in range(i + 1, len(hasil)) if hasil[k]), (prev[1] + 300, prev[1] + 300))
            hasil[i] = (prev[1], max(prev[1] + 60, nxt[0]))
    return hasil
