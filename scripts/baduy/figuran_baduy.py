"""Figuran Baduy Dalam & Baduy Luar untuk video baduy-jalan-kaki.
Memakai fungsi dari public/karakter-v2/generator/figuran.py supaya gaya sama.
Pakaian mengikuti riset.md (F8): Baduy Dalam = ikat kepala putih, baju putih
lengan panjang tanpa kerah/kancing/kantong (jamang sangsang), kain gelap seperti
sarung, tanpa alas kaki. Baduy Luar = baju hitam, ikat kepala biru tua bermotif batik.
Pemakaian: python3 -I figuran_baduy.py <folder generator> <folder keluaran>
"""
import sys, os
sys.path.insert(0, os.path.abspath(sys.argv[1]))
from ulik import O, p, pn, ln, limb
from figuran import head, hand_l, hand_r, sl

OUT = sys.argv[2]
os.makedirs(OUT, exist_ok=True)
DEFS = '''<defs><pattern id="bd-batik" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#1F2E5A"/><circle cx="8" cy="8" r="3" fill="none" stroke="#6E86C2" stroke-width="1.6"/><circle cx="0" cy="0" r="1.6" fill="#6E86C2"/><circle cx="16" cy="16" r="1.6" fill="#6E86C2"/></pattern></defs>'''

def kaki_telanjang(sk, step):
    # dua betis + telapak; step = -1/0/1 untuk siklus jalan
    s = ''
    for m, off in ((1, step), (-1, -step)):
        x = lambda v: 200 + m * (v - 200)
        dy = -10 if off > 0 else 0
        s += p(f'M{x(160)} 520 L{x(162)} {596+dy} L{x(190)} {596+dy} L{x(194)} 520 Z', sk, 4.5)
        s += p(f'M{x(152)} {600+dy} Q{x(152)} {590+dy} {x(166)} {590+dy} L{x(194)} {592+dy} Q{x(200)} {600+dy} {x(196)} {610+dy} L{x(156)} {610+dy} Q{x(150)} {608+dy} {x(152)} {600+dy} Z', sk, 4)
        s += ln(f'M{x(160)} {602+dy} L{x(162)} {606+dy} M{x(168)} {603+dy} L{x(169)} {607+dy}', O, 2)
    return s

def kain(color, pattern_line=None):
    s = p('M146 444 L140 540 L260 540 L254 444 Z', color)
    s += ln('M206 448 L214 538', '#000000', 2.5, ' opacity="0.35"')
    s += pn('M238 448 L254 444 L260 540 L244 540 Z', '#000', 0.2)
    if pattern_line:
        s += ln('M142 520 L258 520', pattern_line, 3)
    return s

def baju(color, shade_op=0.12):
    # tanpa kerah, tanpa kancing, tanpa kantong
    s = p('M146 300 Q154 288 174 286 L226 286 Q246 288 254 300 L262 456 L138 456 Z', color)
    s += pn('M236 290 Q250 294 254 302 L262 456 L246 456 Z', '#000', shade_op)
    s += ln('M178 288 Q200 302 222 288', O, 3)  # garis leher bulat sederhana
    return s

def lengan(sk, color, step, bawa=None):
    s = ''
    sw = 10 * step
    L = f'M146 306 Q{128-sw} 350 {132-sw} 400 Q{134-sw} 424 {138-sw} 440'
    R = f'M254 306 Q{272+sw} 350 {268+sw} 400 Q{266+sw} 424 {262+sw} 440'
    s += limb(L, color, 24) + f'<g transform="translate({-sw},0)">' + hand_l(sk) + '</g>'
    s += limb(R, color, 24)
    if bawa == 'madu':
        s += f'<g transform="translate({sw},0)">'
        s += p('M252 446 L276 446 L278 520 Q264 528 250 520 Z', '#D98E1F', 4)
        s += pn('M256 456 L262 456 L262 512 L256 512 Z', '#F6C25A', 0.8)
        s += p('M256 430 L272 430 L272 446 L256 446 Z', '#8A5A30', 3.5)
        s += hand_r(sk) + '</g>'
    else:
        s += f'<g transform="translate({sw},0)">' + hand_r(sk) + '</g>'
    return s

def ikat_kepala(kind):
    if kind == 'putih':
        band, knot = '#F7F4EC', '#E4DED0'
    else:
        band, knot = 'url(#bd-batik)', '#1F2E5A'
    s = p('M114 166 Q200 118 286 166 L284 196 Q200 160 116 196 Z', band, 4.5)
    s += p('M262 150 L300 128 L306 150 L284 164 Z', knot, 4)   # simpul di atas kanan
    s += p('M276 160 L316 168 L304 186 L272 174 Z', knot, 4)
    return s

def tokoh(jenis, sk, step=0, bawa=None, face='senyum'):
    putih = jenis == 'dalam'
    baju_c = '#F4F1EA' if putih else '#26232A'
    kain_c = '#24262E' if putih else '#2B2A33'
    s = '<ellipse cx="200" cy="622" rx="90" ry="12" fill="#000" opacity="0.14"></ellipse>'
    s += kaki_telanjang(sk, step) + kain(kain_c, None if putih else '#3D5A8A')
    s += baju(baju_c)
    s += p('M186 270 L214 270 L214 292 Q200 298 186 292 Z', sk, 4)
    s += lengan(sk, baju_c, step, bawa)
    s += head(sk, 'pendek', None, face)
    s += ikat_kepala('putih' if putih else 'batik')
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 640" width="400" height="640">{DEFS}{s}</svg>'

SK = ['#C98B5E', '#B57E57', '#A9714B']
for i, sk in enumerate(SK):
    for st, nm in ((-1, 'a'), (1, 'b')):
        open(f'{OUT}/baduy-dalam-{i+1}-{nm}.svg', 'w').write(tokoh('dalam', sk, st))
for st, nm in ((0, 'diam'), (-1, 'a'), (1, 'b')):
    open(f'{OUT}/baduy-dalam-madu-{nm}.svg', 'w').write(tokoh('dalam', SK[0], st, 'madu'))
    open(f'{OUT}/baduy-luar-{nm}.svg', 'w').write(tokoh('luar', SK[1], st))
open(f'{OUT}/baduy-luar-madu.svg', 'w').write(tokoh('luar', SK[1], 0, 'madu'))
print('ok')
