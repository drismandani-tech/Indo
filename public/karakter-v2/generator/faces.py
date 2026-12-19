# Expression sets for the supporting cast and Oyen. Coordinates match cast.py.
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ulik import O, p, pn, ln
from cast import eye, GOLD
def small_eye(cx, cy, look=(0, 0), rx=7, ry=8, pr=3.5):
    return (f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="#FFFFFF" stroke="{O}" stroke-width="2.5"></ellipse>'
            f'<circle cx="{cx+look[0]}" cy="{cy+look[1]}" r="{pr}" fill="#2A1A12"></circle><circle cx="{cx+look[0]+1.5}" cy="{cy+look[1]-1.5}" r="1.3" fill="#FFFFFF"></circle>')
def bubbles(x, y):
    return f'<circle cx="{x}" cy="{y}" r="5" fill="#FFFFFF" stroke="{O}" stroke-width="2.5"></circle><circle cx="{x+14}" cy="{y-20}" r="8" fill="#FFFFFF" stroke="{O}" stroke-width="2.5"></circle>'
KINDS = ['senyum', 'kaget', 'mikir', 'heran', 'ketawa', 'serius']

def face_ratmi(k='senyum'):
    SK, SKS, BR = '#B57E57', '#93603F', '#9C958C'
    brows = {'senyum': 'M158 220 Q172 214 186 220 M214 220 Q228 214 242 220', 'kaget': 'M158 210 Q172 202 186 210 M214 210 Q228 202 242 210',
             'mikir': 'M158 222 Q172 218 186 222 M214 214 Q228 206 242 214', 'heran': 'M158 212 Q172 204 186 212 M214 224 L242 222',
             'ketawa': 'M158 216 Q172 208 186 216 M214 216 Q228 208 242 216', 'serius': 'M158 216 L186 223 M214 223 L242 216'}[k]
    s = ln(brows, BR, 5)
    if k == 'senyum':
        s += ln('M162 246 Q172 238 182 246 M218 246 Q228 238 238 246', O, 4) + ln('M164 252 Q172 256 180 252 M220 252 Q228 256 236 252', SKS, 2)
    elif k == 'ketawa':
        s += ln('M162 248 Q172 234 182 248 M218 248 Q228 234 238 248', O, 4.5)
    elif k == 'kaget':
        s += small_eye(172, 244, rx=8, ry=9.5, pr=3) + small_eye(228, 244, rx=8, ry=9.5, pr=3)
    elif k == 'mikir':
        s += small_eye(172, 244, (3, -3)) + small_eye(228, 244, (3, -3))
    elif k == 'heran':
        s += small_eye(172, 244) + small_eye(228, 245, (0, 2)) + pn('M220 236 L236 236 L236 243 L220 243 Z', SK) + ln('M220 243 L236 243', O, 3)
    elif k == 'serius':
        s += small_eye(172, 245, (0, 1)) + small_eye(228, 245, (0, 1)) + pn('M164 236 L180 236 L180 242 L164 242 Z', SK) + pn('M220 236 L236 236 L236 242 L220 242 Z', SK) + ln('M164 242 L180 242 M220 242 L236 242', O, 3)
    s += ln('M150 238 L144 234 M150 245 L143 246 M250 238 L256 234 M250 245 L257 246', SKS, 2)
    s += f'<circle cx="172" cy="244" r="18" fill="#FFFFFF" fill-opacity="0.15" stroke="{GOLD}" stroke-width="3"></circle><circle cx="228" cy="244" r="18" fill="#FFFFFF" fill-opacity="0.15" stroke="{GOLD}" stroke-width="3"></circle>'
    s += ln('M190 242 Q200 236 210 242 M154 240 L136 236 M246 240 L264 236', GOLD, 2.6)
    s += ln('M200 252 Q208 266 200 270 Q195 272 191 268', O, 3.5) + ln('M182 268 Q176 278 180 288 M218 268 Q224 278 220 288', SKS, 2.5)
    bl = 0.6 if k == 'ketawa' else 0.4
    s += f'<ellipse cx="154" cy="272" rx="11" ry="6" fill="#E8836B" opacity="{bl}"></ellipse><ellipse cx="246" cy="272" rx="11" ry="6" fill="#E8836B" opacity="{bl}"></ellipse>'
    if k == 'senyum':
        s += p('M184 282 Q200 296 216 282 Q200 287 184 282 Z', '#8C2F2A', 3)
    elif k == 'kaget':
        s += f'<ellipse cx="200" cy="290" rx="8" ry="10" fill="#8C2F2A" stroke="{O}" stroke-width="3"></ellipse>'
    elif k == 'mikir':
        s += ln('M188 288 Q198 282 214 286', O, 3.5) + bubbles(270, 182)
    elif k == 'heran':
        s += ln('M186 287 Q193 282 200 287 Q207 292 214 287', O, 3.5)
    elif k == 'ketawa':
        s += p('M182 280 Q200 306 218 280 Z', '#8C2F2A', 3) + '<ellipse cx="200" cy="293" rx="7" ry="3.5" fill="#D9645F"></ellipse>'
    elif k == 'serius':
        s += ln('M188 289 L212 289', O, 3.5)
    s += ln('M194 300 Q200 302 206 300', SKS, 2)
    return s

