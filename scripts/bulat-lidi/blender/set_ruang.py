"""Set 3D: ruang perundingan Breda 1667 — dinding plester putih, panel kayu, lantai ubin catur,
jendela tinggi bertirai, meja panjang berkain hijau, dokumen perjanjian bersegel, pena bulu, tempat lilin kuningan.

Pakai: ~/bpyenv/bin/python scripts/bulat-lidi/blender/set_ruang.py --sudut sedang --out public/sets/pulau-run-v2
Sudut: sedang, meja, dokumen
"""
import argparse
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(__file__))
import bpy  # noqa: E402
import bmesh  # noqa: E402
from mathutils import Vector  # noqa: E402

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
rr = random.Random(9)
tinggi_tanah = lambda x, y: 0.0  # noqa: E731


def kotak(nama, pusat, ukuran, bahan, rot=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=pusat, rotation=(0, 0, rot))
    o = bpy.context.active_object
    o.name = nama
    o.scale = ukuran
    bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(bahan)
    return o


LX, LY, TZ = 4.5, 6.0, 4.2
plester = U.bahan_pbr('plester', 'white_plaster_rough_01', skala=0.5, hsv=(0.5, 0.6, 1.1))
panel = U.bahan_pbr('panel', 'brown_planks_05', skala=1.2, hsv=(0.5, 0.9, 0.55))
balok = U.bahan_pbr('balok_r', 'brown_planks_05', skala=1.0, hsv=(0.5, 0.8, 0.45))

# lantai ubin catur hitam-putih (khas Belanda abad ke-17)
m = bpy.data.materials.new('ubin')
m.use_nodes = True
nt = m.node_tree
b = nt.nodes['Principled BSDF']
k = nt.nodes.new('ShaderNodeTexChecker')
k.inputs['Scale'].default_value = 1.0
k.inputs['Color1'].default_value = (0.75, 0.72, 0.66, 1)
k.inputs['Color2'].default_value = (0.06, 0.06, 0.06, 1)
koor = nt.nodes.new('ShaderNodeTexCoord')
mp = nt.nodes.new('ShaderNodeMapping')
mp.inputs['Scale'].default_value = (2.4, 2.4, 2.4)
mp.inputs['Rotation'].default_value = (0, 0, math.radians(45))
nt.links.new(koor.outputs['Object'], mp.inputs['Vector'])
nt.links.new(mp.outputs['Vector'], k.inputs['Vector'])
nz = nt.nodes.new('ShaderNodeTexNoise')
nz.inputs['Scale'].default_value = 3
nt.links.new(koor.outputs['Object'], nz.inputs['Vector'])
mx = nt.nodes.new('ShaderNodeMix')
mx.data_type = 'RGBA'
mx.blend_type = 'MULTIPLY'
mx.inputs['Factor'].default_value = 0.25
nt.links.new(k.outputs['Color'], mx.inputs[6])
nt.links.new(nz.outputs['Color'], mx.inputs[7])
nt.links.new(mx.outputs[2], b.inputs['Base Color'])
b.inputs['Roughness'].default_value = 0.18
kotak('lantai', (0, 0, -0.05), (2 * LX, 2 * LY, 0.1), m)

# dinding: plester atas, panel kayu bawah (1,2 m). Dinding kiri berjendela.
for (nm, pusat, uk) in [('d_bel', (0, -LY, TZ / 2), (2 * LX, 0.2, TZ)), ('d_kan', (LX, 0, TZ / 2), (0.2, 2 * LY, TZ)),
                        ('d_dep', (0, LY, TZ / 2), (2 * LX, 0.2, TZ))]:
    kotak(nm, pusat, uk, plester)
# dinding kiri: 3 jendela tinggi
JY = [-3.5, 0.0, 3.5]
seg = sorted([-LY] + [y - 0.65 for y in JY] + [y + 0.65 for y in JY] + [LY])
for i in range(0, len(seg), 2):
    y0, y1 = seg[i], seg[i + 1]
    kotak('d_kiri', (-LX, (y0 + y1) / 2, TZ / 2), (0.2, y1 - y0, TZ), plester)
