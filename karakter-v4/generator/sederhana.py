# Gaya "Bulat Lidi": kepala bulat besar, badan kacang kecil, tangan-kaki lidi.
# viewBox semua tokoh manusia: 0 0 400 640. Oyen: 0 0 400 640 juga.
O = '#2A211B'
SW = 6

def p(d, fill, sw=SW, extra=''):
    return f'<path d="{d}" fill="{fill}" stroke="{O}" stroke-width="{sw}" stroke-linejoin="round" stroke-linecap="round"{extra}></path>'
def pn(d, fill, op=1):
    return f'<path d="{d}" fill="{fill}" opacity="{op}"></path>'
def ln(d, c=O, w=SW):
    return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"></path>'
def circ(x, y, r, fill, sw=SW):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" stroke="{O}" stroke-width="{sw}"></circle>'
def g(name, inner):
    return f'<g id="{name}">{inner}</g>'

SDEFS = '''<defs>
<radialGradient id="sd-kepala" cx="0.38" cy="0.32" r="0.75"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0.55"></stop><stop offset="0.55" stop-color="#FFFFFF" stop-opacity="0"></stop><stop offset="1" stop-color="#7A4A2A" stop-opacity="0.22"></stop></radialGradient>
<linearGradient id="sd-badan" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0.18"></stop><stop offset="0.6" stop-color="#FFFFFF" stop-opacity="0"></stop><stop offset="1" stop-color="#000000" stop-opacity="0.18"></stop></linearGradient>
<pattern id="sd-batik" width="36" height="36" patternUnits="userSpaceOnUse"><rect width="36" height="36" fill="#8A4A26"></rect><circle cx="9" cy="9" r="6" fill="none" stroke="#E7B566" stroke-width="2.5"></circle><circle cx="27" cy="27" r="6" fill="none" stroke="#E7B566" stroke-width="2.5"></circle><path d="M27 3 L33 9 L27 15 L21 9 Z M9 21 L15 27 L9 33 L3 27 Z" fill="#5C2E16"></path></pattern>
<pattern id="sd-jarik" width="30" height="30" patternUnits="userSpaceOnUse"><rect width="30" height="30" fill="#6B4A2E"></rect><path d="M0 15 Q7.5 5 15 15 Q22.5 25 30 15" fill="none" stroke="#D9B27A" stroke-width="2.5"></path><circle cx="15" cy="4" r="2.5" fill="#D9B27A"></circle></pattern>
<pattern id="sd-kotak" width="28" height="28" patternUnits="userSpaceOnUse"><rect width="28" height="28" fill="#3E6CB0"></rect><rect width="14" height="28" fill="#5584C8"></rect><rect width="28" height="8" y="10" fill="#E9EEF6" opacity="0.55"></rect></pattern>
</defs>'''

# ---------- bagian umum ----------
HX, HY, HR = 200, 212, 114
BEAN = 'M200 326 Q264 326 266 410 Q268 488 200 490 Q132 488 134 410 Q136 326 200 326 Z'

def shadow(rx=96):
    return f'<ellipse cx="200" cy="616" rx="{rx}" ry="12" fill="#000" opacity="0.16"></ellipse>'

def legs(shoe='#3A2C24', pants=None, kind='normal'):
    s = ''
    if kind == 'normal':
        s += ln('M182 478 L178 596', O, 9) + ln('M218 478 L222 596', O, 9)
    s += p('M150 604 Q150 588 170 588 L184 590 Q188 596 188 606 Z', shoe, 5)
    s += p('M250 604 Q250 588 230 588 L216 590 Q212 596 212 606 Z', shoe, 5)
    return s

def arm(side, hand, end=None, skin='#F6DCC0'):
    # side 'kiri' = sisi kiri gambar (x kecil)
    if side == 'kiri':
        sx, sy = 146, 372
        ex, ey = end or (112, 456)
    else:
        sx, sy = 254, 372
        ex, ey = end or (288, 456)
    mx = (sx + ex) / 2 + (-14 if side == 'kiri' else 14)
    my = (sy + ey) / 2
    return ln(f'M{sx} {sy} Q{mx} {my} {ex} {ey}', O, 9) + circ(ex, ey, 13, skin, 5)

def head(skin):
    return circ(HX, HY, HR, skin) + f'<circle cx="{HX}" cy="{HY}" r="{HR - 3}" fill="url(#sd-kepala)"></circle>'

