# Kepala & ekspresi v2: tiap tokoh punya bentuk kepala, mata, alis, mulut sendiri.
# Ekspresi mengubah kelopak, pupil, pipi, alis dan bentuk mulut (bukan tukar stiker).
O = '#2A211B'
_n = [0]
def uid(p):
    _n[0] += 1
    return f'{p}{_n[0]}'

def ln(d, c=O, w=6, extra=''):
    return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"{extra}></path>'
def pf(d, fill, sw=5, extra=''):
    return f'<path d="{d}" fill="{fill}" stroke="{O}" stroke-width="{sw}" stroke-linejoin="round" stroke-linecap="round"{extra}></path>'
def pn(d, fill, op=1):
    return f'<path d="{d}" fill="{fill}" opacity="{op}"></path>'

# ---------------- mata ----------------
def eye(cx, cy, rx, ry, skin, top=0.1, bot=0.0, ang=0, pdx=0, pdy=0, pr=None, iris=O, sclera=True, slit=None, outline=5, lidline=True):
    i = uid('mt')
    pr = pr if pr is not None else rx * 0.62
    s = f'<clipPath id="{i}"><ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}"></ellipse></clipPath>'
    s += f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{"#FFFFFF" if sclera else iris}"></ellipse>'
    s += f'<g clip-path="url(#{i})">'
    if sclera:
        s += f'<circle cx="{cx + pdx}" cy="{cy + pdy}" r="{pr}" fill="{iris}"></circle>'
        if iris != O:
            s += f'<circle cx="{cx + pdx}" cy="{cy + pdy}" r="{pr * 0.55}" fill="{O}"></circle>'
    if slit is not None:
        s += f'<ellipse cx="{cx + pdx}" cy="{cy + pdy}" rx="{slit}" ry="{ry * 0.8}" fill="{O}"></ellipse>'
    hl = pr if sclera else rx * 0.7
    s += f'<circle cx="{cx + pdx + hl * 0.38}" cy="{cy + pdy - hl * 0.42}" r="{max(2.5, hl * 0.32)}" fill="#FFFFFF"></circle>'
    s += f'<circle cx="{cx + pdx - hl * 0.3}" cy="{cy + pdy + hl * 0.35}" r="{max(1.5, hl * 0.13)}" fill="#FFFFFF" opacity="0.8"></circle>'
    if top > 0.01:
        ly = cy - ry + 2 * ry * top
        s += f'<g transform="rotate({ang} {cx} {cy})"><rect x="{cx - rx - 30}" y="{cy - ry - 60}" width="{2 * rx + 60}" height="{ly - (cy - ry - 60)}" fill="{skin}"></rect>'
        if lidline:
            s += ln(f'M{cx - rx - 30} {ly} L{cx + rx + 30} {ly}', O, outline)
        s += '</g>'
    if bot > 0.01:
        by = cy + ry - 2 * ry * bot
        s += pn(f'M{cx - rx - 10} {cy + ry + 30} L{cx - rx - 10} {by + ry * 0.3} Q{cx} {by - ry * 0.35} {cx + rx + 10} {by + ry * 0.3} L{cx + rx + 10} {cy + ry + 30} Z', skin)
        s += ln(f'M{cx - rx - 10} {by + ry * 0.3} Q{cx} {by - ry * 0.35} {cx + rx + 10} {by + ry * 0.3}', O, 3)
    s += '</g>'
    s += f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="none" stroke="{O}" stroke-width="{outline}"></ellipse>'
    return s

def arc_eye(cx, cy, w, up=True, th=7):
    h = w * 0.55
    if up:   # ^ tertawa
        return ln(f'M{cx - w / 2} {cy + h / 3} Q{cx} {cy - h} {cx + w / 2} {cy + h / 3}', O, th)
    return ln(f'M{cx - w / 2} {cy - h / 4} Q{cx} {cy + h * 0.7} {cx + w / 2} {cy - h / 4}', O, th)  # tidur

# ---------------- alis ----------------
def brow(cx, cy, w, ang=0, lift=0, arch=6, th=8, col=O, bushy=False):
    y = cy - lift
    if bushy:
        d = f'M{cx - w / 2} {y + 4} Q{cx} {y - arch - 10} {cx + w / 2} {y - 2} Q{cx + w / 2 + 2} {y + 6} {cx + w / 2 - 6} {y + 8} Q{cx} {y - arch + 2} {cx - w / 2 + 4} {y + 12} Z'
        return f'<g transform="rotate({ang} {cx} {y})"><path d="{d}" fill="{col}" stroke="{col}" stroke-width="3" stroke-linejoin="round"></path></g>'
    return f'<g transform="rotate({ang} {cx} {y})">' + ln(f'M{cx - w / 2} {y + 2} Q{cx} {y - arch} {cx + w / 2} {y + 2}', col, th) + '</g>'

# ---------------- mulut ----------------
def open_mouth(d, tongue_d=None, teeth_h=0, teeth_box=None, fill='#6E2018', tongue='#E8707A'):
    i = uid('ml')
    s = f'<clipPath id="{i}"><path d="{d}"></path></clipPath>'
    s += f'<path d="{d}" fill="{fill}"></path><g clip-path="url(#{i})">'
    if teeth_h and teeth_box:
        x0, y0, w = teeth_box
        s += f'<rect x="{x0}" y="{y0 - 20}" width="{w}" height="{20 + teeth_h}" fill="#FFFFFF"></rect>'
    if tongue_d:
        s += f'<path d="{tongue_d}" fill="{tongue}"></path>'
    s += '</g>' + f'<path d="{d}" fill="none" stroke="{O}" stroke-width="5" stroke-linejoin="round"></path>'
    return s

