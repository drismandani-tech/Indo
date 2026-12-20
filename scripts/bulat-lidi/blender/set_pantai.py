"""Set 3D: pantai pasir putih Pulau Run (Banda) — laut toska, pohon kelapa, perahu kayu, Gunung Api di kejauhan.

Pakai:
  ~/bpyenv/bin/python scripts/bulat-lidi/blender/set_pantai.py --sudut A --out public/sets/pulau-run-v2 [--sampel 96] [--skala 1.0]
Hasil: pantai-<sudut>.png (latar penuh), pantai-<sudut>-depan.png (lapisan depan transparan),
       pantai-<sudut>.json (posisi & ukuran tokoh di layar).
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

ap = argparse.ArgumentParser()
ap.add_argument('--sudut', default='A')
ap.add_argument('--out', default=os.path.join(U.AKAR, 'public/sets/pulau-run-v2'))
ap.add_argument('--sampel', type=int, default=96)
ap.add_argument('--skala', type=float, default=1.0)
ap.add_argument('--tanpa-depan', action='store_true')
ap.add_argument('--hanya-json', action='store_true')
a = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:])

S = U.adegan_baru(int(1296 * a.skala), int(2304 * a.skala), a.sampel)
random.seed(7)

GARIS_AIR = 9.0  # pantai menurun ke laut di y > GARIS_AIR
MUKA_LAUT = -0.18


def tinggi_tanah(x, y):
    z = 0.0
    # pasir sedikit naik ke daratan, lalu bukit pulau (hutan pala) jauh di belakang
    if y < -4:
        z += 0.03 * (-4 - y)
    if y < -16:
        z += 0.012 * (-16 - y) ** 1.55
    # turun ke laut
    if y > 3:
        z -= 0.045 * (y - 3) ** 1.25
    z += 0.08 * noise.noise(Vector((x * 0.11, y * 0.11, 0.3)))
    z += 0.02 * noise.noise(Vector((x * 0.6, y * 0.6, 1.7)))
    return z


# ---------------------------------------------------------------- tanah pasir
def buat_tanah():
    bm = bmesh.new()
    nx, ny = 220, 220
    x0, x1, y0, y1 = -60, 60, -90, 30
    # jaring lebih rapat di dekat kamera: pakai pemetaan kuadrat
    def koor(i, n, a0, a1, pusat):
        t = i / n
        return a0 + (a1 - a0) * t
    vs = []
    for j in range(ny + 1):
        baris = []
        for i in range(nx + 1):
            x = koor(i, nx, x0, x1, 0)
            y = koor(j, ny, y0, y1, 0)
            baris.append(bm.verts.new((x, y, tinggi_tanah(x, y))))
        vs.append(baris)
    for j in range(ny):
        for i in range(nx):
            bm.faces.new((vs[j][i], vs[j][i + 1], vs[j + 1][i + 1], vs[j + 1][i]))
    # tanah daratan (rumput & serasah) di balik garis vegetasi
    for f in bm.faces:
        c = f.calc_center_median()
        batas = -6.3 + 1.2 * noise.noise(Vector((c.x * 0.15, 0.5, 2.0)))
        if c.y < batas:
            f.material_index = 1 if noise.noise(Vector((c.x * 0.3, c.y * 0.3, 4.0))) > -0.25 else 2
    ob = U.objek_mesh('tanah', bm, bahan_pasir())
    ob.data.materials.append(U.bahan_pbr('rumput', 'leafy_grass', skala=0.5, hsv=(0.52, 1.5, 1.05)))
    ob.data.materials.append(U.bahan_pbr('serasah', 'forest_leaves_02', skala=0.5))
    return ob


def bahan_pasir():
    m = U.bahan_pbr('pasir', 'coast_sand_01', skala=0.32, hsv=(0.5, 0.35, 2.6), kasar_tambah=0.1)
    nt = m.node_tree
    bsdf = nt.nodes['Principled BSDF']
    krem = nt.nodes.new('ShaderNodeMix')
    krem.data_type = 'RGBA'
    krem.blend_type = 'MULTIPLY'
    krem.inputs['Factor'].default_value = 1.0
    krem.inputs[7].default_value = (1.0, 0.95, 0.86, 1)
    nt.links.new(bsdf.inputs['Base Color'].links[0].from_socket, krem.inputs[6])
    warna_kering = krem.outputs[2]
    # pasir basah + buih di dekat garis air (berdasarkan tinggi z)
    geo = nt.nodes.new('ShaderNodeNewGeometry')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(geo.outputs['Position'], sep.inputs['Vector'])
    basah = nt.nodes.new('ShaderNodeMapRange')
    basah.inputs['From Min'].default_value = MUKA_LAUT + 0.22
    basah.inputs['From Max'].default_value = MUKA_LAUT + 0.02
    nt.links.new(sep.outputs['Z'], basah.inputs['Value'])
    gelap = nt.nodes.new('ShaderNodeMix')
    gelap.data_type = 'RGBA'
    gelap.blend_type = 'MULTIPLY'
    gelap.inputs[7].default_value = (0.72, 0.68, 0.6, 1)
    nt.links.new(basah.outputs[0], gelap.inputs['Factor'])
    nt.links.new(warna_kering, gelap.inputs[6])
    # buih: pita tipis bergelombang tepat di atas muka laut
    nz = nt.nodes.new('ShaderNodeTexNoise')
    nz.inputs['Scale'].default_value = 1.4
    nz.inputs['Detail'].default_value = 6
    nt.links.new(geo.outputs['Position'], nz.inputs['Vector'])
    geser = nt.nodes.new('ShaderNodeMath')
    geser.operation = 'MULTIPLY_ADD'
    geser.inputs[1].default_value = 0.08
    geser.inputs[2].default_value = -0.04
    nt.links.new(nz.outputs['Fac'], geser.inputs[0])
    zz = nt.nodes.new('ShaderNodeMath')
    zz.operation = 'ADD'
    nt.links.new(sep.outputs['Z'], zz.inputs[0])
    nt.links.new(geser.outputs[0], zz.inputs[1])
    buih = nt.nodes.new('ShaderNodeMapRange')
    buih.interpolation_type = 'SMOOTHSTEP'
    buih.inputs['From Min'].default_value = MUKA_LAUT + 0.0
    buih.inputs['From Max'].default_value = MUKA_LAUT + 0.035
    buih.inputs['To Min'].default_value = 1
    buih.inputs['To Max'].default_value = 0
    nt.links.new(zz.outputs[0], buih.inputs['Value'])
    putih = nt.nodes.new('ShaderNodeMix')
    putih.data_type = 'RGBA'
    putih.inputs[7].default_value = (0.95, 0.97, 0.97, 1)
    nt.links.new(buih.outputs[0], putih.inputs['Factor'])
    nt.links.new(gelap.outputs[2], putih.inputs[6])
    nt.links.new(putih.outputs[2], bsdf.inputs['Base Color'])
    return m


from alam import *  # noqa: F401,F403,E402
import alam as A  # noqa: E402

# ================================================================ SUSUN DUNIA
buat_tanah()
buat_laut()
# Gunung Api (Banda) & pulau lain di cakrawala laut
buat_gunung((-2600, 9500, -10), 2300, 660, (0.16, 0.3, 0.12), seed=1)
buat_gunung((2600, 5200, -10), 2600, 260, (0.15, 0.3, 0.12), seed=2, puncak_gundul=False)
buat_gunung((-4200, 4400, -10), 2400, 210, (0.14, 0.28, 0.11), seed=3, puncak_gundul=False)

# hutan pulau di belakang (bukit, pohon rimbun) — terlihat dari sudut B
pohon = U.impor_gltf('island_tree_02', (-9, -14, tinggi_tanah(-9, -14) - 0.1), 0.4, 1.1)
for (x, y, r, sk) in [(4, -15, 1.3, 1.25), (12, -12, 2.5, 1.0), (-17, -11, 0.7, 1.2), (20, -18, 2, 1.4),
                      (-2, -24, 1.0, 1.5), (9, -27, 2.2, 1.6), (-12, -26, 3.1, 1.5), (26, -26, 0.5, 1.5),
                      (-24, -20, 1.8, 1.3), (-30, -9, 2.7, 1.1), (30, -11, 0.2, 1.2), (0, -36, 0.9, 1.7),
                      (16, -38, 1.3, 1.8), (-18, -40, 2.4, 1.8), (36, -34, 2.0, 1.7), (-36, -32, 0.6, 1.6)]:
    U.impor_gltf('island_tree_02', (x, y, tinggi_tanah(x, y) - 0.1), r, sk, salin_dari=pohon)
for mt in bpy.data.materials:
    if 'island_tree' in mt.name and 'leaves' in mt.name.lower() and mt.node_tree:
        b = mt.node_tree.nodes.get('Principled BSDF')
        if b and b.inputs['Base Color'].links:
            src = b.inputs['Base Color'].links[0].from_socket
            h = mt.node_tree.nodes.new('ShaderNodeHueSaturation')
            h.inputs['Hue'].default_value, h.inputs['Saturation'].default_value, h.inputs['Value'].default_value = 0.53, 1.45, 1.15
            mt.node_tree.links.new(src, h.inputs['Color'])
            mt.node_tree.links.new(h.outputs['Color'], b.inputs['Base Color'])
rr = random.Random(3)
for k in range(46):
    x = rr.uniform(-45, 45)
    y = rr.uniform(-60, -12)
    U.impor_gltf('island_tree_02', (x, y, tinggi_tanah(x, y) - 0.2), rr.uniform(0, 6.3), rr.uniform(1.3, 2.0), salin_dari=pohon)
for k in range(14):
    x = rr.uniform(-40, 40)
    y = rr.uniform(-50, -12)
    buat_kelapa(f'kelapa_hutan{k}', (x, y, tinggi_tanah(x, y)), rr.uniform(10, 14), (rr.uniform(-.1, .1), rr.uniform(-.1, .1)), seed=500 + k, n_pelepah=12)
semak = U.impor_gltf('shrub_04', (-7, -7.5, tinggi_tanah(-7, -7.5)), 0.3, 2.2)
for (x, y, r) in [(-3, -8.5, 1), (2, -8, 2), (6.5, -9, 0.4), (10, -7.5, 1.4), (-11, -8, 2.2), (14, -9, 0.9), (-15, -6.5, 1.7)]:
    U.impor_gltf('shrub_04', (x, y, tinggi_tanah(x, y)), r, 2.0 + (x % 3) * 0.3, salin_dari=semak)
for k in range(40):
    x = rr.uniform(-30, 30)
    y = rr.uniform(-9.5, -5.5)
    U.impor_gltf('shrub_04', (x, y, tinggi_tanah(x, y)), rr.uniform(0, 6.3), rr.uniform(1.8, 3.2), salin_dari=semak)
paku = U.impor_gltf('fern_02', (-5, -6.2, tinggi_tanah(-5, -6.2)), 0.5, 1.2)
for (x, y, r) in [(1, -6.6, 2), (8, -6.4, 1), (-9.5, -6, 2.6), (12, -6.8, 0.3)]:
    U.impor_gltf('fern_02', (x, y, tinggi_tanah(x, y)), r, 1.2, salin_dari=paku)
for k in range(30):
    x = rr.uniform(-30, 30)
    y = rr.uniform(-8, -5.2)
    U.impor_gltf('fern_02', (x, y, tinggi_tanah(x, y)), rr.uniform(0, 6.3), rr.uniform(1.0, 1.6), salin_dari=paku)
rumput = U.impor_gltf('grass_bermuda_01', (-6, -5, tinggi_tanah(-6, -5)), 0.0, 1.6)
for (x, y, r) in [(-2, -5.4, 1), (3, -5.2, 2), (7, -5.6, 0.4), (11, -5, 1.4), (-10, -4.8, 2.2), (-14, -5.2, 1.0), (15, -4.6, 2.9)]:
    U.impor_gltf('grass_bermuda_01', (x, y, tinggi_tanah(x, y)), r, 1.6, salin_dari=rumput)

# pohon kelapa
KELAPA = [((-4.6, -1.8), 8.5, (0.08, 0.12)), ((-7.2, 2.4), 9.5, (0.22, 0.25)), ((-2.8, 5.8), 7.2, (0.1, 0.42)),
          ((6.2, -3.4), 9.0, (-0.12, 0.18)), ((9.5, 0.8), 8.0, (-0.25, 0.3)), ((-12, -3.5), 10.0, (0.1, 0.1)),
          ((-16, 1.5), 8.8, (0.2, 0.3)), ((14, -2.5), 9.6, (-0.1, 0.2)), ((-21, -1), 9.0, (0.15, 0.25)),
          ((19, -4), 10.5, (0.0, 0.1)), ((-27, 2.5), 8.0, (0.25, 0.3)), ((25, 0), 8.6, (-0.2, 0.25)),
          ((-34, -2), 10.0, (0.1, 0.2)), ((32, -3), 9.0, (-0.1, 0.2)), ((-42, 1), 9.5, (0.2, 0.2)),
          ((-6.5, -9), 11, (0.05, 0.05)), ((3.5, -10.5), 12, (0.0, 0.08)), ((16, -9.5), 11.5, (0.0, 0.1))]
for i, ((x, y), h, c) in enumerate(KELAPA):
    buat_kelapa(f'kelapa{i}', (x, y, tinggi_tanah(x, y)), h, c, seed=i * 13 + 5)

# perahu ditarik ke pasir
perahu = buat_perahu('perahu', (2.4, 4.0, tinggi_tanah(2.4, 4.0) + 0.42), math.radians(70), miring=0.04)

# batu karang & kerang
U.impor_gltf('coast_land_rocks_03', (17, 7.5, tinggi_tanah(17, 7.5) - 0.4), 2.2, 1.0)
U.impor_gltf('sand_rocks_small_01', (-9.5, 6.5, tinggi_tanah(-9.5, 6.5) - 0.05), 0.6, 1.0)
kerang = U.impor_gltf('lambis_shell', (0.9, -0.9, tinggi_tanah(0.9, -0.9) + 0.01), 0.7, 1.6)
for (x, y, r) in [(-1.8, 1.2, 2.1), (2.2, 1.9, 4.0), (-0.2, 2.9, 1.2), (1.6, -2.6, 5.2), (-2.6, -1.2, 3.3)]:
    U.impor_gltf('lambis_shell', (x, y, tinggi_tanah(x, y) + 0.01), r, 1.6, salin_dari=kerang)
peti = U.impor_gltf('wooden_crate_01', (3.9, 2.2, tinggi_tanah(5.4, 2.6)), 0.4, 1.0)
# kayu hanyut
kulit = U.bahan_pbr('kayu_hanyut', 'bark_brown_02', skala=1.5, hsv=(0.5, 0.25, 1.4))
for (x, y, r, l) in [(-3.4, 3.2, 0.6, 1.6), (7.5, 5.5, 2.2, 2.4)]:
    bpy.ops.mesh.primitive_cylinder_add(radius=0.09, depth=l, location=(x, y, tinggi_tanah(x, y) + 0.05), rotation=(0, math.pi / 2, r))
    bpy.context.active_object.data.materials.append(kulit)

B_ = bahan_kelapa()
sabut = U.bahan_pbr('sabut', 'bark_brown_02', skala=4.0, hsv=(0.5, 0.9, 1.1))
for (x, y, r) in [(1.5, 0.9, 4.0), (-2.2, 0.4, 1.0), (2.6, -0.3, 3.0)]:
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.11, segments=16, ring_count=10, location=(x, y, tinggi_tanah(x, y) + 0.04), rotation=(0.4, 0.2, r))
    o = bpy.context.active_object
    o.scale = (1, 0.85, 1.2)
    o.data.materials.append(sabut)
    bpy.ops.object.shade_smooth()
for i, (x, y, r) in enumerate([(0.15, -1.75, 3.3), (2.9, 1.4, 0.6)]):
    pk = buat_kelapa(f'pelepah_rebah{i}', (x, y, tinggi_tanah(x, y)), 0.01, (0, 0), seed=300 + i, n_pelepah=1, rebah=True, arah=r)
    for o in pk.children:
        o.rotation_euler = (0, 0, 0)
    pk.rotation_euler = (0, 0, 0)
keranjang = U.impor_gltf('wicker_basket_01', (1.25, -1.0, tinggi_tanah(1.25, -1.0)), 0.6, 1.3)
U.impor_gltf('wicker_basket_02', (1.7, -0.3, tinggi_tanah(1.7, -0.3)), 1.4, 1.2)
U.impor_gltf('wicker_basket_01', (-2.2, 2.4, tinggi_tanah(-2.2, 2.4)), 2.6, 1.2, salin_dari=keranjang)

# ---------------------------------------------------------------- cahaya
SORE = a.sudut.endswith('sore')  # A-sore, rendah-sore, kotak-sore, tika-sore
if SORE:
    U.langit_hdri('lonely_road_afternoon_puresky_4k.hdr', kuat_cahaya=0.7, kuat_latar=1.0, warna=(1.0, 0.72, 0.5))
    SUN = U.matahari(azimut_deg=55, elevasi_deg=13, kuat=5.0, sudut_deg=1.2, warna=(1.0, 0.52, 0.24))
    S.view_settings.exposure = 0.35
else:
    U.langit_hdri('kloofendal_43d_clear_puresky_4k.hdr', kuat_cahaya=0.8, kuat_latar=1.0, putar_deg=0)
    SUN = U.matahari(azimut_deg=135, elevasi_deg=55, kuat=4.4, sudut_deg=1.0)


# ---------------------------------------------------------------- kapal di laut (sudut kapal-*)
def kapal_berbendera(lokasi, rot, jenis):
    k = U.impor_gltf('dutch_ship_medium', lokasi, rot, 1.0)
    c, s_ = math.cos(rot), math.sin(rot)
    px, py = lokasi[0] + c * -9.3, lokasi[1] + s_ * -9.3
    bpy.ops.mesh.primitive_cylinder_add(radius=0.08, depth=4.0, location=(px, py, MUKA_LAUT + 7.0))
    bpy.context.active_object.data.materials.append(U.bahan_polos('tiang_b', (0.3, 0.2, 0.1), kasar=0.7))
    bm = bmesh.new()
    NX, NY = 20, 12
    g = []
    for j in range(NY + 1):
        baris = []
        for i in range(NX + 1):
            u, w = i / NX, j / NY
            baris.append(bm.verts.new((px - c * u * 3.2 + s_ * 0.3 * math.sin(u * 6) * u, py - s_ * u * 3.2 - c * 0.3 * math.sin(u * 6) * u, MUKA_LAUT + 7.3 + w * 2.0 - 0.15 * u * u)))
        g.append(baris)
    for j in range(NY):
        for i in range(NX):
            f = bm.faces.new((g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]))
            if jenis == 'inggris':
                f.material_index = 0 if (abs(i - NX / 2) <= 1.5 or abs(j - NY / 2) <= 1.5) else 1
            else:  # Prinsenvlag: oranye-putih-biru (atas oranye)
                p = j * 3 // NY
                f.material_index = 3 if p >= 2 else (1 if p == 1 else 2)
    o = U.objek_mesh('bendera_kapal', bm)
    for w in [(0.62, 0.04, 0.04), (0.9, 0.9, 0.88), (0.04, 0.12, 0.45), (0.95, 0.42, 0.04)]:
        o.data.materials.append(U.bahan_polos('kain_k', w, kasar=0.8, transl=0.25))
    o.modifiers.new('tebal', 'SOLIDIFY').thickness = 0.01
    return k


if a.sudut.startswith('kapal-merah'):
    kapal_berbendera((10, 70, MUKA_LAUT + 0.6), 0.35, 'inggris')
if a.sudut.startswith('kapal-oranye'):
    kapal_berbendera((-10, 75, MUKA_LAUT + 0.6), 0.25, 'belanda')
    kapal_berbendera((26, 120, MUKA_LAUT + 0.6), -0.3, 'belanda')
    kapal_berbendera((-48, 140, MUKA_LAUT + 0.6), 0.6, 'belanda')

# papan penunjuk "Pulau Run ± 3 km"
if a.sudut.startswith('papan'):
    kayu_p = U.bahan_pbr('papan_tanda', 'weathered_planks', skala=1.5)
    cat = U.bahan_polos('cat_putih', (0.92, 0.9, 0.84), kasar=0.6)
    px, py = 0.9, 0.9
    for dx in (-0.55, 0.55):
        bpy.ops.mesh.primitive_cylinder_add(radius=0.05, depth=2.0, location=(px + dx, py, tinggi_tanah(px, py) + 0.9))
        bpy.context.active_object.data.materials.append(kayu_p)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(px, py, tinggi_tanah(px, py) + 1.55))
    pp = bpy.context.active_object
    pp.scale = (1.5, 0.06, 0.75)
    pp.rotation_euler = (0, 0, 0.35)
    pp.data.materials.append(kayu_p)
    for teks, z, uk in [('PULAU RUN', 1.73, 0.2), ('± 3 km', 1.4, 0.26)]:
        bpy.ops.object.text_add(location=(0, 0, 0))
        t = bpy.context.active_object
        t.data.body = teks
        t.data.size = uk
        t.data.align_x = 'CENTER'
        t.data.extrude = 0.004
        t.data.materials.append(cat)
        t.rotation_euler = (math.pi / 2, 0, 0.35)
        t.location = (px + 0.045 * math.sin(0.35), py - 0.045 * math.cos(0.35), tinggi_tanah(px, py) + z)

if a.sudut.startswith('kotak'):
    peti = U.impor_gltf('treasure_chest', (0.3, 0.6, tinggi_tanah(0.3, 0.6)), 2.6, 0.55)

# ---------------------------------------------------------------- tokoh & kamera per sudut
TOKOH = A.TOKOH
SUDUT = {
    # A: menghadap laut 3/4 — kelapa kiri, perahu kanan, Gunung Api di cakrawala, pelepah dekat kamera (depan)
    'A': {'kam': (1.2, -3.3, 1.3), 'lihat': (0.0, 3.0, -0.15), 'lensa': 30,
          'tokoh': {'kang-ulik': (-0.05, 0.55), 'si-oyen': (0.62, 0.05)},
          'depan': ['kelapa_depan'], 'kelapa_depan': ((-0.75, -1.85), 3.9, (0.06, 0.03))},
    # B: dari arah air menatap pulau — hutan, kelapa, perahu di kiri, tiang jaring dekat kamera (depan)
    'B': {'kam': (-1.5, 3.7, 1.3), 'lihat': (0.5, -3.0, 0.12), 'lensa': 32,
          'tokoh_kam': {'kang-ulik': (4.5, 0.15), 'si-oyen': (4.3, -0.6)},
          'depan': ['tiang_tali']},
    'rendah': {'kam': (0.9, -2.2, 0.42), 'lihat': (-0.6, 6.0, 0.9), 'lensa': 30, 'tokoh': {}},
    'rendah-sore': {'kam': (0.9, -2.2, 0.42), 'lihat': (-0.6, 6.0, 0.9), 'lensa': 30, 'tokoh': {}},
    'jalan': {'kam': (-7.0, 3.0, 1.35), 'lihat': (4.0, 4.4, 0.6), 'lensa': 30, 'tokoh_kam': {'kang-ulik': (6.8, 0.5)}},
    'papan': {'kam': (-0.6, -3.2, 1.35), 'lihat': (0.6, 1.6, 1.0), 'lensa': 32, 'tokoh_kam': {'kang-ulik': (6.2, 0.95)}},
    'kotak-sore': {'kam': (0.95, -0.55, 0.85), 'lihat': (0.3, 0.6, 0.3), 'lensa': 35, 'tokoh': {}},
    'kapal-merah': {'kam': (-2.0, -0.5, 1.5), 'lihat': (1.0, 70.0, 3.6), 'lensa': 32, 'tokoh': {}},
    'kapal-oranye': {'kam': (2.0, 0.0, 1.5), 'lihat': (-8.0, 75.0, 4.0), 'lensa': 30, 'tokoh': {}},
    'pulau-lebar': {'kam': (5.0, 11.2, 1.25), 'lihat': (-2.0, -10.0, 2.6), 'lensa': 28, 'tokoh': {}},
}
SUDUT['A-sore'] = dict(SUDUT['A'])
SUDUT['tika-sore'] = dict(SUDUT['A'], tokoh={'mbak-tika': (0.2, 0.6)})
cfg = SUDUT[a.sudut]
tz = lambda x, y: (x, y, tinggi_tanah(x, y))
cam = U.kamera(cfg['kam'], cfg['lihat'], lensa=cfg['lensa'])

depan = []
if a.sudut in ('A', 'A-sore', 'tika-sore'):
    (x, y), h, c = SUDUT['A']['kelapa_depan']
    depan.append(buat_kelapa('kelapa_depan', (x, y, tinggi_tanah(x, y)), h, c, seed=99, n_pelepah=14))
    x, y = titik_kamera(cam, 2.25, 0.22)
    depan.append(buat_tikar_pala((x, y, tinggi_tanah(x, y) + 0.01), 0.35))
if a.sudut == 'B':
    p1 = titik_kamera(cam, 1.45, 0.36)
    p2 = titik_kamera(cam, 4.6, 0.95)
    depan.append(buat_tiang_tali(p1, p2, 1.9))
    depan[-1].location.z = tinggi_tanah(*p1) - 0.05
    for (mj, kn, r) in [(2.9, -0.62, 0.4), (3.3, -0.95, 2.0)]:
        x, y = titik_kamera(cam, mj, kn)
        U.impor_gltf('wicker_basket_02', (x, y, tinggi_tanah(x, y)), r, 1.3)
if a.sudut.startswith('kotak'):
    cam.data.dof.use_dof = True
    cam.data.dof.focus_distance = (Vector((0.3, 0.6, 0.25)) - cam.location).length
    cam.data.dof.aperture_fstop = 2.8

if 'tokoh_kam' in cfg:
    cfg['tokoh'] = {n: titik_kamera(cam, mj, kn) for n, (mj, kn) in cfg['tokoh_kam'].items()}
A.selesaikan('pantai', a.sudut, cam, cfg['tokoh'], depan, a.out, tinggi_tanah, a.hanya_json, a.tanpa_depan)