def face(kind='senyum', y=0, blush=True, brow=O):
    """Wajah ciri khas: mata lonjong dengan kilau, pipi merona."""
    ey = 222 + y
    s = ''
    def eye(x, ry=15, rx=10):
        return f'<ellipse cx="{x}" cy="{ey}" rx="{rx}" ry="{ry}" fill="{O}"></ellipse><circle cx="{x + 3}" cy="{ey - 6}" r="4" fill="#FFFFFF"></circle>'
    if kind in ('senyum', 'mikir', 'kesal', 'sedih', 'serius', 'curiga', 'skeptis'):
        s += eye(164) + eye(236)
    if kind == 'kaget':
        for x in (164, 236):
            s += f'<circle cx="{x}" cy="{ey}" r="19" fill="#FFFFFF" stroke="{O}" stroke-width="5"></circle><circle cx="{x}" cy="{ey + 2}" r="7" fill="{O}"></circle>'
    if kind == 'ketawa':
        s += ln(f'M150 {ey + 4} Q164 {ey - 14} 178 {ey + 4}', O, 7) + ln(f'M222 {ey + 4} Q236 {ey - 14} 250 {ey + 4}', O, 7)
    if kind == 'ngantuk':
        s += ln(f'M150 {ey + 2} Q164 {ey + 10} 178 {ey + 2}', O, 6) + ln(f'M222 {ey + 2} Q236 {ey + 10} 250 {ey + 2}', O, 6)
    # alis
    b = ey - 32
    brows = {
        'senyum': (f'M148 {b} Q164 {b - 8} 180 {b}', f'M220 {b} Q236 {b - 8} 252 {b}'),
        'kaget': (f'M146 {b - 14} Q164 {b - 26} 182 {b - 14}', f'M218 {b - 14} Q236 {b - 26} 254 {b - 14}'),
        'ketawa': (f'M148 {b - 4} Q164 {b - 12} 180 {b - 4}', f'M220 {b - 4} Q236 {b - 12} 252 {b - 4}'),
        'mikir': (f'M148 {b + 2} L180 {b - 2}', f'M220 {b - 12} Q236 {b - 20} 252 {b - 10}'),
        'kesal': (f'M148 {b - 6} L182 {b + 8}', f'M218 {b + 8} L252 {b - 6}'),
        'sedih': (f'M148 {b + 6} L180 {b - 6}', f'M220 {b - 6} L252 {b + 6}'),
        'ngantuk': (f'M148 {b + 6} Q164 {b} 180 {b + 6}', f'M220 {b + 6} Q236 {b} 252 {b + 6}'),
        'serius': (f'M148 {b + 2} L182 {b + 4}', f'M218 {b + 4} L252 {b + 2}'),
        'curiga': (f'M148 {b + 6} L182 {b + 6}', f'M218 {b - 8} Q236 {b - 14} 252 {b - 6}'),
        'skeptis': (f'M148 {b + 4} L182 {b + 4}', f'M218 {b - 10} Q236 {b - 16} 252 {b - 8}'),
    }[kind]
    s += ln(brows[0], brow, 7) + ln(brows[1], brow, 7)
    if blush and kind not in ('kesal', 'sedih'):
        s += f'<ellipse cx="140" cy="{ey + 30}" rx="15" ry="8" fill="#F08A7E" opacity="0.5"></ellipse><ellipse cx="260" cy="{ey + 30}" rx="15" ry="8" fill="#F08A7E" opacity="0.5"></ellipse>'
    m = ey + 42
    mouths = {
        'senyum': ln(f'M176 {m} Q200 {m + 18} 224 {m}', O, 6),
        'kaget': p(f'M186 {m + 2} Q200 {m - 10} 214 {m + 2} Q216 {m + 26} 200 {m + 28} Q184 {m + 26} 186 {m + 2} Z', '#7A2A22', 5),
        'ketawa': p(f'M168 {m - 4} L232 {m - 4} Q230 {m + 34} 200 {m + 36} Q170 {m + 34} 168 {m - 4} Z', '#7A2A22', 5) + pn(f'M182 {m + 22} Q200 {m + 12} 218 {m + 22} Q210 {m + 32} 200 {m + 32} Q190 {m + 32} 182 {m + 22} Z', '#E86A5E'),
        'mikir': ln(f'M184 {m + 6} Q196 {m} 214 {m + 4}', O, 6),
        'kesal': ln(f'M180 {m + 10} Q200 {m - 2} 220 {m + 10}', O, 6),
        'sedih': ln(f'M180 {m + 10} Q200 {m - 4} 220 {m + 10}', O, 6) + p(f'M250 {ey + 14} Q256 {ey + 28} 250 {ey + 34} Q244 {ey + 28} 250 {ey + 14} Z', '#8FD0F0', 3),
        'ngantuk': ln(f'M190 {m + 4} Q200 {m + 8} 210 {m + 4}', O, 5),
        'serius': ln(f'M182 {m + 4} L218 {m + 4}', O, 6),
        'curiga': ln(f'M180 {m + 6} Q204 {m + 10} 222 {m}', O, 6),
        'skeptis': ln(f'M180 {m + 8} Q204 {m + 4} 222 {m - 4}', O, 6),
    }
    s += mouths[kind]
    return s

