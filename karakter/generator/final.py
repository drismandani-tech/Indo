from smooth import *
from chars3 import dimas,kumis,ibu,pz as PZ,cell,P_santai,P_hot,CH
from rara import rara1
import copy
def shorten(p,top=24,hipdy=-10,armdy=20):
    p=copy.deepcopy(p)
    p['head']=(p['head'][0],p['head'][1]+top);p['chest']=(p['chest'][0],p['chest'][1]+top);p['hip']=(p['hip'][0],p['hip'][1]+hipdy)
    p['legs']=[((k[0],k[1]+hipdy/2),a) for k,a in p['legs']]
    for a in p['arms']:a['e']=(a['e'][0],a['e'][1]+armdy);a['w']=(a['w'][0],a['w'][1]+armdy)
    return p
HS=1.2
def compact(c,p,k=.8):
    p=copy.deepcopy(p);ch0=p['chest'];hp0=p['hip']
    ch=(ch0[0],220+(ch0[1]-150));hp=(hp0[0],330+(hp0[1]-292));hd=(p['head'][0],160+(p['head'][1]-76))
    for s,a in zip((-1,1),p['arms']):
        so=add(ch0,R(p['st'],(s*c['sw'],0)));sn=add(ch,R(p['st'],(s*c['sw'],0)))
        for key in('e','w'):a[key]=(sn[0]+(a[key][0]-so[0])*k,sn[1]+(a[key][1]-so[1])*k)
    p['legs']=[((kn[0],384+(kn[1]-366)*.5),an) for kn,an in p['legs']]
    p['chest'],p['hip'],p['head']=ch,hp,hd
    return p
rp=[P_santai(rara1,dict(e=(212,196),w=(212,136),k='hold',obj=CH)),
    P_hot(dict(e=(82,208),w=(104,142),k='open',front=1),dict(e=(222,208),w=(200,142),k='open',front=1))]
CHARS=[]
for c,ps in ((dimas,PZ['dimas']),(kumis,PZ['kumis']),(rara1,rp),(ibu,PZ['ibu'])):
    c2=dict(c,hs=HS)
    if c2.get('hijab'):c2['hijab_short']=1
    CHARS.append((c2,[compact(c2,p) for p in ps]))
(dimas,PZd),(kumis,PZk),(rara1,rp),(ibu,PZi)=CHARS
PZ=dict(dimas=PZd,kumis=PZk,ibu=PZi)
I=INK
rows=[('A','MAS DIMAS','anak muda, kaos oranye bergaris, jeans, sneakers',dimas,PZ['dimas'],'#fff1e6',('santai','kepedasan')),
      ('B','BANG KUMIS','kumis, kemeja batik, handuk di leher (diikat di kepala saat kepedasan)',kumis,PZ['kumis'],'#e8f3ff',('santai','kepedasan')),
      ('C','NENG RARA','kuncir kuda, poni samping, kacamata bulat, hoodie kuning',rara1,rp,'#fde8f0',('santai','kepedasan')),
      ('','IBU SRI (pemilik warung)','hijab, daster batik, celemek, pegang ulekan',ibu,PZ['ibu'],'#eaf6ef',('ramah','kaget'))]
W,H=1080,2300;RH=530
svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><defs><linearGradient id="shd" x1="0" x2="1" y1="0" y2="0.25"><stop offset=".45" stop-color="#3a2050" stop-opacity="0"/><stop offset="1" stop-color="#3a2050" stop-opacity=".22"/></linearGradient></defs><style>.t{{font:900 58px Montserrat,sans-serif;fill:{I}}} .h{{font:900 42px Montserrat,sans-serif;fill:{I}}} .s{{font:600 24px Montserrat,sans-serif;fill:#555}} .lab{{font:800 26px Montserrat,sans-serif;fill:#666;text-anchor:middle}} .tag{{font:900 34px Montserrat,sans-serif;fill:#fff;text-anchor:middle}}</style><rect width="{W}" height="{H}" fill="#fbfaf6"/>'
svg+=f'<text x="60" y="100" class="t">Desain Tokoh Final</text><text x="60" y="146" class="s">Referensi untuk projek · kiri santai, kanan kepedasan</text>'
for i,(k,name,desc,c,p,bg,labs) in enumerate(rows):
    y=190+i*RH
    svg+=f'<rect x="30" y="{y}" width="1020" height="{RH-30}" rx="36" fill="{bg}"/>';tx=60
    if k:svg+=f'<circle cx="86" cy="{y+56}" r="32" fill="{I}"/><text x="86" y="{y+68}" class="tag">{k}</text>';tx=134
    svg+=f'<text x="{tx}" y="{y+70}" class="h">{name}</text><text x="{tx}" y="{y+106}" class="s">{desc}</text>'
    svg+=cell(170,y+100,person(c,p[0]),labs[0])+cell(620,y+100,person(c,p[1]),labs[1])
svg+='</svg>'
open('final.html','w').write(f'<html><body style="margin:0">{svg}</body></html>')
