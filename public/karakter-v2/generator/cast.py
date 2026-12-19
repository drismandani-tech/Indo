# Supporting cast in Kang Ulik's outlined cel style, plus Oyen redrawn to match.
import sys
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ulik import O, C, p, pn, ln, limb, shaded
GOLD = '#E8B84A'
DEFS = '''<defs>
<pattern id="cs-jarik" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="18" height="18" fill="#5E3F24"></rect><path d="M0 9 L18 9" stroke="#C99A5B" stroke-width="4"></path><circle cx="9" cy="2.5" r="1.6" fill="#E9C48A"></circle></pattern>
<pattern id="cs-batik" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="#8A4A26"></rect><circle cx="11" cy="11" r="5.5" fill="none" stroke="#E2B24C" stroke-width="2"></circle><circle cx="11" cy="11" r="1.6" fill="#E2B24C"></circle><circle cx="0" cy="0" r="2.2" fill="#E2B24C"></circle><circle cx="22" cy="0" r="2.2" fill="#E2B24C"></circle><circle cx="0" cy="22" r="2.2" fill="#E2B24C"></circle><circle cx="22" cy="22" r="2.2" fill="#E2B24C"></circle></pattern>
<pattern id="cs-kawung" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="#2B3775"></rect><ellipse cx="9" cy="3.6" rx="2.8" ry="4" fill="#E8A33D"></ellipse><ellipse cx="9" cy="14.4" rx="2.8" ry="4" fill="#E8A33D"></ellipse><ellipse cx="3.6" cy="9" rx="4" ry="2.8" fill="#E8A33D"></ellipse><ellipse cx="14.4" cy="9" rx="4" ry="2.8" fill="#E8A33D"></ellipse><circle cx="9" cy="9" r="1.5" fill="#F6E7C8"></circle></pattern>
</defs>'''
def circ(cx, cy, r, fill, sw=3):
    return f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{fill}" stroke="{O}" stroke-width="{sw}"></circle>'
def eye(cx, cy, iris='#3A2618', look=(1, 2), rx=12, ry=13, ir=8):
    return (f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="#FFFFFF" stroke="{O}" stroke-width="3"></ellipse>'
            f'<circle cx="{cx+look[0]}" cy="{cy+look[1]}" r="{ir}" fill="{iris}"></circle><circle cx="{cx+look[0]}" cy="{cy+look[1]}" r="{ir/2}" fill="#120C08"></circle>'
            f'<circle cx="{cx+look[0]+3}" cy="{cy+look[1]-4}" r="2.6" fill="#FFFFFF"></circle>')