# ---------- tokoh ----------
def ulik(kind='senyum', pose='tunjuk'):
    SK = '#C88A5E'
    VEST, SHIRT, HAT, HATS = '#2E8C84', '#F4EBDA', '#C79A5E', '#9C7340'
    s = shadow()
    s += g('kaki', legs('#5A3E2B'))
    # ransel kuning di belakang
    s += g('ransel', p('M138 352 Q132 336 150 334 L250 334 Q268 336 262 352 L268 452 Q268 466 254 466 L146 466 Q132 466 132 452 Z', '#F2B33D', 5))
    bd = p(BEAN, SHIRT) + f'<path d="{BEAN}" fill="url(#sd-badan)"></path>'
    bd += p('M200 330 Q150 330 140 372 Q132 420 136 446 Q150 482 182 488 L186 340 Z', VEST, 5)
    bd += p('M200 330 Q250 330 260 372 Q268 420 264 446 Q250 482 218 488 L214 340 Z', VEST, 5)
    bd += circ(242, 392, 9, '#F2B33D', 4) + ln('M238 392 L246 392', O, 3)
    bd += ln('M152 340 L150 350 M248 340 L250 350', '#D0902A', 7)
    s += g('badan', bd)
    s += g('lengan-kiri', ln('M146 372 Q118 410 118 446', O, 9) + p('M88 420 L142 412 L148 472 L94 480 Z', '#C8423A', 5) + ln('M96 430 L140 424', '#F4EBDA', 3) + circ(120, 446, 13, SK, 5))
    if pose == 'tunjuk':
        s += g('lengan-kanan', ln('M254 372 Q296 348 304 300', O, 9) + circ(304, 296, 13, SK, 5) + ln('M304 290 L306 272', O, 7))
    else:
        s += g('lengan-kanan', arm('kanan', True, skin=SK))
    hd = head(SK)
    hd += circ(86, 222, 16, SK, 5) + circ(314, 222, 16, SK, 5)
    hd += p('M100 200 Q96 150 130 150 L276 150 Q304 150 300 200 Q286 176 270 196 Q256 172 236 190 Q220 168 200 188 Q180 168 164 190 Q144 172 130 196 Q114 176 100 200 Z', '#2A1E18', 5)
    s += g('kepala', hd)
    s += g('wajah', face(kind))
    hat = p('M118 150 Q124 76 200 72 Q276 76 282 150 Z', HAT, 6)
    hat += p('M72 158 Q200 120 328 158 Q336 176 316 178 Q200 150 84 178 Q64 176 72 158 Z', HATS, 6)
    hat += ln('M124 132 Q200 118 276 132', '#6F4F2B', 8)
    hat += ln('M268 150 L300 98', '#E9C14A', 10) + p('M296 106 L306 88 L310 104 Z', '#F2D3A0', 3)
    s += g('topi', hat)
    return s

def ratmi(kind='senyum'):
    SK = '#E9C7A2'
    s = shadow()
    s += g('kaki', legs('#4A3A2E'))
    bd = p('M200 326 Q264 326 266 400 L270 486 Q200 496 130 486 L134 400 Q136 326 200 326 Z', '#9B3B3B') + p('M134 420 Q200 430 266 420 L272 492 Q200 502 128 492 Z', 'url(#sd-jarik)', 5)
    bd += f'<path d="{BEAN}" fill="url(#sd-badan)"></path>' + ln('M200 334 L200 414', '#6E2424', 4) + circ(200, 360, 5, '#E7B566', 3) + circ(200, 388, 5, '#E7B566', 3)
    s += g('badan', bd)
    s += g('lengan-kiri', arm('kiri', True, (116, 452), SK))
    s += g('lengan-kanan', ln('M254 372 Q284 400 290 440', O, 9) + ln('M290 410 L306 604', '#7A5232', 10) + ln('M286 410 Q296 396 308 404', '#7A5232', 10) + circ(292, 440, 13, SK, 5))
    hd = circ(200, 108, 44, '#C9C4BE') + ln('M176 96 Q200 82 224 96', '#A39C94', 4)
    hd += head(SK)
    hd += p('M88 196 Q96 104 200 98 Q304 104 312 196 Q290 140 200 138 Q110 140 88 196 Z', '#C9C4BE', 6)
    hd += ln('M140 302 Q150 308 160 304 M240 304 Q250 308 260 302', '#B48A66', 3)
    s += g('kepala', hd)
    s += g('wajah', face(kind) + ln('M136 184 Q144 180 152 184 M248 184 Q256 180 264 184', '#B48A66', 3))
    return s

