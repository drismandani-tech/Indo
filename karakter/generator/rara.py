from smooth import *
from chars3 import P_santai,P_hot,CH
I=INK
rara1=dict(skin='#f3cfab',hotskin='#f39a82',shirt='#ffc93c',shirt2='#f2a91c',hoodie=1,sleeve='long',pants='#4a5fc9',shoe='sneaker',shoecol='#ffffff',sole='#ff7f9a',sw=40,ww=33,glasses=1,doteyes=True,lashes=1,glasscol='#5a3424',
  hair_back=f'<path d="M18,-52 C46,-66 74,-50 70,-18 C68,4 74,24 86,34 C62,38 50,20 52,-2 C52,-20 40,-34 22,-38Z" fill="#5a3424" stroke="{I}" stroke-width="4.5" stroke-linejoin="round"/><path d="M-44,-6 C-50,20 -48,40 -40,52 L-30,40 C-36,26 -36,10 -34,-4Z M44,-6 C50,20 48,40 40,52 L30,40 C36,26 36,10 34,-4Z" fill="#5a3424" stroke="{I}" stroke-width="4.5" stroke-linejoin="round"/>',
  hair=f'<path d="M-43,6 C-50,-40 -12,-64 10,-58 C38,-56 52,-34 44,6 C42,-10 36,-22 26,-28 C14,-10 -10,-6 -30,-14 C-36,-10 -40,-2 -43,6Z" fill="#5a3424" stroke="{I}" stroke-width="4.5" stroke-linejoin="round"/><path d="M-6,-50 Q14,-44 24,-30 M-30,-30 Q-22,-44 -8,-48" stroke="#8a5a42" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M58,-30 Q66,-6 74,16" stroke="#7a4a35" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="34" cy="-46" r="7" fill="#ff7f9a" stroke="{I}" stroke-width="3.5"/>')
rara2=dict(skin='#ecbf98',hotskin='#f09579',shirt='#4f86c6',shirt2='#3c6ea8',sleeve='long',pants='#f1e4c8',shoe='sneaker',shoecol='#ffffff',sole='#4f86c6',sw=40,ww=33,
  hijab='#9fd3c7',hijab2='#7bb8aa',hijab_short=1,jacket=1)
pz=lambda c:[P_santai(c,dict(e=(212,196),w=(212,136),k='hold',obj=CH)),
          P_hot(dict(e=(82,208),w=(104,142),k='open',front=1),dict(e=(222,208),w=(200,142),k='open',front=1))]
def cell(x,y,inner,label,scale=.84):
    return f'<g transform="translate({x},{y}) scale({scale})"><ellipse cx="150" cy="440" rx="86" ry="11" fill="#000" opacity=".1"/>{inner}</g><text x="{x+150*scale}" y="{y+478*scale}" class="lab">{label}</text>'
rows=[('C1','NENG RARA — kuncir','kuncir kuda, poni samping, kacamata bulat, hoodie kuning',rara1,'#fde8f0'),
      ('C2','NENG RARA — hijab sporty','hijab mint, jaket denim, celana krem, sneakers',rara2,'#e6f6f2')]
W,H=1080,1260;RH=530
svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><defs><linearGradient id="shd" x1="0" x2="1" y1="0" y2="0.25"><stop offset=".45" stop-color="#3a2050" stop-opacity="0"/><stop offset="1" stop-color="#3a2050" stop-opacity=".22"/></linearGradient></defs><style>.t{{font:900 54px Montserrat,sans-serif;fill:{I}}} .h{{font:900 38px Montserrat,sans-serif;fill:{I}}} .s{{font:600 24px Montserrat,sans-serif;fill:#555}} .lab{{font:800 26px Montserrat,sans-serif;fill:#666;text-anchor:middle}} .tag{{font:900 28px Montserrat,sans-serif;fill:#fff;text-anchor:middle}}</style><rect width="{W}" height="{H}" fill="#fbfaf6"/>'
svg+=f'<text x="60" y="96" class="t">Neng Rara — desain ulang</text><text x="60" y="140" class="s">Pilih salah satu · kiri santai, kanan kepedasan</text>'
for i,(k,name,desc,c,bg) in enumerate(rows):
    y=180+i*RH
    svg+=f'<rect x="30" y="{y}" width="1020" height="{RH-30}" rx="36" fill="{bg}"/><circle cx="86" cy="{y+56}" r="32" fill="{I}"/><text x="86" y="{y+66}" class="tag">{k}</text><text x="134" y="{y+68}" class="h">{name}</text><text x="134" y="{y+104}" class="s">{desc}</text>'
    p=pz(c);svg+=cell(170,y+100,person(c,p[0]),'santai')+cell(620,y+100,person(c,p[1]),'kepedasan')
svg+='</svg>'
open('rara.html','w').write(f'<html><body style="margin:0">{svg}</body></html>')
