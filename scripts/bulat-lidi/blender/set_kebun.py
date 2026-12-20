"""Set 3D: kebun pala Banda abad ke-17 — pohon pala berbuah di bawah pohon kenari tinggi (peneduh),
jalan tanah, pagar bambu, keranjang panen, rumah asap (pengering pala).

Pakai:
  ~/bpyenv/bin/python scripts/bulat-lidi/blender/set_kebun.py --sudut sedang --out public/sets/pulau-run-v2
Sudut: sedang, sore, bendera, dekat, penuh-senja, pala-terbelah
"""
import argparse
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(__file__))
import bpy  # noqa: E402
import bmesh  # noqa: E402
from mathutils import Vector, noise  # noqa: E402

import umum as U  # noqa: E402
import alam as A  # noqa: E402

ap = argparse.ArgumentParser()
ap.add_argument('--sudut', default='sedang')
ap.add_argument('--out', default=os.path.join(U.AKAR, 'public/sets/pulau-run-v2'))
ap.add_argument('--sampel', type=int, default=80)
ap.add_argument('--skala', type=float, default=1.0)
ap.add_argument('--tanpa-depan', action='store_true')
ap.add_argument('--hanya-json', action='store_true')
a = ap.parse_args(sys.argv[1:])
S = U.adegan_baru(int(1296 * a.skala), int(2304 * a.skala), a.sampel)
SORE = a.sudut in ('sore', 'penuh-senja')


def tinggi_tanah(x, y):
    z = 0.025 * noise.noise(Vector((x * 0.5, y * 0.5, 0.2)))
    z += 0.35 * noise.noise(Vector((x * 0.06, y * 0.06, 1.1)))
    if y < -18:
        z += 0.02 * (-18 - y) ** 1.5  # bukit di belakang
    return z


def di_jalan(x, y):
    # jalan tanah berkelok dari depan kamera ke belakang
    pusat = 0.8 * math.sin(y * 0.12)
    return abs(x - pusat) < 0.75 + 0.15 * noise.noise(Vector((x, y, 3)))


# ---------------------------------------------------------------- tanah
def buat_tanah():
    bm = bmesh.new()
    n = 230
    x0, x1, y0, y1 = -45, 45, -70, 20
    vs = [[bm.verts.new((x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * j / n,
                         tinggi_tanah(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * j / n))) for i in range(n + 1)] for j in range(n + 1)]
    for j in range(n):
        for i in range(n):
            f = bm.faces.new((vs[j][i], vs[j][i + 1], vs[j + 1][i + 1], vs[j + 1][i]))
            c = f.calc_center_median()
            f.material_index = 2 if di_jalan(c.x, c.y) else (0 if noise.noise(Vector((c.x * 0.25, c.y * 0.25, 7))) > -0.1 else 1)
    ob = U.objek_mesh('tanah', bm, U.bahan_pbr('serasah', 'forest_leaves_02', skala=0.45))
    ob.data.materials.append(U.bahan_pbr('tanah_hutan', 'forest_ground_04', skala=0.4))
    ob.data.materials.append(U.bahan_pbr('jalan_tanah', 'forest_ground_04', skala=0.5, hsv=(0.5, 0.7, 1.25)))
    return ob


buat_tanah()
rr = random.Random(21)

# pohon pala berbaris (kebun / perken), hindari jalan
VARIAN = [A.buat_pohon_pala(f'pala_v{i}', (0, 0, -500), 6.5, seed=i * 17 + 3) for i in range(4)]
pala = []
for gx in range(-6, 7):
    for gy in range(-9, 3):
        x = gx * 3.6 + rr.uniform(-0.8, 0.8)
        y = gy * 3.8 + rr.uniform(-0.8, 0.8)
        if di_jalan(x, y) or abs(x - 0.8 * math.sin(y * 0.12)) < 2.0:
            continue
        if y > 0 and abs(x) < 4:
            continue
        pala.append(A.salin_objek(rr.choice(VARIAN), (x, y, tinggi_tanah(x, y)), rr.uniform(0, 6.3), rr.uniform(0.85, 1.15)))

for k in range(60):
    x, y = rr.uniform(-40, 40), rr.uniform(-68, -36)
    pala.append(A.salin_objek(rr.choice(VARIAN), (x, y, tinggi_tanah(x, y)), rr.uniform(0, 6.3), rr.uniform(0.9, 1.3)))

