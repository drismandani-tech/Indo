from smooth import *
def P_santai(c,R_arm,L_arm=None,expr='smile'):
    return dict(hip=(154,292),ht=4,chest=(148,150),st=-3,head=(146,76),hr=-5,legs=[((138,364),(134,430)),((172,366),(184,430))],
                arms=[L_arm or dict(e=(150-c['sw']-24,212),w=(154-c['ww']+2,262)),R_arm],expr=expr)
def P_hot(L,Rr,expr='hot'):
    return dict(hip=(150,296),ht=0,chest=(150,154),st=0,head=(152,80),hr=6,legs=[((124,366),(114,430)),((178,366),(188,430))],arms=[L,Rr],expr=expr)
CH=rawit(-6,16,115,1.1)
TW='<path d="M-22,-6 Q0,-16 22,-6 L28,34 Q4,44 -26,30Z" fill="#fff" stroke="'+INK+'" stroke-width="4.5" stroke-linejoin="round"/>'
dimas=dict(skin='#e9b58c',hotskin='#ee8a68',shirt='#f2672e',shirt2='#f9a24f',stripes=1,pants='#3d5fa6',shoe='sneaker',shoecol='#f4f4f4',sole='#e2463a',sw=46,ww=34,watch=1,
  hair='<path d="M-42,-2 C-50,-44 -18,-68 8,-62 C36,-76 64,-46 44,-8 C40,-30 28,-38 12,-36 C-6,-46 -28,-30 -38,6 Z" fill="#231a16" stroke="'+INK+'" stroke-width="4.5" stroke-linejoin="round"/><path d="M-10,-56 Q10,-66 30,-58 M-26,-40 Q-14,-50 2,-50" stroke="#5a4a42" stroke-width="3.5" fill="none" stroke-linecap="round"/>')
kumis=dict(skin='#e7b07f',hotskin='#ee8364',shirt='#b8452f',batik=1,collar=1,towel=1,headtowel=1,kumis=1,shorts=1,pants='#3f5585',shoe='sandal',shoecol='#2f9e57',sw=52,ww=46,belly=14,
  hair='<path d="M-42,-2 C-46,-42 -20,-60 4,-56 C30,-60 50,-40 42,-4 C38,-22 26,-34 8,-32 C-8,-38 -28,-28 -38,-8 L-40,8Z" fill="#1f1a18" stroke="'+INK+'" stroke-width="4.5" stroke-linejoin="round"/><path d="M-20,-46 Q-4,-54 14,-50" stroke="#3a302c" stroke-width="3.5" fill="none" stroke-linecap="round"/>')
rara=dict(skin='#f3cfab',hotskin='#f39a82',shirt='#ffc93c',shirt2='#ffb21f',hoodie=1,sleeve='long',pants='#5b6bd6',shoe='sneaker',shoecol='#ffffff',sole='#9aa3f0',sw=40,ww=34,glasses=1,
  hair_back='<circle cx="-34" cy="-50" r="20" fill="#5a3424" stroke="'+INK+'" stroke-width="4.5"/><circle cx="34" cy="-50" r="20" fill="#5a3424" stroke="'+INK+'" stroke-width="4.5"/><path d="M-46,-10 C-58,40 -52,64 -36,66 Q0,72 36,66 C52,64 58,40 46,-10Z" fill="#5a3424" stroke="'+INK+'" stroke-width="4.5" stroke-linejoin="round"/>',
  hair='<path d="M-44,2 C-48,-44 -16,-58 0,-56 C16,-58 48,-44 44,2 C34,-20 18,-30 2,-26 C-14,-36 -32,-22 -44,2Z" fill="#5a3424" stroke="'+INK+'" stroke-width="4.5" stroke-linejoin="round"/>')
ibu=dict(skin='#efc09a',shirt='#2f8f6e',shirt2='#257a5d',lashes=1,brooch=1,dress=1,sleeve='long',apron=1,hijab='#c2477a',hijab2='#9e3462',shoe='sandal',shoecol='#8a5a3a',sw=48,ww=42,belly=8)