def mouth(kind, cx, cy, k=1.0):
    W = lambda v: v * k
    if kind == 'senyum':
        return ln(f'M{cx - W(26)} {cy - W(4)} Q{cx} {cy + W(20)} {cx + W(26)} {cy - W(4)}', O, 6) + ln(f'M{cx - W(30)} {cy - W(9)} Q{cx - W(28)} {cy - W(2)} {cx - W(24)} {cy}', O, 4) + ln(f'M{cx + W(30)} {cy - W(9)} Q{cx + W(28)} {cy - W(2)} {cx + W(24)} {cy}', O, 4)
    if kind == 'senyum-buka':
        d = f'M{cx - W(30)} {cy - W(6)} Q{cx} {cy + W(2)} {cx + W(30)} {cy - W(6)} Q{cx + W(24)} {cy + W(26)} {cx} {cy + W(28)} Q{cx - W(24)} {cy + W(26)} {cx - W(30)} {cy - W(6)} Z'
        return open_mouth(d, f'M{cx - W(18)} {cy + W(30)} Q{cx} {cy + W(10)} {cx + W(18)} {cy + W(30)} Z', W(9), (cx - W(32), cy - W(6), W(64)))
    if kind == 'ketawa':
        d = f'M{cx - W(40)} {cy - W(10)} Q{cx} {cy - W(2)} {cx + W(40)} {cy - W(10)} Q{cx + W(36)} {cy + W(44)} {cx} {cy + W(46)} Q{cx - W(36)} {cy + W(44)} {cx - W(40)} {cy - W(10)} Z'
        return open_mouth(d, f'M{cx - W(26)} {cy + W(48)} Q{cx - W(6)} {cy + W(16)} {cx + W(26)} {cy + W(48)} Z', W(11), (cx - W(42), cy - W(10), W(84)))
    if kind == 'o':
        d = f'M{cx} {cy - W(16)} Q{cx + W(17)} {cy - W(16)} {cx + W(16)} {cy + W(8)} Q{cx + W(14)} {cy + W(30)} {cx} {cy + W(30)} Q{cx - W(14)} {cy + W(30)} {cx - W(16)} {cy + W(8)} Q{cx - W(17)} {cy - W(16)} {cx} {cy - W(16)} Z'
        return open_mouth(d, f'M{cx - W(12)} {cy + W(32)} Q{cx} {cy + W(14)} {cx + W(12)} {cy + W(32)} Z')
    if kind == 'datar':
        return ln(f'M{cx - W(18)} {cy + W(4)} Q{cx} {cy + W(2)} {cx + W(18)} {cy + W(4)}', O, 6)
    if kind == 'cemberut':
        return ln(f'M{cx - W(22)} {cy + W(10)} Q{cx} {cy - W(6)} {cx + W(22)} {cy + W(10)}', O, 6)
    if kind == 'sedih':
        return ln(f'M{cx - W(24)} {cy + W(12)} Q{cx - W(14)} {cy - W(2)} {cx - W(4)} {cy + W(4)} Q{cx + W(8)} {cy - W(4)} {cx + W(24)} {cy + W(12)}', O, 6)
    if kind == 'manyun':  # mikir, bibir ke samping
        return ln(f'M{cx - W(4)} {cy + W(6)} Q{cx + W(10)} {cy} {cx + W(22)} {cy + W(2)}', O, 6) + ln(f'M{cx + W(22)} {cy - W(4)} L{cx + W(24)} {cy + W(8)}', O, 4)
    if kind == 'nyengir':  # senyum sebelah
        return ln(f'M{cx - W(20)} {cy + W(6)} Q{cx + W(4)} {cy + W(10)} {cx + W(22)} {cy - W(8)}', O, 6) + ln(f'M{cx + W(19)} {cy - W(13)} L{cx + W(26)} {cy - W(5)}', O, 4)
    if kind == 'gigit':  # kesal, gigi rapat
        d = f'M{cx - W(26)} {cy - W(4)} L{cx + W(26)} {cy - W(4)} Q{cx + W(30)} {cy + W(8)} {cx + W(24)} {cy + W(16)} L{cx - W(24)} {cy + W(16)} Q{cx - W(30)} {cy + W(8)} {cx - W(26)} {cy - W(4)} Z'
        return pf(d, '#FFFFFF', 5) + ln(f'M{cx - W(26)} {cy + W(6)} L{cx + W(26)} {cy + W(6)} M{cx - W(9)} {cy - W(4)} L{cx - W(9)} {cy + W(16)} M{cx + W(9)} {cy - W(4)} L{cx + W(9)} {cy + W(16)}', O, 3)
    if kind == 'nguap':
        d = f'M{cx} {cy - W(10)} Q{cx + W(14)} {cy - W(10)} {cx + W(14)} {cy + W(10)} Q{cx + W(12)} {cy + W(24)} {cx} {cy + W(24)} Q{cx - W(12)} {cy + W(24)} {cx - W(14)} {cy + W(10)} Q{cx - W(14)} {cy - W(10)} {cx} {cy - W(10)} Z'
        return open_mouth(d, f'M{cx - W(10)} {cy + W(26)} Q{cx} {cy + W(12)} {cx + W(10)} {cy + W(26)} Z')
    raise KeyError(kind)

