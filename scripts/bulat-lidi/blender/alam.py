"""Pembangun benda alam & properti bersama untuk set Blender Bulat Lidi (kelapa, perahu, laut, gunung, tikar pala...)."""
import math
import os
import random
import sys

import bpy
import bmesh
from mathutils import Vector, noise

sys.path.insert(0, os.path.dirname(__file__))
import umum as U  # noqa: E402


GARIS_AIR = 9.0
MUKA_LAUT = -0.18


# ---------------------------------------------------------------- laut
def buat_laut(dangkal=(0.18, 0.78, 0.72), tengah=(0.03, 0.5, 0.62), dalam=(0.02, 0.22, 0.42)):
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
    el[0].color = (*dangkal, 1)  # toska dangkal
    el[1].color = (*dalam, 1)  # biru dalam
    e = el.new(0.35)
    e.color = (*tengah, 1)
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
    bpy.context.scene.collection.objects.link(induk)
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
    bpy.context.scene.collection.objects.link(induk)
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
    bpy.context.scene.collection.objects.link(induk)
    for o in bagian:
        o.parent = induk
    return induk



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
        bpy.context.scene.collection.objects.link(o)
        o.location = (rr.uniform(-0.56, 0.56), rr.uniform(-0.42, 0.42), 0.032)
        o.rotation_euler = (0, 0, rr.uniform(0, 6.3))
        biji.append(o)
    dasar.hide_render = dasar2.hide_render = True
    induk = bpy.data.objects.new('tikar_pala', None)
    bpy.context.scene.collection.objects.link(induk)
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



TOKOH = {'kang-ulik': {'png': os.path.join(U.ASET, 'siluet/kang-ulik.png'), 'tinggi': 1.85},
         'si-oyen': {'png': os.path.join(U.ASET, 'siluet/si-oyen.png'), 'tinggi': 0.8},
         'mbak-tika': {'png': os.path.join(U.ASET, 'siluet/mbak-tika.png'), 'tinggi': 1.8}}
for _f in ['figuran-bapak-sarung', 'figuran-ibu-warung', 'figuran-pekerja', 'figuran-pemuda', 'figuran-petani']:
    TOKOH[_f] = {'png': os.path.join(U.ASET, f'siluet/{_f}.png'), 'tinggi': 1.85}


def selesaikan(nama_set, sudut, cam, tokoh, depan, out, tinggi_tanah, hanya_json=False, tanpa_depan=False, fstop=3.2):
    """tokoh: {nama: (x, y)}. Pasang kartu bayangan, tulis JSON posisi layar, render latar + lapisan depan."""
    sc = bpy.context.scene
    bpy.context.view_layer.update()
    tz = lambda x, y: (x, y, tinggi_tanah(x, y))
    if tokoh:
        utama = next(iter(tokoh.values()))
        cam.data.dof.use_dof = True
        cam.data.dof.focus_distance = (Vector(tz(*utama)) - cam.location).length
        cam.data.dof.aperture_fstop = fstop
    info = {'sudut': sudut, 'lebar': sc.render.resolution_x, 'tinggi': sc.render.resolution_y, 'tokoh': []}
    for nama, (x, y) in tokoh.items():
        t = TOKOH[nama.split('#')[0]]
        kaki = tz(x, y)
        U.kartu_tokoh(nama, t['png'], kaki, t['tinggi'], cam)
        info['tokoh'].append(U.proyeksi_tokoh(nama, kaki, t['tinggi'], cam))
    os.makedirs(out, exist_ok=True)
    U.tulis_json(os.path.join(out, f'{nama_set}-{sudut}.json'), info)
    H, W = info['tinggi'], info['lebar']
    for t in info['tokoh']:
        print(t['nama'], 'kaki %.2f' % ((t['kakiY'] / H - 1 / 12) / (10 / 12)), 'x %.2f' % ((t['kakiX'] / W - 1 / 12) / (10 / 12)))
    if hanya_json:
        return
    U.render(os.path.join(out, f'{nama_set}-{sudut}.png'))
    if depan and not tanpa_depan:
        U.render_depan(os.path.join(out, f'{nama_set}-{sudut}-depan.png'), depan)


# ---------------------------------------------------------------- pohon pala (prosedural)
_bahan_pala = {}


