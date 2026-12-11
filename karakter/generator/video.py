# Pose tambahan untuk video "Level Kepedasan Cabai".
# Memakai rig & gaya yang sama (smooth.py, chars3.py, final.py): hanya titik siku (e), pergelangan (w),
# lutut, kepala, dan ekspresi yang diubah. Jalankan: python3 video.py  -> ../../public/karakter/*.svg
import os, math, copy, json
import smooth
from smooth import INK, rawit, drop, steam, cap
import final
from final import compact

OUT = os.environ.get('OUT', os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'karakter'))
os.makedirs(OUT, exist_ok=True)
DEFS = '<defs><linearGradient id="shd" x1="0" x2="1" y1="0" y2="0.25"><stop offset=".45" stop-color="#3a2050" stop-opacity="0"/><stop offset="1" stop-color="#3a2050" stop-opacity=".22"/></linearGradient></defs>'

# ---------- ekspresi tambahan dari bagian wajah yang sudah ada ----------
_face = smooth.face
def face2(expr, ey=2, dot=False):
    L = f'stroke="{INK}" stroke-linecap="round" stroke-linejoin="round" fill="none"'
    if expr == 'kedip':  # mata terpejam sebentar, mulut senyum
        g = _face('smile', ey, dot)
        # tutup mata dengan warna kulit lalu gambar garis kedip
        for x in (-15, 15):
            g += f'<ellipse cx="{x}" cy="{ey}" rx="9.5" ry="11" fill="var(--sk)"/><path d="M{x-8},{ey+1} Q{x},{ey+5} {x+8},{ey+1}" {L} stroke-width="4.5"/>'
        return g
    if expr == 'gugup':  # mata kaget + mulut bergelombang
        g = _face('shock', ey, dot)
        g += f'<ellipse cx="0" cy="{ey+30}" rx="10" ry="13" fill="var(--sk)"/>'
        g += f'<path d="M-12,{ey+30} q3,-4 6,0 t6,0 t6,0 t6,0" {L} stroke-width="4"/>'
        return g
    return _face(expr, ey, dot)
smooth.face = face2

C = {name: c for name, (c, ps) in zip(['dimas', 'kumis', 'rara', 'ibu'], final.CHARS)}
P0 = {name: ps for name, (c, ps) in zip(['dimas', 'kumis', 'rara', 'ibu'], final.CHARS)}
RAW = {'dimas': final.dimas, 'kumis': final.kumis, 'rara': final.rara1, 'ibu': final.ibu}

# ---------- benda di tangan (sumbu +y lokal = arah badan benda) ----------
def cabai(level, rot, s=1.15):
    """Cabai tiap level, tangkai di pangkal (0,0), badan memanjang ke +y."""
    g = ''
    if level == 3:
        return rawit(0, 0, rot, s * 0.68)  # rawit: kecil & ramping
    body = {
        1: ('#e8312a', 'M-16,4 C-26,10 -26,34 -14,40 C-8,46 0,42 0,38 C0,42 8,46 14,40 C26,34 26,10 16,4 Q0,-2 -16,4Z'),
        2: ('#3d9b3a', 'M-9,3 C-14,16 -13,40 -2,52 C2,56 6,54 8,48 C13,34 12,14 9,3 Q0,-1 -9,3Z'),
        4: ('#ff8a1c', 'M-14,4 C-24,14 -20,34 -6,42 C0,46 6,44 10,38 C22,28 22,12 14,4 Q0,-2 -14,4Z'),
        5: ('#c81d16', 'M-9,3 C-15,20 -12,44 -4,62 C-1,68 3,68 4,62 C10,44 12,20 9,3 Q0,-1 -9,3Z'),
        6: ('#b3121a', 'M-12,3 C-19,16 -16,32 -6,40 C-2,46 2,52 10,56 C6,48 6,42 8,36 C16,26 16,12 12,3 Q0,-2 -12,3Z'),
        7: ('#d8c21c', 'M-11,3 C-18,16 -16,34 -6,46 C-2,52 4,54 8,48 C16,36 16,16 11,3 Q0,-1 -11,3Z'),
    }[level]
    col, d = body
    g += f'<path d="{d}" fill="{col}" stroke="{INK}" stroke-width="3.5" stroke-linejoin="round"/>'
    if level in (4, 5, 6, 7):  # keriput / benjolan
        g += f'<path d="M-6,14 q6,4 12,0 M-7,26 q7,4 14,0 M-5,38 q5,3 10,0" stroke="{INK}" stroke-opacity=".45" stroke-width="2.2" fill="none" stroke-linecap="round"/>'
    g += '<path d="M-6,12 C-8,20 -8,28 -6,34" stroke="#fff" stroke-opacity=".55" stroke-width="3" fill="none" stroke-linecap="round"/>'
    g += f'<path d="M-9,5 L-3,-1 L1,4 L6,-1 L9,6 Q0,9 -9,5Z" fill="#3d9b3a" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
    g += f'<path d="M0,0 C-1,-7 2,-12 7,-14" fill="none" stroke="#3d9b3a" stroke-width="4.5" stroke-linecap="round"/>'
    return f'<g transform="rotate({rot}) scale({s})">{g}</g>'