# ---------------- Mbah Ratmi ----------------
def ratmi():
    SK, SKS = '#B57E57', '#93603F'
    KEB, KEBS, KEBL = '#B4643E', '#8F4A2C', '#D58A62'
    s = '<ellipse cx="204" cy="622" rx="104" ry="13" fill="#000" opacity="0.14"></ellipse>'
    s += '<!--P:properti-->'
    s += ln('M294 412 L304 616', O, 14) + ln('M294 412 L304 616', '#7A4E2A', 7) + f'<rect x="296" y="604" width="14" height="10" rx="2" fill="#3A3A3A" stroke="{O}" stroke-width="2.5" transform="rotate(-3 303 609)"></rect>'
    s += '<!--P:kaki-->'
    s += p('M160 604 Q160 592 176 592 L192 594 Q198 600 196 610 L160 610 Z', SK, 4) + p('M154 606 L200 606 L200 614 Q200 620 194 620 L160 620 Q154 620 154 614 Z', '#5A3E2B', 4)
    s += p('M240 604 Q240 592 224 592 L208 594 Q202 600 204 610 L240 610 Z', SK, 4) + p('M246 606 L200 606 L200 614 Q200 620 206 620 L240 620 Q246 620 246 614 Z', '#5A3E2B', 4)
    s += shaded('M146 420 L140 600 L262 600 L256 420 Z', 'url(#cs-jarik)', pn('M238 420 L256 420 L262 600 L246 600 Z', '#000', 0.2))
    s += p('M212 420 L232 420 L228 600 L202 600 Z', 'url(#cs-jarik)', 3.5) + ln('M218 432 L208 598 M225 432 L216 598', '#2E1D0E', 2.5)
    s += ln('M142 596 L262 596', '#3E2914', 3)
    s += '<!--P:badan-->'
    s += shaded('M150 316 Q158 300 178 296 L222 296 Q242 300 250 316 L262 442 Q232 454 200 452 Q168 454 138 442 Z', KEB,
        pn('M232 300 Q246 304 250 316 L262 442 Q252 446 242 448 Z', KEBS))
    s += p('M184 296 L216 296 L212 448 L188 448 Z', '#F0E2C8', 3.5)
    s += ln('M200 335 L200 357 M200 367 L200 389', GOLD, 1.6) + circ(200, 330, 5.5, GOLD, 2.5) + circ(200, 362, 5.5, GOLD, 2.5) + circ(200, 394, 5.5, GOLD, 2.5)
    lace = 'M140 444 ' + ' '.join(f'Q{x+5} 454 {x+10} 446' for x in range(140, 260, 10))
    s += ln(lace, KEBL, 3)
    s += p('M156 304 Q168 298 180 296 L186 302 L172 454 L148 454 Q142 380 156 304 Z', '#6E8B4E', 4) + ln('M170 306 L159 452', '#55703A', 3)
    s += ln('M151 454 L151 466 M157 454 L157 466 M163 454 L163 466 M169 454 L169 466', '#55703A', 2.5)
    s += '<!--P:lengan-kiri-->'
    s += limb('M150 320 Q128 362 140 400 Q150 420 168 428', KEB, 24)
    s += ln('M164 420 L172 434', KEBL, 6)
    s += f'<g transform="rotate(-14 188 384)">' + p('M166 392 Q160 362 188 356 Q216 352 214 384 Q212 408 188 412 Q170 412 166 392 Z', '#D9B26A', 4)
    s += ln('M172 372 L210 368 M170 386 L212 384 M174 400 L208 398 M180 360 L182 410 M194 356 L194 412 M206 360 L204 408', '#B28C48', 2) + '</g>'
    s += ln('M184 410 L176 436', O, 9) + ln('M184 410 L176 436', '#7A4E2A', 4)
    s += p('M164 428 Q178 420 188 430 Q190 444 176 446 Q164 444 162 436 Z', SK, 4)
    s += '<!--P:lengan-kanan-->'
    s += limb('M252 320 Q272 362 284 396 Q288 402 290 404', KEB, 24) + ln('M282 392 L292 404', KEBL, 6)
    s += circ(294, 406, 10, '#7A4E2A', 3.5)
    s += p('M280 400 Q292 390 304 398 Q310 410 298 416 Q286 418 280 410 Z', SK, 4) + ln('M288 400 L288 414 M295 399 L295 415', SKS, 2)
    s += '<!--P:leher-->'
    s += p('M186 288 L214 288 L214 306 Q200 312 186 306 Z', SK, 4) + ln('M192 300 Q200 304 208 300', SKS, 2)
    s += '<!--P:kepala-->'
    s += p('M194 136 Q168 136 168 164 Q168 192 200 194 Q232 192 232 164 Q232 136 206 136 Z', '#DAD5CD', 4) + ln('M180 152 Q200 144 220 152 M178 168 Q200 160 222 168', '#B3ACA2', 2.5)
    s += ln('M222 146 L252 118', O, 6) + ln('M222 146 L252 118', GOLD, 3.5) + circ(254, 116, 5.5, GOLD, 2.5)
    s += p('M134 230 Q118 228 118 246 Q118 264 136 264 Z', SK, 4) + p('M266 230 Q282 228 282 246 Q282 264 264 264 Z', SK, 4)
    s += circ(126, 268, 4, GOLD, 2) + circ(274, 268, 4, GOLD, 2)
    HR = 'M200 166 Q272 166 274 236 Q274 290 226 304 Q200 310 174 304 Q126 290 126 236 Q128 166 200 166 Z'
    s += shaded(HR, SK, pn('M248 180 Q274 200 274 236 Q274 290 226 304 Q214 307 204 308 Q250 286 258 240 Q262 206 248 180 Z', SKS, 0.5))
    s += p('M128 238 Q120 164 200 160 Q280 164 272 238 Q262 200 228 194 Q210 192 200 202 Q190 192 172 194 Q138 200 128 238 Z', '#DAD5CD', 4)
    s += ln('M200 164 L200 200 M150 196 Q160 180 184 174 M250 196 Q240 180 216 174 M140 214 Q148 196 166 188 M260 214 Q252 196 234 188', '#B3ACA2', 2.5)
    s += '<!--P:wajah-->'
    s += ln('M158 220 Q172 214 186 220 M214 220 Q228 214 242 220', '#9C958C', 5)
    s += ln('M162 246 Q172 238 182 246 M218 246 Q228 238 238 246', O, 4) + ln('M164 252 Q172 256 180 252 M220 252 Q228 256 236 252', SKS, 2)
    s += ln('M150 238 L144 234 M150 245 L143 246 M250 238 L256 234 M250 245 L257 246', SKS, 2)
    s += f'<circle cx="172" cy="244" r="18" fill="#FFFFFF" fill-opacity="0.15" stroke="{GOLD}" stroke-width="3"></circle><circle cx="228" cy="244" r="18" fill="#FFFFFF" fill-opacity="0.15" stroke="{GOLD}" stroke-width="3"></circle>'
    s += ln('M190 242 Q200 236 210 242 M154 240 L136 236 M246 240 L264 236', GOLD, 2.6)
    s += ln('M200 252 Q208 266 200 270 Q195 272 191 268', O, 3.5)
    s += ln('M182 268 Q176 278 180 288 M218 268 Q224 278 220 288', SKS, 2.5)
    s += f'<ellipse cx="154" cy="272" rx="11" ry="6" fill="#E8836B" opacity="0.4"></ellipse><ellipse cx="246" cy="272" rx="11" ry="6" fill="#E8836B" opacity="0.4"></ellipse>'
    s += p('M184 282 Q200 296 216 282 Q200 287 184 282 Z', '#8C2F2A', 3) + ln('M194 300 Q200 302 206 300', SKS, 2)
    return s

