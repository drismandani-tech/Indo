# Generates the detailed Kang Ulik sheets (front, side, back, expressions).
O = '#2A211B'
C = dict(SKIN='#C98B5E', SKIN_S='#A86E46', SKIN_L='#E2AC80', HAIR='#241A14', HAIR_L='#4A3628',
  HAT='#CDB78A', HAT_S='#AE9867', BAND='#8F7A4E', STITCH='#F2E6C4',
  VEST='#1E8C86', VEST_S='#166C67', VEST_L='#3AA8A0', TEE='#F3EFE6', TEE_S='#D9D2C3',
  BP='#E3A43A', BP_S='#C4862A', STRAP='#9E6A1F', BUCK='#3A3A3A',
  PANTS='#8B6B4A', PANTS_S='#6F5338', PANTS_L='#A3825E', SHOE='#3B2F27', SOLE='#E9DCC6',
  NB='#B5452F', PAGES='#F7F1E1', PENCIL='#F2C43D', WOOD='#EBCB9F', IRIS='#4A2E1E')
def p(d, fill, sw=5, extra=''):
    return f'<path d="{d}" fill="{fill}" stroke="{O}" stroke-width="{sw}" stroke-linejoin="round" stroke-linecap="round"{extra}></path>'
def pn(d, fill, op=None):
    o = f' opacity="{op}"' if op is not None else ''
    return f'<path d="{d}" fill="{fill}"{o}></path>'
def ln(d, color=O, w=3, extra=''):
    return f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"{extra}></path>'
def limb(d, fill, w=22):
    return ln(d, O, w + 9) + ln(d, fill, w)
def shaded(d, fill, shades, sw=5):
    return pn(d, fill) + shades + f'<path d="{d}" fill="none" stroke="{O}" stroke-width="{sw}" stroke-linejoin="round"></path>'

HEAD = 'M200 106 Q292 106 292 194 Q292 280 200 284 Q108 280 108 194 Q108 106 200 106 Z'
def pencil(transform):
    return (f'<g transform="{transform}">'
      f'<rect x="280" y="170" width="52" height="11" fill="{C["PENCIL"]}" stroke="{O}" stroke-width="3"></rect>'
      + ln('M282 175.5 L330 175.5', '#D9A92C', 2)
      + p('M332 170 L346 175.5 L332 181 Z', C['WOOD'], 3) + p('M341 173.6 L346 175.5 L341 177.4 Z', O, 1)
      + f'<rect x="270" y="170" width="10" height="11" fill="#B9BEC4" stroke="{O}" stroke-width="3"></rect>'
      + f'<rect x="261" y="170" width="10" height="11" rx="3" fill="#E8878A" stroke="{O}" stroke-width="3"></rect></g>')
def hat(pin_x=250):
    s = shaded('M116 134 Q118 54 200 50 Q282 54 284 134 Z', C['HAT'],
        pn('M236 56 Q282 62 284 134 L248 134 Q252 92 236 56 Z', C['HAT_S'], 0.8)
        + ln('M200 53 L200 112 M158 62 Q150 90 152 112 M242 62 Q250 90 248 112', C['HAT_S'], 2.5)
        + ln('M126 100 Q200 84 274 100', C['STITCH'], 2, ' stroke-dasharray="4 4"'))
    s += p('M117 116 Q200 104 283 116 L284 134 L116 134 Z', C['BAND'], 3.5)
    s += f'<circle cx="{pin_x}" cy="124" r="7" fill="{C["VEST"]}" stroke="{O}" stroke-width="2.5"></circle><circle cx="{pin_x}" cy="124" r="2.5" fill="#FFFFFF"></circle>'
    s += shaded('M82 140 Q200 106 318 140 Q326 156 306 160 Q200 134 94 160 Q74 156 82 140 Z', C['HAT'],
        pn('M88 152 Q200 124 312 152 Q314 158 306 160 Q200 134 94 160 Q86 158 88 152 Z', C['HAT_S'])
        + ln('M96 146 Q200 118 304 146', C['STITCH'], 2, ' stroke-dasharray="4 4"'))
    return s

