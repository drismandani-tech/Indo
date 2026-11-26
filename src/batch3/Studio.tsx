// GAYA: Studio 3D — benda-benda 3D mengkilap di studio warna lembut (ala iklan produk / motion design premium).
import '@fontsource/dm-sans/500.css';
import '@fontsource/dm-sans/800.css';
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {Kanvas3D, type Dunia} from '../sinema/Mesin';
import {B} from '../sinema/kota';
import {EfekBersama, NASKAH, useKalimat} from '../sinema/Gaya3D';

const klem = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const eio = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const seg = (f: number, a: number, b: number) => klem((f - a) / (b - a));
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const acak = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};
// pegas teredam (0 -> 1 dengan pantulan)
const pegas = (t: number, k = 7) => (t <= 0 ? 0 : 1 - Math.exp(-k * t) * Math.cos(t * k * 1.6));

// warna latar studio per babak
const LATAR = ['#E9E4FF', '#FFE3D3', '#D7F5EA', '#FFF1C9'];

const kilap = (c: string, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) =>
  new THREE.MeshPhysicalMaterial({color: c, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12, ...o});

const teksTekstur = (teks: string, latar: string, warna: string, w = 1024, h = 256, uk = 0.56) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  g.fillStyle = latar;
  g.fillRect(0, 0, w, h);
  g.fillStyle = warna;
  g.font = `800 ${h * uk}px "DM Sans", sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(teks, w / 2, h * 0.54);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material, p: THREE.Object3D, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  p.add(m);
  return m;
};

const buatToko = (s: THREE.Scene, nama: string, warna: string) => {
  const g = new THREE.Group();
  s.add(g);
  const isi = new THREE.Group();
  g.add(isi);
  mesh(new RoundedBoxGeometry(3, 2.4, 2.4, 6, 0.28), kilap('#FAFAFC'), isi, 0, 1.2, 0);
  mesh(new RoundedBoxGeometry(3.3, 0.35, 2.7, 6, 0.15), kilap(warna), isi, 0, 2.55, 0);
  // papan nama
  const papan = mesh(new RoundedBoxGeometry(2.9, 0.62, 0.22, 4, 0.08), kilap(warna), isi, 0, 2.0, 1.22);
  const tulisan = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 0.55), new THREE.MeshPhysicalMaterial({map: teksTekstur(nama, warna, '#FFFFFF'), roughness: 0.3, clearcoat: 1}));
  tulisan.position.set(0, 0, 0.115);
  papan.add(tulisan);
  // pintu & jendela kaca
  mesh(new RoundedBoxGeometry(0.9, 1.35, 0.1, 4, 0.04), kilap('#9FD8F5', {roughness: 0.05, metalness: 0.1}), isi, -0.8, 0.68, 1.2);
  mesh(new RoundedBoxGeometry(1.3, 0.85, 0.1, 4, 0.04), kilap('#9FD8F5', {roughness: 0.05, metalness: 0.1}), isi, 0.55, 1.0, 1.2);
  // kanopi bergaris
  for (let i = 0; i < 6; i++) {
    const m = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.5, 20, 1, false, 0, Math.PI), kilap(i % 2 ? '#FFFFFF' : warna), isi, -1.25 + i * 0.5, 1.62, 1.35);
    m.rotation.z = Math.PI / 2;
    m.rotation.y = Math.PI / 2;
  }
  return {g, isi};
};

type DataStudio = {
  latar: THREE.Color;
  lantai: THREE.Mesh;
  toko: ReturnType<typeof buatToko>[];
  pin: THREE.Group;
  riak: THREE.Mesh[];
  pion: {m: THREE.Group; dari: THREE.Vector3; ke: THREE.Vector3; mulai: number}[];
  tag: {g: THREE.Group; harga: THREE.Mesh[]}[];
  koin: {m: THREE.Mesh; x: number; z: number; mulai: number; r: number}[];
  juara: THREE.Group;
  bintang: THREE.InstancedMesh;
  bintangInfo: {a: number; r: number; y: number; s: number}[];
};

const buatPion = (s: THREE.Scene, c: string, k = 1) => {
  const g = new THREE.Group();
  const mat = kilap(c);
  mesh(new THREE.CapsuleGeometry(0.28, 0.5, 8, 20), mat, g, 0, 0.53, 0);
  mesh(new THREE.SphereGeometry(0.24, 32, 20), mat, g, 0, 1.25, 0);
  g.scale.setScalar(k);
  s.add(g);
  return g;
};

const bangun = (d: Dunia): DataStudio => {
  const {scene, renderer} = d;
  const r = acak(5);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.7;
  const latar = new THREE.Color(LATAR[0]);
  scene.background = latar;
  scene.fog = new THREE.Fog(latar, 26, 48);
  scene.add(new THREE.HemisphereLight('#FFFFFF', '#DDD6F0', 0.8));
  const kunci = new THREE.DirectionalLight('#FFFFFF', 2.2);
  kunci.position.set(-6, 12, 8);
  kunci.castShadow = true;
  kunci.shadow.mapSize.set(2048, 2048);
  kunci.shadow.radius = 8;
  kunci.shadow.bias = -0.0005;
  Object.assign(kunci.shadow.camera, {left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 40});
  scene.add(kunci);
  const lantai = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({color: latar, roughness: 0.9}));
  lantai.rotation.x = -Math.PI / 2;
  lantai.receiveShadow = true;
  scene.add(lantai);

  const toko = [buatToko(scene, 'Indomaret', '#2563EB'), buatToko(scene, 'Alfamart', '#E11D48')];
  toko[0].g.position.set(-1.65, 0, 0);
  toko[1].g.position.set(1.65, 0, 0);

  // pin lokasi raksasa
  const pin = new THREE.Group();
  const matPin = kilap('#FF5A36');
  mesh(new THREE.SphereGeometry(0.8, 48, 32), matPin, pin, 0, 1.25, 0);
  const kerucut = mesh(new THREE.ConeGeometry(0.69, 1.3, 48), matPin, pin, 0, 0.42, 0);
  kerucut.rotation.x = Math.PI;
  mesh(new THREE.SphereGeometry(0.33, 32, 20), kilap('#FFFFFF'), pin, 0, 1.3, 0.55);
  pin.position.set(0, 3.6, 2.6);
  scene.add(pin);
  const riak = [0, 1, 2].map(() => {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 64), new THREE.MeshBasicMaterial({color: '#FF5A36', transparent: true, opacity: 0}));
    m.rotation.x = -Math.PI / 2;
    m.position.set(0, 0.02, 2.6);
    scene.add(m);
    return m;
  });

  // pion orang berdatangan
  const warna = ['#A78BFA', '#34D399', '#FBBF24', '#60A5FA', '#F472B6', '#FB923C'];
  const pion: DataStudio['pion'] = [];
  for (let i = 0; i < 18; i++) {
    const kiri = i % 2 === 0;
    const a = (r() - 0.5) * 1.6 + (kiri ? Math.PI * 0.85 : Math.PI * 0.15);
    const dari = V(Math.cos(a) * 14, 0, 3 + Math.sin(a) * 6 + r() * 4);
    const baris = Math.floor(i / 2);
    const ke = V((kiri ? -1.65 : 1.65) + ((baris % 3) - 1) * 0.65, 0, 2.2 + Math.floor(baris / 3) * 0.75 + (kiri ? 0 : 0.2));
    const m = buatPion(scene, warna[i % 6], 0.8);
    m.position.copy(dari);
    pion.push({m, dari, ke, mulai: B.s2 + 4 + i * 2.5});
  }

  // label harga yang berputar
  const tag = [0, 1].map((i) => {
    const g = new THREE.Group();
    const bentuk = new THREE.Shape();
    bentuk.moveTo(-1.1, -0.5);
    bentuk.lineTo(0.8, -0.5);
    bentuk.lineTo(1.25, 0);
    bentuk.lineTo(0.8, 0.5);
    bentuk.lineTo(-1.1, 0.5);
    bentuk.closePath();
    const geo = new THREE.ExtrudeGeometry(bentuk, {depth: 0.14, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 4});
    geo.translate(0, 0, -0.07);
    mesh(geo, kilap(i ? '#E11D48' : '#2563EB'), g);
    const harga = ['Rp15.000', 'Rp12.000'].map((t, j) => {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.48), new THREE.MeshBasicMaterial({map: teksTekstur(t, i ? '#E11D48' : '#2563EB', '#FFFFFF', 1024, 256, 0.62), toneMapped: false}));
      p.position.set(-0.1, 0, 0.13 * (j ? -1 : 1));
      if (j) p.rotation.y = Math.PI;
      g.add(p);
      return p;
    });
    g.position.set(i ? 1.65 : -1.65, 4.4, 1.0);
    g.scale.setScalar(0);
    scene.add(g);
    return {g, harga};
  });

  // koin emas
  const geoKoin = new THREE.CylinderGeometry(0.34, 0.34, 0.1, 40);
  const matKoin = new THREE.MeshPhysicalMaterial({color: '#F5B820', metalness: 1, roughness: 0.22, clearcoat: 0.6});
  const koin = Array.from({length: 40}, () => {
    const m = mesh(geoKoin, matKoin, scene);
    m.visible = false;
    return {m, x: (r() - 0.5) * 7, z: 1 + r() * 4, mulai: B.s3 + 14 + r() * 52, r: r() * 6};
  });

  // grafik batang + juara
  const juara = buatPion(scene, '#FBBF24', 1.4);
  mesh(new THREE.CylinderGeometry(0.9, 1.0, 0.5, 48), kilap('#FFFFFF'), juara, 0, -0.25, 0).scale.setScalar(1 / 1.4);
  juara.position.set(0, -3, 6.2);
  // bintang berkilau mengitari juara
  const bintang = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.1, 0), new THREE.MeshPhysicalMaterial({color: '#FFFFFF', emissive: '#FFE7A0', emissiveIntensity: 1.5, roughness: 0.2}), 40);
  const bintangInfo = Array.from({length: 40}, () => ({a: r() * Math.PI * 2, r: 1 + r() * 1.6, y: 0.5 + r() * 2.8, s: 0.6 + r() * 1.2}));
  bintang.visible = false;
  scene.add(bintang);

  if (d.post) {
    const u = d.post.vig.uniforms;
    d.post.bloom.strength = 0.18;
    d.post.bloom.threshold = 0.95;
    d.post.bloom.radius = 0.5;
    u.amt.value = 0.18;
    u.warm.value = 0.05;
    u.contrast.value = 0.08;
    u.sat.value = 1.08;
  }
  return {latar, lantai, toko, pin, riak, pion, tag, koin, juara, bintang, bintangInfo};
};

const perbarui = (d: Dunia, f: number, raw: unknown) => {
  const k = raw as DataStudio;
  const {camera, post, scene} = d;
  // warna studio berganti tiap babak
  const babak = f < B.s2 ? 0 : f < B.s3 ? 1 : f < B.s4 ? 2 : 3;
  const mulaiBabak = [B.s1, B.s2, B.s3, B.s4][babak];
  const c = new THREE.Color(LATAR[Math.max(0, babak - 1)]).lerp(new THREE.Color(LATAR[babak]), babak === 0 ? 1 : eio(seg(f, mulaiBabak, mulaiBabak + 14)));
  k.latar.copy(c);
  (scene.fog as THREE.Fog).color.copy(c);
  (k.lantai.material as THREE.MeshStandardMaterial).color.copy(c);

  // toko muncul memantul
  k.toko.forEach((t, i) => {
    const p = pegas((f - 6 - i * 6) / 24);
    t.g.scale.set(p, p, p);
    t.g.rotation.y = (1 - klem(p)) * (i ? -0.6 : 0.6);
    // saat adu promo: bergantian melompat
    if (f > B.s3 && f < B.s4 + 10) {
      const ritme = Math.max(0, Math.sin((f - B.s3) * 0.28 + i * Math.PI));
      t.isi.position.y = ritme * 0.35;
      t.isi.scale.set(1 + ritme * 0.04, 1 - ritme * 0.04 + ritme * 0.08, 1 + ritme * 0.04);
    } else {
      t.isi.position.y = 0;
      t.isi.scale.setScalar(1);
    }
  });

  // pin jatuh + riak
  const tp = (f - B.s2 + 2) / 10;
  k.pin.visible = f > B.s2 - 2 && f < B.s3 + 4;
  if (k.pin.visible) {
    const jatuh = klem(tp);
    k.pin.position.y = lerp(9, 0, jatuh * jatuh) + (tp > 1 ? Math.abs(Math.sin((tp - 1) * 3)) * 0.4 * Math.exp(-(tp - 1) * 1.5) : 0);
    k.pin.rotation.y = f * 0.05;
    const hilang = seg(f, B.s3 - 6, B.s3 + 4);
    k.pin.scale.setScalar(1 - eio(hilang));
  }
  k.riak.forEach((m, i) => {
    const t = (f - B.s2 - 8 - i * 7) / 26;
    const on = t > 0 && t < 1 && f < B.s3;
    (m.material as THREE.MeshBasicMaterial).opacity = on ? (1 - t) * 0.7 : 0;
    m.scale.setScalar(1 + t * 5);
  });

  // pion berjalan menuju toko (melompat kecil)
  k.pion.forEach((p, i) => {
    const t = seg(f, p.mulai, p.mulai + 30);
    const e = eio(t);
    p.m.position.lerpVectors(p.dari, p.ke, e);
    p.m.position.y = t > 0 && t < 1 ? Math.abs(Math.sin(t * Math.PI * 5)) * 0.3 : 0;
    p.m.visible = f > p.mulai - 1;
    if (f > B.s4) {
      p.m.position.y = Math.abs(Math.sin((f - B.s4) * 0.3 + i)) * 0.35;
    }
  });

  // label harga: muncul, berputar, angka turun
  k.tag.forEach((t, i) => {
    const muncul = pegas((f - B.s3 - 4 - i * 4) / 20);
    const pergi = seg(f, B.s4 - 6, B.s4 + 4);
    t.g.scale.setScalar(Math.max(0, muncul * (1 - eio(pergi))) * 0.9);
    // putar ke sisi harga baru
    const putar = eio(seg(f, B.s3 + 30 + i * 6, B.s3 + 44 + i * 6));
    t.g.rotation.y = putar * Math.PI + Math.sin(f * 0.08 + i) * 0.15;
    t.g.position.y = 4.5 + Math.sin(f * 0.1 + i) * 0.12;
  });

  // hujan koin dengan pantulan
  k.koin.forEach((c) => {
    const t = (f - c.mulai) / 24;
    c.m.visible = t > 0;
    if (t <= 0) return;
    const g = 22;
    const tJatuh = Math.sqrt((2 * 8) / g);
    let y: number;
    if (t < tJatuh) y = 8 - 0.5 * g * t * t;
    else {
      const tb = t - tJatuh;
      const v = g * tJatuh * 0.35;
      y = Math.max(0.05, v * tb - 0.5 * g * tb * tb);
    }
    c.m.position.set(c.x, y + 0.05, c.z);
    const diam = t > tJatuh + 0.4;
    c.m.rotation.set(diam ? 0 : t * 9 + c.r, c.r, diam ? 0 : t * 5);
  });

  // babak akhir: grafik naik + juara di podium
  const pj = pegas((f - B.s4 - 2) / 18, 6);
  k.juara.position.y = lerp(-3, 0.5, klem(pj, 0, 1.2));
  k.juara.rotation.y = Math.sin(f * 0.1) * 0.4;
  k.bintang.visible = f > B.s4 + 10;
  if (k.bintang.visible) {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    k.bintangInfo.forEach((b, i) => {
      const a = b.a + f * 0.04;
      q.setFromEuler(new THREE.Euler(f * 0.1, f * 0.13 + i, 0));
      const s = b.s * (0.6 + 0.4 * Math.sin(f * 0.3 + i));
      m.compose(V(k.juara.position.x + Math.cos(a) * b.r, b.y + Math.sin(f * 0.05 + i) * 0.2, k.juara.position.z + Math.sin(a) * b.r), q, V(s, s, s));
      k.bintang.setMatrixAt(i, m);
    });
    k.bintang.instanceMatrix.needsUpdate = true;
  }

  // kamera: orbit halus
  let pos: THREE.Vector3;
  let lihat: THREE.Vector3;
  if (f < B.s2) {
    const u = eio(seg(f, 0, B.s2));
    const a = lerp(-0.7, -0.25, u);
    pos = V(Math.sin(a) * lerp(24, 19, u), lerp(10, 7, u), Math.cos(a) * lerp(24, 19, u));
    lihat = V(0, 3.2, 0.5);
  } else if (f < B.s3) {
    const u = eio(seg(f, B.s2, B.s3));
    const a = lerp(-0.25, 0.35, u);
    pos = V(Math.sin(a) * 20, lerp(12, 9.5, u), 2 + Math.cos(a) * 18);
    lihat = V(0, 2.6, 2.4);
  } else if (f < B.s4) {
    const u = eio(seg(f, B.s3, B.s4));
    const a = lerp(0.3, -0.15, u);
    pos = V(Math.sin(a) * 17, lerp(5.5, 6.5, u), 1 + Math.cos(a) * 17);
    lihat = V(0, 4.2, 1);
  } else {
    const u = eio(seg(f, B.s4, B.akhir));
    const a = lerp(-0.15, 0.4, u);
    pos = V(Math.sin(a) * lerp(16, 19, u), lerp(6, 8, u), 3 + Math.cos(a) * lerp(16, 19, u));
    lihat = V(0, 2.4, 6);
  }
  camera.position.copy(pos);
  (camera as THREE.PerspectiveCamera).fov = 36;
  camera.updateProjectionMatrix();
  camera.lookAt(lihat);
  if (post) {
    post.dof.focus = pos.distanceTo(lihat);
    post.dof.aper = 240;
    post.dof.maxCoc = 8;
  }
};

// ---------- overlay: tipografi kinetik minimalis ----------
const BAB = ['01  Lokasi', '02  Keramaian', '03  Perang harga', '04  Pemenang'];
const Overlay: React.FC = () => {
  const f = useCurrentFrame();
  const k = useKalimat();
  const idx = NASKAH.indexOf(k);
  const kata = k.teks.split(' ');
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 170, left: 80, right: 80}}>
        <div style={{fontFamily: '"DM Sans", sans-serif', fontWeight: 500, fontSize: 30, letterSpacing: 2, color: 'rgba(20,20,40,0.55)', display: 'flex', alignItems: 'center', gap: 16}}>
          <div style={{width: interpolate(f - k.dari, [0, 12], [0, 60], {extrapolateRight: 'clamp'}), height: 3, background: 'rgba(20,20,40,0.55)'}} />
          {BAB[idx]}
        </div>
        <div style={{marginTop: 20, fontFamily: '"DM Sans", sans-serif', fontWeight: 800, fontSize: 82, lineHeight: 1.04, letterSpacing: -2, color: '#14142B', display: 'flex', flexWrap: 'wrap', columnGap: 22}}>
          {kata.map((w, i) => {
            const t = interpolate(f - k.dari - i * 2.2, [0, 9], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
            const sorot = w.includes('*');
            return (
              <span key={i} style={{display: 'inline-block', overflow: 'hidden', paddingBottom: 6}}>
                <span style={{display: 'inline-block', transform: `translateY(${(1 - eio(t)) * 105}%)`, color: sorot ? ['#5B4BFF', '#FF5A36', '#0E9F6E', '#D97706'][idx] : undefined}}>{w.replace(/\*/g, '')}</span>
              </span>
            );
          })}
        </div>
      </div>
      {f >= B.s2 && f < B.s3 && (
        <div style={{position: 'absolute', bottom: 210, left: 80, fontFamily: '"DM Sans", sans-serif', color: '#14142B'}}>
          <div style={{fontWeight: 800, fontSize: 140, letterSpacing: -5, lineHeight: 1}}>{Math.round(interpolate(f, [B.s2 + 6, B.s3 - 6], [150, 900], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}))}</div>
          <div style={{fontWeight: 500, fontSize: 34, opacity: 0.6}}>pembeli per hari</div>
        </div>
      )}
      {f >= B.s4 && (
        <div style={{position: 'absolute', bottom: 160, right: 80, textAlign: 'right', fontFamily: '"DM Sans", sans-serif', color: '#14142B', opacity: interpolate(f, [B.s4 + 10, B.s4 + 20], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
          <div style={{fontWeight: 800, fontSize: 140, letterSpacing: -5, lineHeight: 1}}>−20%</div>
          <div style={{fontWeight: 500, fontSize: 34, opacity: 0.6}}>lebih hemat untukmu</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

export const GayaStudio: React.FC = () => (
  <AbsoluteFill style={{background: LATAR[0]}}>
    <Kanvas3D bangun={bangun} perbarui={perbarui} />
    <Overlay />
    <EfekBersama />
  </AbsoluteFill>
);