# ---------------- Pak Kades Darto ----------------
def darto():
    SK, SKS = '#A9714B', '#87563A'
    BAT = '#8A4A26'
    s = '<ellipse cx="200" cy="622" rx="120" ry="14" fill="#000" opacity="0.14"></ellipse>'
    s += '<!--P:kaki-->'
    s += p('M154 450 L152 596 L198 596 L200 450 Z', '#2F3B55') + p('M200 450 L202 596 L248 596 L246 450 Z', '#2F3B55')
    s += ln('M176 470 L175 590 M224 470 L225 590', '#232C40', 2.5) + pn('M232 452 L246 452 L248 596 L236 596 Z', '#232C40', 0.7)
    s += p('M144 604 Q144 588 166 588 L198 590 L198 612 L144 612 Z', '#151312', 4.5) + p('M142 610 L200 610 L200 618 Q200 622 194 622 L148 622 Q142 622 142 616 Z', '#3A3533', 3.5)
    s += p('M256 604 Q256 588 234 588 L202 590 L202 612 L256 612 Z', '#151312', 4.5) + p('M258 610 L200 610 L200 618 Q200 622 206 622 L252 622 Q258 622 258 616 Z', '#3A3533', 3.5)
    s += ln('M156 596 Q166 592 176 594 M244 596 Q234 592 224 594', '#6B6461', 2.5)
    s += '<!--P:badan-->'
    s += shaded('M134 302 Q144 284 172 280 L228 280 Q256 284 266 302 Q294 380 272 458 L128 458 Q106 380 134 302 Z', 'url(#cs-batik)',
        pn('M246 290 Q262 296 266 302 Q294 380 272 458 L254 458 Q274 380 246 290 Z', '#000', 0.22))
    s += ln('M200 300 L200 454', '#5A2E16', 3) + ''.join(circ(200, y, 3.2, '#F0E2C8', 2) for y in (318, 354, 390, 426))
    s += p('M216 322 L246 322 L244 354 L218 354 Z', '#6E3A1E', 3)
    s += f'<rect x="234" y="306" width="6" height="20" rx="2" fill="#C0C4CA" stroke="{O}" stroke-width="2"></rect><rect x="233" y="303" width="8" height="5" rx="1" fill="{O}"></rect>'
    s += f'<rect x="152" y="324" width="32" height="10" rx="2" fill="{GOLD}" stroke="{O}" stroke-width="2.5"></rect>' + ln('M158 329 L178 329', '#8A6A2A', 2)
    s += p('M170 280 L200 304 L230 280 L220 270 L200 290 L180 270 Z', '#6E3A1E', 3.5)
    s += '<!--P:lengan-kiri-->'
    s += limb('M138 314 Q106 352 118 392 Q126 412 150 418', BAT, 26) + ln('M140 412 L150 424', '#6E3A1E', 8)
    s += p('M148 404 Q166 400 172 414 Q172 428 158 430 Q146 428 144 418 Z', SK, 4)
    s += '<!--P:lengan-kanan-->'
    s += limb('M262 314 Q292 354 288 394 Q286 414 284 428', BAT, 26) + f'<rect x="272" y="418" width="24" height="10" rx="3" fill="{GOLD}" stroke="{O}" stroke-width="2.5"></rect>'
    s += ('<g transform="rotate(35 288 446)">'
          + p('M276 440 L304 436 L344 420 L344 476 L304 460 L276 456 Z', '#F4F1EA', 4)
          + p('M304 436 L316 432 L316 464 L304 460 Z', '#C9473B', 3)
          + f'<ellipse cx="344" cy="448" rx="7" ry="28" fill="#D9D4CC" stroke="{O}" stroke-width="3.5"></ellipse>'
          + p('M288 456 L296 456 L298 478 L288 478 Z', '#3A3A3A', 3) + '</g>')
    s += p('M276 434 Q292 430 298 442 Q300 458 286 462 Q274 460 272 448 Z', SK, 4)
    s += '<!--P:leher-->'
    s += p('M180 262 L220 262 L222 290 Q200 298 178 290 Z', SK, 4)
    s += '<!--P:kepala-->'
    s += p('M110 188 Q92 186 92 208 Q92 230 112 230 Z', SK, 4) + p('M290 188 Q308 186 308 208 Q308 230 288 230 Z', SK, 4)
    HD = 'M200 102 Q294 102 294 196 Q296 270 236 286 Q200 294 164 286 Q104 270 106 196 Q106 102 200 102 Z'
    s += shaded(HD, SK, pn('M262 124 Q294 148 294 196 Q296 270 236 286 Q220 290 206 292 Q262 270 270 214 Q276 160 262 124 Z', SKS, 0.5)
        + pn('M110 150 Q200 138 290 150 L290 170 Q200 156 110 170 Z', SKS, 0.45))
    s += ln('M140 252 Q150 274 170 284 M260 252 Q250 274 230 284', SKS, 2.5) + ln('M180 294 Q200 302 220 294', SKS, 2.5)
    s += p('M106 152 Q102 180 110 206 L120 204 Q114 178 122 152 Z', '#1E1A18', 3) + p('M294 152 Q298 180 290 206 L280 204 Q286 178 278 152 Z', '#1E1A18', 3)
    s += ln('M112 164 L115 192 M288 164 L285 192', '#8C8C8C', 3)
    s += p('M112 154 L116 92 Q200 74 284 92 L288 154 Q200 140 112 154 Z', '#1C1A1A', 5)
    s += ln('M124 98 Q200 84 276 98', '#3E3939', 4) + ln('M200 84 L200 142 M150 92 L148 146 M250 92 L252 146', '#2C2828', 2)
    s += '<!--P:wajah-->'
    s += p('M142 184 Q160 172 184 180 L182 190 Q162 184 144 192 Z', '#1E1A18', 2.5) + p('M258 184 Q240 172 216 180 L218 190 Q238 184 256 192 Z', '#1E1A18', 2.5)
    s += eye(166, 208, ry=12) + eye(234, 208, ry=12) + ln('M152 203 Q166 196 180 203 M220 203 Q234 196 248 203', O, 4)
    s += ln('M156 224 Q166 228 176 224 M224 224 Q234 228 244 224', SKS, 2)
    s += ln('M196 216 Q216 234 204 244 Q196 248 186 242', O, 4)
    s += f'<ellipse cx="146" cy="244" rx="13" ry="7" fill="#E8836B" opacity="0.35"></ellipse><ellipse cx="254" cy="244" rx="13" ry="7" fill="#E8836B" opacity="0.35"></ellipse>'
    s += p('M172 266 Q200 290 228 266 Q200 272 172 266 Z', '#8C2F2A', 3.5) + pn('M178 267 Q200 275 222 267 L220 271 Q200 278 180 271 Z', '#FFFFFF')
    s += p('M200 252 Q186 242 168 250 Q154 258 150 270 Q166 262 182 264 Q194 264 200 258 Q206 264 218 264 Q234 262 250 270 Q246 258 232 250 Q214 242 200 252 Z', '#1E1A18', 3)
    s += ln('M176 256 L172 262 M226 256 L230 262', '#6B6461', 1.8)
    return s