def face(kind):
    H, sk = C['HAIR'], C['SKIN']
    brow = {'senyum': 'M148 182 Q164 172 182 178 M218 178 Q236 172 252 182',
            'kaget': 'M148 170 Q164 158 182 166 M218 166 Q236 158 252 170',
            'mikir': 'M150 182 Q166 178 182 182 M218 174 Q236 162 252 170',
            'heran': 'M148 172 Q164 162 182 170 M218 186 L252 182',
            'ketawa': 'M148 176 Q164 166 182 172 M218 172 Q236 166 252 176',
            'serius': 'M150 178 L182 188 M218 188 L250 178'}[kind]
    s = ln(brow, H, 7 if kind == 'serius' else 6.5)
    def eye(cx, look=(2, 2), big=False, lid=True):
        rx, ry = (15, 18) if big else (13, 15)
        ir = 6 if big else 9
        e = f'<ellipse cx="{cx}" cy="204" rx="{rx}" ry="{ry}" fill="#FFFFFF" stroke="{O}" stroke-width="3"></ellipse>'
        e += f'<circle cx="{cx+look[0]}" cy="{204+look[1]}" r="{ir}" fill="{C["IRIS"]}"></circle><circle cx="{cx+look[0]}" cy="{204+look[1]}" r="{ir/2}" fill="#120C08"></circle>'
        e += f'<circle cx="{cx+look[0]+3}" cy="{204+look[1]-5}" r="3" fill="#FFFFFF"></circle><circle cx="{cx+look[0]-3}" cy="{204+look[1]+4}" r="1.4" fill="#FFFFFF"></circle>'
        if lid:
            e += ln(f'M{cx-14} 198 Q{cx} 186 {cx+14} 196', O, 4.5)
        return e
    if kind == 'senyum':
        s += eye(166) + eye(234)
    elif kind == 'kaget':
        s += eye(166, (0, 0), True, False) + eye(234, (0, 0), True, False)
    elif kind == 'mikir':
        s += eye(166, (5, -6)) + eye(234, (5, -6))
    elif kind == 'heran':
        s += eye(166) + eye(234, (1, 4)) + pn('M219 186 L250 186 L250 204 L219 204 Z', sk) + ln('M220 204 L249 204', O, 4.5)
    elif kind == 'ketawa':
        s += ln('M150 210 Q166 192 182 210 M218 210 Q234 192 250 210', O, 5.5)
    elif kind == 'serius':
        s += eye(166, (1, 3)) + eye(234, (-1, 3)) + pn('M152 186 L181 186 L181 198 L152 198 Z', sk) + pn('M219 186 L248 186 L248 198 L219 198 Z', sk) + ln('M152 198 L180 198 M220 198 L248 198', O, 4.5)
    s += ln('M200 212 Q212 228 202 234 Q196 236 190 232', O, 4)
    s += f'<ellipse cx="204" cy="231" rx="6" ry="3" fill="{C["SKIN_S"]}" opacity="0.6"></ellipse>'
    blush = 0.6 if kind == 'ketawa' else 0.4
    s += f'<ellipse cx="140" cy="234" rx="14" ry="7" fill="#E8836B" opacity="{blush}"></ellipse><ellipse cx="260" cy="234" rx="14" ry="7" fill="#E8836B" opacity="{blush}"></ellipse>'
    if kind == 'senyum':
        s += p('M172 246 Q200 274 228 246 Q200 254 172 246 Z', '#8C2F2A', 3.5) + pn('M178 248 Q200 256 222 248 L220 253 Q200 259 180 253 Z', '#FFFFFF') + '<ellipse cx="200" cy="263" rx="11" ry="4.5" fill="#D9645F"></ellipse>'
    elif kind == 'kaget':
        s += f'<ellipse cx="200" cy="258" rx="12" ry="16" fill="#8C2F2A" stroke="{O}" stroke-width="3.5"></ellipse><ellipse cx="200" cy="267" rx="7" ry="4" fill="#D9645F"></ellipse>'
        s += p('M322 176 Q330 190 322 196 Q314 190 322 176 Z', '#7FC3E8', 2.5)
    elif kind == 'mikir':
        s += ln('M182 258 Q196 250 220 254', O, 4.5)
        s += f'<circle cx="326" cy="100" r="6" fill="#FFFFFF" stroke="{O}" stroke-width="3"></circle><circle cx="344" cy="76" r="9" fill="#FFFFFF" stroke="{O}" stroke-width="3"></circle>'
    elif kind == 'heran':
        s += ln('M178 256 Q188 248 200 256 Q212 264 222 256', O, 4.5)
    elif kind == 'ketawa':
        s += p('M164 240 Q200 294 236 240 Z', '#8C2F2A', 3.5) + pn('M170 242 L230 242 L226 250 L174 250 Z', '#FFFFFF') + '<ellipse cx="200" cy="270" rx="14" ry="6" fill="#D9645F"></ellipse>'
    elif kind == 'serius':
        s += ln('M184 256 L216 256', O, 4.5)
    s += ln('M192 276 Q200 279 208 276', C['SKIN_S'], 2.5)
    return s