# pohon kenari (peneduh) tinggi
kenari = U.impor_gltf('island_tree_02', (-6.5, -9, tinggi_tanah(-6.5, -9) - 0.2), 0.5, 3.0)
for (x, y, r) in [(7, -6, 1.6), (-12, -20, 2.8), (12, -22, 0.9), (-3, -30, 2.0), (20, -12, 0.3), (-20, -6, 4.1),
                  (4, -42, 1.1), (-15, -40, 3.3), (25, -35, 5.0), (-28, -28, 1.7)]:
    U.impor_gltf('island_tree_02', (x, y, tinggi_tanah(x, y) - 0.2), r, rr.uniform(2.6, 3.4), salin_dari=kenari)
# semak & paku di bawah
paku = U.impor_gltf('fern_02', (2.2, -1.5, tinggi_tanah(2.2, -1.5)), 0.5, 1.1)
semak = U.impor_gltf('shrub_04', (-2.3, -4.0, tinggi_tanah(-2.3, -4.0)), 1.0, 2.2)
for k in range(70):
    x, y = rr.uniform(-25, 25), rr.uniform(-40, 8)
    if di_jalan(x, y):
        continue
    if rr.random() < 0.55:
        U.impor_gltf('fern_02', (x, y, tinggi_tanah(x, y)), rr.uniform(0, 6.3), rr.uniform(0.9, 1.4), salin_dari=paku)
    else:
        U.impor_gltf('shrub_04', (x, y, tinggi_tanah(x, y)), rr.uniform(0, 6.3), rr.uniform(1.8, 2.8), salin_dari=semak)

# pagar bambu di tepi jalan
bambu = U.bahan_polos('bambu_pagar', (0.52, 0.42, 0.22), kasar=0.5)
bm = bmesh.new()
for y in [i * 1.2 for i in range(-16, 4)]:
    for sisi in (-1, 1):
        x = 0.8 * math.sin(y * 0.12) + sisi * 1.25
        z = tinggi_tanah(x, y)
        A._tabung(bm, [Vector((x, y, z - 0.05)), Vector((x, y, z + 0.95))], lambda t: 0.03, K=8)
U.objek_mesh('tiang_pagar', bm, bambu)
for sisi in (-1, 1):
    for h in (0.35, 0.75):
        bm = bmesh.new()
        pts = [Vector((0.8 * math.sin(y * 0.12) + sisi * 1.25, y, tinggi_tanah(0, y) + h)) for y in [-19 + i * 0.5 for i in range(46)]]
        A._tabung(bm, pts, lambda t: 0.02, K=6)
        U.objek_mesh('palang', bm, bambu)

# keranjang panen berisi buah pala
keranjang = U.impor_gltf('wicker_basket_02', (1.6, -0.6, tinggi_tanah(1.6, -0.6)), 0.4, 1.4)
U.impor_gltf('wicker_basket_01', (-1.9, -2.6, tinggi_tanah(-1.9, -2.6)), 1.2, 1.3)
B = A.bahan_pala()
def bola_banyak(nama, titik, r, bahan):
    bm = bmesh.new()
    for p in titik:
        g = bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=8, radius=r)
        for v in g['verts']:
            v.co += Vector(p)
    return U.objek_mesh(nama, bm, bahan)


bola_banyak('buah_keranjang', [(1.6 + rr.uniform(-0.12, 0.12), -0.6 + rr.uniform(-0.12, 0.12), tinggi_tanah(1.6, -0.6) + 0.22 + rr.uniform(0, 0.05)) for _ in range(14)], 0.045, B['buah'])
jatuh = [(x, y, tinggi_tanah(x, y) + 0.03) for x, y in [(rr.uniform(-6, 6), rr.uniform(-12, 2)) for _ in range(30)]]
bola_banyak('buah_jatuh', jatuh[:20], 0.04, B['buah'])
bola_banyak('biji_jatuh', jatuh[20:], 0.03, B['biji'])