def gelas(rot, penuh=1.0):
    t = 46 - 40 * penuh
    return (f'<g transform="rotate({rot})"><path d="M-15,-30 L15,-30 L12,24 L-12,24Z" fill="#eaf6ff" stroke="{INK}" stroke-width="3.5" stroke-linejoin="round"/>'
            f'<path d="M{-15+t*0.06:.1f},{-30+t:.1f} L{15-t*0.06:.1f},{-30+t:.1f} L12,22 L-12,22Z" fill="#fffdf6"/>'
            f'<path d="M-15,-30 L15,-30 L12,24 L-12,24Z" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linejoin="round"/>'
            f'<path d="M-9,-22 L-8,14" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>')

def handuk(rot):
    return (f'<g transform="rotate({rot})"><path d="M-14,-2 Q0,-6 14,-2 L18,30 Q2,36 -16,28Z" fill="#fff" stroke="{INK}" stroke-width="3.5" stroke-linejoin="round"/>'
            f'<path d="M-15,18 Q2,22 17,18" stroke="#2f7fd0" stroke-width="3" fill="none"/></g>')

def arah_lokal(e, w, d):
    """Rotasi benda (derajat) supaya sumbu +y benda menghadap arah dunia d, untuk tangan yang diputar mengikuti lengan bawah."""
    a = math.degrees(math.atan2(w[1] - e[1], w[0] - e[0])) - 90
    th = math.degrees(math.atan2(d[1], d[0]))
    return th - 90 - a

def benda(e, w, d, isi, ox=0, oy=14):
    """isi(rot) -> svg; ditempatkan di tengah kepalan."""
    return f'<g transform="translate({ox},{oy})">{isi(arah_lokal(e, w, d))}</g>'

# ---------- konversi koordinat ringkas (setelah compact) -> koordinat pose asli ----------
def pre(c, xc, yc, sisi):
    sw = c['sw']
    so_x = 148 + sisi * sw  # bahu (st kecil diabaikan)
    return (so_x + (xc - so_x) / 0.8, 150 + (yc - 220) / 0.8)

def lengan(c, sisi, e, w, **kw):
    """e, w dalam koordinat layar ringkas (viewBox video)."""
    d = dict(e=pre(c, *e, sisi), w=pre(c, *w, sisi))
    d.update(kw)
    return d

