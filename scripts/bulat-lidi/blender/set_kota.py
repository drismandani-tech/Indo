"""Set 3D: kota pelabuhan kecil abad ke-17 (Manhattan / Nieuw Amsterdam) — benteng batu bermeriam dan berbendera,
rumah gaya Belanda beratap genteng, kincir angin, dermaga kayu, kapal kayu tiga tiang di pelabuhan.

Pakai: ~/bpyenv/bin/python scripts/bulat-lidi/blender/set_kota.py --sudut lebar --out public/sets/pulau-run-v2
Sudut: lebar (bendera Belanda), bendera-merah (bendera Inggris di benteng), kapal-merah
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
ap.add_argument('--sudut', default='lebar')
ap.add_argument('--out', default=os.path.join(U.AKAR, 'public/sets/pulau-run-v2'))
ap.add_argument('--sampel', type=int, default=80)
ap.add_argument('--skala', type=float, default=1.0)
ap.add_argument('--tanpa-depan', action='store_true')
ap.add_argument('--hanya-json', action='store_true')
a = ap.parse_args(sys.argv[1:])
S = U.adegan_baru(int(1296 * a.skala), int(2304 * a.skala), a.sampel)
rr = random.Random(13)
INGGRIS = a.sudut in ('bendera-merah', 'kapal-merah')

# daratan di y < 0, laut pelabuhan di y > 0 (tepi batu)
def tinggi_tanah(x, y):
    z = 0.6 + 0.15 * noise.noise(Vector((x * 0.05, y * 0.05, 0.4)))
    if y > -2:
        z -= min(2.0, (y + 2) * 0.9)
    return z


def kotak(nama, pusat, ukuran, bahan, rot=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=pusat, rotation=(0, 0, rot))
    o = bpy.context.active_object
    o.name = nama
    o.scale = ukuran
    bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(bahan)
    return o


# tanah
bm = bmesh.new()
n = 160
vs = [[bm.verts.new((-90 + 180 * i / n, -120 + 130 * j / n, tinggi_tanah(-90 + 180 * i / n, -120 + 130 * j / n))) for i in range(n + 1)] for j in range(n + 1)]
for j in range(n):
    for i in range(n):
        f = bm.faces.new((vs[j][i], vs[j][i + 1], vs[j + 1][i + 1], vs[j + 1][i]))
        c = f.calc_center_median()
        f.material_index = 1 if c.y > -6 or (abs(c.x) < 3 and c.y < -6) else 0
tanah = U.objek_mesh('tanah', bm, U.bahan_pbr('rumput', 'leafy_grass', skala=0.4, hsv=(0.5, 1.2, 1.0)))
tanah.data.materials.append(U.bahan_pbr('jalan', 'forest_ground_04', skala=0.4, hsv=(0.5, 0.6, 1.2)))
A.buat_laut(dangkal=(0.012, 0.07, 0.075), tengah=(0.01, 0.06, 0.07), dalam=(0.008, 0.045, 0.06))
batu = U.bahan_pbr('batu_benteng', 'castle_wall_varriation', skala=0.5)
plester = U.bahan_pbr('plester_k', 'white_plaster_rough_01', skala=0.5, hsv=(0.5, 0.8, 1.0))
genteng = U.bahan_pbr('genteng_k', 'clay_roof_tiles', skala=0.7)
kayu = U.bahan_pbr('kayu_k', 'weathered_planks', skala=0.8, hsv=(0.5, 0.8, 0.8))
kotak('tanggul', (0, -1.2, -0.6), (180, 1.6, 2.4), batu)  # tepi batu pelabuhan

# ---------------------------------------------------------------- benteng (persegi, 4 bastion, berbenteng merlon)
BX, BY, BS, BT = 30.0, -23.0, 11.0, 4.5


def dinding(p0, p1, tinggi, tebal=1.4):
    p0, p1 = Vector((p0[0], p0[1], 0)), Vector((p1[0], p1[1], 0))
    d = p1 - p0
    L = d.length
    rot = math.atan2(d.y, d.x)
    mid = (p0 + p1) / 2
    z0 = tinggi_tanah(mid.x, mid.y) - 0.3
    kotak('dinding', (mid.x, mid.y, z0 + tinggi / 2), (L, tebal, tinggi), batu, rot)
    # merlon
    nmer = int(L / 1.1)
    for k in range(nmer):
        if k % 2:
            continue
        t = (k + 0.5) / nmer
        p = p0 + d * t
        nrm = Vector((-math.sin(rot), math.cos(rot), 0)) * (tebal / 2 - 0.2)
        for sgn in (1,):
            q = p + nrm * sgn
            kotak('merlon', (q.x, q.y, z0 + tinggi + 0.35), (0.6, 0.4, 0.7), batu, rot)


sudut_b = [(BX - BS, BY - BS), (BX + BS, BY - BS), (BX + BS, BY + BS), (BX - BS, BY + BS)]
for i in range(4):
    dinding(sudut_b[i], sudut_b[(i + 1) % 4], BT)
for (x, y) in sudut_b:  # bastion
    for k in range(4):
        ang = math.radians(45 + 90 * k)
        p0 = (x + 3.2 * math.cos(ang), y + 3.2 * math.sin(ang))
        ang2 = math.radians(45 + 90 * (k + 1))
        p1 = (x + 3.2 * math.cos(ang2), y + 3.2 * math.sin(ang2))
        dinding(p0, p1, BT + 0.4, 1.2)
    kotak('isi_bastion', (x, y, tinggi_tanah(x, y) + BT / 2 - 0.3), (4.2, 4.2, BT - 0.2), batu, math.radians(45))
# gerbang
kotak('gerbang', (BX, BY + BS + 0.8, tinggi_tanah(BX, BY + BS) + 1.3), (3.0, 0.4, 2.6), kayu)
# bangunan di dalam benteng (atap terlihat)
for (x, y, w, d) in [(BX - 4, BY - 4, 8, 5), (BX + 5, BY + 2, 6, 5)]:
    z = tinggi_tanah(x, y)
    kotak('rumah_benteng', (x, y, z + 3.0), (w, d, 6.0), plester)
    bm = bmesh.new()
    v = [bm.verts.new(p) for p in [(-w / 2 - 0.3, -d / 2 - 0.3, 0), (w / 2 + 0.3, -d / 2 - 0.3, 0), (w / 2 + 0.3, d / 2 + 0.3, 0), (-w / 2 - 0.3, d / 2 + 0.3, 0), (-w / 2 - 0.3, 0, 2.6), (w / 2 + 0.3, 0, 2.6)]]
    for f in [(0, 1, 5, 4), (3, 4, 5, 2), (0, 4, 3), (1, 2, 5)]:
        bm.faces.new([v[i] for i in f])
    o = U.objek_mesh('atap_b', bm, genteng)
    o.location = (x, y, z + 6.0)
# meriam di atas dinding depan (menghadap pelabuhan)
meriam = U.impor_gltf('cannon_01', (BX - 6, BY + BS - 0.2, tinggi_tanah(BX - 6, BY + BS) - 0.3 + BT), math.pi, 1.0)
for x in (BX - 1.5, BX + 3.5, BX + 8):
    U.impor_gltf('cannon_01', (x, BY + BS - 0.2, tinggi_tanah(x, BY + BS) - 0.3 + BT), math.pi, 1.0, salin_dari=meriam)
U.impor_gltf('cannon_01', (BX - 3.5, BY + BS + 3.5, tinggi_tanah(BX - 3.5, BY + BS + 3.5)), math.pi + 0.2, 1.0, salin_dari=meriam)
U.impor_gltf('cannon_01', (BX + 3.8, BY + BS + 3.2, tinggi_tanah(BX + 3.8, BY + BS + 3.2)), math.pi - 0.2, 1.0, salin_dari=meriam)


# ---------------------------------------------------------------- bendera
def bendera(x, y, z, inggris, panjang=3.0):
    bpy.ops.mesh.primitive_cylinder_add(radius=0.08, depth=9.0, location=(x, y, z + 4.5))
    bpy.context.active_object.data.materials.append(kayu)
    bm = bmesh.new()
    NX, NY = 24, 14
    g = []
    for j in range(NY + 1):
        baris = []
        for i in range(NX + 1):
            u, w = i / NX, j / NY
            baris.append(bm.verts.new((x + 0.1 + u * panjang, y + 0.25 * math.sin(u * 6 + w * 2) * u, z + 7.0 + w * panjang * 0.6 - 0.15 * u * u)))
        g.append(baris)
    for j in range(NY):
        for i in range(NX):
            f = bm.faces.new((g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]))
            if inggris:  # salib merah St George di atas putih
                silang = abs(i - NX / 2) <= 1.6 or abs(j - NY / 2) <= 1.6
                f.material_index = 0 if silang else 1
            else:  # merah-putih-biru Belanda (atas merah)
                pita = j * 3 // NY  # j besar = atas
                f.material_index = 0 if pita >= 2 else (1 if pita == 1 else 2)
    o = U.objek_mesh('bendera', bm)
    for w in [(0.62, 0.04, 0.04), (0.9, 0.9, 0.88), (0.04, 0.12, 0.45)]:
        o.data.materials.append(U.bahan_polos('kain_b', w, kasar=0.8, transl=0.25))
    o.modifiers.new('tebal', 'SOLIDIFY').thickness = 0.01
    return o


bendera(BX + BS, BY + BS, tinggi_tanah(BX + BS, BY + BS) + BT - 0.3, INGGRIS)

# ---------------------------------------------------------------- rumah-rumah Belanda (atap curam, gevel bertingkat)
warna_dinding = [(0.55, 0.2, 0.12), (0.62, 0.5, 0.36), (0.8, 0.76, 0.66), (0.42, 0.18, 0.12)]


def rumah(x, y, w, d, h, rot, seed):
    r = random.Random(seed)
    z = tinggi_tanah(x, y)
    dm = U.bahan_pbr(f'bata{seed}', 'castle_wall_varriation', skala=1.4)
    U.kalikan_warna(dm, r.choice(warna_dinding))
    o = kotak('rumah', (x, y, z + h / 2), (w, d, h), dm, rot)
    bm = bmesh.new()
    v = [bm.verts.new(p) for p in [(-w / 2, -d / 2 - 0.2, 0), (w / 2, -d / 2 - 0.2, 0), (w / 2, d / 2 + 0.2, 0), (-w / 2, d / 2 + 0.2, 0), (0, -d / 2 - 0.2, w * 0.9), (0, d / 2 + 0.2, w * 0.9)]]
    for f in [(0, 4, 5, 3), (1, 2, 5, 4)]:
        bm.faces.new([v[i] for i in f])
    at = U.objek_mesh('atap_r', bm, genteng)
    at.location = (x, y, z + h)
    at.rotation_euler = (0, 0, rot)
    # gevel bertingkat di muka rumah (menghadap pelabuhan, sisi -d)
    c, s_ = math.cos(rot), math.sin(rot)
    for k in range(4):
        lebar = w * (1 - k / 4)
        lx, ly = 0, d / 2 + 0.1
        kotak('gevel', (x - s_ * ly + c * lx, y + c * ly + s_ * lx, z + h + 0.45 + k * w * 0.22), (lebar, 0.25, w * 0.22), dm, rot)
    # jendela & pintu (gelap) di muka
    gelap = U.bahan_polos('jendela', (0.05, 0.07, 0.08), kasar=0.2)
    for (lx, lz, ww, hh) in [(-w * 0.25, h * 0.65, 0.6, 0.9), (w * 0.25, h * 0.65, 0.6, 0.9), (0, 1.0, 0.9, 2.0)]:
        ly = d / 2 + 0.02
        kotak('jnd', (x - s_ * ly + c * lx, y + c * ly + s_ * lx, z + lz), (ww, 0.05, hh), gelap, rot)


for i in range(9):
    rumah(-30 + i * 5.2 + rr.uniform(-0.3, 0.3), -9.5, 4.4, 6.5, rr.uniform(5.0, 7.0), 0.0, i)
for i in range(7):
    rumah(-28 + i * 5.6 + rr.uniform(-0.3, 0.3), -22, 4.6, 6.0, rr.uniform(5.0, 6.5), 0.0, 20 + i)

# kincir angin
kx, ky = -40, -30
kz = tinggi_tanah(kx, ky)
bpy.ops.mesh.primitive_cone_add(radius1=3.0, radius2=2.0, depth=11, location=(kx, ky, kz + 5.5))
bpy.context.active_object.data.materials.append(kayu)
bpy.ops.mesh.primitive_cone_add(radius1=2.4, radius2=0.2, depth=3, location=(kx, ky, kz + 12.5))
bpy.context.active_object.data.materials.append(genteng)
for k in range(4):
    ang = math.radians(20 + 90 * k)
    kotak('baling', (kx + 0.0, ky + 2.4, kz + 10 + 4.2 * math.sin(ang)), (0.25, 0.1, 9.0), kayu).rotation_euler = (0, ang, 0)
# dermaga kayu
for i in range(10):
    kotak('papan_dermaga', (-6 + 0.0, 1.0 + i * 1.6, 0.15), (2.6, 1.5, 0.12), kayu)
    for sx in (-1.2, 1.2):
        bpy.ops.mesh.primitive_cylinder_add(radius=0.12, depth=3, location=(-6 + sx, 1.0 + i * 1.6, -1.2))
        bpy.context.active_object.data.materials.append(kayu)
tong = U.impor_gltf('wooden_barrels_01', (-6.5, 2.0, 0.2), 0.3, 0.6)
peti_k = U.impor_gltf('wooden_crate_01', (-5.4, 3.2, 0.2), 0.7, 1.3)

# kapal tiga tiang di pelabuhan
kapal = U.impor_gltf('dutch_ship_medium', (20, 8, A.MUKA_LAUT + 0.6), 0.25, 1.0)
U.impor_gltf('dutch_ship_medium', (-34, 26, A.MUKA_LAUT + 0.6), 2.9, 1.0, salin_dari=kapal)
if INGGRIS:
    bendera(20 - 9.3, 8 - 2.3, A.MUKA_LAUT + 6.5, True, panjang=2.6)
# pepohonan
pohon = U.impor_gltf('island_tree_02', (-50, -15, tinggi_tanah(-50, -15)), 0.2, 1.4)
for k in range(30):
    x, y = rr.uniform(-80, 80), rr.uniform(-110, -40)
    U.impor_gltf('island_tree_02', (x, y, tinggi_tanah(x, y)), rr.uniform(0, 6.3), rr.uniform(1.2, 1.8), salin_dari=pohon)
# daratan di seberang (sungai Hudson)
A.buat_gunung((-600, 1400, -10), 900, 120, (0.15, 0.3, 0.12), seed=5, puncak_gundul=False)

U.langit_hdri('kloofendal_43d_clear_puresky_4k.hdr', kuat_cahaya=0.9, kuat_latar=1.0)
U.matahari(azimut_deg=25, elevasi_deg=42, kuat=4.4, sudut_deg=1.0)
S.view_settings.exposure = 0.2

SUDUT = {
    # dari ujung dermaga menatap kota & benteng
    'lebar': {'kam': (-6.2, 15.0, 1.8), 'lihat': (20.0, -9.0, 3.2), 'lensa': 28},
    'bendera-merah': {'kam': (27.0, -2.6, 2.0), 'lihat': (36.0, -12.5, 4.0), 'lensa': 28},
    'kapal-merah': {'kam': (-6.0, 15.5, 1.75), 'lihat': (16.0, 6.0, 6.0), 'lensa': 30},
}
cfg = SUDUT[a.sudut]
cam = U.kamera(cfg['kam'], cfg['lihat'], lensa=cfg['lensa'])
if a.sudut == 'lebar':  # kamera berdiri di dermaga kecil: papan + muatan di latar depan
    arah = math.atan2(cfg['lihat'][1] - cfg['kam'][1], cfg['lihat'][0] - cfg['kam'][0])
    for mj in (0.5, 2.0, 3.5, 5.0):
        x, y = A.titik_kamera(cam, mj, 0.3)
        kotak('papan_dermaga2', (x, y, cfg['kam'][2] - 1.65), (1.45, 3.0, 0.12), kayu, arah)
    for (mj, kn, dz, r) in [(3.0, 1.0, 0.0, 0.2), (3.1, 1.05, 0.62, 0.5), (3.6, 1.6, 0.0, -0.3)]:
        x, y = A.titik_kamera(cam, mj, kn)
        U.impor_gltf('wooden_crate_01', (x, y, cfg['kam'][2] - 1.59 + dz), arah + r, 1.3, salin_dari=peti_k)
    x, y = A.titik_kamera(cam, 4.4, -0.75)
    U.impor_gltf('wooden_crate_01', (x, y, cfg['kam'][2] - 1.59), arah + 0.3, 1.3, salin_dari=peti_k)
A.selesaikan('kota', a.sudut, cam, {}, [], a.out, tinggi_tanah, a.hanya_json, a.tanpa_depan)