def darto(kind='senyum'):
    SK = '#A9714B'
    s = shadow(104)
    s += g('kaki', legs('#1E1A18'))
    belly = 'M200 322 Q276 324 280 410 Q282 492 200 494 Q118 492 120 410 Q124 324 200 322 Z'
    bd = p(belly, 'url(#sd-batik)') + f'<path d="{belly}" fill="url(#sd-badan)"></path>' + p('M180 324 L200 350 L220 324 Z', '#5C2E16', 4)
    bd += p('M122 448 Q200 462 278 448 L280 470 Q200 484 120 470 Z', '#2B2522', 4)
    s += g('badan', bd)
    s += g('lengan-kiri', arm('kiri', True, (110, 450), SK))
    s += g('lengan-kanan', arm('kanan', True, (290, 450), SK))
    hd = head(SK) + circ(86, 222, 16, SK, 5) + circ(314, 222, 16, SK, 5)
    s += g('kepala', hd)
    s += g('wajah', face(kind, blush=False) + p('M164 252 Q182 240 200 250 Q218 240 236 252 Q232 266 214 262 Q200 258 186 262 Q168 266 164 252 Z', '#2A1E18', 4))
    peci = p('M122 154 Q122 100 136 92 L264 92 Q278 100 278 154 Q200 140 122 154 Z', '#1E1A18', 6) + ln('M140 104 L260 104', '#3A3330', 4)
    s += g('topi', peci)
    return s

def tika(kind='skeptis'):
    SK = '#E3AE84'
    HIJ, HIJS = '#7FB08C', '#5E8E6C'
    s = shadow()
    s += g('kaki', legs('#F4F2EC'))
    bd = p(BEAN, '#4A6FA5') + f'<path d="{BEAN}" fill="url(#sd-badan)"></path>'
    bd += p('M200 330 L178 340 L188 488 L212 488 L222 340 Z', '#E8A33D', 4)
    bd += ln('M150 350 L240 470', O, 9) + ln('M150 350 L240 470', '#2B2B33', 4)
    bd += p('M224 444 Q224 434 234 434 L270 434 Q280 434 280 444 L280 476 Q280 486 270 486 L234 486 Q224 486 224 476 Z', '#2B2B33', 4)
    s += g('badan', bd)
    s += g('lengan-kiri', arm('kiri', True, (116, 452), SK))
    s += g('lengan-kanan', ln('M254 372 Q300 380 296 330', O, 9) + p('M270 292 L322 292 L322 356 L270 356 Z', '#FFFFFF', 5) + ln('M280 308 L312 308 M280 322 L312 322 M280 336 L302 336', '#9AA5B1', 4) + circ(292, 348, 13, SK, 5))
    hd = circ(HX, HY + 6, HR + 10, HIJ) + f'<circle cx="{HX}" cy="{HY + 6}" r="{HR + 7}" fill="url(#sd-kepala)"></circle>'
    hd += p('M200 312 Q120 330 118 400 Q200 380 282 400 Q280 330 200 312 Z', HIJ, 6)
    hd += circ(HX, HY + 16, 92, SK) + f'<circle cx="{HX}" cy="{HY + 16}" r="89" fill="url(#sd-kepala)"></circle>'
    hd += ln('M114 214 Q120 170 150 144', HIJS, 4)
    s += g('kepala', hd)
    s += g('wajah', f'<g transform="translate(200 238) scale(0.8) translate(-200 -230)">{face(kind)}</g>')
    return s