# ---------- pose dasar ----------
def dasar(cname, expr, L, Rr, duduk=False, hr=None, hot=False, head_dx=0):
    raw = RAW[cname]
    if hot:
        p = dict(hip=(150, 296), ht=0, chest=(150, 154), st=0, head=(152, 80), hr=6, legs=[((124, 366), (114, 430)), ((178, 366), (188, 430))], arms=[L, Rr], expr=expr)
    else:
        p = dict(hip=(154, 292), ht=4, chest=(148, 150), st=-3, head=(146, 76), hr=-5, legs=[((138, 364), (134, 430)), ((172, 366), (184, 430))], arms=[L, Rr], expr=expr)
    if duduk == 'berdiri':  # melompat berdiri (pose api Level 5, sudah disetujui)
        p['legs'] = [((110, 280), (106, 432)), ((198, 280), (202, 432))]
    elif duduk:
        # duduk tampak depan: pinggul turun setinggi dudukan, paha memendek ke arah kamera,
        # lutut sedikit lebih rendah dari pinggul & agak terbuka, betis lurus ke bawah, telapak menapak lantai
        T = 22
        p['hip'] = (p['hip'][0], p['hip'][1] + T)
        p['chest'] = (p['chest'][0], p['chest'][1] + T)
        p['head'] = (p['head'][0], p['head'][1] + T)
        hy = p['hip'][1]
        p['legs'] = [((104, hy + 40), (108, 432)), ((200, hy + 40), (196, 432))]
        # tangan di atas meja (dekat wajah/kepala) ikut turun bersama badan; tangan di meja tetap di meja
        for a in p['arms']:
            if a['w'][1] < 200:
                a['e'] = (a['e'][0], a['e'][1] + T)
                a['w'] = (a['w'][0], a['w'][1] + T)
        p['_T'] = T
    if hr is not None:
        p['hr'] = hr
    p['head'] = (p['head'][0] + head_dx, p['head'][1])
    return p

import re
def rapikan(svg):
    """Hapus atribut ganda (bug kecil generator: stroke ganda di hidung) supaya SVG valid untuk browser."""
    def tag(m):
        isi = m.group(0)
        attrs = list(re.finditer(r'\s([a-zA-Z:-]+)="[^"]*"', isi))
        seen = {}
        for a in attrs:
            seen[a.group(1)] = a
        keep = set(id(a) for a in seen.values())
        out = isi
        for a in reversed(attrs):
            if id(a) not in keep:
                out = out[:a.start()] + out[a.end():]
        return out
    return re.sub(r'<[a-zA-Z][^<>]*>', tag, svg)

def tulis(nama, cname, p, ekstra='', c_override=None):
    c = dict(C[cname])
    if c_override:
        c.update(c_override)
    p = dict(p)
    T = p.pop('_T', 0)
    if T and ekstra:
        ekstra = f'<g transform="translate(0,{T})">{ekstra}</g>'
    pc = compact(c, p)
    body = smooth.person(c, pc)
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 50 300 410" width="900" height="1230">{DEFS}{body}{ekstra}</svg>'
    open(os.path.join(OUT, f'{nama}.svg'), 'w').write(rapikan(svg))
    return nama

def campur(a, b, t):
    if isinstance(a, (int, float)) and isinstance(b, (int, float)):
        return a + (b - a) * t
    if isinstance(a, tuple):
        return tuple(campur(x, y, t) for x, y in zip(a, b))
    if isinstance(a, list):
        return [campur(x, y, t) for x, y in zip(a, b)]
    if isinstance(a, dict):
        return {k: (campur(a[k], b[k], t) if k in b and k not in ('obj', 'k', 'front', 'expr') else a[k] if t < 0.5 or k not in b else b[k]) for k in a}
    return a if t < 0.5 else b

def hal(t):
    return t * t * (3 - 2 * t)

daftar = []

# ================= BANG KUMIS =================
K = RAW['kumis']
NOTOWEL = {'headtowel': 0}
# posisi tangan (koordinat ringkas): meja di kanan layar, tinggi meja ±y 279
MEJA_W, MEJA_E = (262, 270), (226, 284)
TUNJUK_W, TUNJUK_E = (258, 200), (238, 240)
MULUT_W, MULUT_E = (200, 204), (240, 250)
LUTUT_W, LUTUT_E = (108, 300), (84, 262)
EXPR_LV = {1: 'smile', 2: 'happy', 3: 'smug', 4: 'gugup', 5: 'hot', 6: 'hot', 7: 'hot'}

def kiri_santai():
    return lengan(K, -1, LUTUT_E, LUTUT_W)

def ekstra_lv(lv):
    # satu tetes keringat untuk "sok kuat"
    return drop(182, 112, 0.9, 15) if lv == 3 else (drop(186, 110, 0.9, 15) + drop(108, 118, 0.8, -15)) if lv == 4 else ''

