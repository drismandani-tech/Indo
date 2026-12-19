"""Ubah paket karakter-v4 (SVG) menjadi data TypeScript: tiap grup <g id> per tokoh + wajah per ekspresi.
Desain tokoh TIDAK diubah; hanya ID diberi awalan unik supaya beberapa tokoh aman tampil di satu frame.
python3 -I scripts/bulat-lidi/buat_data_karakter.py karakter-v4 src/bulat-lidi/data-karakter.ts"""
import json, re, sys, os
import xml.etree.ElementTree as ET

SRC, OUT = sys.argv[1:3]
NS = 'http://www.w3.org/2000/svg'
ET.register_namespace('', NS)
rig = json.load(open(os.path.join(SRC, 'rig.json'), encoding='utf-8'))

def ser(el):
    s = ET.tostring(el, encoding='unicode')
    return s.replace(' xmlns="http://www.w3.org/2000/svg"', '').replace('xmlns:ns0="http://www.w3.org/2000/svg" ', '').replace('ns0:', '')

def baca(path, awalan):
    raw = open(path, encoding='utf-8').read()
    ids = set(re.findall(r'\bid="([^"]+)"', raw))
    for i in sorted(ids, key=len, reverse=True):
        if i in ('kaki','ransel','badan','lengan-kiri','lengan-kanan','kepala','wajah','topi','ekor','aksesori','bayangan','leher'):
            continue
        raw = re.sub(r'id="%s"' % re.escape(i), 'id="%s%s"' % (awalan, i), raw)
        raw = re.sub(r'#%s\b(?![-\w])' % re.escape(i), '#%s%s' % (awalan, i), raw)
    root = ET.fromstring(raw)
    defs = ''.join(ser(c) for d in root.findall('{%s}defs' % NS) for c in d)
    induk = {c: p for p in root.iter() for c in p}
    grup, attr = {}, {}
    for g in root.iter('{%s}g' % NS):
        if not g.get('id'):
            continue
        tr, p = [], induk.get(g)
        while p is not None and p is not root:  # transform pembungkus (mis. Oyen: translate(0 112))
            if p.get('transform'):
                tr.insert(0, p.get('transform'))
            p = induk.get(p)
        grup[g.get('id')] = ''.join(ser(c) for c in g)
        a = {k: v for k, v in g.attrib.items() if k != 'id'}
        if tr:
            a['wadah'] = ' '.join(tr)
        attr[g.get('id')] = a
    return defs, grup, attr

data = {'tokoh': {}, 'figuran': {}}  # figuran: ekspresi tambahan dari karakter-v4-tambahan/ (wajah_figuran.py)
for nama, info in rig['tokoh'].items():
    defs, grup, attr = baca(os.path.join(SRC, 'tokoh', nama + '.svg'), nama + '-')
    wajah = {}
    for eks in info['ekspresi']:
        d2, g2, a2 = baca(os.path.join(SRC, 'wajah', '%s-%s.svg' % (nama, eks)), '%s-%s-' % (nama, eks))
        wajah[eks] = {'defs': d2, 'grup': g2, 'attr': a2}
    data['tokoh'][nama] = {'defs': defs, 'grup': grup, 'attr': attr, 'lapisan': info['lapisan'],
                           'titik_putar': info['titik_putar'], 'wajah': wajah}
for nama in rig['figuran']:
    defs, grup, attr = baca(os.path.join(SRC, 'figuran', nama + '.svg'), 'fig-' + nama + '-')
    wajah = {}
    tambahan = os.path.join(os.path.dirname(os.path.abspath(SRC)), 'karakter-v4-tambahan')
    for f in sorted(os.listdir(tambahan)) if os.path.isdir(tambahan) else []:
        if f.startswith('figuran-%s-' % nama):
            eks = f[len('figuran-%s-' % nama):-4]
            d2, g2, a2 = baca(os.path.join(tambahan, f), 'fig-%s-%s-' % (nama, eks))
            wajah[eks] = {'defs': d2, 'grup': g2, 'attr': a2}
    data['figuran'][nama] = {'defs': defs, 'grup': grup, 'attr': attr, 'lapisan': [g for g in grup], 'wajah': wajah or None}
open(OUT, 'w', encoding='utf-8').write('// DIBUAT OTOMATIS dari karakter-v4/ oleh scripts/bulat-lidi/buat_data_karakter.py. Jangan diedit.\n'
    '/* eslint-disable */\nexport const DATA_KARAKTER = ' + json.dumps(data, ensure_ascii=False) + ' as const;\n')
print({k: list(v['grup']) for k, v in data['tokoh'].items()})
print({k: list(v['wajah']['senyum' if k != 'si-oyen' else 'senang']['grup']) for k, v in data['tokoh'].items()})
print(os.path.getsize(OUT))