# rumah asap (pengering pala) di belakang
kayu = U.bahan_pbr('dinding_papan', 'brown_planks_05', skala=1.2, hsv=(0.5, 0.8, 0.9))
genteng = U.bahan_pbr('genteng', 'clay_roof_tiles', skala=0.8)
hx, hy = -5.5, -15
hz = tinggi_tanah(hx, hy)
bpy.ops.mesh.primitive_cube_add(size=1, location=(hx, hy, hz + 1.2))
rumah = bpy.context.active_object
rumah.scale = (4.2, 3.2, 2.4)
rumah.data.materials.append(kayu)
bm = bmesh.new()
v = [bm.verts.new(p) for p in [(-2.5, -2.0, 0), (2.5, -2.0, 0), (2.5, 2.0, 0), (-2.5, 2.0, 0), (-2.5, 0, 1.5), (2.5, 0, 1.5)]]
bm.faces.new((v[0], v[1], v[5], v[4]))
bm.faces.new((v[3], v[4], v[5], v[2]))
bm.faces.new((v[0], v[4], v[3]))
bm.faces.new((v[1], v[2], v[5]))
atap = U.objek_mesh('atap', bm, genteng)
atap.location = (hx, hy, hz + 2.4)
for p in atap.data.polygons:
    p.use_smooth = False

