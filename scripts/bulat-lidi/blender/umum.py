"""Alat bantu Blender (bpy) untuk set 3D Bulat Lidi.

Dipakai oleh skrip set (mis. set_pantai.py). Jalankan dengan Python yang punya modul `bpy`
(pip install bpy, Python 3.13), contoh:
    ~/bpyenv/bin/python scripts/bulat-lidi/blender/set_pantai.py --sudut A --out public/sets/pulau-run-v2

Semua aset dari Poly Haven (CC0) diunduh dulu ke aset-3d/ dengan scripts/bulat-lidi/unduh_polyhaven.py.
"""
import json
import math
import os
import random

import bpy
import bmesh
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Euler, Matrix, Vector

AKAR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
ASET = os.path.join(AKAR, 'aset-3d')


# ---------------------------------------------------------------- adegan
def adegan_baru(lebar=1296, tinggi=2304, sampel=96):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.device = 'CPU'
    s.cycles.samples = sampel
    s.cycles.use_adaptive_sampling = True
    s.cycles.adaptive_threshold = 0.02
    s.cycles.use_denoising = True
    s.cycles.max_bounces = 6
    s.cycles.diffuse_bounces = 3
    s.cycles.glossy_bounces = 3
    s.cycles.transmission_bounces = 4
    s.cycles.transparent_max_bounces = 12
    s.cycles.caustics_reflective = False
    s.cycles.caustics_refractive = False
    s.render.resolution_x = lebar
    s.render.resolution_y = tinggi
    s.render.resolution_percentage = 100
    s.render.image_settings.file_format = 'PNG'
    s.render.image_settings.color_mode = 'RGBA'
    s.view_settings.view_transform = 'ACES 1.3'
    s.view_settings.exposure = 0.0
    s.render.threads_mode = 'AUTO'
    return s


def objek_mesh(nama, bm, bahan=None):
    me = bpy.data.meshes.new(nama)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(nama, me)
    bpy.context.scene.collection.objects.link(ob)
    if bahan:
        ob.data.materials.append(bahan)
    for p in ob.data.polygons:
        p.use_smooth = True
    return ob


# ---------------------------------------------------------------- bahan
def _tex(nt, path, warna=True, skala=None, vektor=None):
    n = nt.nodes.new('ShaderNodeTexImage')
    n.image = bpy.data.images.load(path, check_existing=True)
    n.projection = 'BOX'  # tekstur tidak bergaris di dinding tegak
    n.projection_blend = 0.25
    if not warna:
        n.image.colorspace_settings.name = 'Non-Color'
    if vektor is not None:
        nt.links.new(vektor, n.inputs['Vector'])
    return n


def bahan_pbr(nama, folder, skala=1.0, hsv=None, kasar_tambah=0.0, vektor_kustom=None):
    """Bahan PBR dari folder tekstur Poly Haven (Diffuse, nor_gl, Rough/arm). skala = ulangan per meter."""
    d = os.path.join(ASET, 'tex', folder)
    m = bpy.data.materials.new(nama)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes['Principled BSDF']
    if vektor_kustom is None:
        koor = nt.nodes.new('ShaderNodeTexCoord')
        mp = nt.nodes.new('ShaderNodeMapping')
        mp.inputs['Scale'].default_value = (skala, skala, skala)
        nt.links.new(koor.outputs['Object'], mp.inputs['Vector'])
        v = mp.outputs['Vector']
    else:
        v = vektor_kustom(nt)
    f = lambda n: next((os.path.join(d, x) for x in os.listdir(d) if x.startswith(n)), None)
    dif = _tex(nt, f('Diffuse'), vektor=v)
    warna = dif.outputs['Color']
    if hsv:
        h = nt.nodes.new('ShaderNodeHueSaturation')
        h.inputs['Hue'].default_value, h.inputs['Saturation'].default_value, h.inputs['Value'].default_value = hsv
        nt.links.new(warna, h.inputs['Color'])
        warna = h.outputs['Color']
    nt.links.new(warna, bsdf.inputs['Base Color'])
    if f('Rough'):
        r = _tex(nt, f('Rough'), False, vektor=v)
        rr = r.outputs['Color']
    elif f('arm'):
        r = _tex(nt, f('arm'), False, vektor=v)
        sp = nt.nodes.new('ShaderNodeSeparateColor')
        nt.links.new(r.outputs['Color'], sp.inputs['Color'])
        rr = sp.outputs['Green']
    else:
        rr = None
    if rr is not None:
        add = nt.nodes.new('ShaderNodeMath')
        add.operation = 'ADD'
        add.use_clamp = True
        add.inputs[1].default_value = kasar_tambah
        nt.links.new(rr, add.inputs[0])
        nt.links.new(add.outputs[0], bsdf.inputs['Roughness'])
    if f('nor_gl'):
        n = _tex(nt, f('nor_gl'), False, vektor=v)
        nm = nt.nodes.new('ShaderNodeNormalMap')
        nt.links.new(n.outputs['Color'], nm.inputs['Color'])
        nt.links.new(nm.outputs['Normal'], bsdf.inputs['Normal'])
    m['_warna'] = warna.node.name if hasattr(warna, 'node') else ''
    return m


