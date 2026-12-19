#!/usr/bin/env python3
"""Unduh aset CC0 Poly Haven ke aset-3d/ (tidak di-commit) + tulis manifest.
Pakai: python3 unduh_polyhaven.py hdri:<id>:<res> tex:<id>:<res> model:<id>:<res> ...
"""
import json, os, sys, urllib.request
AKAR = os.path.join(os.path.dirname(__file__), '..', '..', 'aset-3d')
MAN = os.path.join(os.path.dirname(__file__), '..', '..', 'aset-3d-manifest.json')
def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'indo-video-pipeline'})) as r:
        return r.read()
def simpan(url, path):
    if os.path.exists(path) and os.path.getsize(path) > 0: return
    os.makedirs(os.path.dirname(path), exist_ok=True)
    data = get(url); open(path, 'wb').write(data); print('  ', os.path.relpath(path, AKAR), len(data)//1024, 'KB')
man = json.load(open(MAN)) if os.path.exists(MAN) else {}
for arg in sys.argv[1:]:
    jenis, aid, res = arg.split(':')
    files = json.loads(get(f'https://api.polyhaven.com/files/{aid}'))
    print(jenis, aid)
    if jenis == 'hdri':
        f = files['hdri'][res]['hdr']; simpan(f['url'], f'{AKAR}/hdri/{aid}_{res}.hdr')
    elif jenis == 'tex':
        for peta in ['Diffuse', 'nor_gl', 'Rough', 'Displacement', 'AO', 'arm']:
            if peta in files and res in files[peta]:
                f = files[peta][res].get('jpg') or files[peta][res].get('png')
                simpan(f['url'], f'{AKAR}/tex/{aid}/{peta}.{f["url"].rsplit(".",1)[1]}')
    elif jenis == 'model':
        g = files['gltf'][res]['gltf']; d = f'{AKAR}/model/{aid}'
        simpan(g['url'], f'{d}/{aid}.gltf')
        for rel, inc in g.get('include', {}).items(): simpan(inc['url'], f'{d}/{rel}')
    man[aid] = {'jenis': jenis, 'resolusi': res, 'sumber': f'https://polyhaven.com/a/{aid}', 'lisensi': 'CC0 1.0', 'penulis': 'Poly Haven'}
json.dump(man, open(MAN, 'w'), indent=1, ensure_ascii=False)
