# Modular extras in the cast's outlined style.
import sys
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ulik import O, p, pn, ln, limb
FG_DEFS = '''<defs>
<pattern id="fg-sarung" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#2B3F63"></rect><rect width="10" height="20" fill="#3D5A8A"></rect><rect width="20" height="10" fill="#3D5A8A" opacity="0.6"></rect><path d="M15 0 L15 20" stroke="#C9473B" stroke-width="1.5"></path></pattern>
<pattern id="fg-daster" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="#3E8E6B"></rect><circle cx="9" cy="9" r="3" fill="#F2D27A"></circle><circle cx="0" cy="0" r="1.8" fill="#BFE3CF"></circle><circle cx="18" cy="18" r="1.8" fill="#BFE3CF"></circle><circle cx="18" cy="0" r="1.8" fill="#BFE3CF"></circle><circle cx="0" cy="18" r="1.8" fill="#BFE3CF"></circle></pattern>
</defs>'''
SKINS = ['#D29A6C', '#C98B5E', '#B57E57', '#A9714B']
HEAD = 'M200 130 Q280 130 282 208 Q282 266 228 280 Q200 286 172 280 Q118 266 118 208 Q120 130 200 130 Z'
def sl(d, color, w=28):
    return ln(d, O, w + 9) + ln(d, color, w)
def hand_l(sk): return p('M126 438 Q142 432 148 444 Q150 458 136 462 Q124 460 122 450 Z', sk, 4)
def hand_r(sk): return p('M274 438 Q258 432 252 444 Q250 458 264 462 Q276 460 278 450 Z', sk, 4)
def feet(sk, kind, color):
    s = ''
    if kind == 'sandal':
        for m in (1, -1):
            x = lambda v: 200 + m * (v - 200)
            s += p(f'M{x(156)} 596 Q{x(156)} 586 {x(172)} 586 L{x(192)} 588 Q{x(198)} 594 {x(196)} 604 L{x(156)} 604 Z', sk, 4)
            s += p(f'M{x(150)} 602 L{x(200)} 602 L{x(200)} 610 Q{x(200)} 616 {x(194)} 616 L{x(156)} 616 Q{x(150)} 616 {x(150)} 610 Z', color, 3.5)
            s += ln(f'M{x(166)} 590 L{x(176)} 600 L{x(186)} 590', color, 3.5)
    else:
        for m in (1, -1):
            x = lambda v: 200 + m * (v - 200)
            s += p(f'M{x(148)} 604 Q{x(148)} 588 {x(166)} 588 L{x(198)} 590 L{x(198)} 610 L{x(148)} 610 Z', color, 4.5)
            s += p(f'M{x(146)} 608 L{x(200)} 608 L{x(200)} 614 Q{x(200)} 618 {x(194)} 618 L{x(152)} 618 Q{x(146)} 618 {x(146)} 614 Z', '#E9DCC6', 3.5)
    return s
def legs(sk, kind, color):
    if kind == 'celana':
        return p('M152 448 L150 596 L196 596 L200 448 Z', color) + p('M200 448 L204 596 L250 596 L248 448 Z', color) + pn('M234 450 L248 450 L250 596 L238 596 Z', '#000', 0.18)
    if kind == 'gulung':
        return (p('M156 520 L158 598 L190 598 L194 520 Z', sk) + p('M244 520 L242 598 L210 598 L206 520 Z', sk)
                + p('M152 448 L152 540 L198 540 L200 448 Z', color) + p('M200 448 L202 540 L248 540 L248 448 Z', color)
                + f'<rect x="150" y="528" width="50" height="16" rx="5" fill="{color}" stroke="{O}" stroke-width="4"></rect><rect x="200" y="528" width="50" height="16" rx="5" fill="{color}" stroke="{O}" stroke-width="4"></rect>')
    if kind == 'pendek':
        return (p('M156 516 L158 598 L190 598 L194 516 Z', sk) + p('M244 516 L242 598 L210 598 L206 516 Z', sk)
                + p('M150 448 L146 522 L198 522 L200 448 Z', color) + p('M200 448 L202 522 L254 522 L250 448 Z', color))
    if kind == 'sarung':
        return p('M146 446 L138 602 L262 602 L254 446 Z', 'url(#fg-sarung)') + ln('M214 450 L222 600', '#1C2B48', 3) + pn('M238 450 L254 446 L262 602 L246 602 Z', '#000', 0.18)
    if kind == 'daster':
        return p('M166 556 L168 598 L192 598 L194 556 Z', sk) + p('M234 556 L232 598 L208 598 L206 556 Z', sk)
    return ''