for lv in range(1, 8):
    ex = EXPR_LV[lv]
    hot = ex == 'hot'
    co = None if lv >= 5 else NOTOWEL
    def P(Rarm, Larm=None, e=ex):
        return dasar('kumis', e, Larm or kiri_santai(), Rarm, duduk=True, hot=hot)
    # ambil cabai dari piring -> tunjukkan (cabai menggantung, dipegang di tangkainya)
    for i in range(4):
        t = hal(i / 3)
        w = campur(MEJA_W, TUNJUK_W, t); e = campur(MEJA_E, TUNJUK_E, t)
        obj = benda(e, w, (0.05, 1), lambda r: cabai(lv, r)) if i > 0 else ''
        daftar.append(tulis(f'kumis_L{lv}_a{i}', 'kumis', P(lengan(K, 1, e, w, k='hold', obj=obj)), ekstra_lv(lv), co))
    # tahan (sedikit goyang)
    w2 = (TUNJUK_W[0] + 3, TUNJUK_W[1] - 3)
    daftar.append(tulis(f'kumis_L{lv}_s', 'kumis', P(lengan(K, 1, TUNJUK_E, w2, k='hold', obj=benda(TUNJUK_E, w2, (0.08, 1), lambda r: cabai(lv, r)))), ekstra_lv(lv), co))
    if lv == 3:  # pose duduk sok kuat: pegang cabai rawit di tangkainya
        daftar.append(tulis('kumis_duduk_sokkuat', 'kumis', P(lengan(K, 1, TUNJUK_E, w2, k='hold', obj=benda(TUNJUK_E, w2, (0.08, 1), lambda r: cabai(lv, r)))), ekstra_lv(lv), co))
    # ke mulut: cabai mengarah ke mulut, tangan di samping mulut (tidak menutupi mulut/mata)
    for i in range(1, 4):
        t = hal(i / 3)
        w = campur(TUNJUK_W, MULUT_W, t); e = campur(TUNJUK_E, MULUT_E, t)
        d = campur((0.05, 1), (-1, 0.1), t)
        daftar.append(tulis(f'kumis_L{lv}_m{i}', 'kumis', P(lengan(K, 1, e, w, k='hold', obj=benda(e, w, d, lambda r: cabai(lv, r)), front=1 if i == 3 else 0)), ekstra_lv(lv), co))
    # kunyah (ekspresi level) lalu tangan kembali ke meja
    for i in range(4):
        t = hal(i / 3)
        w = campur(MULUT_W, MEJA_W, t); e = campur(MULUT_E, MEJA_E, t)
        daftar.append(tulis(f'kumis_L{lv}_t{i}', 'kumis', P(lengan(K, 1, e, w, k='fist', front=1 if i == 0 else 0)), ekstra_lv(lv), co))

# diam di meja + kedip (santai)
P_rest = lambda e, co=None, Larm=None, hot=False: dasar('kumis', e, Larm or kiri_santai(), lengan(K, 1, MEJA_E, MEJA_W, k='fist'), duduk=True, hot=hot)
daftar.append(tulis('kumis_diam', 'kumis', P_rest('smile'), '', NOTOWEL))
daftar.append(tulis('kumis_diam_kedip', 'kumis', P_rest('kedip'), '', NOTOWEL))
daftar.append(tulis('kumis_sok', 'kumis', P_rest('smug'), drop(182, 112, 0.9, 15), NOTOWEL))
daftar.append(tulis('kumis_gugup', 'kumis', P_rest('gugup'), drop(186, 110, 0.9, 15) + drop(108, 118, 0.8, -15), NOTOWEL))
# nama pose duduk yang diminta Deri
daftar.append(tulis('kumis_duduk_santai', 'kumis', P_rest('smile'), '', NOTOWEL))
daftar.append(tulis('kumis_duduk_gugup', 'kumis', P_rest('gugup'), drop(186, 110, 0.9, 15) + drop(108, 118, 0.8, -15), NOTOWEL))
# jempol (Level 1-2)
for nm, e in (('kumis_jempol', 'smile'), ('kumis_jempol_kedip', 'kedip'), ('kumis_jempol_senang', 'happy')):
    daftar.append(tulis(nm, 'kumis', dasar('kumis', e, kiri_santai(), lengan(K, 1, (250, 236), (252, 182), k='thumbup'), duduk=True), '', NOTOWEL))