def head_front(kind='senyum'):
    s = p('M112 184 Q94 182 94 202 Q94 222 114 222 Z', C['SKIN'], 4) + ln('M106 194 Q100 202 106 212', C['SKIN_S'], 3)
    s += pencil('rotate(-32 298 176)')
    s += p('M288 184 Q306 182 306 202 Q306 222 286 222 Z', C['SKIN'], 4) + ln('M294 194 Q300 202 294 212', C['SKIN_S'], 3)
    s += shaded(HEAD, C['SKIN'],
        pn('M262 130 Q292 150 292 194 Q292 280 200 284 Q258 268 268 210 Q274 170 262 130 Z', C['SKIN_S'], 0.5)
        + '<ellipse cx="146" cy="214" rx="14" ry="8" fill="#E2AC80" opacity="0.55"></ellipse>'
        + pn('M110 150 Q200 134 290 150 L291 172 Q200 156 109 172 Z', C['SKIN_S'], 0.5))
    s += p('M112 150 Q114 172 128 166 Q134 180 148 170 Q156 182 170 172 Q178 184 192 174 Q200 186 212 174 Q222 184 232 172 Q244 182 252 170 Q264 180 272 166 Q286 172 288 150 Z', C['HAIR'], 3.5)
    s += p('M108 166 Q104 190 112 206 L118 204 Q116 186 120 168 Z', C['HAIR'], 3) + p('M292 166 Q296 190 288 206 L282 204 Q284 186 280 168 Z', C['HAIR'], 3)
    s += ln('M150 166 Q156 160 162 166 M206 168 Q212 162 218 168 M246 164 Q252 158 258 164', C['HAIR_L'], 2.5)
    s += hat()
    s += face(kind)
    return s