def torso(sk, kind, color):
    if kind == 'daster':
        s = p('M146 300 Q154 288 174 286 L226 286 Q246 288 254 300 L268 562 L132 562 Z', 'url(#fg-daster)')
        s += pn('M236 292 Q250 296 254 302 L268 562 L250 562 Z', '#000', 0.18)
        return s
    s = p('M146 300 Q154 288 174 286 L226 286 Q246 288 254 300 L262 452 L138 452 Z', color)
    s += pn('M236 290 Q250 294 254 302 L262 452 L246 452 Z', '#000', 0.15)
    if kind == 'koko':
        s += ln('M200 292 L200 380', '#C9C2B2', 3) + ''.join(f'<circle cx="200" cy="{y}" r="2.6" fill="#C9C2B2"></circle>' for y in (310, 334, 358))
    if kind == 'jaket':
        s += ln('M200 290 L200 450', O, 3) + f'<rect x="196" y="300" width="8" height="12" rx="2" fill="#C0C4CA" stroke="{O}" stroke-width="2"></rect>'
        s += p('M150 380 L176 380 L176 404 L150 404 Z', '#000', 0) if False else ''
    return s
def arms(sk, kind, color):
    s = ''
    long = kind in ('koko', 'jaket')
    for d, sd, hand in (('M146 306 Q128 350 132 400 Q134 424 138 440', 'M148 302 Q140 314 136 328', hand_l), ('M254 306 Q272 350 268 400 Q266 424 262 440', 'M252 302 Q260 314 264 328', hand_r)):
        if long:
            s += limb(d, color, 24)
        else:
            s += limb(d, sk, 22) + sl(sd, 'url(#fg-daster)' if kind == 'daster' else color)
        s += hand(sk)
    if kind == 'daster':
        s = ''
        for d, sd, hand in (('M146 306 Q128 350 132 400 Q134 424 138 440', 'M148 302 Q140 314 136 328', hand_l), ('M254 306 Q272 350 268 400 Q266 424 262 440', 'M252 302 Q260 314 264 328', hand_r)):
            s += limb(d, sk, 22) + sl(sd, '#3E8E6B') + hand(sk)
    return s