# ---------------- efek ----------------
def fx(kind, x=322, y=132):
    if kind == 'keringat':
        return pf(f'M{x} {y} Q{x + 14} {y + 24} {x + 10} {y + 34} Q{x} {y + 44} {x - 8} {y + 34} Q{x - 10} {y + 22} {x} {y} Z', '#9ED8F5', 4) + pn(f'M{x - 2} {y + 26} Q{x - 2} {y + 34} {x + 4} {y + 36}', '#FFFFFF', 0.9)
    if kind == 'kejut':
        return ln(f'M{x - 230} {y - 30} L{x - 246} {y - 52} M{x - 200} {y - 52} L{x - 202} {y - 78} M{x - 10} {y - 30} L{x + 8} {y - 50} M{x - 40} {y - 52} L{x - 38} {y - 78}', O, 6)
    if kind == 'marah':
        c = '#E0473A'
        return f'<g transform="translate({x} {y})">' + ln('M-14 -4 Q-4 -4 -4 -14 M4 -14 Q4 -4 14 -4 M14 4 Q4 4 4 14 M-4 14 Q-4 4 -14 4', c, 6) + '</g>'
    if kind == 'pikir':
        return f'<circle cx="{x - 4}" cy="{y + 20}" r="6" fill="#FFFFFF" stroke="{O}" stroke-width="4"></circle><circle cx="{x + 10}" cy="{y - 2}" r="9" fill="#FFFFFF" stroke="{O}" stroke-width="4"></circle>' + pf(f'M{x + 6} {y - 26} Q{x + 4} {y - 50} {x + 30} {y - 52} Q{x + 50} {y - 66} {x + 66} {y - 48} Q{x + 86} {y - 44} {x + 78} {y - 24} Q{x + 70} {y - 6} {x + 44} {y - 12} Q{x + 14} {y - 6} {x + 6} {y - 26} Z', '#FFFFFF', 4) + f'<text x="{x + 42}" y="{y - 20}" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="30" text-anchor="middle" fill="{O}">?</text>'
    if kind == 'murung':
        return ln(f'M{x - 250} {y + 10} L{x - 250} {y + 40} M{x - 236} {y + 4} L{x - 236} {y + 44} M{x - 222} {y + 10} L{x - 222} {y + 40}', '#7C8AA8', 4)
    if kind == 'zz':
        return f'<g font-family="Plus Jakarta Sans, sans-serif" font-weight="800" fill="{O}"><text x="{x}" y="{y}" font-size="34">Z</text><text x="{x + 24}" y="{y - 26}" font-size="24">z</text></g>'
    return ''

# ---------------- definisi ekspresi manusia ----------------
# (atas_kiri, atas_kanan), (bawah), (sudut), pupil(dx,dy), skala pupil, alis(lift kiri, kanan, sudut), mulut, efek
EX = {
    'senyum':  dict(top=(0, 0), bot=(0.3, 0.3), ang=(0, 0), pd=(0, 1), ps=1.0, br=(4, 4, 0), m='senyum', fx=[], blush=0.55),
    'kaget':   dict(top=(0, 0), bot=(0, 0), ang=(0, 0), pd=(0, 0), ps=0.5, br=(20, 20, 0), m='o', fx=['keringat', 'kejut'], blush=0.25, big=1.18),
    'ketawa':  dict(arc=True, m='ketawa', br=(10, 10, 0), fx=[], blush=0.85),
    'mikir':   dict(top=(0.34, 0.34), bot=(0.1, 0.1), ang=(0, 0), pd=(6, -7), ps=0.9, br=(-2, 14, 0), m='manyun', fx=['pikir'], blush=0.35),
    'kesal':   dict(top=(0.42, 0.42), bot=(0.12, 0.12), ang=(16, -16), pd=(0, 2), ps=0.85, br=(-6, -6, 22), m='gigit', fx=['marah'], blush=0.0),
    'sedih':   dict(top=(0.32, 0.32), bot=(0.0, 0.0), ang=(-16, 16), pd=(0, 6), ps=1.1, br=(8, 8, -20), m='sedih', fx=['murung'], blush=0.2, tear=True),
    'serius':  dict(top=(0.42, 0.42), bot=(0.08, 0.08), ang=(4, -4), pd=(0, 0), ps=0.9, br=(-4, -4, 6), m='datar', fx=[], blush=0.15),
    'skeptis': dict(top=(0.46, 0.18), bot=(0.12, 0.0), ang=(6, 0), pd=(-5, 0), ps=0.9, br=(-6, 14, 0), m='nyengir', fx=[], blush=0.3),
    'ngantuk': dict(sleep=True, m='nguap', br=(0, 0, -6), fx=['zz'], blush=0.3),
    'kedip':   dict(blink=True, m='senyum', br=(4, 4, 0), fx=[], blush=0.55),
    'bicara':  dict(top=(0, 0), bot=(0.3, 0.3), ang=(0, 0), pd=(0, 1), ps=1.0, br=(6, 6, 0), m='senyum-buka', fx=[], blush=0.55),
}

