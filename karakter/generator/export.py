# Ekspor semua pose tokoh ke SVG (transparan). Jalankan: python3 export.py
import os
from final import CHARS
from smooth import person
DEFS='<defs><linearGradient id="shd" x1="0" x2="1" y1="0" y2="0.25"><stop offset=".45" stop-color="#3a2050" stop-opacity="0"/><stop offset="1" stop-color="#3a2050" stop-opacity=".22"/></linearGradient></defs>'
names=['dimas','kumis','rara','ibu']
labels={'ibu':['ramah','kaget']}
out=os.environ.get('OUT','paket/karakter/svg')
os.makedirs(out,exist_ok=True)
for n,(c,ps) in zip(names,CHARS):
    for lab,p in zip(labels.get(n,['santai','kepedasan']),ps):
        svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 50 300 410" width="600" height="820">{DEFS}{person(c,p)}</svg>'
        open(f'{out}/{n}_{lab}.svg','w').write(svg)
print('ok')