def bahan_polos(nama, warna, kasar=0.6, logam=0.0, sss=0.0, transl=0.0):
    m = bpy.data.materials.new(nama)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*warna, 1)
    b.inputs['Roughness'].default_value = kasar
    b.inputs['Metallic'].default_value = logam
    if transl:
        nt = m.node_tree
        out = nt.nodes['Material Output']
        tr = nt.nodes.new('ShaderNodeBsdfTranslucent')
        tr.inputs['Color'].default_value = (*warna, 1)
        mix = nt.nodes.new('ShaderNodeMixShader')
        mix.inputs['Fac'].default_value = transl
        nt.links.new(b.outputs[0], mix.inputs[1])
        nt.links.new(tr.outputs[0], mix.inputs[2])
        nt.links.new(mix.outputs[0], out.inputs['Surface'])
    return m


def tambah_kabut(bahan, warna_langit=(0.62, 0.78, 0.95), jarak=(150, 4000), maks=0.75):
    """Kabut tipis di kejauhan (aerial perspective) memakai panjang sinar kamera."""
    nt = bahan.node_tree
    out = nt.nodes['Material Output']
    asal = out.inputs['Surface'].links[0].from_socket
    lp = nt.nodes.new('ShaderNodeLightPath')
    mr = nt.nodes.new('ShaderNodeMapRange')
    mr.inputs['From Min'].default_value, mr.inputs['From Max'].default_value = jarak
    mr.inputs['To Max'].default_value = maks
    nt.links.new(lp.outputs['Ray Length'], mr.inputs['Value'])
    em = nt.nodes.new('ShaderNodeEmission')
    em.inputs['Color'].default_value = (*warna_langit, 1)
    em.inputs['Strength'].default_value = 1.0
    mix = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(mr.outputs[0], mix.inputs['Fac'])
    nt.links.new(asal, mix.inputs[1])
    nt.links.new(em.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs['Surface'])


# ---------------------------------------------------------------- impor model
def impor_gltf(aid, lokasi=(0, 0, 0), rot_z=0.0, skala=1.0, salin_dari=None):
    """Impor glTF Poly Haven; kembalikan objek induk (empty). salin_dari: buat salinan linked."""
    if salin_dari is not None:
        induk = bpy.data.objects.new(f'{aid}_salin', None)
        bpy.context.scene.collection.objects.link(induk)
        def _salin(sumber, induk_baru):  # rekursif: anak bertingkat ikut tersalin
            for anak in sumber.children:
                c = anak.copy()
                bpy.context.scene.collection.objects.link(c)
                c.parent = induk_baru
                c.matrix_parent_inverse = anak.matrix_parent_inverse.copy()
                _salin(anak, c)
        _salin(salin_dari, induk)
    else:
        sebelum = set(bpy.context.scene.objects)
        bpy.ops.import_scene.gltf(filepath=os.path.join(ASET, 'model', aid, f'{aid}.gltf'))
        baru = [o for o in bpy.context.scene.objects if o not in sebelum]
        for o in list(baru):  # beberapa file glTF membawa objek bantu (Icosphere) — buang
            if o.name.startswith('Icosphere'):
                baru.remove(o)
                bpy.data.objects.remove(o)
        induk = bpy.data.objects.new(aid, None)
        bpy.context.scene.collection.objects.link(induk)
        for o in baru:
            if o.parent is None:
                o.parent = induk
    induk.location = lokasi
    induk.rotation_euler = (0, 0, rot_z)
    induk.scale = (skala, skala, skala)
    return induk


def semua_anak(ob):
    out = []
    for c in ob.children:
        out.append(c)
        out += semua_anak(c)
    return out