# bendera VOC (merah-putih-biru Belanda) di tiang — hanya untuk sudut "bendera"
if a.sudut == 'bendera':
    bx, by = -1.6, -4.5
    bpy.ops.mesh.primitive_cylinder_add(radius=0.05, depth=6.0, location=(bx, by, tinggi_tanah(bx, by) + 3.0))
    bpy.context.active_object.data.materials.append(U.bahan_pbr('tiang', 'brown_planks_05', skala=2))
    bm = bmesh.new()
    NX, NY = 24, 12
    grid = []
    for j in range(NY + 1):
        baris = []
        for i in range(NX + 1):
            u, w = i / NX, j / NY
            baris.append(bm.verts.new((bx + 0.06 + u * 1.9, by + 0.12 * math.sin(u * 7 + w) * u, tinggi_tanah(bx, by) + 4.6 + w * 1.2 - 0.12 * u * u)))
        grid.append(baris)
    for j in range(NY):
        for i in range(NX):
            f = bm.faces.new((grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]))
            f.material_index = 2 - min(2, j * 3 // NY)  # j besar = atas = merah (indeks 0)
    kain = U.objek_mesh('bendera', bm)
    for w in [(0.62, 0.05, 0.04), (0.9, 0.9, 0.88), (0.04, 0.12, 0.45)]:
        kain.data.materials.append(U.bahan_polos('kain', w, kasar=0.8, transl=0.2))
    kain.modifiers.new('tebal', 'SOLIDIFY').thickness = 0.005

# ---------------------------------------------------------------- cahaya
if SORE:
    U.langit_hdri('lonely_road_afternoon_puresky_4k.hdr', kuat_cahaya=1.3, kuat_latar=1.0)
    U.matahari(azimut_deg=20, elevasi_deg=20, kuat=5.0, sudut_deg=1.2, warna=(1.0, 0.62, 0.36))
    S.view_settings.exposure = 0.5
else:
    U.langit_hdri('kloofendal_43d_clear_puresky_4k.hdr', kuat_cahaya=1.0, kuat_latar=1.0)
    S.view_settings.exposure = 0.3
    U.matahari(azimut_deg=135, elevasi_deg=52, kuat=4.2, sudut_deg=1.0)

# ---------------------------------------------------------------- sudut kamera
SUDUT = {
    'sedang': {'kam': (1.4, 5.0, 1.35), 'lihat': (-0.6, -4.0, 0.6), 'lensa': 32,
               'tokoh_kam': {'kang-ulik': (6.4, 0.05), 'figuran-petani': (7.4, 0.95), 'figuran-ibu-warung': (7.9, -0.8)}},
    'sore': {'kam': (-1.2, 4.6, 1.35), 'lihat': (0.8, -4.0, 0.45), 'lensa': 32, 'tokoh_kam': {'kang-ulik': (5.6, -0.1)}},
    'bendera': {'kam': (1.0, 1.5, 1.3), 'lihat': (-1.6, -4.5, 3.6), 'lensa': 28, 'tokoh_kam': {}},
    'dekat': {'kam': (4.0, 3.4, 2.1), 'lihat': (2.0, 5.5, 2.3), 'lensa': 35, 'tokoh_kam': {}},
    'penuh-senja': {'kam': (0.6, 5.5, 1.4), 'lihat': (0.0, -4.0, 0.55), 'lensa': 30,
                    'tokoh_kam': {'figuran-pemuda': (7.4, 1.25), 'figuran-ibu-warung': (7.2, -1.25), 'figuran-bapak-sarung': (6.3, 0.62),
                                  'figuran-pekerja': (6.2, -0.62), 'figuran-petani': (5.6, 0.0), 'figuran-pemuda#2': (8.8, 0.15)}},
    'pala-terbelah': {'kam': (0.62, 1.5, 0.4), 'lihat': (0.2, 0.75, 0.16), 'lensa': 40, 'tokoh_kam': {}},
}
cfg = SUDUT[a.sudut]
cam = U.kamera(cfg['kam'], cfg['lihat'], lensa=cfg['lensa'])
depan = []
if a.sudut == 'pala-terbelah':
    x, y = 0.2, 0.75
    alas = U.impor_gltf('wicker_basket_01', (x, y, tinggi_tanah(x, y)), 0.3, 1.4)
    pt = A.buat_pala_terbelah((x, y, tinggi_tanah(x, y) + 0.2), skala=1.5, rot=-0.52, buka=1.0)
    bola_banyak('buah_alas', [(x + rr.uniform(-0.15, 0.15), y - 0.1 + rr.uniform(-0.06, 0.04), tinggi_tanah(x, y) + 0.17) for _ in range(5)], 0.045, B['buah'])
    cam.data.dof.use_dof = True
    cam.data.dof.focus_distance = (Vector((x, y, tinggi_tanah(x, y) + 0.19)) - cam.location).length
    cam.data.dof.aperture_fstop = 2.0
if a.sudut == 'dekat':
    # dahan pala sangat dekat kamera (lapisan depan)
    # pohon pala di sinar matahari, tepi tajuknya ~1,3 m dari kamera; fokus ke buahnya
    A.buat_pohon_pala('pala_dekat', (2.0, 5.5, tinggi_tanah(2.0, 5.5)), 4.0, seed=77, n_daun=7000, n_buah=60)
    cam.data.dof.use_dof = True
    cam.data.dof.focus_distance = 1.9
    cam.data.dof.aperture_fstop = 2.8
if a.sudut in ('sedang', 'sore', 'penuh-senja'):
    letak = [(2.3, -0.42, 0.3), (2.8, 0.5, 1.9)] if a.sudut != 'penuh-senja' else [(2.3, -0.6, 0.3), (2.6, 0.7, 1.9), (3.3, -1.05, 1.1)]
    for (mj, kn, r) in letak:
        x, y = A.titik_kamera(cam, mj, kn)
        U.impor_gltf('wicker_basket_02', (x, y, tinggi_tanah(x, y)), r, 1.4, salin_dari=keranjang)
        bola_banyak('buah_k', [(x + rr.uniform(-0.12, 0.12), y + rr.uniform(-0.12, 0.12), tinggi_tanah(x, y) + 0.24 + rr.uniform(0, 0.05)) for _ in range(16)], 0.045, B['buah'])
    x, y = A.titik_kamera(cam, 2.0, 0.05)
    bola_banyak('buah_jalan', [(x + rr.uniform(-0.5, 0.5), y + rr.uniform(-0.6, 0.6), tinggi_tanah(x, y) + 0.03) for _ in range(9)], 0.04, B['buah'])
if a.sudut in ('sedang', 'sore', 'penuh-senja'):
    # daun pala di tepi atas (lapisan depan, buram)
    x, y = A.titik_kamera(cam, 2.2, -1.9 if a.sudut != 'sore' else 1.9)
    depan.append(A.buat_pohon_pala('pala_depan', (x, y, tinggi_tanah(x, y) - 0.6), 5.0, seed=78, n_daun=5000, n_buah=12))

tokoh = {n: A.titik_kamera(cam, mj, kn) for n, (mj, kn) in cfg['tokoh_kam'].items()}
A.selesaikan('kebun', a.sudut, cam, tokoh, depan, a.out, tinggi_tanah, a.hanya_json, a.tanpa_depan)