def legs_front(back=False):
    s = p('M160 436 L156 586 Q156 596 166 596 L194 596 Q200 596 200 588 L202 436 Z', C['PANTS'])
    s += p('M202 436 L204 588 Q204 596 212 596 L238 596 Q246 596 246 586 L242 436 Z', C['PANTS'])
    s += pn('M190 440 L194 588 L198 588 L200 440 Z', C['PANTS_S']) + pn('M232 440 L236 588 L242 586 L240 440 Z', C['PANTS_S'])
    if back:
        s += p('M160 452 L192 452 L192 480 Q176 488 160 480 Z', C['PANTS_S'], 3) + p('M212 452 L244 452 L244 480 Q228 488 212 480 Z', C['PANTS_S'], 3)
    else:
        s += p('M150 486 L182 486 L182 524 Q182 528 178 528 L154 528 Q150 528 150 524 Z', C['PANTS_S'], 3.5) + p('M148 484 L184 484 L184 496 Q166 502 148 496 Z', C['PANTS_L'], 3.5) + f'<circle cx="166" cy="493" r="2.5" fill="{O}"></circle>'
        s += p('M222 486 L254 486 L254 524 Q254 528 250 528 L226 528 Q222 528 222 524 Z', C['PANTS_S'], 3.5) + p('M220 484 L256 484 L256 496 Q238 502 220 496 Z', C['PANTS_L'], 3.5) + f'<circle cx="238" cy="493" r="2.5" fill="{O}"></circle>'
    s += ln('M166 548 Q176 553 186 548 M218 548 Q228 553 238 548', O, 2.5)
    s += f'<rect x="153" y="568" width="50" height="18" rx="5" fill="{C["PANTS_L"]}" stroke="{O}" stroke-width="4"></rect><rect x="201" y="568" width="48" height="18" rx="5" fill="{C["PANTS_L"]}" stroke="{O}" stroke-width="4"></rect>'
    s += p('M146 606 Q144 586 166 584 L196 584 Q204 586 204 600 L204 610 L146 610 Z', C['SHOE'], 4.5)
    s += p('M144 608 L206 608 L206 616 Q206 622 200 622 L150 622 Q144 622 144 616 Z', C['SOLE'], 4)
    s += p('M258 606 Q260 586 238 584 L208 584 Q200 586 200 600 L200 610 L258 610 Z', C['SHOE'], 4.5)
    s += p('M260 608 L198 608 L198 616 Q198 622 204 622 L254 622 Q260 622 260 616 Z', C['SOLE'], 4)
    if not back:
        s += ln('M166 592 L184 594 M168 600 L186 601 M238 592 L220 594 M236 600 L218 601', C['SOLE'], 2.5)
    s += ln('M196 588 L200 604 M208 588 L204 604', C['BP'], 4)
    return s

def torso_front():
    s = p('M140 300 Q148 286 172 282 L228 282 Q252 286 260 300 L268 432 Q268 446 254 446 L146 446 Q132 446 132 432 Z', C['TEE'])
    s += shaded('M142 298 Q150 284 172 282 L186 282 L190 448 L146 448 Q132 448 132 434 Z', C['VEST'],
        pn('M150 292 Q156 288 162 286 L150 440 L140 438 Z', C['VEST_L'], 0.5))
    s += shaded('M258 298 Q250 284 228 282 L214 282 L210 448 L254 448 Q268 448 268 434 Z', C['VEST'],
        pn('M242 288 Q254 292 258 300 L266 434 Q266 446 254 448 L246 448 Z', C['VEST_S']))
    s += ln('M181 290 L185 440 M219 290 L215 440 M140 441 L184 441 M216 441 L260 441', '#9FD8D2', 2, ' stroke-dasharray="5 4"')
    s += p('M172 282 L188 282 L182 310 L164 296 Z', C['VEST_L'], 3.5) + p('M228 282 L212 282 L218 310 L236 296 Z', C['VEST_L'], 3.5)
    for x in (142, 230):
        s += p(f'M{x} 318 L{x+28} 318 L{x+28} 346 L{x} 346 Z', C['VEST_S'], 3) + p(f'M{x-2} 314 L{x+30} 314 L{x+30} 326 Q{x+14} 332 {x-2} 326 Z', C['VEST_L'], 3) + f'<circle cx="{x+14}" cy="323" r="2.5" fill="{O}"></circle>'
    s += f'<circle cx="244" cy="336" r="8" fill="{C["BP"]}" stroke="{O}" stroke-width="2.5"></circle>' + ln('M241.5 333.5 m-3 0 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0', O, 1.8) + ln('M244 336 L248 340', O, 2.2)
    for x in (138, 226):
        s += p(f'M{x} 382 L{x+36} 382 L{x+36} 424 Q{x+36} 428 {x+32} 428 L{x+4} 428 Q{x} 428 {x} 424 Z', C['VEST_S'], 3) + p(f'M{x-2} 378 L{x+38} 378 L{x+38} 390 Q{x+18} 396 {x-2} 390 Z', C['VEST_L'], 3)
    s += p('M172 284 L186 284 L188 404 L176 404 Z', C['STRAP'], 3.5) + p('M228 284 L214 284 L212 404 L224 404 Z', C['STRAP'], 3.5)
    s += f'<rect x="173" y="382" width="16" height="7" fill="{C["BUCK"]}"></rect><rect x="211" y="382" width="16" height="7" fill="{C["BUCK"]}"></rect>'
    s += p('M186 348 L214 348 L214 356 L186 356 Z', C['STRAP'], 3) + p('M193 343 L207 343 L207 361 L193 361 Z', C['BUCK'], 2.5)
    s += p('M184 262 L216 262 L216 290 Q200 296 184 290 Z', C['SKIN'], 4) + pn('M186 266 Q200 278 214 266 L214 276 Q200 284 186 276 Z', C['SKIN_S'], 0.7)
    s += ln('M182 287 Q200 298 218 287', C['TEE_S'], 4)
    return s