def human_face(cfg, kind, simple=False):
    e = EX[kind]
    (lx, rx_), ey = cfg['ex'], cfg['ey']
    erx, ery = cfg['rx'], cfg['ry']
    sk = cfg['skin']
    s = ''
    # pipi
    if e['blush'] > 0 and cfg.get('blush', True):
        for x in (lx - erx * 0.9, rx_ + erx * 0.9):
            s += f'<ellipse cx="{x}" cy="{ey + ery + 16}" rx="{erx * 1.05}" ry="{erx * 0.55}" fill="#EE7A6E" opacity="{0.6 * e["blush"]:.2f}"></ellipse>'
    # mata
    if e.get('arc'):
        s += arc_eye(lx, ey + 4, erx * 2.2, True) + arc_eye(rx_, ey + 4, erx * 2.2, True)
        if not simple:
            s += ln(f'M{lx - erx * 1.4} {ey + ery + 4} L{lx - erx * 1.9} {ey + ery + 12} M{rx_ + erx * 1.4} {ey + ery + 4} L{rx_ + erx * 1.9} {ey + ery + 12}', O, 3)
    elif e.get('blink'):
        s += arc_eye(lx, ey, erx * 2.2, False, 6) + arc_eye(rx_, ey, erx * 2.2, False, 6)
    elif e.get('sleep'):
        for x in (lx, rx_):
            s += eye(x, ey, erx, ery * 0.9, sk, 0.7, 0.05, 0, 0, 5, None, cfg.get('iris', O), not simple)
    else:
        b = e.get('big', 1)
        for j, x in enumerate((lx, rx_)):
            t = 0 if kind == 'kaget' else min(1, e['top'][j] + cfg.get('base_top', 0))
            pr = (erx * 0.62 if not simple else erx * 0.9) * e['ps']
            s += eye(x, ey, erx * b, ery * b, sk, t, e['bot'][j], e['ang'][j], e['pd'][0], e['pd'][1], pr if not simple else None, cfg.get('iris', O), not simple)
        if cfg.get('lashes'):
            s += ln(f'M{lx - erx} {ey - ery * 0.4} L{lx - erx - 9} {ey - ery * 0.8} M{rx_ + erx} {ey - ery * 0.4} L{rx_ + erx + 9} {ey - ery * 0.8}', O, 4)
    if e.get('tear'):
        s += pf(f'M{rx_ + erx * 0.6} {ey + ery} Q{rx_ + erx * 0.6 + 8} {ey + ery + 18} {rx_ + erx * 0.6} {ey + ery + 24} Q{rx_ + erx * 0.6 - 8} {ey + ery + 18} {rx_ + erx * 0.6} {ey + ery} Z', '#9ED8F5', 3)
    # kacamata
    if cfg.get('glasses'):
        for x in (lx, rx_):
            s += f'<circle cx="{x}" cy="{ey}" r="{erx + 14}" fill="#DDEFF7" fill-opacity="0.18" stroke="#6B4A2E" stroke-width="5"></circle>' + ln(f'M{x - erx * 0.4} {ey - erx - 4} L{x - erx * 0.9} {ey - erx * 0.2}', '#FFFFFF', 3)
        s += ln(f'M{lx + erx + 14} {ey - 2} Q200 {ey - 12} {rx_ - erx - 14} {ey - 2}', '#6B4A2E', 5)
    # alis
    bl, brr, ba = e['br']
    bw, by_, bth = cfg['bw'], cfg['by'], cfg['bth']
    s += brow(lx, by_, bw, ba, bl, 6, bth, cfg.get('bcol', O), cfg.get('bushy', False))
    s += brow(rx_, by_, bw, -ba, brr, 6, bth, cfg.get('bcol', O), cfg.get('bushy', False))
    # mulut
    mk = cfg.get('mscale', 1)
    s += mouth(e['m'], 200, cfg['my'], mk)
    # kumis
    if cfg.get('kumis'):
        lift = {'senyum': -4, 'ketawa': -10, 'kaget': -6, 'sedih': 4, 'kesal': 2}.get(kind, 0)
        y = cfg['my'] - 14 + lift
        s += pf(f'M200 {y - 6} Q222 {y - 18} 244 {y - 4} Q254 {y + 6} 248 {y + 12} Q232 {y + 2} 200 {y + 6} Q168 {y + 2} 152 {y + 12} Q146 {y + 6} 156 {y - 4} Q178 {y - 18} 200 {y - 6} Z', '#2A1E18', 4)
    # keriput
    if cfg.get('keriput'):
        s += ln(f'M{lx - erx - 18} {ey + 4} L{lx - erx - 28} {ey} M{lx - erx - 18} {ey + 12} L{lx - erx - 28} {ey + 14} M{rx_ + erx + 18} {ey + 4} L{rx_ + erx + 28} {ey} M{rx_ + erx + 18} {ey + 12} L{rx_ + erx + 28} {ey + 14}', '#9C6E4E', 3)
        s += ln(f'M158 {cfg["my"] - 18} Q150 {cfg["my"]} 160 {cfg["my"] + 14} M242 {cfg["my"] - 18} Q250 {cfg["my"]} 240 {cfg["my"] + 14}', '#9C6E4E', 3)
    for f in e['fx']:
        s += fx(f, *cfg.get('fxpos', (322, 132)))
    return s

# ---------------- konfigurasi wajah tokoh ----------------
FACE = {
    'ulik':  dict(ex=(162, 238), ey=226, rx=18, ry=22, iris='#4A2C18', base_top=0.0, bw=42, by=180, bth=9, bcol='#2A1E18', my=278, skin='#C88A5E', fxpos=(326, 150)),
    'ratmi': dict(ex=(162, 238), ey=222, rx=12, ry=13, iris='#3A2A22', base_top=0.22, bw=34, by=184, bth=6, bcol='#9C958E', my=280, skin='#E9C7A2', glasses=True, keriput=True, mscale=0.9, fxpos=(326, 140)),
    'darto': dict(ex=(160, 240), ey=214, rx=14, ry=15, iris='#2A1A12', base_top=0.18, bw=50, by=178, bth=10, bcol='#1E1612', bushy=True, my=290, skin='#A9714B', kumis=True, blush=False, fxpos=(330, 130)),
    'tika':  dict(ex=(168, 232), ey=236, rx=15, ry=19, iris='#5A3420', base_top=0.04, bw=30, by=200, bth=6, bcol='#3A2418', my=284, skin='#E3AE84', lashes=True, mscale=0.85, fxpos=(330, 150)),
}

