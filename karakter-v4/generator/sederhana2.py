# Bulat Lidi v2: badan dari sederhana.py, kepala & ekspresi baru dari heads.py
import sederhana as S
from heads import *

def swap(svg, gid, new):
    a = svg.find(f'<g id="{gid}">')
    if a < 0:
        return svg
    b = svg.find('<g id="', a + 5)
    b = len(svg) if b < 0 else b
    return svg[:a] + f'<g id="{gid}">{new}</g>' + svg[b:]

def _mk(old, head_fn, key, kind):
    s = swap(old, 'kepala', head_fn())
    return swap(s, 'wajah', human_face(FACE[key], kind))

def ulik(kind='senyum', pose='santai'):
    s = _mk(S.ulik('senyum', 'santai'), head_ulik2, 'ulik', kind)
    s = swap(s, 'lengan-kiri', S.arm('kiri', True, (114, 460), '#C88A5E'))
    s = swap(s, 'lengan-kanan', S.arm('kanan', True, (286, 460), '#C88A5E'))
    return swap(s, 'topi', hat_ulik())
def ratmi(kind='senyum'): return _mk(S.ratmi('senyum'), head_ratmi, 'ratmi', kind)
def darto(kind='senyum'): return _mk(S.darto('senyum'), head_darto, 'darto', kind)
def tika(kind='skeptis'): return _mk(S.tika('skeptis'), head_tika, 'tika', kind)
def oyen(kind='senang'):
    return oyen_cute(kind)

def head_only(key, kind):
    if key == 'oyen':
        return oyen_cute(kind)
    fn = {'ulik': head_ulik2, 'ratmi': head_ratmi, 'darto': head_darto, 'tika': head_tika}[key]
    extra = ''
    if key == 'ulik':
        extra = hat_ulik()
    if key == 'darto':
        extra = S.darto().split('<g id="topi">')[1].rsplit('</g>', 1)[0]
    return fn() + human_face(FACE[key], kind) + extra

FIGFACE = dict(FACE['ulik'])
def figuran(sk=0, top='#5A8F4E', bottom='#3E3A36', hat=None, kind='senyum', sarung=False):
    old = S.figuran(sk, top, bottom, hat, 'senyum', sarung)
    if hat == 'hijab':
        cfg = dict(FACE['tika'], skin=S.SKINS[sk])
    else:
        cfg = dict(FIGFACE, skin=S.SKINS[sk])
    return swap(old, 'wajah', human_face(cfg, kind))