def oyen(kind='sok tahu'):
    OR, ORS, CR = '#F0913A', '#C96A1F', '#FFF1DE'
    s = shadow(110)
    bd = p('M200 360 Q284 360 288 470 Q290 560 200 566 Q110 560 112 470 Q116 360 200 360 Z', OR)
    bd += pn('M200 400 Q248 404 248 480 Q246 548 200 552 Q154 548 152 480 Q152 404 200 400 Z', CR)
    bd += ln('M120 444 L146 450 M116 480 L144 482', ORS, 6)
    s += g('ekor', ln('M276 520 Q356 520 344 432 Q340 404 360 392', O, 26) + ln('M276 520 Q356 520 344 432 Q340 404 360 392', OR, 15) + ln('M346 450 L334 454 M352 418 L340 420', ORS, 5))
    s += g('badan', bd)
    s += g('kaki', p('M146 548 Q140 580 162 584 Q186 584 186 556 Z', OR, 5) + p('M254 548 Q260 580 238 584 Q214 584 214 556 Z', OR, 5))
    hd = p('M104 136 L118 36 L178 106 Z', OR, 6) + p('M296 136 L282 36 L222 106 Z', OR, 6)
    hd += pn('M120 112 L126 66 L156 104 Z', '#F6B8A0') + pn('M280 112 L274 66 L244 104 Z', '#F6B8A0')
    hd += circ(200, 220, 120, OR) + '<circle cx="200" cy="220" r="117" fill="url(#sd-kepala)"></circle>'
    hd += ln('M178 104 L182 128 M200 100 L200 128 M222 104 L218 128', ORS, 7)
    hd += pn('M200 248 Q260 248 268 296 Q240 332 200 334 Q160 332 132 296 Q140 248 200 248 Z', CR)
    s += g('kepala', hd)
    k = {'sok tahu': 'skeptis', 'ngakak': 'ketawa', 'kesal': 'kesal', 'kaget': 'kaget', 'ngantuk': 'ngantuk', 'curiga': 'curiga'}.get(kind, kind)
    wj = face(k)
    wj += p('M188 262 L212 262 L200 276 Z', '#E86A7A', 3)
    wj += ln('M120 272 L76 264 M120 286 L78 292 M280 272 L324 264 M280 286 L322 292', O, 4)
    s += g('wajah', wj)
    s += g('aksesori', p('M126 328 Q200 358 274 328 L268 350 Q200 380 132 350 Z', '#C8423A', 5) + p('M196 352 L176 392 L214 378 Z', '#C8423A', 5))
    return s

SKINS = ['#F6DCC0', '#E3AE84', '#C98C62', '#9C6844']
def figuran(sk=0, top='#5A8F4E', bottom='#3E3A36', hat=None, kind='senyum', sarung=False):
    SK = SKINS[sk]
    s = shadow()
    s += g('kaki', legs('#3A2C24'))
    bd = p(BEAN, top) + f'<path d="{BEAN}" fill="url(#sd-badan)"></path>'
    if sarung:
        bd += p('M134 430 Q200 440 266 430 L268 492 Q200 500 132 492 Z', 'url(#sd-kotak)', 5)
    else:
        bd += p('M136 452 Q200 462 264 452 Q256 486 200 490 Q144 486 136 452 Z', bottom, 5)
    s += g('badan', bd)
    s += g('lengan-kiri', arm('kiri', True, skin=SK))
    s += g('lengan-kanan', arm('kanan', True, skin=SK))
    hd = head(SK)
    if hat == 'rambut':
        hd += p('M90 200 Q92 98 200 96 Q308 98 310 200 Q280 140 230 150 Q210 120 170 148 Q120 140 90 200 Z', '#2A1E18', 6)
    s += g('kepala', hd)
    s += g('wajah', face(kind))
    if hat == 'caping':
        s += g('topi', p('M54 164 L200 64 L346 164 Q200 186 54 164 Z', '#E1C27A', 6) + ln('M128 140 L200 92 L272 140', '#B8954F', 4))
    elif hat == 'hijab':
        s = s.replace(hd, circ(HX, HY + 6, HR + 10, '#D9667A') + circ(HX, HY + 16, 92, SK) + f'<circle cx="{HX}" cy="{HY + 16}" r="89" fill="url(#sd-kepala)"></circle>')
        s = s.replace(face(kind), f'<g transform="translate(200 238) scale(0.8) translate(-200 -230)">{face(kind)}</g>')
    elif hat == 'helm':
        s += g('topi', p('M96 186 Q96 86 200 84 Q304 86 304 186 Z', '#F4F2EC', 6) + p('M84 184 L316 184 L316 200 L84 200 Z', '#F4F2EC', 6) + ln('M200 86 L200 180', '#C9C4BE', 6))
    return s