# ---------------------------------------------------------------- langit & matahari
def langit_hdri(nama_file, kuat_cahaya=0.55, kuat_latar=1.0, putar_deg=0.0, warna=None):
    """HDRI sebagai lingkungan + langit yang terlihat. Cahaya HDRI diredam, matahari dari lampu Sun."""
    w = bpy.data.worlds.new('dunia')
    bpy.context.scene.world = w
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()
    koor = nt.nodes.new('ShaderNodeTexCoord')
    mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Rotation'].default_value = (0, 0, math.radians(putar_deg))
    env = nt.nodes.new('ShaderNodeTexEnvironment')
    env.image = bpy.data.images.load(os.path.join(ASET, 'hdri', nama_file))
    nt.links.new(koor.outputs['Generated'], mp.inputs['Vector'])
    nt.links.new(mp.outputs['Vector'], env.inputs['Vector'])
    # jepit nilai sangat terang (piringan matahari HDRI) supaya bayangan hanya dari lampu Sun
    jepit = nt.nodes.new('ShaderNodeMix')
    jepit.data_type = 'RGBA'
    jepit.blend_type = 'DARKEN'
    jepit.inputs['Factor'].default_value = 1.0
    jepit.inputs[7].default_value = (6, 6, 6, 1)
    nt.links.new(env.outputs['Color'], jepit.inputs[6])
    if warna is not None:  # rona langit (mis. sore keemasan)
        rona = nt.nodes.new('ShaderNodeMix')
        rona.data_type = 'RGBA'
        rona.blend_type = 'MULTIPLY'
        rona.inputs['Factor'].default_value = 1.0
        rona.inputs[7].default_value = (*warna, 1)
        nt.links.new(jepit.outputs[2], rona.inputs[6])
        jepit = rona
    bg_cahaya = nt.nodes.new('ShaderNodeBackground')
    bg_cahaya.inputs['Strength'].default_value = kuat_cahaya
    nt.links.new(jepit.outputs[2], bg_cahaya.inputs['Color'])
    bg_latar = nt.nodes.new('ShaderNodeBackground')
    bg_latar.inputs['Strength'].default_value = kuat_latar
    nt.links.new(jepit.outputs[2], bg_latar.inputs['Color'])
    lp = nt.nodes.new('ShaderNodeLightPath')
    mix = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(lp.outputs['Is Camera Ray'], mix.inputs['Fac'])
    nt.links.new(bg_cahaya.outputs[0], mix.inputs[1])
    nt.links.new(bg_latar.outputs[0], mix.inputs[2])
    out = nt.nodes.new('ShaderNodeOutputWorld')
    nt.links.new(mix.outputs[0], out.inputs['Surface'])
    return w


def matahari(azimut_deg, elevasi_deg, kuat=4.5, sudut_deg=1.2, warna=(1.0, 0.95, 0.86)):
    """azimut: 0 = dari +Y, 90 = dari +X. Cahaya datang DARI arah ini."""
    d = bpy.data.lights.new('matahari', 'SUN')
    d.energy = kuat
    d.angle = math.radians(sudut_deg)
    d.color = warna
    ob = bpy.data.objects.new('matahari', d)
    bpy.context.scene.collection.objects.link(ob)
    az, el = math.radians(azimut_deg), math.radians(elevasi_deg)
    arah_ke_matahari = Vector((math.sin(az) * math.cos(el), math.cos(az) * math.cos(el), math.sin(el)))
    ob.rotation_euler = (-arah_ke_matahari).to_track_quat('-Z', 'Y').to_euler()
    return ob


# ---------------------------------------------------------------- kamera
def kamera(posisi, target, lensa=32, fokus=None, fstop=4.0):
    c = bpy.data.cameras.new('kamera')
    c.lens = lensa
    c.sensor_fit = 'AUTO'
    c.sensor_width = 36
    c.clip_start = 0.05
    c.clip_end = 20000
    ob = bpy.data.objects.new('kamera', c)
    bpy.context.scene.collection.objects.link(ob)
    ob.location = posisi
    arah = Vector(target) - Vector(posisi)
    ob.rotation_euler = arah.to_track_quat('-Z', 'Y').to_euler()
    if fokus:
        c.dof.use_dof = True
        c.dof.focus_distance = fokus
        c.dof.aperture_fstop = fstop
        c.dof.aperture_blades = 6
    bpy.context.scene.camera = ob
    return ob


