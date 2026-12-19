"""Set 3D: gudang rempah VOC abad ke-17 — dinding papan & plester, lantai terakota, karung goni, keranjang pala,
tong, guci, rak; meja pedagang dengan timbangan kuningan & tumpukan koin emas; peti harta berisi koin.

Pakai: ~/bpyenv/bin/python scripts/bulat-lidi/blender/set_gudang.py --sudut sedang --out public/sets/pulau-run-v2
Sudut: sedang, timbangan, peti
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
ap.add_argument('--sampel', type=int, default=96)
ap.add_argument('--skala', type=float, default=1.0)
ap.add_argument('--tanpa-depan', action='store_true')
ap.add_argument('--hanya-json', action='store_true')
a = ap.parse_args(sys.argv[1:])
S = U.adegan_baru(int(1296 * a.skala), int(2304 * a.skala), a.sampel)
rr = random.Random(5)
tinggi_tanah = lambda x, y: 0.0  # noqa: E731

# ---------------------------------------------------------------- ruangan 10 x 14 m, tinggi 4,5 m
LX, LY, TZ = 5.0, 7.0, 4.5
lantai = U.bahan_pbr('lantai', 'terracotta_floor_tiles', skala=0.9)
plester = U.bahan_pbr('plester', 'white_plaster_rough_01', skala=0.6, hsv=(0.5, 0.9, 0.95))
papan = U.bahan_pbr('papan_dinding', 'weathered_planks', skala=0.7, hsv=(0.5, 0.9, 0.85))
balok = U.bahan_pbr('balok', 'brown_planks_05', skala=1.0, hsv=(0.5, 0.8, 0.6))
atap_p = U.bahan_pbr('atap_papan', 'roof_planks', skala=0.5, hsv=(0.5, 0.8, 0.7))


def kotak(nama, pusat, ukuran, bahan):
    bpy.ops.mesh.primitive_cube_add(size=1, location=pusat)
    o = bpy.context.active_object
    o.name = nama
    o.scale = ukuran
    bpy.ops.object.transform_apply(scale=True)
    bpy.ops.object.material_slot_add()
    o.material_slots[0].material = bahan
    # UV kotak supaya tekstur tidak melar
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.cube_project(cube_size=1.0)
    bpy.ops.object.mode_set(mode='OBJECT')
    return o


def uv_tekstur(bahan):
    # bahan_pbr memakai koordinat Object; untuk kotak yang sudah di-apply itu sudah cukup
    return bahan


kotak('lantai', (0, 0, -0.05), (2 * LX, 2 * LY, 0.1), lantai)
# dinding: bawah plester, atas papan. Dinding belakang (y = -LY) berpintu lebar (cahaya luar masuk)
for (nm, pusat, uk) in [('d_kiri', (-LX, 0, TZ / 2), (0.2, 2 * LY, TZ)), ('d_kanan', (LX, 0, TZ / 2), (0.2, 2 * LY, TZ)),
                        ('d_depan', (0, LY, TZ / 2), (2 * LX, 0.2, TZ))]:
    kotak(nm, pusat, uk, papan)
# dinding belakang dengan pintu 2,4 x 3 m di tengah
kotak('d_bel_kiri', (-LX / 2 - 0.6, -LY, TZ / 2), (LX - 1.2, 0.2, TZ), papan)
kotak('d_bel_kanan', (LX / 2 + 0.6, -LY, TZ / 2), (LX - 1.2, 0.2, TZ), papan)
kotak('d_bel_atas', (0, -LY, 3.0 + (TZ - 3.0) / 2), (2.4, 0.2, TZ - 3.0), papan)
# plester bawah dinding samping
for x in (-LX + 0.11, LX - 0.11):
    kotak('plester', (x, 0, 0.6), (0.02, 2 * LY, 1.2), plester)
# jendela di dinding kanan (lubang = kotak gelap? gunakan bukaan: dinding kanan diganti dua bagian)
bpy.data.objects.remove(bpy.data.objects['d_kanan'])
kotak('d_kan_a', (LX, -LY / 2 - 1.0, TZ / 2), (0.2, LY - 2.0, TZ), papan)
kotak('d_kan_b', (LX, LY / 2 + 1.0, TZ / 2), (0.2, LY - 2.0, TZ), papan)
kotak('d_kan_bawah', (LX, 0, 0.8), (0.2, 2.0, 1.6), papan)
kotak('d_kan_atas', (LX, 0, 3.25), (0.2, 2.0, 2.5), papan)
# atap & balok
kotak('plafon', (0, 0, TZ + 0.05), (2 * LX, 2 * LY, 0.1), atap_p)
for y in [-6, -4, -2, 0, 2, 4, 6]:
    kotak('balok', (0, y, TZ - 0.15), (2 * LX, 0.22, 0.3), balok)
for x in (-2.5, 2.5):
    for y in (-4, 0, 4):
        kotak('tiang', (x, y, TZ / 2), (0.25, 0.25, TZ), balok)
# luar: tanah pasir & beberapa kelapa terlihat dari pintu
pasir = U.bahan_pbr('pasir_luar', 'coast_sand_01', skala=0.3, hsv=(0.5, 0.35, 2.4))
kotak('tanah_luar', (0, -LY - 30, -0.06), (80, 60, 0.1), pasir)
for i, (x, y) in enumerate([(-3, -12), (2.5, -16), (-6, -20), (5, -11), (0, -24)]):
    A.buat_kelapa(f'kelapa_luar{i}', (x, y, 0), rr.uniform(7, 9), (rr.uniform(-.1, .1), rr.uniform(-.1, .1)), seed=40 + i, n_pelepah=14)


# ---------------------------------------------------------------- karung goni
goni = U.bahan_pbr('goni', 'rough_linen', skala=1.2)
U.kalikan_warna(goni, (1, 1, 1))
_m = goni.node_tree.nodes['Principled BSDF'].inputs['Base Color'].links[0].from_node
_m.blend_type = 'MIX'
_m.inputs['Factor'].default_value = 0.85
_m.inputs[7].default_value = (0.4, 0.24, 0.09, 1)
tali = U.bahan_polos('tali_goni', (0.45, 0.35, 0.2), kasar=0.9)


def karung(lokasi, rot=0.0, sk=1.0, seed=0):
    """Karung goni: badan gembung, leher diikat tali, lipatan kain."""
    r = random.Random(seed)
    bm = bmesh.new()
    NA, NZ = 40, 26
    cincin = []
    for j in range(NZ + 1):
        t = j / NZ
        z = t * 0.95
        if t < 0.06:
            rad = 0.30 + 0.9 * t
        elif t < 0.62:
            rad = 0.355 + 0.04 * math.sin((t - 0.06) / 0.56 * math.pi)
        elif t < 0.86:
            rad = 0.355 - (t - 0.62) / 0.24 * 0.27
        else:
            rad = 0.085 + (t - 0.86) / 0.14 * 0.07
        c = []
        for i in range(NA):
            th = 2 * math.pi * i / NA
            lipat = 0.0
            if t > 0.55:
                lipat = 0.035 * math.sin(th * 9 + seed) * (t - 0.55) * 2.2
            n = noise.noise(Vector((math.cos(th) * 2 + seed, math.sin(th) * 2, t * 4))) * 0.03
            rr_ = rad * (1 + lipat + n)
            c.append(bm.verts.new((math.cos(th) * rr_, math.sin(th) * rr_ * 0.9, z)))
        cincin.append(c)
    for j in range(NZ):
        for i in range(NA):
            bm.faces.new((cincin[j][i], cincin[j][(i + 1) % NA], cincin[j + 1][(i + 1) % NA], cincin[j + 1][i]))
    bm.faces.new(cincin[0][::-1])
    ob = U.objek_mesh('karung', bm, goni)
    ob.location = lokasi
    ob.rotation_euler = (r.uniform(-0.06, 0.06), r.uniform(-0.06, 0.06), rot)
    ob.scale = (sk, sk, sk)
    bm = bmesh.new()
    zt = 0.95 * 0.86
    A._tabung(bm, [Vector((0.095 * math.cos(2 * math.pi * k / 20), 0.095 * math.sin(2 * math.pi * k / 20) * 0.9, zt)) for k in range(21)], lambda t: 0.012, K=6)
    ikat = U.objek_mesh('ikat', bm, tali)
    ikat.parent = ob
    return ob


def karung_tidur(lokasi, rot=0.0, seed=0):
    """Karung goni berbaring (bentuk bantal), untuk ditumpuk."""
    r = random.Random(seed)
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=20, radius=1.0)
    for v in bm.verts:
        x, y, z = v.co
        f = lambda c, p: math.copysign(abs(c) ** p, c)
        x, y, z = f(x, 0.45), f(y, 0.55), f(z, 0.8)
        n = noise.noise(Vector((x * 2.5 + seed, y * 2.5, z * 2.5)))
        v.co = Vector((x * 0.46 * (1 + 0.05 * n), y * 0.3 * (1 + 0.06 * n), z * 0.15 * (1 + 0.15 * n) * (1 - 0.25 * abs(x) ** 3)))
    ob = U.objek_mesh('karung', bm, goni)
    ob.location = (lokasi[0], lokasi[1], lokasi[2] + 0.14)
    ob.rotation_euler = (r.uniform(-0.04, 0.04), r.uniform(-0.04, 0.04), rot)
    return ob


def tumpukan(x0, y0, rot, kolom=3, baris=2, lapis=4, seed=0):
    r = random.Random(seed)
    c, s_ = math.cos(rot), math.sin(rot)
    for L in range(lapis):
        for i in range(kolom - (L % 2)):
            for j in range(baris):
                lx = (i - (kolom - 1) / 2 + (0.5 if L % 2 else 0)) * 0.9 + r.uniform(-0.05, 0.05)
                ly = (j - (baris - 1) / 2) * 0.6 + r.uniform(-0.04, 0.04)
                if L >= 3 and r.random() < 0.4:
                    continue
                karung_tidur((x0 + c * lx - s_ * ly, y0 + s_ * lx + c * ly, L * 0.27), rot + r.uniform(-0.12, 0.12), seed=seed * 100 + L * 10 + i * 3 + j)


tumpukan(-4.0, -2.2, math.pi / 2, kolom=4, baris=2, lapis=5, seed=1)
tumpukan(-4.0, 1.6, math.pi / 2, kolom=3, baris=2, lapis=3, seed=2)
tumpukan(3.9, -4.2, math.pi / 2, kolom=3, baris=2, lapis=4, seed=3)
tumpukan(-0.9, -5.8, 0.0, kolom=3, baris=1, lapis=2, seed=4)
for i, (x, y) in enumerate([(-3.2, -0.2), (3.4, -2.3), (-2.9, 3.9)]):
    karung((x, y, 0), rr.uniform(0, 6.3), 1.0, seed=i)

# keranjang berisi pala, tong, guci, rak
B = A.bahan_pala()


def bola_banyak(nama, titik, r, bahan):
    bm = bmesh.new()
    for p in titik:
        g = bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=8, radius=r)
        for v in g['verts']:
            v.co += Vector(p)
    return U.objek_mesh(nama, bm, bahan)


kr = U.impor_gltf('wicker_basket_02', (-2.2, 2.6, 0), 0.3, 1.5)
for (x, y, r) in [(-1.6, 3.2, 1.2), (2.0, 2.8, 2.5), (2.7, 3.4, 0.7), (-2.6, -4.6, 1.9)]:
    U.impor_gltf('wicker_basket_02', (x, y, 0), r, 1.5, salin_dari=kr)
for (x, y) in [(-2.2, 2.6), (-1.6, 3.2), (2.0, 2.8), (2.7, 3.4), (-2.6, -4.6)]:
    bola_banyak('biji_kr', [(x + rr.uniform(-0.13, 0.13), y + rr.uniform(-0.13, 0.13), 0.3 + rr.uniform(0, 0.06)) for _ in range(40)], 0.025, B['biji'])
tong = U.impor_gltf('wooden_barrels_01', (3.6, 5.2, 0), 2.0, 1.0)
U.impor_gltf('wooden_crate_01', (-3.9, 5.0, 0), 0.4, 1.4)
U.impor_gltf('wooden_crate_01', (-3.9, 5.0, 0.5), 0.9, 1.4)
guci = U.impor_gltf('ceramic_vase_02', (4.3, 1.3, 0), 0.0, 2.6)
U.impor_gltf('ceramic_vase_02', (4.3, 1.9, 0), 1.5, 2.2, salin_dari=guci)
U.impor_gltf('wooden_display_shelves_01', (-4.75, 3.4, 0), math.pi / 2, 1.5)
lentera = U.impor_gltf('Lantern_01', (0.6, 0.9, 0.79), 0.0, 1.4)

# ---------------------------------------------------------------- meja pedagang + timbangan + koin
emas = U.bahan_polos('emas', (1.0, 0.72, 0.28), kasar=0.22, logam=1.0)
kuningan = U.bahan_polos('kuningan', (0.85, 0.6, 0.28), kasar=0.3, logam=1.0)
MX, MY = 0.0, 0.5
meja = U.impor_gltf('WoodenTable_01', (MX, MY, 0), 0.0, 1.0)


def tinggi_meja():
    bpy.context.view_layer.update()
    zs = [(o.matrix_world @ Vector(c)).z for o in U.semua_anak(meja) if o.type == 'MESH' for c in o.bound_box]
    return max(zs)


ZM = tinggi_meja()


def timbangan(lokasi):
    x, y, z = lokasi
    bag = []
    bm = bmesh.new()
    A._tabung(bm, [Vector((x, y, z)), Vector((x, y, z + 0.02))], lambda t: 0.09, K=24)
    A._tabung(bm, [Vector((x, y, z)), Vector((x, y, z + 0.48))], lambda t: 0.012, K=12)
    miring = 0.07  # sisi pala lebih berat
    ujung = [Vector((x - 0.26, y, z + 0.47 + 0.26 * math.sin(-miring) * -1)), Vector((x + 0.26, y, z + 0.47 - 0.26 * math.sin(miring) * 1))]
    A._tabung(bm, [ujung[0], ujung[1]], lambda t: 0.008, K=10)
    for u in ujung:
        piring_z = u.z - 0.3
        for k in range(3):
            ang = k * 2 * math.pi / 3
            A._tabung(bm, [u, Vector((u.x + 0.075 * math.cos(ang), u.y + 0.075 * math.sin(ang), piring_z))], lambda t: 0.0016, K=5)
        A._tabung(bm, [Vector((u.x, u.y, piring_z - 0.012)), Vector((u.x, u.y, piring_z))], lambda t: 0.085, K=28)
    bag.append(U.objek_mesh('timbangan', bm, kuningan))
    # pala di piring kiri, koin emas di piring kanan
    pz = ujung[0].z - 0.3
    bag.append(bola_banyak('pala_timbang', [(ujung[0].x + rr.uniform(-0.04, 0.04), ujung[0].y + rr.uniform(-0.04, 0.04), pz + 0.022 + rr.uniform(0, 0.02)) for _ in range(7)], 0.022, B['biji']))
    bag.append(tumpuk_koin(ujung[1].x, ujung[1].y, ujung[1].z - 0.3, 3, tinggi=4))
    return bag


def tumpuk_koin(x, y, z, n_tumpuk, tinggi=6, sebar=0.05):
    bm = bmesh.new()
    for t in range(n_tumpuk):
        cx, cy = x + rr.uniform(-sebar, sebar), y + rr.uniform(-sebar, sebar)
        for h in range(rr.randint(max(1, tinggi - 2), tinggi)):
            g = bmesh.ops.create_cone(bm, cap_ends=True, segments=20, radius1=0.016, radius2=0.016, depth=0.003)
            dx, dy = rr.uniform(-0.002, 0.002), rr.uniform(-0.002, 0.002)
            for v in g['verts']:
                v.co += Vector((cx + dx, cy + dy, z + 0.0015 + h * 0.0032))
    return U.objek_mesh('koin', bm, emas)


def koin_tersebar(x, y, z, n, r=0.25):
    bm = bmesh.new()
    for k in range(n):
        g = bmesh.ops.create_cone(bm, cap_ends=True, segments=20, radius1=0.016, radius2=0.016, depth=0.003)
        rot = Vector((rr.uniform(-0.3, 0.3), rr.uniform(-0.3, 0.3), 0))
        cx, cy = x + rr.uniform(-r, r), y + rr.uniform(-r * 0.6, r * 0.6)
        for v in g['verts']:
            v.co = Vector((v.co.x, v.co.y, v.co.z + v.co.x * rot.x + v.co.y * rot.y)) + Vector((cx, cy, z + 0.002))
    return U.objek_mesh('koin_sebar', bm, emas)


meja_isi = timbangan((MX - 0.15, MY, ZM)) + [tumpuk_koin(MX + 0.45, MY + 0.05, ZM, 5, tinggi=7, sebar=0.08),
                                           koin_tersebar(MX + 0.35, MY - 0.12, ZM, 26, r=0.22)]
# kantong pala & buku catatan di meja
buku = U.bahan_polos('sampul', (0.35, 0.12, 0.06), kasar=0.6)
kotak('buku', (MX - 0.62, MY + 0.08, ZM + 0.025), (0.28, 0.2, 0.05), buku)
peti = U.impor_gltf('treasure_chest', (1.9, -1.4, 0), -0.5, 1.3)

# ---------------------------------------------------------------- cahaya
U.langit_hdri('kloofendal_43d_clear_puresky_4k.hdr', kuat_cahaya=1.6, kuat_latar=1.0)
U.matahari(azimut_deg=95, elevasi_deg=38, kuat=5.0, sudut_deg=1.0)  # dari jendela kanan
S.view_settings.exposure = 0.6
for (x, y, z, k) in [(0, 0.5, 3.6, 260), (-2.5, -3, 3.8, 180), (2.5, 4, 3.8, 160)]:
    d = bpy.data.lights.new('lampu', 'AREA')
    d.energy = k
    d.size = 2.0
    d.color = (1.0, 0.82, 0.6)
    o = bpy.data.objects.new('lampu', d)
    bpy.context.scene.collection.objects.link(o)
    o.location = (x, y, z)

# ---------------------------------------------------------------- sudut
SUDUT = {
    'sedang': {'kam': (2.2, 5.6, 1.35), 'lihat': (-1.2, -3.5, 0.75), 'lensa': 28, 'tokoh_kam': {'kang-ulik': (5.4, 0.4)}},
    'timbangan': {'kam': (0.35, 2.3, 1.25), 'lihat': (-0.05, 0.4, 0.85), 'lensa': 35, 'tokoh_lok': {'figuran-pekerja': (0.0, -0.05)}},
    'peti': {'kam': (1.15, 0.1, 1.2), 'lihat': (1.9, -1.4, 0.42), 'lensa': 35, 'tokoh_lok': {}},
}
cfg = SUDUT[a.sudut]
cam = U.kamera(cfg['kam'], cfg['lihat'], lensa=cfg['lensa'])
depan = []
if a.sudut == 'sedang':
    x, y = A.titik_kamera(cam, 3.1, -0.6)
    tumpukan(x, y, -0.3, kolom=1, baris=1, lapis=2, seed=8)
    x, y = A.titik_kamera(cam, 3.3, 0.7)
    tumpukan(x, y, 0.4, kolom=2, baris=1, lapis=2, seed=9)
if a.sudut == 'timbangan':
    depan = [meja] + meja_isi + [lentera]
if a.sudut == 'peti':
    for o in U.semua_anak(peti):
        if o.name.startswith('treasure_chest_lid') or o.name.startswith('treasure_chest_lock'):
            o.rotation_mode = 'XYZ'
            if 'lid' in o.name:
                o.rotation_euler = (-1.95, 0, 0)
            else:
                o.hide_render = True
    # isi peti: gunungan koin (koordinat lokal peti -> dunia)
    bpy.context.view_layer.update()
    pm = peti.matrix_world
    bm = bmesh.new()
    for k in range(420):
        lx, ly = rr.uniform(-0.4, 0.4), rr.uniform(-0.2, 0.2)
        lz = 0.36 + 0.09 * (1 - (lx / 0.42) ** 2) * (1 - (ly / 0.22) ** 2) + rr.uniform(0, 0.02)
        g = bmesh.ops.create_cone(bm, cap_ends=True, segments=16, radius1=0.016, radius2=0.016, depth=0.003)
        rx, ry = rr.uniform(-0.6, 0.6), rr.uniform(-0.6, 0.6)
        for v in g['verts']:
            v.co = pm @ Vector((v.co.x + lx, v.co.y + ly, v.co.z + v.co.x * rx + v.co.y * ry + lz))
    U.objek_mesh('koin_peti', bm, emas)
    # koin emas tumpah di sekitar peti
    koin_tersebar(1.9, -0.95, 0.0, 60, r=0.5)
    tumpuk_koin(2.25, -0.85, 0.0, 4, tinggi=6, sebar=0.1)
    cam.data.dof.use_dof = True
    cam.data.dof.focus_distance = (Vector((1.9, -1.4, 0.5)) - cam.location).length
    cam.data.dof.aperture_fstop = 2.8
tokoh = {n: A.titik_kamera(cam, mj, kn) for n, (mj, kn) in cfg.get('tokoh_kam', {}).items()}
tokoh.update(cfg.get('tokoh_lok', {}))
A.selesaikan('gudang', a.sudut, cam, tokoh, depan, a.out, tinggi_tanah, a.hanya_json, a.tanpa_depan)