for y in JY:
    kotak('ambang_bawah', (-LX, y, 0.5), (0.2, 1.3, 1.0), plester)
    kotak('ambang_atas', (-LX, y, 3.75), (0.2, 1.3, 0.9), plester)
    # kusen & teralis timah
    for dy in (-0.62, 0.0, 0.62):
        kotak('kusen', (-LX, y + dy, 2.15), (0.12, 0.05, 2.3), balok)
    for z in (1.0, 1.6, 2.2, 2.8, 3.3):
        kotak('kusen', (-LX, y, z), (0.12, 1.3, 0.04), balok)
    kaca = bpy.data.materials.new('kaca')
    kaca.use_nodes = True
    kb = kaca.node_tree.nodes['Principled BSDF']
    kb.inputs['Transmission Weight'].default_value = 1.0
    kb.inputs['Roughness'].default_value = 0.05
    kb.inputs['Base Color'].default_value = (0.9, 0.95, 0.9, 1)
    kotak('kaca', (-LX, y, 2.15), (0.01, 1.24, 2.3), kaca)
    # tirai merah tua
    tirai = U.bahan_pbr('tirai', 'rough_linen', skala=2.0)
    U.kalikan_warna(tirai, (0.45, 0.05, 0.05))
    for dy in (-0.8, 0.8):
        bm = bmesh.new()
        pts = []
        for zz in range(13):
            pts.append(Vector((-LX + 0.25, y + dy, 0.2 + zz * 0.32)))
        A._tabung(bm, pts, lambda t: 0.11 + 0.03 * t, K=10)
        U.objek_mesh('tirai', bm, tirai)
for (nm, pusat, uk) in [('p_bel', (0, -LY + 0.12, 0.6), (2 * LX, 0.04, 1.2)), ('p_kan', (LX - 0.12, 0, 0.6), (0.04, 2 * LY, 1.2)),
                        ('p_dep', (0, LY - 0.12, 0.6), (2 * LX, 0.04, 1.2))]:
    kotak(nm, pusat, uk, panel)
kotak('plafon', (0, 0, TZ + 0.05), (2 * LX, 2 * LY, 0.1), plester)
for y in range(-5, 6, 2):
    kotak('balok', (0, y, TZ - 0.12), (2 * LX, 0.2, 0.24), balok)
# peta & lukisan dinding (bidang berwarna, tanpa tulisan)
lukis = U.bahan_polos('lukisan', (0.35, 0.3, 0.18), kasar=0.7)
bingkai_m = U.bahan_polos('bingkai_emas', (0.8, 0.6, 0.25), kasar=0.35, logam=1.0)
for (y, w, h) in [(-2.0, 1.6, 1.1), (2.2, 1.0, 1.3)]:
    kotak('bingkai', (LX - 0.15, y, 2.5), (0.05, w + 0.12, h + 0.12), bingkai_m)
    kotak('lukisan', (LX - 0.18, y, 2.5), (0.03, w, h), lukis)
lemari = U.impor_gltf('GothicCabinet_01', (LX - 0.7, 4.3, 0), -math.pi / 2, 1.0)

# ---------------------------------------------------------------- meja perundingan
kain = U.bahan_pbr('kain_meja', 'rough_linen', skala=2.0)
U.kalikan_warna(kain, (0.08, 0.28, 0.12))
MZ = 0.78
kotak('daun_meja', (0, 0, MZ - 0.03), (1.3, 3.4, 0.06), panel)
bm = bmesh.new()
bmesh.ops.create_cube(bm, size=1.0)
for v in bm.verts:
    v.co = Vector((v.co.x * 1.42, v.co.y * 3.52, MZ + 0.005 - (0.5 - v.co.z) * 0.6 if v.co.z < 0 else MZ + 0.005))
U.objek_mesh('taplak', bm, kain)
for (x, y) in [(-0.55, -1.6), (0.55, -1.6), (-0.55, 1.6), (0.55, 1.6)]:
    kotak('kaki_meja', (x, y, MZ / 2), (0.08, 0.08, MZ), panel)
kursi = U.impor_gltf('WoodenChair_01', (-1.05, -0.9, 0), -math.pi / 2, 0.75)
for (x, y, r) in [(-1.05, 0.9, -math.pi / 2), (1.05, -0.9, math.pi / 2), (1.05, 0.9, math.pi / 2), (0, -2.3, 0)]:
    U.impor_gltf('WoodenChair_01', (x, y, 0), r, 0.75, salin_dari=kursi)
lilin = U.impor_gltf('brass_candleholders', (0.0, 0.9, MZ), 0.2, 0.55)
U.impor_gltf('brass_candleholders', (0.0, -1.2, MZ), -0.3, 0.55, salin_dari=lilin)

# dokumen perjanjian: kertas berangka tahun "1667" + segel lilin merah
kertas = U.bahan_polos('kertas', (0.76, 0.64, 0.42), kasar=0.85)
tinta = U.bahan_polos('tinta', (0.03, 0.025, 0.02), kasar=0.5)
segel = U.bahan_polos('segel', (0.55, 0.03, 0.02), kasar=0.35)