# ---------------------------------------------------------------- tokoh (kartu bayangan + posisi layar)
def kartu_tokoh(nama, png, kaki, tinggi_kotak, kam, fraksi_kaki=0.95):
    """Kartu tak terlihat kamera yang hanya menjatuhkan bayangan tokoh (siluet PNG) di tanah.
    kaki: titik telapak kaki di dunia. tinggi_kotak: tinggi kotak SVG 400x640 dalam meter."""
    lebar = tinggi_kotak * 400 / 640
    bm = bmesh.new()
    y0 = fraksi_kaki * tinggi_kotak  # atas kotak; telapak kaki tepat di z=0
    vs = [bm.verts.new(v) for v in [(-lebar / 2, 0, y0 - tinggi_kotak), (lebar / 2, 0, y0 - tinggi_kotak),
                                     (lebar / 2, 0, y0), (-lebar / 2, 0, y0)]]
    f = bm.faces.new(vs)
    uv = bm.loops.layers.uv.new()
    for l, c in zip(f.loops, [(0, 0), (1, 0), (1, 1), (0, 1)]):
        l[uv].uv = c
    m = bpy.data.materials.new(f'siluet_{nama}')
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    t = nt.nodes.new('ShaderNodeTexImage')
    t.image = bpy.data.images.load(png)
    t.extension = 'CLIP'
    amb = nt.nodes.new('ShaderNodeMath')
    amb.operation = 'GREATER_THAN'
    amb.inputs[1].default_value = 0.5
    nt.links.new(t.outputs['Alpha'], amb.inputs[0])
    nt.links.new(amb.outputs[0], b.inputs['Alpha'])
    b.inputs['Base Color'].default_value = (0.3, 0.25, 0.2, 1)
    ob = objek_mesh(f'tokoh_{nama}', bm, m)
    for p in ob.data.polygons:
        p.use_smooth = False
    ob.location = kaki
    # hadapkan kartu ke kamera (hanya putar sumbu Z)
    arah = Vector(kam.location) - Vector(kaki)
    ob.rotation_euler = (0, 0, math.atan2(-arah.x, arah.y))
    ob.visible_camera = False
    ob.visible_diffuse = False
    ob.visible_glossy = False
    ob.visible_transmission = False
    ob.visible_volume_scatter = False
    ob.visible_shadow = True
    return ob


def proyeksi_tokoh(nama, kaki, tinggi_kotak, kam, fraksi_kaki=0.95):
    """Posisi & ukuran tokoh di layar render (piksel), untuk dipakai komponen <Tokoh> di Remotion."""
    s = bpy.context.scene
    W, H = s.render.resolution_x, s.render.resolution_y
    kaki = Vector(kaki)
    atas = kaki + Vector((0, 0, fraksi_kaki * tinggi_kotak))  # = tepi atas kotak SVG
    pk = world_to_camera_view(s, kam, kaki)
    pa = world_to_camera_view(s, kam, atas)
    yk, ya = (1 - pk.y) * H, (1 - pa.y) * H
    tinggi_px = (yk - ya) / fraksi_kaki
    top = ya
    lebar_px = tinggi_px * 400 / 640
    return {'nama': nama, 'kakiX': pk.x * W, 'kakiY': yk, 'tinggi': tinggi_px,
            'left': pk.x * W - lebar_px / 2, 'top': top, 'lebar': lebar_px, 'jarak': (kaki - kam.location).length}


# ---------------------------------------------------------------- render
def render(path):
    s = bpy.context.scene
    s.render.filepath = path
    bpy.ops.render.render(write_still=True)


def render_depan(path, objek_depan):
    """Render lapisan depan saja (PNG transparan). Objek lain jadi holdout supaya menutup dengan benar."""
    s = bpy.context.scene
    s.render.film_transparent = True
    depan = set()
    for o in objek_depan:
        depan.add(o)
        depan.update(semua_anak(o))
    simpan = {}
    for o in s.objects:
        if o.type in ('MESH', 'CURVE') and o not in depan:
            simpan[o.name] = o.is_holdout
            o.is_holdout = True
    render(path)
    for n, v in simpan.items():
        s.objects[n].is_holdout = v
    s.render.film_transparent = False


def tulis_json(path, data):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w') as f:
        json.dump(data, f, indent=1)


def kalikan_warna(bahan, rgb):
    """Kalikan warna dasar bahan dengan rgb (mis. mewarnai kain putih jadi goni)."""
    nt = bahan.node_tree
    b = nt.nodes['Principled BSDF']
    asal = b.inputs['Base Color'].links[0].from_socket
    m = nt.nodes.new('ShaderNodeMix')
    m.data_type = 'RGBA'
    m.blend_type = 'MULTIPLY'
    m.inputs['Factor'].default_value = 1.0
    m.inputs[7].default_value = (*rgb, 1)
    nt.links.new(asal, m.inputs[6])
    nt.links.new(m.outputs[2], b.inputs['Base Color'])
    return bahan