# ---------------- Mbak Tika ----------------
def tika():
    SK, SKS = '#D29A6C', '#B07A50'
    DEN, DENS, DENL, ST = '#4A6FA5', '#3A5888', '#6B8FC2', '#E8A33D'
    HIJ, HIJS = '#8DB596', '#6C957A'
    s = '<ellipse cx="200" cy="622" rx="100" ry="13" fill="#000" opacity="0.14"></ellipse>'
    s += '<!--P:kaki-->'
    s += p('M162 446 L148 596 L198 596 L200 446 Z', '#2B2B33') + p('M200 446 L202 596 L252 596 L238 446 Z', '#2B2B33')
    s += pn('M226 448 L238 448 L252 596 L238 596 Z', '#1F1F25', 0.9) + ln('M176 470 L172 590 M222 470 L226 590', '#1F1F25', 2)
    s += p('M146 600 Q146 586 162 586 L196 588 Q202 592 202 604 L146 604 Z', '#F7F6F2', 4) + p('M142 602 L204 602 L204 614 Q204 620 198 620 L148 620 Q142 620 142 614 Z', '#D9D6CE', 4) + ln('M160 596 L190 596', ST, 4)
    s += p('M254 600 Q254 586 238 586 L204 588 Q198 592 198 604 L254 604 Z', '#F7F6F2', 4) + p('M258 602 L196 602 L196 614 Q196 620 202 620 L252 620 Q258 620 258 614 Z', '#D9D6CE', 4) + ln('M240 596 L210 596', ST, 4)
    s += '<!--P:badan-->'
    s += shaded('M150 312 Q156 296 178 292 L222 292 Q244 296 250 312 L262 470 L138 470 Z', ST, pn('M232 296 Q246 302 250 312 L262 470 L248 470 Z', '#C98724'))
    s += shaded('M150 312 Q156 296 178 292 L186 292 L182 472 L140 472 Q134 400 150 312 Z', DEN, pn('M150 320 Q148 300 160 296 L150 470 L142 470 Z', DENL, 0.6))
    s += shaded('M250 312 Q244 296 222 292 L214 292 L218 472 L260 472 Q266 400 250 312 Z', DEN, pn('M240 296 Q250 302 252 314 L262 470 L248 472 Z', DENS))
    s += ln('M178 300 L176 468 M222 300 L224 468 M142 458 L180 458 M220 458 L258 458', ST, 2, ' stroke-dasharray="4 4"')
    for x in (148, 222):
        s += p(f'M{x} 374 L{x+30} 374 L{x+30} 402 L{x} 402 Z', DENS, 3) + p(f'M{x-2} 370 L{x+32} 370 L{x+32} 382 Q{x+15} 388 {x-2} 382 Z', DENL, 3) + circ(x + 15, 379, 2.8, '#C0C4CA', 1.5)
    s += circ(182, 430, 3, '#C0C4CA', 1.5) + circ(218, 430, 3, '#C0C4CA', 1.5)
    s += ln('M238 302 L150 436', O, 11) + ln('M238 302 L150 436', '#2B2B33', 6)
    s += p('M118 424 Q118 414 128 414 L166 414 Q176 414 176 424 L176 454 Q176 464 166 464 L128 464 Q118 464 118 454 Z', '#2B2B33', 4)
    s += p('M118 424 Q118 414 128 414 L166 414 Q176 414 176 424 L176 436 Q147 444 118 436 Z', '#3A3A44', 3) + circ(147, 438, 4, ST, 2)
    s += '<!--P:kepala-->'
    s += p('M122 236 Q118 150 200 146 Q282 150 278 236 Q284 288 262 320 Q236 352 200 354 Q164 352 138 320 Q116 288 122 236 Z', HIJ, 5)
    s += ln('M144 302 Q200 342 256 302', HIJS, 3) + ln('M160 324 Q200 348 240 324', HIJS, 2.5) + ln('M130 250 Q136 290 152 314', HIJS, 2.5)
    s += circ(252, 296, 5, ST, 2.5)
    s += p('M150 216 Q152 172 200 170 Q248 172 250 216 Q236 192 200 190 Q164 192 150 216 Z', HIJS, 3)
    FT = 'M200 182 Q250 182 252 236 Q252 286 200 298 Q148 286 148 236 Q150 182 200 182 Z'
    s += shaded(FT, SK, pn('M236 192 Q252 206 252 236 Q252 286 200 298 Q236 278 242 238 Q244 210 236 192 Z', SKS, 0.45))
    s += p('M150 214 Q152 176 200 174 Q248 176 250 214 Q236 194 200 192 Q164 194 150 214 Z', HIJS, 3)
    s += '<!--P:wajah-->'
    s += ln('M160 212 Q174 202 188 210', '#2A1A12', 5) + ln('M212 216 L240 216', '#2A1A12', 5)
    s += eye(174, 237, rx=10, ry=11, ir=6.5) + ln('M164 229 L160 225 M169 227 L167 222', O, 2.5) + ln('M163 232 Q174 224 185 232', O, 3.5)
    s += eye(226, 238, rx=10, ry=11, ir=6.5, look=(1, 3)) + pn('M215 226 L237 226 L237 235 L215 235 Z', SK) + ln('M215 235 L237 235', O, 3.5)
    s += f'<rect x="156" y="224" width="36" height="26" rx="6" fill="#FFFFFF" fill-opacity="0.12" stroke="{O}" stroke-width="3.5"></rect><rect x="208" y="224" width="36" height="26" rx="6" fill="#FFFFFF" fill-opacity="0.12" stroke="{O}" stroke-width="3.5"></rect>'
    s += ln('M192 234 Q200 230 208 234', O, 3)
    s += ln('M200 250 Q207 262 199 266', O, 3.5)
    s += f'<ellipse cx="164" cy="266" rx="10" ry="6" fill="#E8836B" opacity="0.45"></ellipse><ellipse cx="236" cy="266" rx="10" ry="6" fill="#E8836B" opacity="0.45"></ellipse>'
    s += ln('M186 280 Q200 284 214 274', O, 4) + ln('M216 272 Q219 275 218 279', SKS, 2)
    s += '<!--P:lengan-kiri-->'
    s += limb('M148 324 Q124 374 150 400 Q164 410 176 398', DEN, 24) + ln('M168 404 L180 394', ST, 9)
    s += ('<g transform="rotate(-12 186 366)">' + f'<rect x="172" y="334" width="30" height="50" rx="5" fill="#25252B" stroke="{O}" stroke-width="3.5"></rect>'
          + '<rect x="175" y="339" width="24" height="40" rx="2" fill="#7FD3E6"></rect>' + ln('M181 360 L186 366 L194 352', '#1E8C86', 3.5) + '</g>')
    s += p('M170 382 Q186 376 194 388 Q196 402 182 406 Q170 404 168 394 Z', SK, 4)
    s += '<!--P:lengan-kanan-->'
    s += limb('M254 324 Q276 372 268 410 Q264 432 258 446', DEN, 24) + ln('M254 436 L268 440', ST, 9)
    s += p('M264 440 Q250 436 244 448 Q242 462 254 466 Q266 466 268 454 Z', SK, 4)
    return s

