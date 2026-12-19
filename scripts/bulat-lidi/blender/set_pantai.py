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


# ---------------------------------------------------------------- laut
def buat_laut():
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=12000)
    m = bpy.data.materials.new('laut')
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    koor = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(koor.outputs['Object'], sep.inputs['Vector'])
    jauh = nt.nodes.new('ShaderNodeMapRange')
    jauh.inputs['From Min'].default_value = GARIS_AIR + 2
    jauh.inputs['From Max'].default_value = GARIS_AIR + 70
    nt.links.new(sep.outputs['Y'], jauh.inputs['Value'])
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    el = ramp.color_ramp.elements
    el[0].color = (0.18, 0.78, 0.72, 1)  # toska dangkal
    el[1].color = (0.02, 0.22, 0.42, 1)  # biru dalam
    e = el.new(0.35)
    e.color = (0.03, 0.5, 0.62, 1)
    nt.links.new(jauh.outputs[0], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.06
    b.inputs['IOR'].default_value = 1.33
    # riak
    nz = nt.nodes.new('ShaderNodeTexNoise')
    nz.inputs['Scale'].default_value = 0.9
    nz.inputs['Detail'].default_value = 8
    nz.inputs['Roughness'].default_value = 0.6
    wv = nt.nodes.new('ShaderNodeTexWave')
    wv.inputs['Scale'].default_value = 0.35
    wv.inputs['Distortion'].default_value = 6
    nt.links.new(koor.outputs['Object'], nz.inputs['Vector'])
    nt.links.new(koor.outputs['Object'], wv.inputs['Vector'])
    tam = nt.nodes.new('ShaderNodeMath')
    tam.operation = 'ADD'
    nt.links.new(nz.outputs['Fac'], tam.inputs[0])
    nt.links.new(wv.outputs['Fac'], tam.inputs[1])
    bump = nt.nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value = 0.12
    bump.inputs['Distance'].default_value = 0.05
    nt.links.new(tam.outputs[0], bump.inputs['Height'])
    nt.links.new(bump.outputs['Normal'], b.inputs['Normal'])
    ob = U.objek_mesh('laut', bm, m)
    ob.location = (0, 0, MUKA_LAUT)
    return ob


# ---------------------------------------------------------------- gunung & pulau jauh
def buat_gunung(lokasi, jari, tinggi, warna, seed=1, puncak_gundul=True):
    bm = bmesh.new()
    n_r, n_a = 30, 72
    pusat = bm.verts.new((0, 0, tinggi))
    cincin = []
    for i in range(1, n_r + 1):
        r = jari * i / n_r
        c = []
        for k in range(n_a):
            t = 2 * math.pi * k / n_a
            h = tinggi * (1 - (r / jari) ** 0.8)
            h += tinggi * 0.06 * noise.noise(Vector((math.cos(t) * 2 + seed, math.sin(t) * 2, r / jari * 3)))
            c.append(bm.verts.new((r * math.cos(t), r * math.sin(t), max(h, -5))))
        cincin.append(c)
    for k in range(n_a):
        bm.faces.new((pusat, cincin[0][k], cincin[0][(k + 1) % n_a]))
    for i in range(n_r - 1):
        for k in range(n_a):
            bm.faces.new((cincin[i][k], cincin[i + 1][k], cincin[i + 1][(k + 1) % n_a], cincin[i][(k + 1) % n_a]))
    m = bpy.data.materials.new(f'gunung{seed}')
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    geo = nt.nodes.new('ShaderNodeNewGeometry')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(geo.outputs['Position'], sep.inputs['Vector'])
    mr = nt.nodes.new('ShaderNodeMapRange')
    mr.inputs['From Min'].default_value = tinggi * 0.55
    mr.inputs['From Max'].default_value = tinggi * 0.85
    nt.links.new(sep.outputs['Z'], mr.inputs['Value'])
    nz = nt.nodes.new('ShaderNodeTexNoise')
    nz.inputs['Scale'].default_value = 0.02
    nz.inputs['Detail'].default_value = 10
    nt.links.new(geo.outputs['Position'], nz.inputs['Vector'])
    mixa = nt.nodes.new('ShaderNodeMix')
    mixa.data_type = 'RGBA'
    mixa.blend_type = 'MULTIPLY'
    mixa.inputs['Factor'].default_value = 0.6
    mixa.inputs[6].default_value = (*warna, 1)
    nt.links.new(nz.outputs['Color'], mixa.inputs[7])
    mix = nt.nodes.new('ShaderNodeMix')
    mix.data_type = 'RGBA'
    nt.links.new(mr.outputs[0] if puncak_gundul else geo.outputs['Pointiness'], mix.inputs['Factor'])
    nt.links.new(mixa.outputs[2], mix.inputs[6])
    mix.inputs[7].default_value = (0.25, 0.22, 0.2, 1)
    nt.links.new(mix.outputs[2], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.9
    U.tambah_kabut(m, jarak=(300, 9000), maks=0.5)
    ob = U.objek_mesh(f'gunung{seed}', bm, m)
    ob.location = lokasi
    return ob


# ---------------------------------------------------------------- pohon kelapa (prosedural)
_bahan_kelapa = {}


def bahan_kelapa():
    if _bahan_kelapa:
        return _bahan_kelapa
    batang = U.bahan_pbr('batang_kelapa', 'bark_brown_02', skala=1.0, hsv=(0.5, 0.55, 1.25))
    # cincin batang kelapa
    nt = batang.node_tree
    bsdf = nt.nodes['Principled BSDF']
    asal = bsdf.inputs['Base Color'].links[0].from_socket
    koor = nt.nodes.new('ShaderNodeTexCoord')
    wv = nt.nodes.new('ShaderNodeTexWave')
    wv.wave_type = 'BANDS'
    wv.bands_direction = 'Y'
    wv.inputs['Scale'].default_value = 3.0
    wv.inputs['Distortion'].default_value = 1.5
    nt.links.new(koor.outputs['UV'], wv.inputs['Vector'])
    mul = nt.nodes.new('ShaderNodeMix')
    mul.data_type = 'RGBA'
    mul.blend_type = 'MULTIPLY'
    mul.inputs['Factor'].default_value = 0.45
    nt.links.new(asal, mul.inputs[6])
    nt.links.new(wv.outputs['Color'], mul.inputs[7])
    nt.links.new(mul.outputs[2], bsdf.inputs['Base Color'])
    _bahan_kelapa['batang'] = batang
    _bahan_kelapa['daun'] = U.bahan_polos('daun_kelapa', (0.11, 0.3, 0.05), kasar=0.45, transl=0.25)
    _bahan_kelapa['daun_muda'] = U.bahan_polos('daun_kelapa_muda', (0.3, 0.42, 0.08), kasar=0.45, transl=0.3)
    _bahan_kelapa['daun_tua'] = U.bahan_polos('daun_kelapa_tua', (0.42, 0.33, 0.12), kasar=0.6, transl=0.15)
    _bahan_kelapa['buah'] = U.bahan_polos('buah_kelapa', (0.25, 0.3, 0.07), kasar=0.5)
    return _bahan_kelapa


def buat_kelapa(nama, dasar, tinggi=8.0, condong=(0.0, 0.0), seed=0, n_pelepah=17, rebah=False, arah=0.0):
    rnd = random.Random(seed)
    B = bahan_kelapa()
    bm = bmesh.new()
    uv = bm.loops.layers.uv.new()
    cx, cy = condong
    titik = []
    N = 36
    for i in range(N + 1):
        t = i / N
        lengkung = t ** 1.7
        p = Vector((dasar[0] + cx * tinggi * lengkung + 0.15 * math.sin(t * 5 + seed),
                    dasar[1] + cy * tinggi * lengkung, dasar[2] - 0.3 + (tinggi + 0.3) * t))
        titik.append(p)
    K = 12
    cincin = []
    for i, p in enumerate(titik):
        t = i / N
        r = 0.19 * (1 - 0.38 * t) * (1 + 0.45 * max(0, 0.08 - t) / 0.08)
        d = (titik[min(i + 1, N)] - titik[max(i - 1, 0)]).normalized()
        a1 = d.orthogonal().normalized()
        a2 = d.cross(a1)
        cincin.append([bm.verts.new(p + r * (math.cos(2 * math.pi * k / K) * a1 + math.sin(2 * math.pi * k / K) * a2)) for k in range(K)])
    for i in range(N):
        for k in range(K):
            f = bm.faces.new((cincin[i][k], cincin[i][(k + 1) % K], cincin[i + 1][(k + 1) % K], cincin[i + 1][k]))
            for l, (u, v) in zip(f.loops, [(k / K, i), ((k + 1) / K, i), ((k + 1) / K, i + 1), (k / K, i + 1)]):
                l[uv].uv = (u, v * tinggi / N / 0.9)
    batang = U.objek_mesh(nama + '_batang', bm, B['batang'])
    if rebah:
        batang.hide_render = True
        titik[-1] = Vector(dasar) + Vector((0, 0, 0.06))

    puncak = titik[-1]
    bm = bmesh.new()
    mats = [B['daun'], B['daun_muda'], B['daun_tua']]
    for i in range(n_pelepah):
        phi = i * 2.39996 + rnd.uniform(-0.2, 0.2) + (arah if rebah else 0)
        urut = i / n_pelepah  # 0 = muda (tegak), 1 = tua (terkulai)
        e0 = math.radians(65 - 85 * urut + rnd.uniform(-8, 8)) if not rebah else math.radians(3)
        L = rnd.uniform(3.4, 4.4) * (0.75 if urut < 0.15 else 1.0) * (0.5 if rebah else 1.0)
        kulai = math.radians(rnd.uniform(55, 80) + 30 * urut) if not rebah else math.radians(6)
        idx_bahan = 1 if urut < 0.15 else (2 if urut > 0.92 else 0)
        if rebah:
            idx_bahan = 2
        horiz = Vector((math.cos(phi), math.sin(phi), 0))
        p = puncak.copy()
        tulang = []
        M = 28
        for s_i in range(M + 1):
            s = s_i / M
            e = e0 - kulai * s ** 1.6
            d = horiz * math.cos(e) + Vector((0, 0, math.sin(e)))
            tulang.append((p.copy(), d.copy(), s))
            p += d * (L / M)
        samping = horiz.cross(Vector((0, 0, 1))).normalized()
        for (pp, d, s) in tulang[3:]:
            if s > 0.985:
                continue
            panjang = 0.95 * math.sin(math.pi * (0.08 + 0.9 * s)) ** 0.8 * (L / 4.0)
            for sisi in (-1, 1):
                for ulang in range(2):  # dua anak daun per titik supaya rimbun
                    maju = math.radians(rnd.uniform(30, 48))
                    turun = math.radians(rnd.uniform(18, 40) + 25 * s) if not rebah else math.radians(rnd.uniform(2, 6))
                    arah = (samping * sisi * math.cos(maju) + d * math.sin(maju)).normalized()
                    arah = (arah * math.cos(turun) - Vector((0, 0, 1)) * math.sin(turun)).normalized()
                    pangkal = pp + d * (ulang * L / M / 2)
                    w = 0.045
                    lebar_v = d.cross(arah).normalized() * w
                    tengah = pangkal + arah * panjang * 0.5 - Vector((0, 0, 0.06 * panjang))
                    ujung = pangkal + arah * panjang - Vector((0, 0, 0.22 * panjang))
                    v = [bm.verts.new(x) for x in (pangkal - lebar_v * 0.3, pangkal + lebar_v * 0.3,
                                                     tengah + lebar_v, tengah - lebar_v, ujung)]
                    f1 = bm.faces.new((v[0], v[1], v[2], v[3]))
                    f2 = bm.faces.new((v[3], v[2], v[4]))
                    f1.material_index = f2.material_index = idx_bahan
        # tulang daun (pelepah) sebagai pita tipis
        for (pp, d, s), (pn, dn, sn) in zip(tulang[:-1], tulang[1:]):
            w = 0.05 * (1 - s) + 0.012
            lv = d.cross(samping).normalized()
            v = [bm.verts.new(x) for x in (pp - samping * w, pp + samping * w, pn + samping * w, pn - samping * w)]
            f = bm.faces.new(v)
            f.material_index = idx_bahan
    daun = U.objek_mesh(nama + '_daun', bm)
    for mm in mats:
        daun.data.materials.append(mm)
    for p in daun.data.polygons:
        p.use_smooth = False
    # buah kelapa
    buah = []
    for k in range(0 if rebah else rnd.randint(4, 7)):
        ang = rnd.uniform(0, 2 * math.pi)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.13, segments=16, ring_count=10,
                                             location=puncak + Vector((math.cos(ang) * 0.2, math.sin(ang) * 0.2, -0.25 - rnd.uniform(0, 0.15))))
        o = bpy.context.active_object
        o.scale = (1, 1, 1.15)
        o.data.materials.append(B['buah'])
        bpy.ops.object.shade_smooth()
        buah.append(o)
    induk = bpy.data.objects.new(nama, None)
    S.collection.objects.link(induk)
    for o in [batang, daun] + buah:
        o.parent = induk
    return induk


# ---------------------------------------------------------------- perahu kayu bercadik
def bahan_perahu():
    m = U.bahan_pbr('perahu', 'brown_planks_05', skala=1.6, hsv=(0.5, 0.8, 1.0))
    nt = m.node_tree
    bsdf = nt.nodes['Principled BSDF']
    kayu = bsdf.inputs['Base Color'].links[0].from_socket
    koor = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(koor.outputs['Object'], sep.inputs['Vector'])
    # cat: badan putih krem, pita biru & merah di dekat bibir perahu
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.interpolation = 'CONSTANT'
    el = ramp.color_ramp.elements
    el[0].position = 0.0
    el[0].color = (0.85, 0.82, 0.74, 1)
    el[1].position = 0.62
    el[1].color = (0.05, 0.28, 0.6, 1)
    e = el.new(0.8)
    e.color = (0.7, 0.08, 0.05, 1)
    e2 = el.new(0.9)
    e2.color = (0.85, 0.82, 0.74, 1)
    mr = nt.nodes.new('ShaderNodeMapRange')
    mr.inputs['From Min'].default_value = -0.5
    mr.inputs['From Max'].default_value = 0.35
    nt.links.new(sep.outputs['Z'], mr.inputs['Value'])
    nt.links.new(mr.outputs[0], ramp.inputs['Fac'])
    cat = nt.nodes.new('ShaderNodeMix')
    cat.data_type = 'RGBA'
    cat.blend_type = 'MULTIPLY'
    cat.inputs['Factor'].default_value = 0.55
    nt.links.new(ramp.outputs['Color'], cat.inputs[6])
    nt.links.new(kayu, cat.inputs[7])
    terang = nt.nodes.new('ShaderNodeHueSaturation')
    terang.inputs['Value'].default_value = 1.6
    nt.links.new(cat.outputs[2], terang.inputs['Color'])
    nt.links.new(terang.outputs['Color'], bsdf.inputs['Base Color'])
    return m


def buat_perahu(nama, lokasi, rot_z, miring=0.0):
    bm = bmesh.new()
    L, Wd, D = 5.6, 0.62, 0.55
    NS, NP = 40, 13
    stasiun = []
    for i in range(NS + 1):
        u = i / NS * 2 - 1  # -1..1
        x = u * L / 2
        lebar = Wd * max(0.0, 1 - abs(u) ** 2.2) ** 0.55
        naik = 0.32 * abs(u) ** 3  # haluan/buritan naik
        dalam = D * (1 - 0.35 * abs(u) ** 2)
        prof = []
        for k in range(NP):
            th = math.pi * k / (NP - 1)  # 0..pi
            y = -math.cos(th) * lebar
            z = naik - math.sin(th) * dalam + dalam * 0.0
            prof.append(bm.verts.new((x, y, z)))
        stasiun.append(prof)
    for i in range(NS):
        for k in range(NP - 1):
            bm.faces.new((stasiun[i][k], stasiun[i + 1][k], stasiun[i + 1][k + 1], stasiun[i][k + 1]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.004)
    hull = U.objek_mesh(nama + '_lambung', bm, bahan_perahu())
    sol = hull.modifiers.new('tebal', 'SOLIDIFY')
    sol.thickness = 0.035
    # dudukan & cadik bambu
    bambu = U.bahan_polos('bambu', (0.55, 0.43, 0.22), kasar=0.5)
    bagian = [hull]
    for xx in (-1.1, 1.1):
        bpy.ops.mesh.primitive_cylinder_add(radius=0.035, depth=4.2, location=(xx, 0, 0.12), rotation=(math.pi / 2, 0, 0))
        o = bpy.context.active_object
        o.data.materials.append(bambu)
        bagian.append(o)
        for sisi in (-1, 1):
            bpy.ops.mesh.primitive_cylinder_add(radius=0.03, depth=0.55, location=(xx, sisi * 2.0, -0.12))
            o = bpy.context.active_object
            o.data.materials.append(bambu)
            bagian.append(o)
    for sisi in (-1, 1):
        bpy.ops.mesh.primitive_cylinder_add(radius=0.075, depth=4.6, location=(0, sisi * 2.0, -0.36), rotation=(0, math.pi / 2, 0))
        o = bpy.context.active_object
        o.data.materials.append(bambu)
        bagian.append(o)
    # papan duduk
    kayu = U.bahan_pbr('papan', 'brown_planks_05', skala=2.0)
    for xx in (-0.6, 0.6):
        bpy.ops.mesh.primitive_cube_add(size=1, location=(xx, 0, -0.08))
        o = bpy.context.active_object
        o.scale = (0.22, 1.12, 0.03)
        o.data.materials.append(kayu)
        bagian.append(o)
    # dayung tergeletak
    bpy.ops.mesh.primitive_cylinder_add(radius=0.025, depth=2.0, location=(0.2, 0.15, 0.02), rotation=(0, math.pi / 2 - 0.1, 0.3))
    o = bpy.context.active_object
    o.data.materials.append(kayu)
    bagian.append(o)
    induk = bpy.data.objects.new(nama, None)
    S.collection.objects.link(induk)
    for o in bagian:
        o.parent = induk
        if o.type == 'MESH' and o is not hull:
            bpy.context.view_layer.objects.active = o
            bpy.ops.object.shade_smooth()
    induk.location = lokasi
    induk.rotation_euler = (miring, 0, rot_z)
    return induk


# ---------------------------------------------------------------- tali + tiang jemur jaring (latar depan sudut B)
def buat_tiang_tali(p1, p2, tinggi=1.7):
    bambu = U.bahan_polos('bambu2', (0.5, 0.4, 0.2), kasar=0.5)
    tali_m = U.bahan_polos('tali', (0.55, 0.45, 0.3), kasar=0.9)
    bagian = []
    for p in (p1, p2):
        bpy.ops.mesh.primitive_cylinder_add(radius=0.035, depth=tinggi + 0.4, location=(p[0], p[1], tinggi / 2 - 0.2))
        o = bpy.context.active_object
        o.data.materials.append(bambu)
        bagian.append(o)
    # tali melengkung
    bm = bmesh.new()
    a, b = Vector((p1[0], p1[1], tinggi - 0.1)), Vector((p2[0], p2[1], tinggi - 0.1))
    pts = [a.lerp(b, t) - Vector((0, 0, 0.35 * math.sin(math.pi * t))) for t in [i / 30 for i in range(31)]]
    K = 6
    rings = []
    for i, p in enumerate(pts):
        d = (pts[min(i + 1, 30)] - pts[max(i - 1, 0)]).normalized()
        a1 = d.orthogonal().normalized()
        a2 = d.cross(a1)
        rings.append([bm.verts.new(p + 0.012 * (math.cos(2 * math.pi * k / K) * a1 + math.sin(2 * math.pi * k / K) * a2)) for k in range(K)])
    for i in range(30):
        for k in range(K):
            bm.faces.new((rings[i][k], rings[i][(k + 1) % K], rings[i + 1][(k + 1) % K], rings[i + 1][k]))
    bagian.append(U.objek_mesh('tali', bm, tali_m))
    # jaring ikan tersampir: kisi tipis
    bm = bmesh.new()
    jar = U.bahan_polos('jaring', (0.75, 0.32, 0.12), kasar=0.8)
    for i, t in enumerate([j / 30 for j in range(5, 26)]):
        top = a.lerp(b, t) - Vector((0, 0, 0.35 * math.sin(math.pi * t)))
        jatuh = 0.9 + 0.25 * math.sin(t * 9)
        v1 = bm.verts.new(top)
        v2 = bm.verts.new(top - Vector((0, 0, jatuh)) + Vector((0.0, 0.05 * math.sin(t * 13), 0)))
        bm.edges.new((v1, v2))
    for k in range(9):
        zz = 0.1 + k * 0.1
        prev = None
        for t in [j / 30 for j in range(5, 26)]:
            top = a.lerp(b, t) - Vector((0, 0, 0.35 * math.sin(math.pi * t) + zz))
            v = bm.verts.new(top)
            if prev:
                bm.edges.new((prev, v))
            prev = v
    jaring = U.objek_mesh('jaring', bm, jar)
    sk = jaring.modifiers.new('kulit', 'SKIN')
    for v in jaring.data.skin_vertices[0].data:
        v.radius = (0.006, 0.006)
    bagian.append(jaring)
    induk = bpy.data.objects.new('tiang_tali', None)
    S.collection.objects.link(induk)
    for o in bagian:
        o.parent = induk
    return induk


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
U.langit_hdri('kloofendal_43d_clear_puresky_4k.hdr', kuat_cahaya=0.8, kuat_latar=1.0, putar_deg=0)
SUN = U.matahari(azimut_deg=135, elevasi_deg=55, kuat=4.4, sudut_deg=1.0)

# ---------------------------------------------------------------- tokoh & kamera per sudut
TOKOH = {'kang-ulik': {'png': os.path.join(U.ASET, 'siluet/kang-ulik.png'), 'tinggi': 1.85},
         'si-oyen': {'png': os.path.join(U.ASET, 'siluet/si-oyen.png'), 'tinggi': 0.8}}
SUDUT = {
    # A: menghadap laut 3/4 — kelapa kiri, perahu kanan, Gunung Api di cakrawala, pelepah dekat kamera (depan)
    'A': {'kam': (1.2, -3.3, 1.3), 'lihat': (0.0, 3.0, -0.15), 'lensa': 30,
          'tokoh': {'kang-ulik': (-0.05, 0.55), 'si-oyen': (0.62, 0.05)},
          'depan': ['kelapa_depan'], 'kelapa_depan': ((-0.55, -1.75), 3.1, (0.12, 0.05))},
    # B: dari arah air menatap pulau — hutan, kelapa, perahu di kiri, tiang jaring dekat kamera (depan)
    'B': {'kam': (-1.5, 3.7, 1.3), 'lihat': (0.5, -3.0, 0.12), 'lensa': 32,
          'tokoh_kam': {'kang-ulik': (4.5, 0.15), 'si-oyen': (4.3, -0.6)},
          'depan': ['tiang_tali']},
}
cfg = SUDUT[a.sudut]
tz = lambda x, y: (x, y, tinggi_tanah(x, y))
cam = U.kamera(cfg['kam'], cfg['lihat'], lensa=cfg['lensa'])

def buat_tikar_pala(lokasi, rot):
    """Tikar anyaman berisi biji pala yang sedang dijemur (khas Banda)."""
    m = bpy.data.materials.new('tikar')
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    koor = nt.nodes.new('ShaderNodeTexCoord')
    w1 = nt.nodes.new('ShaderNodeTexWave')
    w1.bands_direction = 'X'
    w1.inputs['Scale'].default_value = 18
    w2 = nt.nodes.new('ShaderNodeTexWave')
    w2.bands_direction = 'Y'
    w2.inputs['Scale'].default_value = 18
    for w in (w1, w2):
        nt.links.new(koor.outputs['UV'], w.inputs['Vector'])
    mx = nt.nodes.new('ShaderNodeMath')
    mx.operation = 'MAXIMUM'
    nt.links.new(w1.outputs['Fac'], mx.inputs[0])
    nt.links.new(w2.outputs['Fac'], mx.inputs[1])
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color = (0.32, 0.22, 0.1, 1)
    ramp.color_ramp.elements[1].color = (0.72, 0.58, 0.34, 1)
    nt.links.new(mx.outputs[0], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], b.inputs['Base Color'])
    bump = nt.nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value = 0.4
    nt.links.new(mx.outputs[0], bump.inputs['Height'])
    nt.links.new(bump.outputs['Normal'], b.inputs['Normal'])
    b.inputs['Roughness'].default_value = 0.8
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, 0))
    tikar = bpy.context.active_object
    tikar.scale = (1.25, 0.95, 1)
    tikar.data.materials.append(m)
    sub = tikar.modifiers.new('tebal', 'SOLIDIFY')
    sub.thickness = 0.012
    pala = U.bahan_polos('biji_pala', (0.28, 0.15, 0.07), kasar=0.45)
    fuli = U.bahan_polos('fuli', (0.62, 0.06, 0.03), kasar=0.5)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.022, segments=12, ring_count=8, location=(0, 0, 0))
    dasar = bpy.context.active_object
    dasar.scale = (1, 0.85, 0.85)
    bpy.ops.object.shade_smooth()
    dasar.data.materials.append(pala)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.024, segments=12, ring_count=8, location=(0, 0, 0))
    dasar2 = bpy.context.active_object
    dasar2.scale = (1, 0.85, 0.85)
    bpy.ops.object.shade_smooth()
    dasar2.data.materials.append(fuli)
    rr = random.Random(11)
    biji = []
    for k in range(260):
        o = (dasar2 if rr.random() < 0.18 else dasar).copy()
        S.collection.objects.link(o)
        o.location = (rr.uniform(-0.56, 0.56), rr.uniform(-0.42, 0.42), 0.032)
        o.rotation_euler = (0, 0, rr.uniform(0, 6.3))
        biji.append(o)
    dasar.hide_render = dasar2.hide_render = True
    induk = bpy.data.objects.new('tikar_pala', None)
    S.collection.objects.link(induk)
    for o in [tikar, dasar, dasar2] + biji:
        o.parent = induk
    induk.location = lokasi
    induk.rotation_euler = (0, 0, rot)
    return induk