def face_darto(k='senyum'):
    SK, SKS, HB = '#A9714B', '#87563A', '#1E1A18'
    bl = p('M142 184 Q160 172 184 180 L182 190 Q162 184 144 192 Z', HB, 2.5)
    br = p('M258 184 Q240 172 216 180 L218 190 Q238 184 256 192 Z', HB, 2.5)
    tl, tr = {'senyum': ('', ''), 'kaget': ('translate(0 -10)', 'translate(0 -10)'), 'mikir': ('', 'translate(0 -10)'),
              'heran': ('translate(0 -10)', 'translate(0 5)'), 'ketawa': ('translate(0 -6)', 'translate(0 -6)'),
              'serius': ('rotate(14 163 184) translate(0 4)', 'rotate(-14 237 184) translate(0 4)')}[k]
    s = f'<g transform="{tl}">{bl}</g><g transform="{tr}">{br}</g>'
    lids = ln('M152 203 Q166 196 180 203 M220 203 Q234 196 248 203', O, 4)
    if k == 'senyum':
        s += eye(166, 208, ry=12) + eye(234, 208, ry=12) + lids
    elif k == 'kaget':
        s += eye(166, 206, rx=14, ry=15, ir=5.5, look=(0, 0)) + eye(234, 206, rx=14, ry=15, ir=5.5, look=(0, 0))
    elif k == 'mikir':
        s += eye(166, 208, ry=12, look=(4, -4)) + eye(234, 208, ry=12, look=(4, -4)) + lids
    elif k == 'heran':
        s += eye(166, 208, ry=12) + eye(234, 209, ry=12, look=(1, 3)) + pn('M221 196 L247 196 L247 205 L221 205 Z', SK) + ln('M221 205 L247 205', O, 4)
    elif k == 'ketawa':
        s += ln('M152 212 Q166 198 180 212 M220 212 Q234 198 248 212', O, 5)
    elif k == 'serius':
        s += eye(166, 209, ry=12, look=(0, 3)) + eye(234, 209, ry=12, look=(0, 3)) + pn('M153 196 L179 196 L179 204 L153 204 Z', SK) + pn('M221 196 L247 196 L247 204 L221 204 Z', SK) + ln('M153 204 L179 204 M221 204 L247 204', O, 4)
    s += ln('M156 224 Q166 228 176 224 M224 224 Q234 228 244 224', SKS, 2) + ln('M196 216 Q216 234 204 244 Q196 248 186 242', O, 4)
    a = 0.5 if k == 'ketawa' else 0.35
    s += f'<ellipse cx="146" cy="244" rx="13" ry="7" fill="#E8836B" opacity="{a}"></ellipse><ellipse cx="254" cy="244" rx="13" ry="7" fill="#E8836B" opacity="{a}"></ellipse>'
    if k == 'senyum':
        s += p('M172 266 Q200 290 228 266 Q200 272 172 266 Z', '#8C2F2A', 3.5) + pn('M178 267 Q200 275 222 267 L220 271 Q200 278 180 271 Z', '#FFFFFF')
    elif k == 'kaget':
        s += f'<ellipse cx="200" cy="280" rx="12" ry="15" fill="#8C2F2A" stroke="{O}" stroke-width="3.5"></ellipse>'
    elif k == 'mikir':
        s += ln('M186 280 Q200 274 216 278', O, 4) + bubbles(308, 120)
    elif k == 'heran':
        s += ln('M182 278 Q191 272 200 278 Q209 284 218 278', O, 4)
    elif k == 'ketawa':
        s += p('M168 262 Q200 306 232 262 Z', '#8C2F2A', 3.5) + pn('M174 264 L226 264 L222 272 L178 272 Z', '#FFFFFF') + '<ellipse cx="200" cy="288" rx="12" ry="5" fill="#D9645F"></ellipse>'
    elif k == 'serius':
        s += ln('M182 276 L218 276', O, 4)
    s += p('M200 252 Q186 242 168 250 Q154 258 150 270 Q166 262 182 264 Q194 264 200 258 Q206 264 218 264 Q234 262 250 270 Q246 258 232 250 Q214 242 200 252 Z', HB, 3)
    s += ln('M176 256 L172 262 M226 256 L230 262', '#6B6461', 1.8)
    return s