def dokumen(x, y, rot, judul=None, baris=11):
    kotak('kertas', (x, y, MZ + 0.012), (0.3, 0.42, 0.002), kertas, rot)
    c, s_ = math.cos(rot), math.sin(rot)
    # baris tulisan tangan (garis tinta tipis tidak terbaca, bukan teks)
    for i in range(baris):
        ly = 0.17 - i * 0.022
        panjang = 0.22 * rr.uniform(0.6, 1.0)
        lx = -0.11 + panjang / 2
        kotak('garis', (x + c * lx - s_ * ly, y + s_ * lx + c * ly, MZ + 0.0135), (panjang, 0.004, 0.0005), tinta, rot)
    if judul:
        lx, ly = 0.115, -0.13  # di sisi atas kertas bila dilihat dari kamera (kamera di +y)
        bpy.ops.object.text_add(location=(x + c * lx - s_ * ly, y + s_ * lx + c * ly, MZ + 0.0135), rotation=(0, 0, rot + math.pi))
        t = bpy.context.active_object
        t.data.body = judul
        t.data.size = 0.075
        t.data.extrude = 0.0004
        t.data.materials.append(tinta)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.03, depth=0.008, location=(x + c * -0.115 - s_ * -0.175, y + s_ * -0.115 + c * -0.175, MZ + 0.016))
    bpy.context.active_object.data.materials.append(segel)


dokumen(-0.25, 0.1, 0.12, judul='1667')
dokumen(0.3, -0.35, -0.2)
dokumen(0.25, 0.55, 0.35)
# pena bulu & tempat tinta (di sudut dokumen: dekat kertas supaya bingkai tidak kosong)
PX, PY = (-0.13, -0.24) if a.sudut == 'dokumen' else (-0.45, 0.55)
bpy.ops.mesh.primitive_cylinder_add(radius=0.035, depth=0.06, location=(PX, PY, MZ + 0.03))
bpy.context.active_object.data.materials.append(tinta)
bm = bmesh.new()
A._tabung(bm, [Vector((PX, PY, MZ + 0.05)), Vector((PX + 0.07, PY + 0.07, MZ + 0.3))], lambda t: 0.004 + 0.025 * math.sin(math.pi * min(1, t * 1.3)) * (t > 0.3), K=8)
U.objek_mesh('pena', bm, U.bahan_polos('bulu', (0.9, 0.88, 0.82), kasar=0.7, transl=0.3))

# ---------------------------------------------------------------- cahaya: siang dari jendela kiri
U.langit_hdri('kloofendal_43d_clear_puresky_4k.hdr', kuat_cahaya=1.4, kuat_latar=1.0)
U.matahari(azimut_deg=-70, elevasi_deg=35, kuat=5.0, sudut_deg=1.0)
S.view_settings.exposure = 0.7 if a.sudut != 'dokumen' else 0.25
for (x, y) in [(0, -3), (0, 3), (0, 0)]:
    d = bpy.data.lights.new('lampu', 'AREA')
    d.energy = 150
    d.size = 2.5
    d.color = (1.0, 0.85, 0.65)
    o = bpy.data.objects.new('lampu', d)
    bpy.context.scene.collection.objects.link(o)
    o.location = (x, y, 3.8)
# luar jendela: rumput & pepohonan
rumput = U.bahan_pbr('rumput_luar', 'leafy_grass', skala=0.3)
kotak('tanah_luar', (-30, 0, -0.5), (50, 60, 0.1), rumput)
pohon = U.impor_gltf('island_tree_02', (-9, -4, -0.5), 0.3, 1.6)
for (x, y, r) in [(-12, 3, 1.2), (-15, -9, 2.2), (-11, 9, 0.4)]:
    U.impor_gltf('island_tree_02', (x, y, -0.5), r, 1.8, salin_dari=pohon)

SUDUT = {
    'sedang': {'kam': (2.6, 4.6, 1.35), 'lihat': (-0.6, -1.0, 0.85), 'lensa': 28, 'tokoh_kam': {'kang-ulik': (5.3, 0.2)}},
    'meja': {'kam': (0.3, 1.25, 1.2), 'lihat': (-0.2, -0.2, 0.8), 'lensa': 35, 'tokoh_lok': {}},
    'dokumen': {'kam': (-0.22, 0.5, 1.22), 'lihat': (-0.2, 0.0, MZ), 'lensa': 35, 'tokoh_lok': {}},
}
cfg = SUDUT[a.sudut]
cam = U.kamera(cfg['kam'], cfg['lihat'], lensa=cfg['lensa'])
if a.sudut in ('meja', 'dokumen'):
    cam.data.dof.use_dof = True
    cam.data.dof.focus_distance = (Vector((-0.25, 0.1, MZ)) - cam.location).length
    cam.data.dof.aperture_fstop = 2.8 if a.sudut == 'meja' else 4.0
tokoh = {n: A.titik_kamera(cam, mj, kn) for n, (mj, kn) in cfg.get('tokoh_kam', {}).items()}
tokoh.update(cfg.get('tokoh_lok', {}))
A.selesaikan('ruang', a.sudut, cam, tokoh, [], a.out, tinggi_tanah, a.hanya_json, a.tanpa_depan)