# ---------------- bentuk kepala ----------------
def head_ulik(sk='#C88A5E'):
    s = f'<circle cx="84" cy="230" r="17" fill="{sk}" stroke="{O}" stroke-width="5"></circle><circle cx="316" cy="230" r="17" fill="{sk}" stroke="{O}" stroke-width="5"></circle>'
    s += ln('M80 222 Q88 230 82 238 M320 222 Q312 230 318 238', '#8E5A36', 3)
    d = 'M200 98 Q306 98 312 204 Q316 296 236 322 Q200 330 164 322 Q84 296 88 204 Q94 98 200 98 Z'
    s += pf(d, sk, 6) + f'<path d="{d}" fill="url(#sd-kepala)"></path>'
    s += pn('M120 290 Q160 324 200 326 Q240 324 280 290 Q250 316 200 318 Q150 316 120 290 Z', '#7A4A2A', 0.18)
    s += pf('M98 200 Q94 148 132 146 L272 146 Q308 148 302 200 Q290 178 274 196 Q262 168 240 188 Q222 162 200 186 Q180 162 162 188 Q140 168 128 196 Q112 176 98 200 Z', '#2A1E18', 5)
    s += pf('M200 300 Q206 296 210 302', '#C88A5E', 0)
    s += ln('M196 258 Q204 262 208 256', '#8E5A36', 4)
    return s

def head_ratmi(sk='#E9C7A2'):
    s = f'<circle cx="200" cy="100" r="44" fill="#C9C4BE" stroke="{O}" stroke-width="6"></circle>' + ln('M168 96 Q200 76 232 96 M176 112 Q200 98 224 112', '#A39C94', 4)
    s += f'<rect x="190" y="56" width="20" height="10" rx="4" fill="#C8A040" stroke="{O}" stroke-width="3"></rect>'
    d = 'M200 104 Q300 104 306 206 Q312 284 268 314 Q236 332 200 332 Q164 332 132 314 Q88 284 94 206 Q100 104 200 104 Z'
    s += pf(d, sk, 6) + f'<path d="{d}" fill="url(#sd-kepala)"></path>'
    s += pf('M90 216 Q86 108 200 104 Q314 108 310 216 Q300 166 270 150 Q240 176 200 150 Q160 176 130 150 Q100 166 90 216 Z', '#D6D1CB', 6)
    s += ln('M150 144 Q160 160 176 158 M224 158 Q240 160 250 144', '#A39C94', 3)
    s += ln('M196 252 Q204 258 210 250', '#B48A66', 4)
    return s

def head_darto(sk='#A9714B'):
    s = f'<circle cx="86" cy="220" r="17" fill="{sk}" stroke="{O}" stroke-width="5"></circle><circle cx="314" cy="220" r="17" fill="{sk}" stroke="{O}" stroke-width="5"></circle>'
    d = 'M200 100 Q296 100 304 186 Q310 262 290 300 Q258 336 200 338 Q142 336 110 300 Q90 262 96 186 Q104 100 200 100 Z'
    s += pf(d, sk, 6) + f'<path d="{d}" fill="url(#sd-kepala)"></path>'
    s += ln('M146 318 Q200 336 254 318', '#6E4228', 3)
    s += pf('M186 230 Q200 222 214 230 Q220 252 200 256 Q180 252 186 230 Z', '#9A6240', 0)
    s += ln('M190 250 Q200 258 212 250', '#6E4228', 4)
    s += ln('M104 186 Q110 200 108 214 M296 186 Q290 200 292 214', '#5A3A28', 4)
    return s

def head_tika(sk='#E3AE84', hij='#7FB08C', hijs='#5E8E6C'):
    s = f'<circle cx="200" cy="222" r="126" fill="{hij}" stroke="{O}" stroke-width="6"></circle><circle cx="200" cy="222" r="123" fill="url(#sd-kepala)"></circle>'
    s += pf('M200 310 Q112 330 108 404 Q200 384 292 404 Q288 330 200 310 Z', hij, 6) + ln('M140 360 Q200 344 260 360', hijs, 3)
    d = 'M200 142 Q286 142 288 232 Q288 300 240 326 Q200 342 160 326 Q112 300 112 232 Q114 142 200 142 Z'
    s += pf(d, sk, 6) + f'<path d="{d}" fill="url(#sd-kepala)"></path>'
    s += pf('M112 220 Q110 150 200 146 Q290 150 288 220 Q270 176 200 170 Q130 176 112 220 Z', hijs, 5)
    s += ln('M110 200 Q120 150 160 130', hijs, 4) + f'<circle cx="276" cy="320" r="6" fill="#E8A33D" stroke="{O}" stroke-width="3"></circle>'
    s += ln('M196 262 Q204 266 208 260', '#B07A50', 3)
    return s

# ---------------- Si Oyen: wajah kucing sungguhan ----------------
OR, ORS, CR, NOSE = '#F0913A', '#C96A1F', '#FFF1DE', '#E8707A'
CAT = {
    # telinga (sudut), mata (atas,bawah,sudut,dx,dy), pupil (lebar celah; None=bulat besar), alis bulu, mulut, kumis (turun), efek
    'sok tahu': dict(ear=0, top=(0.42, 0.42), bot=(0.1, 0.1), ang=(-8, 8), pd=(4, 2), slit=6, brow='angkat', m='seringai', wk=-4, fx=[]),
    'kaget':    dict(ear=10, top=(0, 0), bot=(0, 0), ang=(0, 0), pd=(0, 0), slit=None, brow=None, m='buka', wk=-10, fx=['keringat', 'kejut'], big=1.15, puff=True),
    'ngakak':   dict(ear=-8, arc=True, m='ngakak', wk=-8, fx=[]),
    'ngantuk':  dict(ear=-20, top=(0.72, 0.72), bot=(0.05, 0.05), ang=(-6, 6), pd=(0, 6), slit=3, brow=None, m='w', wk=14, fx=['zz']),
    'curiga':   dict(ear=-18, top=(0.56, 0.56), bot=(0.26, 0.26), ang=(10, -10), pd=(8, 0), slit=3, brow='turun', m='datar', wk=0, fx=[]),
    'kesal':    dict(ear=-30, top=(0.4, 0.4), bot=(0.14, 0.14), ang=(22, -22), pd=(0, 0), slit=2.5, brow='marah', m='desis', wk=-6, fx=['marah']),
}