pz={
 'dimas':[P_santai(dimas,dict(e=(218,196),w=(214,134),k='hold',obj=CH),expr='smug'),
          P_hot(dict(e=(80,128),w=(76,68),k='open'),dict(e=(228,206),w=(200,136),k='open',front=1))],
 'kumis':[P_santai(kumis,dict(e=(230,204),w=(232,146),k='thumbup')),
          P_hot(dict(e=(76,200),w=(104,136),k='open',front=1),dict(e=(242,138),w=(236,78)))],
 'rara':[P_santai(rara,dict(e=(212,196),w=(212,136),k='hold',obj=CH)),
         P_hot(dict(e=(82,208),w=(104,142),k='open',front=1),dict(e=(222,208),w=(200,142),k='open',front=1))],
 'ibu':[P_santai(ibu,dict(e=(220,204),w=(234,156),k='hold',obj=cap(0,-8,0,48,14,'#8a8a94')),expr='happy'),
        P_hot(dict(e=(76,228),w=(104,152),k='open',front=1),dict(e=(224,228),w=(200,152),k='open',front=1),expr='shock')],
}
def cell(x,y,inner,label,scale=.84):
    return f'<g transform="translate({x},{y}) scale({scale})"><ellipse cx="150" cy="440" rx="86" ry="11" fill="#000" opacity=".1"/>{inner}</g><text x="{x+150*scale}" y="{y+478*scale}" class="lab">{label}</text>'
rows=[('A','MAS DIMAS','anak muda, kaos oranye bergaris, jeans, sneakers',dimas,'dimas','#fff1e6',('santai','kepedasan')),
      ('B','BANG KUMIS','kumis, kemeja batik, handuk di leher (diikat di kepala saat kepedasan)',kumis,'kumis','#e8f3ff',('santai','kepedasan')),
      ('C','NENG RARA','kacamata bulat (berembun kalau kepedasan), hoodie kuning',rara,'rara','#fde8f0',('santai','kepedasan')),
      ('','IBU SRI (pemilik warung)','hijab, daster batik, celemek, pegang ulekan',ibu,'ibu','#eaf6ef',('ramah','kaget'))]
W,H=1080,2300;RH=530
svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><defs><linearGradient id="shd" x1="0" x2="1" y1="0" y2="0.25"><stop offset=".45" stop-color="#3a2050" stop-opacity="0"/><stop offset="1" stop-color="#3a2050" stop-opacity=".22"/></linearGradient></defs><style>.t{{font:900 58px Montserrat,sans-serif;fill:{INK}}} .h{{font:900 42px Montserrat,sans-serif;fill:{INK}}} .s{{font:600 24px Montserrat,sans-serif;fill:#555}} .lab{{font:800 26px Montserrat,sans-serif;fill:#666;text-anchor:middle}} .tag{{font:900 34px Montserrat,sans-serif;fill:#fff;text-anchor:middle}}</style><rect width="{W}" height="{H}" fill="#fbfaf6"/>'
svg+=f'<text x="60" y="100" class="t">Pilihan Tokoh Baru (v5)</text><text x="60" y="146" class="s">Garis lebih luwes · kiri santai, kanan kepedasan</text>'
for i,(k,name,desc,c,key,bg,labs) in enumerate(rows):
    y=190+i*RH
    svg+=f'<rect x="30" y="{y}" width="1020" height="{RH-30}" rx="36" fill="{bg}"/>'
    tx=60
    if k:svg+=f'<circle cx="86" cy="{y+56}" r="32" fill="{INK}"/><text x="86" y="{y+68}" class="tag">{k}</text>';tx=134
    svg+=f'<text x="{tx}" y="{y+70}" class="h">{name}</text><text x="{tx}" y="{y+106}" class="s">{desc}</text>'
    svg+=cell(170,y+100,person(c,pz[key][0]),labs[0])+cell(620,y+100,person(c,pz[key][1]),labs[1])
svg+='</svg>'
open('sheet4.html','w').write(f'<html><body style="margin:0">{svg}</body></html>')