def bahan_pala():
    if _bahan_pala:
        return _bahan_pala
    _bahan_pala['batang'] = U.bahan_pbr('batang_pala', 'bark_brown_02', skala=1.4, hsv=(0.5, 0.6, 0.9))
    _bahan_pala['daun'] = U.bahan_polos('daun_pala', (0.06, 0.2, 0.04), kasar=0.28, transl=0.2)
    _bahan_pala['daun2'] = U.bahan_polos('daun_pala_muda', (0.12, 0.3, 0.05), kasar=0.3, transl=0.25)
    _bahan_pala['buah'] = U.bahan_polos('buah_pala', (0.85, 0.62, 0.18), kasar=0.4)
    _bahan_pala['biji'] = U.bahan_polos('biji_pala2', (0.2, 0.1, 0.05), kasar=0.25)
    _bahan_pala['fuli'] = U.bahan_polos('fuli2', (0.75, 0.05, 0.03), kasar=0.35, sss=0.0)
    _bahan_pala['daging'] = U.bahan_polos('daging_pala', (0.92, 0.86, 0.62), kasar=0.6)
    return _bahan_pala


def _tabung(bm, titik, jari, K=10):
    cincin = []
    N = len(titik) - 1
    for i, p in enumerate(titik):
        d = (titik[min(i + 1, N)] - titik[max(i - 1, 0)]).normalized()
        a1 = d.orthogonal().normalized()
        a2 = d.cross(a1)
        r = jari(i / N)
        cincin.append([bm.verts.new(p + r * (math.cos(2 * math.pi * k / K) * a1 + math.sin(2 * math.pi * k / K) * a2)) for k in range(K)])
    for i in range(N):
        for k in range(K):
            bm.faces.new((cincin[i][k], cincin[i][(k + 1) % K], cincin[i + 1][(k + 1) % K], cincin[i + 1][k]))


def salin_objek(induk_asal, lokasi, rot_z=0.0, skala=1.0):
    """Salinan ringan (mesh dibagi) dari objek induk + anak-anaknya. Geometri anak relatif ke induk."""
    induk = bpy.data.objects.new(induk_asal.name + '_s', None)
    bpy.context.scene.collection.objects.link(induk)
    for anak in induk_asal.children:
        c = anak.copy()
        bpy.context.scene.collection.objects.link(c)
        c.parent = induk
    induk.location = lokasi
    induk.rotation_euler = (0, 0, rot_z)
    induk.scale = (skala, skala, skala)
    return induk


def buat_pohon_pala(nama, dasar, tinggi=7.0, seed=0, n_buah=26, n_daun=5200):
    """Pohon pala: batang + cabang, tajuk rimbun berbentuk kerucut-bulat, daun mengilap, buah kuning.
    Geometri dibuat di sekitar `dasar`."""
    rnd = random.Random(seed)
    B = bahan_pala()
    lokasi_asli = Vector(dasar)
    D = Vector((0, 0, 0))
    bm = bmesh.new()
    t_batang = [D + Vector((0.05 * math.sin(t * 4 + seed), 0.05 * math.cos(t * 3), t * tinggi * 0.55)) for t in [i / 12 for i in range(13)]]
    _tabung(bm, t_batang, lambda t: 0.16 * (1 - 0.5 * t) + 0.05 * max(0, 0.1 - t) * 5)
    ujung_cabang = []
    for c in range(7):
        h0 = tinggi * rnd.uniform(0.3, 0.55)
        ang = c * 2.4 + rnd.uniform(-0.3, 0.3)
        arah = Vector((math.cos(ang), math.sin(ang), rnd.uniform(0.9, 1.6))).normalized()
        L = tinggi * rnd.uniform(0.28, 0.4)
        p0 = D + Vector((0, 0, h0))
        pts = [p0 + arah * L * (i / 6) + Vector((0, 0, -0.1 * (i / 6) ** 2)) for i in range(7)]
        _tabung(bm, pts, lambda t: 0.07 * (1 - 0.7 * t), K=7)
        ujung_cabang.append(pts[-1])
    batang = U.objek_mesh(nama + '_batang', bm, B['batang'])
    # tajuk
    bm = bmesh.new()
    pusat = D + Vector((0, 0, tinggi * 0.62))
    rx, rz = tinggi * 0.3, tinggi * 0.42
    for k in range(n_daun):
        u = rnd.uniform(-1, 1)
        th = rnd.uniform(0, 2 * math.pi)
        rr = rnd.uniform(0.75, 1.0) ** 0.5
        zt = u
        lebar = rx * math.sqrt(max(0.0, 1 - zt * zt)) * (1.0 - 0.35 * max(0, zt))  # kerucut ke atas
        p = pusat + Vector((math.cos(th) * lebar * rr, math.sin(th) * lebar * rr, zt * rz * rr))
        p += Vector((noise.noise(p * 0.8) * 0.35, noise.noise(p * 0.8 + Vector((5, 0, 0))) * 0.35, 0))
        normal = (p - pusat).normalized()
        arah = (normal.cross(Vector((0, 0, 1))).normalized() if abs(normal.z) < 0.95 else Vector((1, 0, 0)))
        arah = (arah * math.cos(rnd.uniform(-1, 1)) + Vector((0, 0, -0.4))).normalized()
        sisi = normal.cross(arah).normalized()
        L, W = rnd.uniform(0.09, 0.13), rnd.uniform(0.035, 0.05)
        a0 = p
        v = [bm.verts.new(x) for x in (a0, a0 + arah * L * 0.5 + sisi * W, a0 + arah * L, a0 + arah * L * 0.5 - sisi * W)]
        f = bm.faces.new(v)
        f.material_index = 0 if rnd.random() < 0.8 else 1
    daun = U.objek_mesh(nama + '_daun', bm)
    daun.data.materials.append(B['daun'])
    daun.data.materials.append(B['daun2'])
    for p in daun.data.polygons:
        p.use_smooth = False
    bagian = [batang, daun]
    # buah: di tepi bawah tajuk (satu mesh)
    bm = bmesh.new()
    for k in range(n_buah):
        th = rnd.uniform(0, 2 * math.pi)
        zt = rnd.uniform(-0.75, 0.15)
        lebar = rx * math.sqrt(1 - zt * zt) * 0.93
        p = pusat + Vector((math.cos(th) * lebar, math.sin(th) * lebar, zt * rz))
        g = bmesh.ops.create_uvsphere(bm, u_segments=14, v_segments=9, radius=0.045)
        for v in g['verts']:
            v.co = Vector((v.co.x, v.co.y, v.co.z * 1.12)) + p
    if n_buah:
        bagian.append(U.objek_mesh(nama + '_buah', bm, B['buah']))
    else:
        bm.free()
    induk = bpy.data.objects.new(nama, None)
    bpy.context.scene.collection.objects.link(induk)
    for o in bagian:
        o.parent = induk
    induk.location = lokasi_asli
    return induk