def cat_ear(side, ang):
    if side == 'L':
        piv = (130, 150)
        outer = 'M100 170 L108 48 Q118 44 124 52 L180 118 Z'
        inner = 'M116 150 L120 74 L162 120 Z'
        a = ang
    else:
        piv = (270, 150)
        outer = 'M300 170 L292 48 Q282 44 276 52 L220 118 Z'
        inner = 'M284 150 L280 74 L238 120 Z'
        a = -ang
    return f'<g transform="rotate({a} {piv[0]} {piv[1]})">' + pf(outer, OR, 6) + pn(inner, '#F6B8A0') + ln('M124 96 L126 120' if side == 'L' else 'M276 96 L274 120', '#FFFFFF', 3) + '</g>'

def oyen_head(kind='sok tahu'):
    c = CAT[kind]
    s = ''
    s += cat_ear('L', c['ear']) + cat_ear('R', c['ear'])
    puff = c.get('puff')
    # kepala lebar dengan jambul pipi
    if puff:
        d = 'M200 110 Q290 108 316 176 L342 182 L326 204 L350 222 L326 238 L344 262 L310 266 Q286 324 200 330 Q114 324 90 266 L56 262 L74 238 L50 222 L74 204 L58 182 L84 176 Q110 108 200 110 Z'
    else:
        d = 'M200 110 Q292 110 314 190 Q326 222 342 234 Q318 240 312 252 Q330 268 306 272 Q280 324 200 328 Q120 324 94 272 Q70 268 88 252 Q82 240 58 234 Q74 222 86 190 Q108 110 200 110 Z'
    s += pf(d, OR, 6) + f'<path d="{d}" fill="url(#sd-kepala)"></path>'
    s += ln('M180 116 L184 144 M200 112 L200 146 M220 116 L216 144', ORS, 7)
    s += ln('M92 210 L118 214 M90 230 L114 230 M308 210 L282 214 M310 230 L286 230', ORS, 6)
    # moncong
    s += pf('M200 252 Q232 240 246 262 Q256 288 230 296 Q214 298 200 288 Q186 298 170 296 Q144 288 154 262 Q168 240 200 252 Z', CR, 0)
    s += pn('M168 298 Q200 316 232 298 Q222 314 200 316 Q178 314 168 298 Z', CR)
    # mata kucing (almond besar)
    big = c.get('big', 1)
    if c.get('arc'):
        s += ln('M132 230 Q156 202 180 230', O, 8) + ln('M220 230 Q244 202 268 230', O, 8)
        s += ln('M128 240 L118 248 M272 240 L282 248', O, 3)
    else:
        for j, x in enumerate((156, 244)):
            s += eye(x, 222, 26 * big, 24 * big, OR, c['top'][j], c['bot'][j], c['ang'][j], c['pd'][0], c['pd'][1], None, '#C9D84A', False, c['slit'] or 13, 5)
    # alis bulu
    b = c.get('brow')
    if b == 'marah':
        s += ln('M134 186 L176 200 M266 186 L224 200', ORS, 8)
    elif b == 'turun':
        s += ln('M134 194 L176 196 M224 192 L266 186', ORS, 7)
    elif b == 'angkat':
        s += ln('M136 186 Q156 176 176 186 M224 180 Q244 168 264 178', ORS, 7)
    # hidung & mulut
    s += pf('M188 252 Q200 246 212 252 Q210 262 200 266 Q190 262 188 252 Z', NOSE, 4)
    m = c['m']
    if m in ('w', 'seringai', 'datar'):
        s += ln('M200 266 L200 274', O, 4)
        if m == 'w':
            s += ln('M200 274 Q190 286 178 278 M200 274 Q210 286 222 278', O, 5)
        elif m == 'seringai':
            s += ln('M200 274 Q190 284 180 278 M200 274 Q214 284 230 268', O, 5) + ln('M228 262 L234 274', O, 3)
        else:
            s += ln('M182 282 L218 280', O, 5)
    elif m == 'buka':
        s += ln('M200 266 L200 272', O, 4) + open_mouth('M200 272 Q218 272 216 292 Q212 308 200 308 Q188 308 184 292 Q182 272 200 272 Z', 'M190 310 Q200 294 210 310 Z')
    elif m == 'ngakak':
        s += ln('M200 266 L200 270', O, 4) + open_mouth('M168 272 Q200 280 232 272 Q230 312 200 316 Q170 312 168 272 Z', 'M180 318 Q200 290 220 318 Z')
        s += pf('M176 274 L182 288 L188 276 Z', '#FFFFFF', 3) + pf('M224 274 L218 288 L212 276 Z', '#FFFFFF', 3)
    elif m == 'desis':
        s += ln('M200 266 L200 270', O, 4) + open_mouth('M174 274 Q200 268 226 274 Q222 300 200 302 Q178 300 174 274 Z', 'M188 304 Q200 292 212 304 Z')
        s += pf('M180 275 L185 292 L190 275 Z', '#FFFFFF', 3) + pf('M220 275 L215 292 L210 275 Z', '#FFFFFF', 3)
    # bintik kumis & kumis
    for x in (176, 186, 214, 224):
        s += f'<circle cx="{x}" cy="{276 if x in (176, 224) else 284}" r="2.2" fill="{ORS}"></circle>'
    w = c['wk']
    s += ln(f'M152 268 Q110 {256 + w} 72 {252 + w * 1.6} M150 280 Q110 {280 + w * 0.6} 70 {288 + w} M248 268 Q290 {256 + w} 328 {252 + w * 1.6} M250 280 Q290 {280 + w * 0.6} 330 {288 + w}', O, 3.5)
    for f in c['fx']:
        s += fx(f, 340, 150)
    return s