# ---------------- Oyen, outlined to match ----------------
def oyen(face='sok'):
    OF, OFS, OST, OCR = '#F39434', '#D9772A', '#A54C14', '#FFF4E2'
    W = 8
    def op(d, fill, w=W): return p(d, fill, w)
    s = '<ellipse cx="330" cy="652" rx="170" ry="20" fill="#000" opacity="0.14"></ellipse>'
    s += '<!--P:ekor-->'
    T = 'M420 612 Q526 622 524 520 Q522 470 500 450 L516 432'
    s += ln(T, O, 46) + ln(T, OF, 30) + ln('M478 620 L482 602 M506 602 L520 590 M520 560 L538 558 M520 524 L538 520 M514 488 L532 478', OST, 9)
    s += '<!--P:badan-->'
    s += f'<ellipse cx="320" cy="520" rx="122" ry="130" fill="{OF}" stroke="{O}" stroke-width="{W}"></ellipse>'
    s += pn('M392 414 Q442 462 442 520 Q442 612 360 648 Q422 580 414 500 Q408 450 392 414 Z', OFS)
    s += ln('M204 456 Q222 470 242 460 M198 500 Q220 514 240 504 M200 548 Q218 560 236 552 M436 456 Q418 470 398 460 M442 500 Q420 514 400 504 M440 548 Q422 560 404 552', OST, 10)
    s += p('M262 470 Q320 452 378 470 Q392 540 378 600 Q350 650 320 652 Q290 650 262 600 Q248 540 262 470 Z', OCR, 5)
    s += ln('M300 520 q6 8 0 14 M336 540 q6 8 0 14 M314 580 q6 8 0 14', '#E9CBA3', 3)
    for x in (264, 328):
        s += f'<rect x="{x}" y="556" width="48" height="94" rx="24" fill="{OF}" stroke="{O}" stroke-width="{W}"></rect>'
        s += ln(f'M{x+3} 580 Q{x+24} 588 {x+45} 580 M{x+3} 600 Q{x+24} 608 {x+45} 600', OST, 7)
        s += p(f'M{x-4} 650 Q{x-6} 616 {x+24} 614 Q{x+54} 616 {x+52} 650 Z', OCR, 6)
        s += ln(f'M{x+14} 634 L{x+14} 650 M{x+34} 634 L{x+34} 650', O, 3.5)
    s += '<!--P:kepala-->'
    s += pn('M236 438 Q320 472 404 438 L404 452 Q320 488 236 452 Z', '#7A3509', 0.25)
    s += op('M214 276 L198 168 Q198 154 212 160 L236 180 L230 196 L250 198 L296 230 Z', OF) + p('M226 252 L214 192 L230 206 L246 216 L270 232 Z', '#F2A79E', 3)
    s += op('M426 276 L442 162 L344 230 Z', OF) + p('M416 252 L430 190 L372 232 Z', '#F2A79E', 3)
    s += op('M226 322 L180 330 L200 344 L166 356 L196 368 L170 386 L204 392 L188 412 L226 408 L244 420 Z', OF)
    s += op('M414 322 L460 330 L440 344 L474 356 L444 368 L470 386 L436 392 L452 412 L414 408 L396 420 Z', OF)
    s += f'<ellipse cx="320" cy="330" rx="136" ry="112" fill="{OF}" stroke="{O}" stroke-width="{W}"></ellipse>'
    s += pn('M392 232 Q456 270 456 330 Q456 400 360 440 Q430 390 430 330 Q430 280 392 232 Z', OFS)
    s += ln('M200 300 Q216 246 290 226', '#FFC27E', 6)
    s += ln('M296 232 Q306 262 298 290 M320 226 L320 284 M344 232 Q334 262 342 290', OST, 10) + ln('M186 352 L214 356 M184 376 L214 376 M454 352 L426 356 M456 376 L426 376', OST, 7)
    s += ln('M242 294 L254 314 M252 290 L264 310 M262 288 L272 304', '#7A3509', 3.5)
    s += f'<ellipse cx="320" cy="424" rx="30" ry="16" fill="{OCR}"></ellipse><ellipse cx="298" cy="394" rx="32" ry="26" fill="{OCR}"></ellipse><ellipse cx="342" cy="394" rx="32" ry="26" fill="{OCR}"></ellipse>'
    s += ln('M268 380 Q262 410 290 420 Q306 440 320 440 Q334 440 350 420 Q378 410 372 380', O, 4, ' opacity="0.5"')
    s += ''.join(f'<circle cx="{x}" cy="{y}" r="2.4" fill="#C9A985"></circle>' for x, y in ((286, 392), (296, 400), (282, 404), (354, 392), (344, 400), (358, 404)))
    s += '<!--P:wajah-->'
    for cx in (264, 376):
        s += f'<ellipse cx="{cx}" cy="336" rx="28" ry="24" fill="#BFCD3C" stroke="{O}" stroke-width="5"></ellipse>'
        if face == 'sok':
            s += f'<ellipse cx="{cx+4}" cy="340" rx="6.5" ry="18" fill="#1B1A14"></ellipse><circle cx="{cx-8}" cy="344" r="4.5" fill="#FFFFFF"></circle>'
    s += pn('M232 310 L298 310 L298 338 Q264 324 232 336 Z', OF) + ln('M234 336 Q264 324 296 338', O, 6)
    s += pn('M342 310 L408 310 L408 336 Q376 324 342 338 Z', OF) + ln('M344 338 Q376 324 406 336', O, 6)
    s += p('M304 366 Q320 358 336 366 Q328 382 320 385 Q312 382 304 366 Z', '#E5787A', 4)
    s += ln('M320 385 L320 395 M294 399 Q307 409 320 395 Q334 405 350 389', O, 5) + p('M335 399 L339 410 L343 397 Z', '#FFFFFF', 2)
    s += ln('M266 390 Q230 380 192 382 M266 400 Q228 400 190 410 M374 390 Q410 380 448 382 M374 400 Q412 400 450 410', O, 3)
    s += '<!--P:aksesori-->'
    s += f'<g transform="rotate(-18 424 296)"><rect x="398" y="286" width="54" height="20" rx="10" fill="#F2D0A4" stroke="{O}" stroke-width="4"></rect><rect x="416" y="288" width="18" height="16" rx="3" fill="#E2B582"></rect></g>'
    s += op('M220 428 Q320 480 420 428 L406 460 Q320 510 234 460 Z', 'url(#cs-kawung)', 6)
    s += op('M306 474 L282 522 L304 516 L314 480 Z', 'url(#cs-kawung)', 5) + op('M334 474 L360 520 L338 516 L326 480 Z', 'url(#cs-kawung)', 5)
    s += f'<ellipse cx="320" cy="472" rx="16" ry="12" fill="#2B3775" stroke="{O}" stroke-width="5"></ellipse>'
    return s