TIKA_KINDS = ['skeptis', 'senyum', 'kaget', 'mikir', 'ketawa', 'serius']
def face_tika(k='skeptis'):
    SK, SKS, HB = '#D29A6C', '#B07A50', '#2A1A12'
    brows = {'skeptis': ('M160 212 Q174 202 188 210', 'M212 216 L240 216'), 'senyum': ('M160 214 Q174 206 188 212', 'M212 212 Q226 206 240 214'),
             'kaget': ('M160 205 Q174 196 188 204', 'M212 204 Q226 196 240 205'), 'mikir': ('M160 215 Q174 212 188 215', 'M212 210 Q226 200 240 208'),
             'ketawa': ('M160 210 Q174 202 188 208', 'M212 208 Q226 202 240 210'), 'serius': ('M162 208 L188 215', 'M212 215 L238 208')}[k]
    s = ln(brows[0], HB, 5) + ln(brows[1], HB, 5)
    lash_l = ln('M164 229 L160 225 M169 227 L167 222', O, 2.5)
    lash_r = ln('M236 230 L240 226 M231 228 L233 223', O, 2.5)
    if k == 'skeptis':
        s += eye(174, 237, rx=10, ry=11, ir=6.5) + lash_l + ln('M163 232 Q174 224 185 232', O, 3.5)
        s += eye(226, 238, rx=10, ry=11, ir=6.5, look=(1, 3)) + pn('M215 226 L237 226 L237 235 L215 235 Z', SK) + ln('M215 235 L237 235', O, 3.5)
    elif k in ('senyum', 'mikir'):
        lk = (-3, -4) if k == 'mikir' else (1, 2)
        s += eye(174, 237, rx=10, ry=11, ir=6.5, look=lk) + eye(226, 237, rx=10, ry=11, ir=6.5, look=lk) + lash_l + lash_r + ln('M163 232 Q174 224 185 232 M215 232 Q226 224 237 232', O, 3.5)
    elif k == 'kaget':
        s += eye(174, 236, rx=11, ry=12, ir=4.5, look=(0, 0)) + eye(226, 236, rx=11, ry=12, ir=4.5, look=(0, 0)) + lash_l + lash_r
    elif k == 'ketawa':
        s += ln('M164 241 Q174 230 184 241 M216 241 Q226 230 236 241', O, 4.5) + lash_l + lash_r
    elif k == 'serius':
        s += eye(174, 238, rx=10, ry=11, ir=6.5, look=(0, 3)) + eye(226, 238, rx=10, ry=11, ir=6.5, look=(0, 3))
        s += pn('M163 226 L185 226 L185 234 L163 234 Z', SK) + pn('M215 226 L237 226 L237 234 L215 234 Z', SK) + ln('M163 234 L185 234 M215 234 L237 234', O, 3.5)
    s += f'<rect x="156" y="224" width="36" height="26" rx="6" fill="#FFFFFF" fill-opacity="0.12" stroke="{O}" stroke-width="3.5"></rect><rect x="208" y="224" width="36" height="26" rx="6" fill="#FFFFFF" fill-opacity="0.12" stroke="{O}" stroke-width="3.5"></rect>'
    s += ln('M192 234 Q200 230 208 234', O, 3) + ln('M200 250 Q207 262 199 266', O, 3.5)
    a = 0.6 if k == 'ketawa' else 0.45
    s += f'<ellipse cx="164" cy="266" rx="10" ry="6" fill="#E8836B" opacity="{a}"></ellipse><ellipse cx="236" cy="266" rx="10" ry="6" fill="#E8836B" opacity="{a}"></ellipse>'
    if k == 'skeptis':
        s += ln('M186 280 Q200 284 214 274', O, 4) + ln('M216 272 Q219 275 218 279', SKS, 2)
    elif k == 'senyum':
        s += ln('M186 275 Q200 286 214 275', O, 4)
    elif k == 'kaget':
        s += f'<ellipse cx="200" cy="281" rx="7" ry="9" fill="#8C2F2A" stroke="{O}" stroke-width="3"></ellipse>'
    elif k == 'mikir':
        s += ln('M188 280 Q200 276 212 280', O, 4) + bubbles(266, 168)
    elif k == 'ketawa':
        s += p('M184 271 Q200 294 216 271 Z', '#8C2F2A', 3) + pn('M188 272 L212 272 L210 276 L190 276 Z', '#FFFFFF')
    elif k == 'serius':
        s += ln('M189 279 L211 279', O, 4)
    return s