def backpack_front():
    s = p('M118 300 Q118 290 140 288 L260 288 Q282 290 282 300 L286 446 Q286 458 270 458 L130 458 Q114 458 114 446 Z', C['BP'])
    s += p('M104 380 Q104 370 116 370 L122 370 L122 440 L116 440 Q104 440 104 428 Z', C['BP_S'], 4)
    s += p('M296 380 Q296 370 284 370 L278 370 L278 440 L284 440 Q296 440 296 428 Z', C['BP_S'], 4)
    return s

def sleeve(d, w=30):
    return ln(d, O, w + 9) + ln(d, C['TEE'], w)

def left_arm_notebook():
    s = limb('M130 318 Q114 360 120 396 Q122 422 130 446', C['SKIN'])
    s += ln('M114 394 Q120 398 126 394', C['SKIN_S'], 2.5)
    s += sleeve('M138 306 Q130 318 126 332')
    s += (f'<g transform="rotate(-6 124 472)"><rect x="102" y="440" width="44" height="64" rx="4" fill="{C["NB"]}" stroke="{O}" stroke-width="4"></rect>'
          f'<rect x="104" y="498" width="40" height="4" fill="{C["PAGES"]}"></rect><rect x="112" y="440" width="5" height="64" fill="{O}"></rect>'
          f'<rect x="122" y="480" width="18" height="10" rx="1" fill="{C["PAGES"]}" opacity="0.85"></rect></g>')
    s += p('M122 440 Q138 434 146 446 Q148 460 134 464 Q122 462 120 452 Z', C['SKIN'], 4)
    return s

def right_arm_point():
    s = limb('M266 308 Q300 330 316 334 Q328 316 328 276', C['SKIN'])
    s += ln('M312 328 Q318 336 324 330', C['SKIN_S'], 2.5)
    s += sleeve('M262 302 Q276 312 288 320')
    s += p('M316 278 Q308 256 316 240 Q326 228 340 236 Q350 246 344 266 Q340 280 328 282 Z', C['SKIN'], 4)
    return s

def right_arm_down():
    s = limb('M270 318 Q286 360 280 396 Q276 422 270 444', C['SKIN'])
    s += ln('M274 394 Q280 398 286 394', C['SKIN_S'], 2.5)
    s += sleeve('M262 306 Q270 318 274 332')
    s += p('M278 438 Q262 432 256 444 Q254 458 268 462 Q280 460 282 450 Z', C['SKIN'], 4)
    return s