def head(sk, hair='pendek', hat=None, face='senyum', hair_color='#241A14'):
    s = ''
    if hat == 'kerudung':
        s += p('M110 222 Q106 132 200 128 Q294 132 290 222 Q294 276 268 308 Q236 332 200 334 Q164 332 132 308 Q106 276 110 222 Z', '#D9705A', 5)
        s += ln('M134 290 Q200 330 266 290', '#B4553F', 3)
        s += p('M200 160 Q246 160 248 214 Q248 266 200 278 Q152 266 152 214 Q154 160 200 160 Z', sk, 4)
        s += p('M154 196 Q156 162 200 160 Q244 162 246 196 Q232 178 200 176 Q168 178 154 196 Z', '#B4553F', 3)
    else:
        s += p('M122 196 Q106 194 106 212 Q106 230 124 230 Z', sk, 4) + p('M278 196 Q294 194 294 212 Q294 230 276 230 Z', sk, 4)
        s += p(HEAD, sk, 5) + pn('M252 150 Q282 170 282 208 Q282 266 228 280 Q216 283 204 284 Q252 264 262 216 Q268 180 252 150 Z', '#000', 0.13)
        if hair == 'pendek':
            s += p('M120 202 Q114 126 200 124 Q286 126 280 202 Q270 166 240 160 Q220 172 200 162 Q178 172 160 160 Q130 166 120 202 Z', hair_color, 4)
        elif hair == 'jabrik':
            s += p('M118 206 Q110 142 150 128 L158 104 L176 124 L192 98 L206 122 L224 100 L234 126 L256 110 L254 134 Q290 150 282 206 Q270 168 200 166 Q130 168 118 206 Z', hair_color, 4)
        if hat == 'caping':
            s += p('M78 178 L200 90 L322 178 Q200 198 78 178 Z', '#D9B26A', 5) + ln('M140 136 L148 184 M200 92 L200 190 M260 136 L252 184', '#B28C48', 2.5)
        elif hat == 'peci':
            s += p('M128 162 L132 110 Q200 96 268 110 L272 162 Q200 152 128 162 Z', '#1C1A1A', 5) + ln('M138 114 Q200 102 262 114', '#3E3939', 3.5)
        elif hat == 'helm':
            s += p('M112 200 Q112 118 200 114 Q288 118 288 200 Q200 188 112 200 Z', '#E58A2E', 5) + ln('M128 150 Q200 128 272 150', '#F4B169', 4) + ln('M120 202 Q130 252 166 272 M280 202 Q270 252 234 272', O, 3)
        elif hat == 'topi':
            s += p('M124 182 Q124 120 200 118 Q276 120 276 182 Z', '#4E7D5B', 5) + p('M136 180 Q200 160 264 180 Q272 196 256 198 Q200 186 144 198 Q128 196 136 180 Z', '#3B6347', 4)
    ey = 218
    s += ln(f'M164 {ey-18} L182 {ey-20} M218 {ey-20} L236 {ey-18}', '#2A1A12' if hair_color == '#241A14' else '#8C857C', 4.5)
    for cx in (174, 226):
        if face == 'senyum':
            s += f'<ellipse cx="{cx}" cy="{ey}" rx="6.5" ry="8.5" fill="{O}"></ellipse><circle cx="{cx+2}" cy="{ey-3}" r="2.2" fill="#FFFFFF"></circle>'
        else:
            s += ln(f'M{cx-8} {ey+2} Q{cx} {ey-6} {cx+8} {ey+2}', O, 4)
    s += ln(f'M200 {ey+8} Q206 {ey+18} 199 {ey+22}', O, 3.5)
    s += f'<ellipse cx="160" cy="{ey+26}" rx="10" ry="5.5" fill="#E8836B" opacity="0.4"></ellipse><ellipse cx="240" cy="{ey+26}" rx="10" ry="5.5" fill="#E8836B" opacity="0.4"></ellipse>'
    if face == 'ketawa':
        s += p(f'M184 {ey+32} Q200 {ey+52} 216 {ey+32} Z', '#8C2F2A', 3.5)
    else:
        s += ln(f'M186 {ey+34} Q200 {ey+44} 214 {ey+34}', O, 4)
    return s
def extra(kind, sk):
    if kind == 'cangkul':
        return ln('M268 334 L282 588', O, 11) + ln('M268 334 L282 588', '#8A5A30', 6) + p('M264 584 L306 578 L310 604 L268 610 Z', '#9AA3AD', 4) + hand_r(sk)
    if kind == 'celemek':
        return p('M164 330 L236 330 L244 522 L156 522 Z', '#F4F1EA', 4) + p('M180 440 L220 440 L220 472 L180 472 Z', '#E7E1D4', 3) + ln('M164 334 L150 360 M236 334 L250 360', '#E7E1D4', 4)
    if kind == 'handuk':
        return p('M158 288 Q200 306 242 288 L248 364 L232 366 L228 304 Q200 318 172 304 L168 366 L152 364 Z', '#F4F1EA', 4) + ln('M154 350 L168 350 M232 350 L246 350', '#C9473B', 3)
    return ''
def figuran(sk, top, top_c, bottom, bottom_c, foot, foot_c, hair='pendek', hat=None, extra_k=None, face='senyum', hair_color='#241A14'):
    s = '<ellipse cx="200" cy="622" rx="96" ry="12" fill="#000" opacity="0.14"></ellipse>'
    s += legs(sk, bottom, bottom_c) + feet(sk, foot, foot_c)
    s += torso(sk, top, top_c)
    s += p('M186 270 L214 270 L214 292 Q200 298 186 292 Z', sk, 4)
    if extra_k in ('celemek', 'handuk'):
        s += extra(extra_k, sk)
    s += arms(sk, top, top_c)
    if extra_k == 'cangkul':
        s += extra('cangkul', sk)
    s += head(sk, hair, hat, face, hair_color)
    return s
