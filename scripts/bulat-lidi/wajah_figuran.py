"""Buat ekspresi tambahan untuk figuran karakter-v4 memakai generator resmi paket (heads.py),
tanpa mengubah file asli. Hasil: karakter-v4-tambahan/figuran-<nama>-<ekspresi>.svg (hanya grup wajah).
python3 -I scripts/bulat-lidi/wajah_figuran.py karakter-v4/generator karakter-v4-tambahan"""
import os, sys
GEN, OUT = sys.argv[1:3]
sys.path.insert(0, os.path.abspath(GEN))
os.chdir(os.path.abspath(GEN))
import sederhana as S
from heads import FACE, human_face
import sederhana2 as S2
KULIT = {'bapak-sarung': 0, 'ibu-warung': 0, 'pekerja': 2, 'pemuda': 3, 'petani': 1}
HIJAB = {'ibu-warung'}
os.makedirs(os.path.join('..', '..', OUT), exist_ok=True)
for nama, sk in KULIT.items():
    for eks in ['kesal', 'kaget', 'mikir', 'ketawa', 'sedih', 'bicara', 'kedip', 'senyum']:
        cfg = dict(FACE['tika'] if nama in HIJAB else S2.FIGFACE, skin=S.SKINS[sk])
        isi = human_face(cfg, eks)
        open(os.path.join('..', '..', OUT, f'figuran-{nama}-{eks}.svg'), 'w').write(
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 640"><g id="wajah">{isi}</g></svg>')
print('ok')