def front(pose='tunjuk', kind='senyum'):
    s = '<ellipse cx="200" cy="622" rx="118" ry="14" fill="#000" opacity="0.14"></ellipse>'
    s += backpack_front() + legs_front() + torso_front()
    s += left_arm_notebook()
    s += right_arm_point() if pose == 'tunjuk' else right_arm_down()
    s += head_front(kind)
    return s

def side():
    s = '<ellipse cx="200" cy="622" rx="104" ry="12" fill="#000" opacity="0.14"></ellipse>'
    s += p('M96 300 Q92 290 112 288 L154 290 L160 450 Q160 462 146 462 L112 462 Q94 462 94 446 Z', C['BP'])
    s += ln('M118 289 Q126 270 142 287', O, 10) + ln('M118 289 Q126 270 142 287', C['STRAP'], 5)
    s += p('M90 370 Q88 362 98 362 L120 362 L122 440 L100 440 Q90 440 90 430 Z', C['BP_S'], 3.5)
    s += p('M176 436 L172 590 L206 590 L212 436 Z', C['PANTS_S'])
    s += p('M168 604 Q168 588 184 586 L210 588 Q228 592 232 608 L232 616 L168 616 Z', '#2C231D', 4)
    s += p('M184 436 L184 588 Q184 596 192 596 L214 596 Q222 596 222 588 L226 436 Z', C['PANTS'])
    s += p('M188 482 L218 482 L218 524 L188 524 Z', C['PANTS_S'], 3.5) + p('M186 478 L220 478 L220 490 Q203 496 186 490 Z', C['PANTS_L'], 3.5)
    s += f'<rect x="182" y="568" width="44" height="18" rx="5" fill="{C["PANTS_L"]}" stroke="{O}" stroke-width="4"></rect>'
    s += p('M176 604 Q176 586 194 584 L222 586 Q246 590 250 606 L250 612 L176 612 Z', C['SHOE'], 4.5)
    s += p('M174 610 L252 610 L252 618 Q252 624 246 624 L180 624 Q174 624 174 618 Z', C['SOLE'], 4)
    s += ln('M222 592 L238 596 M226 600 L242 602', C['SOLE'], 2.5)
    s += p('M152 300 Q160 284 186 282 L214 284 Q238 290 242 318 L248 432 Q248 446 234 446 L166 446 Q152 446 152 432 Z', C['TEE'])
    s += shaded('M150 300 Q158 284 184 282 L206 284 Q214 300 216 330 L228 448 L166 448 Q150 448 150 434 Z', C['VEST'],
        pn('M150 300 Q156 290 164 286 L160 440 L152 440 Z', C['VEST_S'], 0.8))
    s += ln('M222 330 L232 440', '#9FD8D2', 2, ' stroke-dasharray="5 4"')
    s += p('M168 380 L204 380 L204 422 L168 422 Z', C['VEST_S'], 3) + p('M166 376 L206 376 L206 388 Q186 394 166 388 Z', C['VEST_L'], 3)
    s += p('M156 290 Q190 280 214 296 L222 400 L210 402 L202 304 Q184 296 160 302 Z', C['STRAP'], 3.5)
    s += p('M186 262 L212 262 L214 290 L188 292 Z', C['SKIN'], 4)
    s += limb('M196 306 Q196 352 204 390 Q210 420 214 444', C['SKIN'])
    s += sleeve('M196 300 Q198 314 200 328')
    s += p('M206 440 Q220 436 226 448 Q228 462 216 466 Q204 466 204 454 Z', C['SKIN'], 4)
    HS = 'M132 194 Q130 106 212 104 Q276 106 284 168 Q286 180 294 190 Q304 202 294 210 Q290 214 286 216 Q292 226 284 232 Q290 242 280 254 Q268 280 226 286 Q196 290 176 272 Q160 262 148 242 Q132 222 132 194 Z'
    s += shaded(HS, C['SKIN'], pn('M150 220 Q160 262 190 278 Q210 286 228 285 Q198 272 184 248 Q172 226 172 200 Z', C['SKIN_S'], 0.45)
        + pn('M150 150 Q214 136 290 152 L292 170 Q214 156 148 170 Z', C['SKIN_S'], 0.5))
    s += p('M134 150 L214 150 Q206 160 210 172 Q200 178 206 190 Q196 198 202 210 Q192 218 196 232 Q184 238 186 252 Q178 268 168 264 Q152 254 144 236 Q132 214 133 194 Q132 168 134 150 Z', C['HAIR'], 3.5)
    s += ln('M150 172 Q158 164 166 172 M172 190 Q180 182 188 190 M146 206 Q154 198 162 206 M164 226 Q172 218 180 226 M150 240 Q158 232 166 240 M176 248 Q182 242 188 248', C['HAIR_L'], 2.5)
    s += p('M206 150 Q212 166 226 160 Q234 172 246 162 Q256 172 266 160 Q276 166 280 152 Z', C['HAIR'], 3.5)
    s += p('M206 168 Q212 186 208 198 L200 198 Q202 182 196 168 Z', C['HAIR'], 3)
    s += pencil('translate(-104 0) rotate(-32 298 176)')
    s += p('M186 186 Q206 182 208 204 Q208 224 188 222 Q192 204 186 186 Z', C['SKIN'], 4) + ln('M196 194 Q202 204 196 214', C['SKIN_S'], 3)
    s += '<g transform="translate(0 8) rotate(5 214 136)">'
    s += shaded('M138 136 Q140 54 210 50 Q276 54 282 136 Z', C['HAT'], pn('M240 56 Q278 62 282 136 L250 136 Q254 92 240 56 Z', C['HAT_S'], 0.8) + ln('M134 100 Q210 84 276 100', C['STITCH'], 2, ' stroke-dasharray="4 4"'))
    s += p('M139 118 Q210 108 281 118 L282 136 L138 136 Z', C['BAND'], 3.5)
    s += shaded('M106 140 Q210 118 316 140 Q324 152 306 154 Q210 134 116 152 Q98 152 106 140 Z', C['HAT'], pn('M110 148 Q210 128 312 148 Q314 152 306 154 Q210 134 116 152 Q108 152 110 148 Z', C['HAT_S']) + ln('M118 144 Q210 124 304 144', C['STITCH'], 2, ' stroke-dasharray="4 4"'))
    s += '</g>'
    s += ln('M244 182 Q260 174 276 180', C['HAIR'], 6)
    s += p('M250 196 Q262 188 274 197 Q264 211 250 205 Z', '#FFFFFF', 3)
    s += f'<circle cx="266" cy="200" r="6" fill="{C["IRIS"]}"></circle><circle cx="266" cy="200" r="3" fill="#120C08"></circle><circle cx="268" cy="197" r="2" fill="#FFFFFF"></circle>'
    s += ln('M248 194 Q262 184 276 195', O, 4.5)
    s += ln('M292 212 Q290 217 285 215', O, 3)
    s += ln('M270 240 Q280 248 288 238', O, 4)
    s += '<ellipse cx="250" cy="234" rx="12" ry="6" fill="#E8836B" opacity="0.4"></ellipse>'
    return f'<g transform="translate(400 0) scale(-1 1)">{s}</g>'