def buat_pala_terbelah(lokasi, skala=1.0, rot=0.0, buka=0.55):
    """Buah pala terbelah: kulit kuning terbuka, biji coklat mengilap berselimut fuli merah."""
    B = bahan_pala()
    bagian = []
    R = 0.05
    for sisi in (-1, 1):
        bm = bmesh.new()
        bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=28, radius=R)
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0), plane_no=(sisi, 0, 0), clear_outer=True)
        tepi = [e for e in bm.edges if e.is_boundary]
        isi = bmesh.ops.edgeloop_fill(bm, edges=tepi)
        for f in isi['faces']:
            f.material_index = 1
        for v in bm.verts:
            v.co.z *= 1.15
        ob = U.objek_mesh('kulit_pala', bm)
        ob.data.materials.append(B['buah'])
        ob.data.materials.append(B['daging'])
        ob.location = (sisi * R * 1.25, -R * 0.3, 0)
        ob.rotation_euler = (0, 0, -sisi * buka)
        bagian.append(ob)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=R * 0.62, segments=24, ring_count=16, location=(0, 0, 0))
    biji = bpy.context.active_object
    biji.scale = (0.92, 0.92, 1.12)
    biji.data.materials.append(B['biji'])
    bpy.ops.object.shade_smooth()
    bagian.append(biji)
    rnd = random.Random(4)
    for k in range(9):
        bm = bmesh.new()
        ang = k / 9 * 2 * math.pi + rnd.uniform(-0.2, 0.2)
        pts = []
        for i in range(13):
            t = i / 12
            th = -1.2 + 2.4 * t
            r = R * 0.64 * (1 + 0.04 * math.sin(t * 9 + k))
            a = ang + 0.5 * math.sin(t * 3 + k)
            pts.append(Vector((math.cos(a) * math.cos(th) * r, math.sin(a) * math.cos(th) * r, math.sin(th) * r * 1.14)))
        _tabung(bm, pts, lambda t: R * 0.035 * (1 - 0.5 * abs(t - 0.5)), K=6)
        o = U.objek_mesh('fuli', bm, B['fuli'])
        bagian.append(o)
    induk = bpy.data.objects.new('pala_terbelah', None)
    bpy.context.scene.collection.objects.link(induk)
    for o in bagian:
        o.parent = induk
    induk.location = lokasi
    induk.scale = (skala, skala, skala)
    induk.rotation_euler = (0, 0, rot)
    return induk