# ---------------- Kang Ulik: topi yang membungkus kepala ----------------
def hat_ulik():
    HAT, HATD, BAND = '#C79A5E', '#9C7340', '#6F4F2B'
    s = ''
    # bayangan topi di dahi
    s += pn('M100 176 Q200 206 300 176 L300 196 Q200 222 100 196 Z', '#3A2416', 0.25)
    # pinggiran belakang (terlihat di atas, di balik mahkota)
    s += pf('M64 166 Q70 132 200 128 Q330 132 336 166 Q330 196 200 202 Q70 196 64 166 Z', HATD, 6)
    # mahkota
    s += pf('M112 162 Q108 86 200 80 Q292 86 288 162 Q200 178 112 162 Z', HAT, 6)
    s += pn('M244 92 Q284 104 286 158 Q270 164 256 166 Q262 120 244 92 Z', '#000', 0.12)
    s += pn('M140 100 Q160 88 186 86 Q160 102 152 130 Z', '#FFFFFF', 0.25)
    # pita
    s += pf('M112 140 Q200 156 288 140 L288 160 Q200 178 112 160 Z', BAND, 5)
    # pinggiran depan (menutupi dahi)
    s += pf('M64 166 Q90 196 200 202 Q310 196 336 166 Q340 186 316 198 Q200 228 84 198 Q60 186 64 166 Z', HAT, 6)
    s += ln('M84 184 Q200 214 316 184', HATD, 3, ' stroke-dasharray="6 6"')
    # pensil terselip di pita
    s += ln('M262 152 L296 92', '#E9C14A', 10) + ln('M262 152 L296 92', O, 2) + pf('M292 98 L304 78 L306 96 Z', '#F2D3A0', 3)
    return s

def head_ulik2(sk='#C88A5E'):
    s = f'<circle cx="84" cy="236" r="17" fill="{sk}" stroke="{O}" stroke-width="5"></circle><circle cx="316" cy="236" r="17" fill="{sk}" stroke="{O}" stroke-width="5"></circle>'
    s += ln('M80 228 Q88 236 82 244 M320 228 Q312 236 318 244', '#8E5A36', 3)
    d = 'M200 104 Q308 104 312 210 Q314 298 236 324 Q200 332 164 324 Q86 298 88 210 Q92 104 200 104 Z'
    s += pf(d, sk, 6) + f'<path d="{d}" fill="url(#sd-kepala)"></path>'
    s += pn('M120 292 Q160 326 200 328 Q240 326 280 292 Q250 318 200 320 Q150 318 120 292 Z', '#7A4A2A', 0.18)
    # rambut keriting keluar dari bawah topi (samping & poni)
    s += pf('M90 196 Q86 168 104 168 L296 168 Q314 168 310 196 Q300 212 288 204 Q278 222 262 208 Q248 222 236 206 Q222 220 210 206 Q196 220 184 206 Q170 220 158 206 Q144 222 132 206 Q118 220 108 204 Q96 214 90 196 Z', '#2A1E18', 5)
    s += pf('M92 196 Q84 232 96 254 Q104 236 108 214 Z', '#2A1E18', 4) + pf('M308 196 Q316 232 304 254 Q296 236 292 214 Z', '#2A1E18', 4)
    s += ln('M196 262 Q204 266 208 260', '#8E5A36', 4)
    return s

FACE['ulik'] = dict(FACE['ulik'], ey=236, by=200, my=286, fxpos=(330, 160))

# ---------------- Si Oyen imut (kepala besar, badan bulat pendek) ----------------
CAT['kedip'] = dict(ear=0, blink=True, m='w', wk=-4, fx=[])
CAT['bicara'] = dict(ear=0, top=(0, 0), bot=(0.18, 0.18), ang=(0, 0), pd=(0, 2), slit=16, brow=None, m='buka', wk=-4, fx=[])
CAT['senang'] = dict(ear=0, top=(0, 0), bot=(0.18, 0.18), ang=(0, 0), pd=(0, 2), slit=16, brow=None, m='w', wk=-4, fx=[])