def titik_kamera(kam, maju, kiri):
    bpy.context.view_layer.update()
    m = kam.matrix_world
    f = -(m.to_3x3() @ Vector((0, 0, 1)))
    f.z = 0
    f.normalize()
    ki = Vector((-f.y, f.x, 0))
    p = kam.location + f * maju + ki * kiri
    return (p.x, p.y)


depan = []
if a.sudut == 'A':
    (x, y), h, c = cfg['kelapa_depan']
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

if 'tokoh_kam' in cfg:
    cfg['tokoh'] = {n: titik_kamera(cam, mj, kn) for n, (mj, kn) in cfg['tokoh_kam'].items()}
cam.data.dof.use_dof = True
cam.data.dof.focus_distance = (Vector(tz(*cfg['tokoh']['kang-ulik'])) - cam.location).length
cam.data.dof.aperture_fstop = 3.2
info = {'sudut': a.sudut, 'lebar': S.render.resolution_x, 'tinggi': S.render.resolution_y, 'tokoh': []}
for nama, (x, y) in cfg['tokoh'].items():
    t = TOKOH[nama]
    kaki = tz(x, y)
    U.kartu_tokoh(nama, t['png'], kaki, t['tinggi'], cam)
    info['tokoh'].append(U.proyeksi_tokoh(nama, kaki, t['tinggi'], cam))
os.makedirs(a.out, exist_ok=True)
U.tulis_json(os.path.join(a.out, f'pantai-{a.sudut}.json'), info)
print(info)
if a.hanya_json:
    sys.exit(0)
U.render(os.path.join(a.out, f'pantai-{a.sudut}.png'))
if not a.tanpa_depan:
    U.render_depan(os.path.join(a.out, f'pantai-{a.sudut}-depan.png'), depan)