# melap keringat dengan handuk (lelucon berulang): tangan kiri layar ke pelipis
LAP_W0, LAP_E0 = LUTUT_W, LUTUT_E
LAP_W1, LAP_E1 = (92, 136), (66, 200)
for e, co, tag in (('smile', NOTOWEL, 'senyum'), ('smug', NOTOWEL, 'sok'), ('gugup', NOTOWEL, 'gugup'), ('hot', None, 'pedas')):
    hot = e == 'hot'
    for i in range(4):
        t = hal(i / 3)
        w = campur(LAP_W0, LAP_W1, t); el = campur(LAP_E0, LAP_E1, t)
        swipe = (0, -6 * math.sin(i * 1.7)) if i == 3 else (0, 0)
        w = (w[0] + swipe[0], w[1] + swipe[1])
        obj = benda(el, w, (0.3, -1), handuk) if i > 0 else ''
        ek = ekstra_lv(3) if tag == 'sok' else ekstra_lv(4) if tag == 'gugup' else drop(186, 110, 0.9, 15) if tag == 'senyum' else ''
        daftar.append(tulis(f'kumis_lap_{tag}_{i}', 'kumis', dasar('kumis', e, lengan(K, -1, el, w, k='hold', obj=obj, front=1 if i == 3 else 0), lengan(K, 1, MEJA_E, MEJA_W, k='fist'), duduk=True, hot=hot), ek, co))
    daftar.append(tulis(f'kumis_lap_{tag}_4', 'kumis', dasar('kumis', e, lengan(K, -1, LAP_E1, (LAP_W1[0] + 10, LAP_W1[1] + 8), k='hold', obj=benda(LAP_E1, (LAP_W1[0] + 10, LAP_W1[1] + 8), (0.3, -1), handuk), front=1), lengan(K, 1, MEJA_E, MEJA_W, k='fist'), duduk=True, hot=hot), '', co))

# menyembur api: tangan mengepak panik (4 pose antara)
for i in range(4):
    a = math.sin(i / 4 * math.pi * 2)
    # tangan panik di dekat kepala (tidak terlalu lebar supaya Ibu Sri tetap kelihatan di kanan)
    L = lengan(K, -1, (84 - 4 * a, 206), (80 - 8 * a, 140 + 10 * a), k='open')
    Rr = lengan(K, 1, (218 + 4 * a, 206), (222 + 8 * a, 142 - 10 * a), k='open')
    daftar.append(tulis(f'kumis_api_{i}', 'kumis', dasar('kumis', 'hot', L, Rr, duduk='berdiri', hot=True, hr=6 + 3 * a)))

# kipas mulut (penjelasan): tangan kiri layar mengipas di samping pipi
for i in range(4):
    a = math.sin(i / 4 * math.pi * 2)
    L = lengan(K, -1, (70, 238), (88 + 6 * a, 196 - 4 * a), k='open', front=1)
    daftar.append(tulis(f'kumis_kipas_{i}', 'kumis', dasar('kumis', 'hot', L, lengan(K, 1, MEJA_E, MEJA_W, k='fist'), duduk=True, hot=True)))

# memukul meja: kepalan naik lalu menghantam meja
PUKUL = [((246, 220), (244, 120)), ((250, 226), (256, 150)), ((240, 250), (262, 214)), ((226, 284), (264, 270))]
for i, (e, w) in enumerate(PUKUL):
    daftar.append(tulis(f'kumis_pukul_{i}', 'kumis', dasar('kumis', 'hot', lengan(K, -1, (72, 196), (58, 134), k='fist'), lengan(K, 1, e, w, k='fist'), duduk=True, hot=True)))

# roh keluar: badan lemas (kepala miring, lengan terkulai) + roh (pose santai tangan terangkat)
daftar.append(tulis('kumis_lemas', 'kumis', dasar('kumis', 'shock', lengan(K, -1, (86, 270), (98, 318), k='open'), lengan(K, 1, (214, 272), (204, 320), k='open'), duduk=True, hr=16, head_dx=6), '', NOTOWEL))
for i in range(2):
    a = (-1) ** i
    daftar.append(tulis(f'kumis_roh_{i}', 'kumis', dasar('kumis', 'happy', lengan(K, -1, (66, 196), (58 + 4 * a, 128), k='open'), lengan(K, 1, (234, 196), (242 - 4 * a, 128), k='open')), '', NOTOWEL))