def back():
    s = '<ellipse cx="200" cy="622" rx="118" ry="14" fill="#000" opacity="0.14"></ellipse>'
    s += legs_front(back=True)
    s += p('M140 300 Q148 286 172 282 L228 282 Q252 286 260 300 L268 434 Q268 448 254 448 L146 448 Q132 448 132 434 Z', C['VEST'])
    s += pn('M244 290 Q256 294 260 302 L266 434 Q266 446 254 448 L248 448 Z', C['VEST_S'])
    s += f'<g transform="rotate(-8 286 462)"><rect x="264" y="432" width="44" height="60" rx="4" fill="{C["NB"]}" stroke="{O}" stroke-width="4"></rect></g>'
    s += limb('M130 318 Q114 360 120 396 Q122 422 128 444', C['SKIN']) + sleeve('M138 306 Q130 318 126 332')
    s += p('M118 440 Q134 434 142 446 Q146 462 134 468 Q120 470 116 458 Z', C['SKIN'], 4)
    s += limb('M270 318 Q286 360 280 396 Q276 422 272 444', C['SKIN']) + sleeve('M262 306 Q270 318 274 332')
    s += p('M282 440 Q266 434 258 446 Q254 462 266 468 Q280 470 284 458 Z', C['SKIN'], 4)
    s += ln('M176 283 Q200 256 224 283', O, 12) + ln('M176 283 Q200 256 224 283', C['STRAP'], 6)
    s += shaded('M124 296 Q124 284 146 282 L254 282 Q276 284 276 296 L280 456 Q280 470 262 470 L138 470 Q120 470 120 456 Z', C['BP'],
        pn('M246 284 Q274 286 276 298 L280 456 Q280 468 264 470 L252 470 Z', C['BP_S'], 0.7))
    s += f'<rect x="158" y="298" width="11" height="70" fill="{C["STRAP"]}" stroke="{O}" stroke-width="3"></rect><rect x="231" y="298" width="11" height="70" fill="{C["STRAP"]}" stroke="{O}" stroke-width="3"></rect>'
    s += f'<rect x="156" y="350" width="15" height="9" fill="{C["BUCK"]}"></rect><rect x="229" y="350" width="15" height="9" fill="{C["BUCK"]}"></rect>'
    s += p('M144 380 Q144 370 156 370 L244 370 Q256 370 256 380 L256 444 Q256 454 244 454 L156 454 Q144 454 144 444 Z', C['BP_S'], 4)
    s += ln('M150 378 Q200 368 250 378', O, 2.5, ' stroke-dasharray="2 3"') + f'<rect x="234" y="371" width="8" height="12" rx="2" fill="{C["BUCK"]}"></rect>'
    s += f'<circle cx="200" cy="414" r="15" fill="{C["VEST"]}" stroke="{O}" stroke-width="3"></circle><circle cx="197" cy="411" r="5.5" fill="none" stroke="#FFFFFF" stroke-width="2.5"></circle>' + ln('M201 415 L207 421', '#FFFFFF', 3)
    s += p('M282 352 Q282 344 290 344 L298 344 Q306 344 306 352 L306 420 L282 420 Z', '#7FC6BE', 3.5) + f'<rect x="286" y="332" width="16" height="13" rx="3" fill="{O}"></rect>'
    s += p('M278 382 L308 382 L308 436 Q308 444 298 444 L286 444 Q278 444 278 436 Z', C['BP_S'], 3.5)
    s += p('M122 382 L92 382 L92 436 Q92 444 102 444 L114 444 Q122 444 122 436 Z', C['BP_S'], 3.5)
    s += p('M184 262 L216 262 L216 290 Q200 296 184 290 Z', C['SKIN'], 4)
    s += p('M112 184 Q94 182 94 202 Q94 222 114 222 Z', C['SKIN'], 4) + p('M288 184 Q306 182 306 202 Q306 222 286 222 Z', C['SKIN'], 4)
    s += pencil('translate(400 0) scale(-1 1) rotate(-32 298 176)')
    s += p(HEAD, C['HAIR'], 5)
    s += ln('M140 190 Q148 182 156 190 M176 176 Q184 168 192 176 M214 176 Q222 168 230 176 M248 190 Q256 182 264 190 M150 226 Q158 218 166 226 M196 214 Q204 206 212 214 M236 226 Q244 218 252 226 M176 252 Q184 244 192 252 M214 252 Q222 244 230 252', C['HAIR_L'], 3)
    s += hat(pin_x=150)
    return s

def wrap_svg(inner, vb, w, h, label):
    return f'<svg viewBox="{vb}" width="{w}" height="{h}" role="img" aria-label="{label}">{inner}</svg>'