OYEN_KINDS = ['sok tahu', 'kaget', 'ngakak', 'ngantuk', 'curiga', 'kesal']
def face_oyen(k='sok tahu'):
    OF = '#F39434'
    def iris(cx, rx=28, ry=24, cy=336): return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="#BFCD3C" stroke="{O}" stroke-width="5"></ellipse>'
    whisk = ln('M266 390 Q230 380 192 382 M266 400 Q228 400 190 410 M374 390 Q410 380 448 382 M374 400 Q412 400 450 410', O, 3)
    whisk_up = ln('M266 390 Q230 372 194 364 M266 400 Q228 396 190 398 M374 390 Q410 372 446 364 M374 400 Q412 396 450 398', O, 3)
    nose = p('M304 366 Q320 358 336 366 Q328 382 320 385 Q312 382 304 366 Z', '#E5787A', 4)
    s = ''
    if k == 'sok tahu':
        for cx in (264, 376):
            s += iris(cx) + f'<ellipse cx="{cx+4}" cy="340" rx="6.5" ry="18" fill="#1B1A14"></ellipse><circle cx="{cx-8}" cy="344" r="4.5" fill="#FFFFFF"></circle>'
        s += pn('M232 310 L298 310 L298 338 Q264 324 232 336 Z', OF) + ln('M234 336 Q264 324 296 338', O, 6)
        s += pn('M342 310 L408 310 L408 336 Q376 324 342 338 Z', OF) + ln('M344 338 Q376 324 406 336', O, 6)
        s += nose + ln('M320 385 L320 395 M294 399 Q307 409 320 395 Q334 405 350 389', O, 5) + p('M335 399 L339 410 L343 397 Z', '#FFFFFF', 2) + whisk
    elif k == 'kaget':
        for cx in (264, 376):
            s += iris(cx, 30, 30, 334) + f'<circle cx="{cx}" cy="336" r="13" fill="#1B1A14"></circle><circle cx="{cx-7}" cy="328" r="5" fill="#FFFFFF"></circle>'
        s += nose + ln('M320 385 L320 392', O, 4) + f'<ellipse cx="320" cy="410" rx="13" ry="17" fill="#7A2A2A" stroke="{O}" stroke-width="4"></ellipse><ellipse cx="320" cy="420" rx="8" ry="5" fill="#E07A7F"></ellipse>' + whisk_up
        s += ln('M190 214 L172 196 M208 194 L200 174 M450 214 L468 196 M432 194 L440 174', O, 5)
    elif k == 'ngakak':
        s += ln('M238 344 Q264 316 290 344 M350 344 Q376 316 402 344', O, 7)
        s += nose + p('M284 396 Q320 448 356 396 Q320 408 284 396 Z', '#7A2A2A', 4) + pn('M302 422 Q320 412 338 422 Q320 438 302 422 Z', '#E07A7F') + p('M296 400 L300 412 L305 401 Z M344 400 L340 412 L335 401 Z', '#FFFFFF', 2) + whisk_up
        s += p('M226 350 Q216 364 226 372 Q236 364 226 350 Z M414 350 Q404 364 414 372 Q424 364 414 350 Z', '#9ED6F0', 2.5)
    elif k == 'ngantuk':
        for cx in (264, 376):
            s += iris(cx) + f'<ellipse cx="{cx+2}" cy="346" rx="6.5" ry="12" fill="#1B1A14"></ellipse>' + pn(f'M{cx-32} 308 L{cx+34} 308 L{cx+34} 346 L{cx-32} 346 Z', OF) + ln(f'M{cx-30} 346 Q{cx} 350 {cx+32} 346', O, 6)
        s += nose + ln('M320 385 L320 396 M302 402 Q320 406 338 402', O, 5) + whisk
        s += f'<text x="432" y="232" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="30" fill="#6B3410">z</text><text x="452" y="200" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="40" fill="#6B3410">Z</text>'
    elif k == 'curiga':
        s += iris(264, cy=338) + '<ellipse cx="278" cy="346" rx="5" ry="12" fill="#1B1A14"></ellipse>' + pn('M230 308 L300 308 L300 348 L230 340 Z', OF) + ln('M234 340 L296 348', O, 6)
        s += iris(376) + '<ellipse cx="390" cy="342" rx="5" ry="13" fill="#1B1A14"></ellipse>' + pn('M340 308 L410 308 L410 332 L340 340 Z', OF) + ln('M344 340 L406 332', O, 6)
        s += nose + ln('M320 385 L320 394 M300 404 Q316 396 342 400', O, 5) + whisk
    elif k == 'kesal':
        s += iris(264, cy=338) + '<ellipse cx="266" cy="342" rx="4" ry="14" fill="#1B1A14"></ellipse>' + pn('M228 304 L302 304 L302 340 L228 322 Z', OF) + ln('M232 322 L298 340', O, 6)
        s += iris(376, cy=338) + '<ellipse cx="374" cy="342" rx="4" ry="14" fill="#1B1A14"></ellipse>' + pn('M338 304 L412 304 L412 322 L338 340 Z', OF) + ln('M342 340 L408 322', O, 6)
        s += nose + ln('M320 385 L320 396 M296 412 Q320 396 344 412', O, 5) + p('M304 405 L308 416 L312 403 Z M336 405 L332 416 L328 403 Z', '#FFFFFF', 2) + whisk
        s += ln('M432 214 Q440 222 448 214 M432 238 Q440 230 448 238 M430 216 Q438 226 430 236 M450 216 Q442 226 450 236', '#D9443A', 5)
    return s