# lega minum susu: menerima gelas -> minum (gelas di samping mulut) -> lega
SUSU = [((226, 284), (262, 270)), ((250, 238), (262, 206)), ((240, 250), (204, 206))]
for i, (e, w) in enumerate(SUSU):
    obj = benda(e, w, (0, 1), lambda r: gelas(r, 1.0)) if i > 0 else ''
    daftar.append(tulis(f'kumis_susu_{i}', 'kumis', dasar('kumis', 'hot' if i < 2 else 'smile', kiri_santai(), lengan(K, 1, e, w, k='hold', obj=obj, front=1 if i == 2 else 0), duduk=True, hot=i < 2), '', None if i < 2 else NOTOWEL))
for nm, e in (('kumis_lega', 'happy'), ('kumis_lega_kedip', 'kedip')):
    daftar.append(tulis(nm, 'kumis', dasar('kumis', e, lengan(K, -1, (80, 200), (98, 140), k='thumbup'), lengan(K, 1, (238, 262), (256, 232), k='hold', obj=benda((238, 262), (256, 232), (0, 1), lambda r: gelas(r, 0.25))), duduk=True), '', NOTOWEL))

# ================= IBU SRI =================
I = RAW['ibu']
ULEK = cap(0, -8, 0, 48, 14, '#8a8a94')
def ibu(expr, L, Rr):
    return dasar('ibu', expr, L, Rr)
IBU_L = lambda: lengan(I, -1, (88, 262), (112, 304))
for nm, e in (('ibu_diam', 'happy'), ('ibu_diam_kedip', 'kedip'), ('ibu_senyum', 'smile')):
    daftar.append(tulis(nm, 'ibu', ibu(e, IBU_L(), lengan(I, 1, (226, 258), (236, 206), k='hold', obj=ULEK))))
# mengulek (naik-turun)
for i in range(4):
    a = math.sin(i / 4 * math.pi * 2)
    daftar.append(tulis(f'ibu_ulek_{i}', 'ibu', ibu('smile', lengan(I, -1, (92, 262), (128, 292)), lengan(I, 1, (220, 262 + 6 * a), (196, 262 + 14 * a), k='hold', obj=ULEK))))
# kaget (pose asli ibu_kaget, dengan variasi kecil)
for i in range(2):
    a = (-1) ** i * 3
    daftar.append(tulis(f'ibu_kaget_{i}', 'ibu', dasar('ibu', 'shock', dict(e=(76, 228 + a), w=(104, 152 + a), k='open', front=1), dict(e=(224, 228 - a), w=(200, 152 - a), k='open', front=1))))
# memberi segelas susu (tangan kiri layar terulur)
for i in range(4):
    t = hal(i / 3)
    w = campur((112, 304), (40, 238), t); e = campur((88, 262), (70, 252), t)
    daftar.append(tulis(f'ibu_beri_{i}', 'ibu', ibu('happy', lengan(I, -1, e, w, k='hold', obj=benda(e, w, (0, 1), lambda r: gelas(r, 1.0))), lengan(I, 1, (226, 258), (236, 206), k='hold', obj=ULEK))))

# ================= PENGUNJUNG LATAR =================
for nm in ('dimas', 'rara'):
    c = C[nm]
    p = copy.deepcopy(P0[nm][0])
    # pakai pose santai asli (sudah ringkas) langsung
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 50 300 410" width="900" height="1230">{DEFS}{smooth.person(c, p)}</svg>'
    open(os.path.join(OUT, f'{nm}_santai.svg'), 'w').write(rapikan(svg)); daftar.append(f'{nm}_santai')
    p2 = copy.deepcopy(p); p2['expr'] = 'kedip'
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 50 300 410" width="900" height="1230">{DEFS}{smooth.person(c, p2)}</svg>'
    open(os.path.join(OUT, f'{nm}_kedip.svg'), 'w').write(rapikan(svg)); daftar.append(f'{nm}_kedip')

# salinan pose asli dari karakter/svg (dirapikan)
ASLI = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'svg')
for f in sorted(os.listdir(ASLI)):
    open(os.path.join(OUT, 'asli_' + f), 'w').write(rapikan(open(os.path.join(ASLI, f)).read()))
    daftar.append('asli_' + f[:-4])