def oyen_cute(kind='senang'):
    c = CAT[kind]
    s = '<g transform="translate(0 112)">'
    s += '<ellipse cx="200" cy="486" rx="114" ry="12" fill="#000" opacity="0.16"></ellipse>'
    tail = 'M282 446 Q346 450 344 402 Q342 374 318 370'
    s += '<g id="ekor">' + ln(tail, O, 30) + ln(tail, OR, 19) + ln('M332 378 Q326 370 318 370', ORS, 19) + '</g>'
    body = 'M200 316 Q292 316 296 400 Q298 470 240 476 L160 476 Q102 470 104 400 Q108 316 200 316 Z'
    s += '<g id="badan">' + pf(body, OR, 6) + f'<path d="{body}" fill="url(#sd-badan)"></path>'
    s += pn('M200 350 Q240 352 242 412 Q242 464 200 468 Q158 464 158 412 Q160 352 200 350 Z', CR)
    s += ln('M112 396 L134 402 M112 420 L132 422 M288 396 L266 402 M288 420 L268 422', ORS, 6)
    s += pf('M116 440 Q112 476 150 478 Q158 462 150 444 Z', OR, 5) + pf('M284 440 Q288 476 250 478 Q242 462 250 444 Z', OR, 5)
    s += '</g>'
    s += '<g id="kaki">' + pf('M148 460 Q146 486 174 486 Q194 484 192 464 Z', OR, 5) + pf('M252 460 Q254 486 226 486 Q206 484 208 464 Z', OR, 5)
    s += ln('M162 476 L162 484 M177 476 L177 484 M238 476 L238 484 M223 476 L223 484', O, 3) + '</g>'
    # kepala
    def ear(side, ang):
        if side == 'L':
            piv, outer, inner, a = (130, 168), 'M100 196 L108 92 Q114 80 126 88 L182 140 Z', 'M116 170 L120 108 L160 142 Z', ang
        else:
            piv, outer, inner, a = (270, 168), 'M300 196 L292 92 Q286 80 274 88 L218 140 Z', 'M284 170 L280 108 L240 142 Z', -ang
        return f'<g transform="rotate({a} {piv[0]} {piv[1]})">' + pf(outer, OR, 6) + pn(inner, '#F6B8A0') + '</g>'
    hd = ear('L', c['ear']) + ear('R', c['ear'])
    if c.get('puff'):
        d = 'M200 116 Q296 116 318 192 L340 200 L324 218 L344 236 L322 248 L334 268 L306 270 Q290 326 200 330 Q110 326 94 270 L66 268 L78 248 L56 236 L76 218 L60 200 L82 192 Q104 116 200 116 Z'
    else:
        d = 'M200 116 Q300 116 318 200 Q324 224 336 238 Q320 246 314 258 Q302 324 200 330 Q98 324 86 258 Q80 246 64 238 Q76 224 82 200 Q100 116 200 116 Z'
    hd += pf(d, OR, 6) + f'<path d="{d}" fill="url(#sd-kepala)"></path>'
    hd += ln('M186 126 L188 146 M200 122 L200 148 M214 126 L212 146', ORS, 6)
    s += f'<g id="kepala">{hd}</g>'
    # wajah
    f = ''
    f += '<ellipse cx="118" cy="270" rx="20" ry="11" fill="#F08A7E" opacity="0.55"></ellipse><ellipse cx="282" cy="270" rx="20" ry="11" fill="#F08A7E" opacity="0.55"></ellipse>'
    if c.get('arc'):
        f += ln('M122 232 Q150 200 178 232', O, 8) + ln('M222 232 Q250 200 278 232', O, 8)
    elif c.get('blink'):
        f += ln('M122 222 Q150 244 178 222', O, 7) + ln('M222 222 Q250 244 278 222', O, 7)
    else:
        big = c.get('big', 1)
        for j, x in enumerate((150, 250)):
            f += eye(x, 226, 30 * big, 31 * big, OR, c['top'][j], c['bot'][j], c['ang'][j], c['pd'][0], c['pd'][1], None, '#B9CE3E', False, c['slit'] or 16, 5)
    b = c.get('brow')
    if b == 'marah': f += ln('M120 182 L170 198 M280 182 L230 198', ORS, 8)
    elif b == 'turun': f += ln('M122 192 L170 194 M230 190 L278 184', ORS, 7)
    elif b == 'angkat': f += ln('M124 182 Q148 172 172 182 M228 176 Q252 164 276 174', ORS, 7)
    # moncong kecil
    f += f'<circle cx="187" cy="280" r="15" fill="{CR}"></circle><circle cx="213" cy="280" r="15" fill="{CR}"></circle>'
    f += pf('M190 262 Q200 257 210 262 Q208 271 200 274 Q192 271 190 262 Z', NOSE, 4)
    m = c['m']
    if m in ('w', 'seringai', 'datar'):
        f += ln('M200 274 L200 280', O, 4)
        if m == 'w': f += ln('M200 280 Q192 292 182 284 M200 280 Q208 292 218 284', O, 5)
        elif m == 'seringai': f += ln('M200 280 Q192 290 184 284 M200 280 Q212 290 226 276', O, 5)
        else: f += ln('M186 288 L214 286', O, 5)
    elif m == 'buka':
        f += ln('M200 274 L200 278', O, 4) + open_mouth('M200 278 Q215 278 214 294 Q211 308 200 308 Q189 308 186 294 Q185 278 200 278 Z', 'M191 310 Q200 296 209 310 Z')
    elif m == 'ngakak':
        f += ln('M200 274 L200 278', O, 4) + open_mouth('M174 280 Q200 286 226 280 Q224 312 200 316 Q176 312 174 280 Z', 'M184 318 Q200 294 216 318 Z')
        f += pf('M180 282 L185 294 L190 283 Z', '#FFFFFF', 3) + pf('M220 282 L215 294 L210 283 Z', '#FFFFFF', 3)
    elif m == 'desis':
        f += ln('M200 274 L200 278', O, 4) + open_mouth('M178 282 Q200 276 222 282 Q219 304 200 306 Q181 304 178 282 Z', 'M190 308 Q200 298 210 308 Z')
        f += pf('M183 283 L187 296 L191 283 Z', '#FFFFFF', 3) + pf('M217 283 L213 296 L209 283 Z', '#FFFFFF', 3)
    w = c['wk']
    f += ln(f'M168 278 Q128 {268 + w} 92 {264 + w * 1.5} M168 290 Q130 {292 + w * 0.6} 94 {300 + w} M232 278 Q272 {268 + w} 308 {264 + w * 1.5} M232 290 Q270 {292 + w * 0.6} 306 {300 + w}', O, 3.5)
    for e in c['fx']:
        f += fx(e, 340, 160)
    s += f'<g id="wajah">{f}</g>'
    s += '<g id="aksesori">' + pf('M128 316 Q200 346 272 316 L266 336 Q200 366 134 336 Z', '#C8423A', 5) + pf('M196 340 L180 374 L214 360 Z', '#C8423A', 5) + '</g>'
    s += '</g>'
    return s