print(len(daftar), 'pose ->', os.path.abspath(OUT))

# ================= KUCING OREN (2D, gaya sama: garis tepi tebal, warna rata) =================
def kucing(ekor, kedip=False):
    I = INK
    L = f'stroke="{I}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"'
    ox = 60 + ekor
    g = ''
    # ekor (di belakang badan)
    g += f'<path d="M128,170 C160,168 {150+ekor},128 {ox+100},118" fill="none" stroke="{I}" stroke-width="17" stroke-linecap="round"/>'
    g += f'<path d="M128,170 C160,168 {150+ekor},128 {ox+100},118" fill="none" stroke="#f29a3a" stroke-width="8" stroke-linecap="round"/>'
    # badan duduk
    g += f'<path d="M62,186 C52,150 62,112 100,108 C138,112 148,150 138,186 Z" fill="#f29a3a" {L}/>'
    g += f'<path d="M84,186 C80,160 86,130 100,128 C114,130 120,160 116,186 Z" fill="#fff4e6"/>'
    g += f'<path d="M66,150 q8,3 14,0 M64,166 q8,3 15,0 M134,150 q-8,3 -14,0 M136,166 q-8,3 -15,0" stroke="#c96a1c" stroke-width="4" fill="none" stroke-linecap="round"/>'
    # kaki depan
    for x in (86, 114):
        g += f'<ellipse cx="{x}" cy="186" rx="11" ry="7" fill="#fff4e6" {L}/>'
    # telinga
    g += f'<path d="M62,62 L58,22 L88,44 Z" fill="#f29a3a" {L}/><path d="M138,62 L142,22 L112,44 Z" fill="#f29a3a" {L}/>'
    g += '<path d="M64,52 L62,32 L78,44 Z" fill="#f7a1b4"/><path d="M136,52 L138,32 L122,44 Z" fill="#f7a1b4"/>'
    # kepala
    g += f'<ellipse cx="100" cy="72" rx="46" ry="38" fill="#f29a3a" {L}/>'
    g += f'<path d="M86,38 q2,10 0,16 M100,35 v16 M114,38 q-2,10 0,16" stroke="#c96a1c" stroke-width="4" fill="none" stroke-linecap="round"/>'
    g += f'<ellipse cx="100" cy="88" rx="22" ry="15" fill="#fff4e6"/>'
    # mata besar mengkilap
    if kedip:
        g += f'<path d="M72,72 q9,7 18,0 M110,72 q9,7 18,0" stroke="{I}" stroke-width="5" fill="none" stroke-linecap="round"/>'
    else:
        for x in (81, 119):
            g += f'<ellipse cx="{x}" cy="70" rx="10" ry="12" fill="{I}"/><circle cx="{x+3}" cy="65" r="4" fill="#fff"/><circle cx="{x-3}" cy="75" r="2" fill="#fff"/>'
    g += '<ellipse cx="68" cy="86" rx="8" ry="5" fill="#ff8a8a" opacity=".55"/><ellipse cx="132" cy="86" rx="8" ry="5" fill="#ff8a8a" opacity=".55"/>'
    g += f'<path d="M95,82 L105,82 L100,88 Z" fill="#e8607a" stroke="{I}" stroke-width="2.5" stroke-linejoin="round"/>'
    g += f'<path d="M100,88 q-6,8 -12,3 M100,88 q6,8 12,3" stroke="{I}" stroke-width="3.5" fill="none" stroke-linecap="round"/>'
    g += f'<path d="M58,84 l-18,-3 M58,90 l-18,3 M142,84 l18,-3 M142,90 l18,3" stroke="{I}" stroke-width="2.5" stroke-linecap="round"/>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 200" width="660" height="600">{g}</svg>'

for i, e in enumerate((0, 8, 14, 8)):
    open(os.path.join(OUT, f'kucing_{i}.svg'), 'w').write(kucing(e)); daftar.append(f'kucing_{i}')
open(os.path.join(OUT, 'kucing_kedip.svg'), 'w').write(kucing(8, True)); daftar.append('kucing_kedip')
json.dump(sorted(daftar), open(os.path.join(OUT, "daftar.json"), "w"), indent=0)
