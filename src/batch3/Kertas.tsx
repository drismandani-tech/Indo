// GAYA: Papercraft 3D — diorama kertas berlapis (seperti kerajinan kertas difoto dengan lensa makro).
import '@fontsource/plus-jakarta-sans/800.css';
import '@fontsource/caveat/700.css';
import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {Kanvas3D, type Dunia} from '../sinema/Mesin';
import {B} from '../sinema/kota';
import {EfekBersama, Sorot, useKalimat} from '../sinema/Gaya3D';

const klem = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const eio = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const seg = (f: number, a: number, b: number) => klem((f - a) / (b - a));
const acak = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

// ---------- tekstur serat kertas ----------
let teksturKertas: THREE.CanvasTexture | null = null;
const kertas = () => {
  if (teksturKertas) return teksturKertas;
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d')!;
  const img = g.createImageData(512, 512);
  const r = acak(3);
  for (let i = 0; i < 512 * 512; i++) {
    const v = 232 + r() * 23;
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v;
    img.data[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  // serat
  for (let i = 0; i < 900; i++) {
    g.strokeStyle = `rgba(${r() > 0.5 ? 255 : 190},${r() > 0.5 ? 255 : 190},${r() > 0.5 ? 255 : 190},${0.08 + r() * 0.12})`;
    g.lineWidth = 0.6 + r();
    const x = r() * 512;
    const y = r() * 512;
    const a = r() * Math.PI;
    const p = 6 + r() * 22;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + Math.cos(a) * p * 0.5 + r() * 4, y + Math.sin(a) * p * 0.5, x + Math.cos(a) * p, y + Math.sin(a) * p);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(0.35, 0.35);
  t.colorSpace = THREE.SRGBColorSpace;
  teksturKertas = t;
  return t;
};

const cacheBahan = new Map<string, THREE.MeshStandardMaterial>();
const bahan = (c: string) => {
  if (!cacheBahan.has(c)) cacheBahan.set(c, new THREE.MeshStandardMaterial({color: c, map: kertas(), bumpMap: kertas(), bumpScale: 1.2, roughness: 0.93}));
  return cacheBahan.get(c)!;
};

const potong = (p: THREE.Object3D, s: THREE.Shape | THREE.Shape[], c: string | THREE.Material, z: number, tebal = 0.06) => {
  const geo = new THREE.ExtrudeGeometry(s, {depth: tebal, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 1, curveSegments: 24});
  const m = new THREE.Mesh(geo, typeof c === 'string' ? bahan(c) : c);
  m.position.z = z;
  m.castShadow = true;
  m.receiveShadow = true;
  p.add(m);
  return m;
};

const kotak = (x: number, y: number, w: number, h: number, r = 0) => {
  const s = new THREE.Shape();
  if (r <= 0) {
    s.moveTo(x, y);
    s.lineTo(x + w, y);
    s.lineTo(x + w, y + h);
    s.lineTo(x, y + h);
    s.closePath();
    return s;
  }
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
};
const bulat = (x: number, y: number, r: number) => {
  const s = new THREE.Shape();
  s.absarc(x, y, r, 0, Math.PI * 2, false);
  return s;
};
const lubangKotak = (x: number, y: number, w: number, h: number) => {
  const p = new THREE.Path();
  p.moveTo(x, y);
  p.lineTo(x, y + h);
  p.lineTo(x + w, y + h);
  p.lineTo(x + w, y);
  p.closePath();
  return p;
};
// tepi bergerigi (rumput / sobekan)
const gerigi = (x0: number, x1: number, yBawah: number, yAtas: number, n: number, amp: number, r: () => number) => {
  const s = new THREE.Shape();
  s.moveTo(x0, yBawah);
  s.lineTo(x0, yAtas);
  for (let i = 1; i <= n; i++) {
    const x = lerp(x0, x1, i / n);
    const xm = lerp(x0, x1, (i - 0.5) / n);
    s.lineTo(xm, yAtas + amp * (0.6 + r() * 0.8));
    s.lineTo(x, yAtas);
  }
  s.lineTo(x1, yBawah);
  s.closePath();
  return s;
};
const awan = (x: number, y: number, k: number) => [bulat(x, y, 0.9 * k), bulat(x + 0.9 * k, y + 0.35 * k, 1.1 * k), bulat(x + 2 * k, y, 0.85 * k), kotak(x, y - 0.6 * k, 2 * k, 0.8 * k, 0.3 * k)];

const teksTekstur = (teks: string, latar: string, warna: string, w = 1024, h = 256) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  g.fillStyle = latar;
  g.fillRect(0, 0, w, h);
  g.fillStyle = warna;
  g.font = `800 ${h * 0.55}px "Plus Jakarta Sans", sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(teks, w / 2, h * 0.54);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};
const papan = (p: THREE.Object3D, teks: string, latar: string, warna: string, x: number, y: number, z: number, w: number, h: number) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), [bahan(latar), bahan(latar), bahan(latar), bahan(latar), new THREE.MeshStandardMaterial({map: teksTekstur(teks, latar, warna), bumpMap: kertas(), bumpScale: 1.2, roughness: 0.9}), bahan(latar)]);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  p.add(m);
  return m;
};

// ---------- toko kertas ----------
const buatToko = (s: THREE.Scene, x: number, nama: string, utama: string, s1: string, s2: string) => {
  const g = new THREE.Group();
  g.position.x = x;
  s.add(g);
  const W = 4.4;
  // dinding dengan lubang pintu & jendela
  const dinding = kotak(-W / 2, 0, W, 4.2);
  dinding.holes.push(lubangKotak(-1.9, 0.0, 1.5, 2.3), lubangKotak(-0.2, 0.6, 2.0, 1.7));
  potong(g, dinding, '#FBF6EC', 0, 0.16);
  potong(g, kotak(-1.9, 0, 1.5, 2.3), '#9ED3EA', -0.25);
  potong(g, kotak(-0.2, 0.6, 2.0, 1.7), '#BFE4F2', -0.25);
  // rak warna-warni di balik kaca
  const warnaRak = ['#F2994A', '#EB5757', '#27AE60', '#F2C94C', '#2F80ED'];
  for (let i = 0; i < 10; i++) potong(g, kotak(-0.1 + (i % 5) * 0.38, 0.75 + Math.floor(i / 5) * 0.7, 0.3, 0.45, 0.05), warnaRak[(i * 3) % 5], -0.18, 0.04);
  // papan nama + garis
  potong(g, kotak(-W / 2 - 0.1, 3.0, W + 0.2, 1.3, 0.08), s1, 0.08);
  potong(g, kotak(-W / 2 - 0.1, 2.75, W + 0.2, 0.25), s2, 0.08);
  papan(g, nama, utama, '#FFFFFF', 0, 3.75, 0.2, W - 0.2, 0.9);
  // kanopi bergelombang
  const k = new THREE.Shape();
  k.moveTo(-W / 2 - 0.2, 2.75);
  k.lineTo(W / 2 + 0.2, 2.75);
  k.lineTo(W / 2 + 0.2, 2.45);
  const n = 8;
  for (let i = n; i > 0; i--) {
    const xa = lerp(-W / 2 - 0.2, W / 2 + 0.2, i / n);
    const xb = lerp(-W / 2 - 0.2, W / 2 + 0.2, (i - 1) / n);
    k.quadraticCurveTo((xa + xb) / 2, 2.05, xb, 2.45);
  }
  k.closePath();
  potong(g, k, s2 === '#F2C94C' ? utama : s2, 0.3);
  // atap
  potong(g, kotak(-W / 2 - 0.15, 4.2, W + 0.3, 0.25), '#7A8796', 0.02);
  return g;
};

// ---------- orang kertas (wayang di atas tusuk sate) ----------
type Wayang = {g: THREE.Group; badan: THREE.Group; x0: number; kec: number; fase: number; z: number};
const buatWayang = (s: THREE.Scene, baju: string, kulit: string, rambut: string, skala: number): THREE.Group => {
  const g = new THREE.Group();
  const badan = new THREE.Group();
  g.add(badan);
  g.scale.setScalar(skala);
  // tusuk kayu
  potong(badan, kotak(-0.04, -1.6, 0.08, 1.7), '#C89B6D', -0.05, 0.04);
  // kaki
  potong(badan, kotak(-0.28, 0, 0.22, 0.6, 0.08), '#3B4A6B', 0);
  potong(badan, kotak(0.06, 0, 0.22, 0.6, 0.08), '#3B4A6B', 0);
  // badan
  potong(badan, kotak(-0.42, 0.5, 0.84, 1.0, 0.3), baju, 0.03);
  // kepala
  potong(badan, bulat(0, 1.92, 0.4), kulit, 0.06);
  const rb = new THREE.Shape();
  rb.absarc(0, 1.98, 0.43, 0.1, Math.PI - 0.1, false);
  rb.closePath();
  potong(badan, rb, rambut, 0.1);
  potong(badan, bulat(-0.13, 1.88, 0.05), '#222', 0.13, 0.02);
  potong(badan, bulat(0.13, 1.88, 0.05), '#222', 0.13, 0.02);
  s.add(g);
  return g;
};

// ---------- label harga & koin ----------
const buatLabel = (s: THREE.Scene, teks: string, warna: string) => {
  const g = new THREE.Group();
  const t = new THREE.Shape();
  t.moveTo(-0.8, -0.45);
  t.lineTo(0.55, -0.45);
  t.lineTo(0.95, 0);
  t.lineTo(0.55, 0.45);
  t.lineTo(-0.8, 0.45);
  t.closePath();
  const lubang = new THREE.Path();
  lubang.absarc(0.6, 0, 0.09, 0, Math.PI * 2, true);
  t.holes.push(lubang);
  potong(g, t, warna, 0, 0.04);
  papan(g, teks, warna, '#FFFFFF', -0.13, 0, 0.07, 1.25, 0.6);
  s.add(g);
  return g;
};

type DataKertas = {
  awan: THREE.Group[];
  orang: Wayang[];
  pahlawan: THREE.Group;
  mobil: {g: THREE.Group; x0: number; kec: number}[];
  label: {g: THREE.Group; x: number; mulai: number; sisi: number}[];
  koin: {m: THREE.Mesh; x: number; y0: number; mulai: number; putar: number}[];
  konfeti: THREE.InstancedMesh;
  konfInfo: {x: number; y: number; z: number; vx: number; vy: number; r: number}[];
  matahari: THREE.Group;
  panah: THREE.Group[];
};

const bangun = (d: Dunia): DataKertas => {
  const {scene} = d;
  const r = acak(11);
  scene.background = new THREE.Color('#F4E9D8');
  // cahaya lembut + bayangan antar lapisan
  scene.add(new THREE.HemisphereLight('#FFFFFF', '#E9D9C0', 0.95));
  const lampu = new THREE.DirectionalLight('#FFF3E2', 3.0);
  lampu.position.set(-11, 9, 10);
  lampu.castShadow = true;
  lampu.shadow.mapSize.set(2048, 2048);
  lampu.shadow.radius = 4;
  lampu.shadow.bias = -0.0008;
  Object.assign(lampu.shadow.camera, {left: -16, right: 16, top: 16, bottom: -10, near: 1, far: 50});
  scene.add(lampu);

  // langit
  potong(scene, kotak(-26, -4, 52, 30), '#A8D8EE', -9);
  const matahari = new THREE.Group();
  matahari.position.set(3.2, 9.6, -8.4);
  for (let i = 0; i < 12; i++) {
    const s = new THREE.Shape();
    const a = (i / 12) * Math.PI * 2;
    s.moveTo(Math.cos(a - 0.12) * 1.25, Math.sin(a - 0.12) * 1.25);
    s.lineTo(Math.cos(a) * 1.85, Math.sin(a) * 1.85);
    s.lineTo(Math.cos(a + 0.12) * 1.25, Math.sin(a + 0.12) * 1.25);
    s.closePath();
    potong(matahari, s, '#FFC94A', 0, 0.04);
  }
  potong(matahari, bulat(0, 0, 1.15), '#FFB627', 0.05);
  scene.add(matahari);
  const awanG: THREE.Group[] = [];
  for (let i = 0; i < 5; i++) {
    const a = new THREE.Group();
    potong(a, awan(0, 0, 0.8 + r() * 0.5), '#FFFFFF', 0);
    a.position.set(-12 + i * 6 + r() * 2, 7.5 + r() * 4, -7.8 + r() * 0.8);
    scene.add(a);
    awanG.push(a);
  }
  // kota jauh
  const jauh = new THREE.Shape();
  jauh.moveTo(-20, -1);
  let xx = -20;
  while (xx < 20) {
    const w = 1 + r() * 1.8;
    const h = 4 + r() * 6;
    jauh.lineTo(xx, h);
    jauh.lineTo(xx + w, h);
    xx += w;
  }
  jauh.lineTo(20, -1);
  jauh.closePath();
  potong(scene, jauh, '#8DB6CF', -6.2);
  // gedung tengah dengan jendela berlubang
  const warnaRumah = ['#F7D9C4', '#CDE8D9', '#F9E3A8', '#F4C9D0', '#D7DDF5'];
  for (let i = 0; i < 9; i++) {
    const x = -14 + i * 3.4;
    if (Math.abs(x + 1.6) < 5.5) continue;
    const w = 2.6 + r() * 0.6;
    const h = 4.5 + r() * 3.5;
    const s = kotak(x, -0.5, w, h);
    for (let j = 0; j < 3; j++) for (let k = 0; k < Math.floor(h / 1.4); k++) s.holes.push(lubangKotak(x + 0.35 + j * 0.75, 0.6 + k * 1.3, 0.4, 0.6));
    potong(scene, s, warnaRumah[i % 5], -3.2, 0.14);
    potong(scene, kotak(x, -0.5, w, h), '#5C6B7A', -3.55, 0.03);
  }
  // dua toko bersebelahan
  buatToko(scene, -2.3, 'Indomaret', '#1F5FBF', '#1F5FBF', '#F2C94C');
  buatToko(scene, 2.3, 'Alfamart', '#D7263D', '#D7263D', '#F2C94C');
  // trotoar, jalan, rumput
  potong(scene, kotak(-20, -0.6, 40, 0.6), '#D5CEC3', 0.5, 1.4);
  potong(scene, kotak(-20, -2.6, 40, 2.0), '#5A5F6B', 2.0);
  for (let i = 0; i < 14; i++) potong(scene, kotak(-20 + i * 3, -1.66, 1.6, 0.14), '#FFFFFF', 2.08, 0.02);
  potong(scene, gerigi(-20, 20, -8, -2.5, 120, 0.35, r), '#7CC46B', 3.6);
  potong(scene, gerigi(-20, 20, -8, -3.1, 90, 0.4, r), '#5FAE55', 4.4);
  // pohon & semak
  for (const [x, z, k] of [[-7.4, 3.4, 1], [7.2, 3.4, 1.1], [-10.5, 3.5, 0.9], [10.8, 3.5, 0.85]] as const) {
    const t = new THREE.Group();
    potong(t, kotak(-0.15, 0, 0.3, 2.2), '#9C6B45', 0);
    potong(t, [bulat(0, 2.6, 1.1), bulat(-0.7, 2.1, 0.75), bulat(0.75, 2.15, 0.8)], '#4FA65A', 0.05);
    t.position.set(x, -2.7, z);
    t.scale.setScalar(k);
    scene.add(t);
  }
  // orang
  const baju = ['#F2994A', '#2F80ED', '#EB5757', '#27AE60', '#9B51E0', '#F2C94C'];
  const orang: Wayang[] = [];
  for (let i = 0; i < 14; i++) {
    const g = buatWayang(scene, baju[i % 6], ['#F1C9A5', '#D9A47C', '#B9805A'][i % 3], ['#3A2A20', '#1E1E1E', '#6B4A2E'][i % 3], 0.62);
    orang.push({g, badan: g.children[0] as THREE.Group, x0: -16 + r() * 32, kec: (r() > 0.5 ? 1 : -1) * (0.025 + r() * 0.02), fase: r() * 6, z: 0.85 + (i % 3) * 0.12});
  }
  const pahlawan = buatWayang(scene, '#FFB627', '#F1C9A5', '#1E1E1E', 0.8);
  // mobil
  const mobil: DataKertas['mobil'] = [];
  for (let i = 0; i < 3; i++) {
    const g = new THREE.Group();
    const c = ['#EB5757', '#2F80ED', '#F2C94C'][i];
    potong(g, kotak(-1.3, 0.25, 2.6, 0.75, 0.25), c, 0);
    potong(g, kotak(-0.75, 0.9, 1.4, 0.6, 0.25), c, 0);
    potong(g, kotak(-0.6, 1.0, 0.55, 0.4, 0.08), '#CDEBF7', 0.06, 0.02);
    potong(g, kotak(0.05, 1.0, 0.55, 0.4, 0.08), '#CDEBF7', 0.06, 0.02);
    potong(g, bulat(-0.75, 0.25, 0.3), '#2B2B2B', 0.08);
    potong(g, bulat(0.75, 0.25, 0.3), '#2B2B2B', 0.08);
    g.position.set(0, -2.45, 2.15 + (i % 2) * 0.2);
    scene.add(g);
    mobil.push({g, x0: -18 + i * 13, kec: i % 2 ? -0.09 : 0.11});
  }
  // panah "ke sini" saat babak ramai
  const panah: THREE.Group[] = [];
  for (const x of [-2.3, 2.3]) {
    const g = new THREE.Group();
    const s = new THREE.Shape();
    s.moveTo(-0.35, 1);
    s.lineTo(0.35, 1);
    s.lineTo(0.35, 0.2);
    s.lineTo(0.7, 0.2);
    s.lineTo(0, -0.6);
    s.lineTo(-0.7, 0.2);
    s.lineTo(-0.35, 0.2);
    s.closePath();
    potong(g, s, '#FF6B3D', 0, 0.05);
    g.position.set(x, 5.6, 0.6);
    g.scale.setScalar(0);
    scene.add(g);
    panah.push(g);
  }
  // label diskon bergantian kiri-kanan (adu promo)
  const teksL = ['-10%', '-15%', '-20%', '-25%', '-30%', 'GRATIS!'];
  const label = teksL.map((t, i) => {
    const sisi = i % 2 ? 1 : -1;
    const g = buatLabel(scene, t, sisi < 0 ? '#1F5FBF' : '#D7263D');
    g.children.forEach((c) => c.scale.multiplyScalar(1.7));
    g.visible = false;
    return {g, x: sisi * (2.3 + (i > 3 ? 0.4 : 0)), mulai: B.s3 + 6 + i * 11, sisi};
  });
  // koin kertas
  const geoKoin = new THREE.CylinderGeometry(0.32, 0.32, 0.06, 32);
  geoKoin.rotateX(Math.PI / 2);
  const bahanKoin = new THREE.MeshStandardMaterial({color: '#FFC233', map: kertas(), bumpMap: kertas(), bumpScale: 1.2, roughness: 0.6, metalness: 0.15});
  const koin = Array.from({length: 26}, () => {
    const m = new THREE.Mesh(geoKoin, bahanKoin);
    m.castShadow = true;
    scene.add(m);
    return {m, x: -6 + r() * 12, y0: 8 + r() * 4, mulai: B.s3 + 10 + r() * 60, putar: 2 + r() * 4};
  });
  // konfeti
  const geoK = new THREE.PlaneGeometry(0.16, 0.24);
  const konfeti = new THREE.InstancedMesh(geoK, new THREE.MeshStandardMaterial({roughness: 0.9, side: THREE.DoubleSide, map: kertas()}), 160);
  const col = new THREE.Color();
  const konfInfo = Array.from({length: 160}, (_, i) => {
    col.set(['#EB5757', '#2F80ED', '#F2C94C', '#27AE60', '#9B51E0', '#FF6B3D'][i % 6]);
    konfeti.setColorAt(i, col);
    return {x: (r() - 0.5) * 3, y: 0, z: 1 + r() * 2, vx: (r() - 0.5) * 0.28, vy: 0.25 + r() * 0.3, r: r() * 6};
  });
  konfeti.visible = false;
  scene.add(konfeti);

  if (d.post) {
    const u = d.post.vig.uniforms;
    d.post.bloom.strength = 0.06;
    d.post.bloom.threshold = 1.3;
    u.amt.value = 0.34;
    u.warm.value = 0.3;
    u.contrast.value = 0.14;
    u.sat.value = 1.08;
  }
  return {awan: awanG, orang, pahlawan, mobil, label, koin, konfeti, konfInfo, matahari, panah};
};

const perbarui = (d: Dunia, f: number, raw: unknown) => {
  const k = raw as DataKertas;
  const {camera, post} = d;
  k.awan.forEach((a, i) => {
    a.position.x = -12 + i * 6 + ((f * 0.01 * (1 + i * 0.2)) % 6);
  });
  k.matahari.rotation.z = -f * 0.004;
  // orang berjalan (wayang bergoyang)
  k.orang.forEach((o, i) => {
    let x = o.x0 + o.kec * f;
    // babak 2: lebih banyak yang menuju toko
    if (f > B.s2 && i % 2 === 0) x = lerp(x, (i % 4 === 0 ? -2.3 : 2.3) + ((i % 3) - 1) * 0.7, eio(seg(f, B.s2, B.s3 - 10)));
    x = ((((x + 16) % 32) + 32) % 32) - 16;
    o.g.position.set(x, -0.15 + Math.abs(Math.sin(f * 0.35 + o.fase)) * 0.12, o.z);
    o.badan.rotation.z = Math.sin(f * 0.35 + o.fase) * 0.08;
    o.g.scale.x = 0.62 * (o.kec > 0 ? 1 : -1);
  });
  // pahlawan
  const h = k.pahlawan;
  const lompat = f > B.s4 ? Math.abs(Math.sin((f - B.s4) * 0.32)) * 0.9 : 0;
  h.position.set(lerp(-9, 0, eio(seg(f, B.s1 + 20, B.s3 - 10))), -0.1 + lompat + (f < B.s3 ? Math.abs(Math.sin(f * 0.35)) * 0.12 : 0), 1.25);
  (h.children[0] as THREE.Group).rotation.z = f < B.s3 ? Math.sin(f * 0.35) * 0.08 : Math.sin(f * 0.25) * 0.05;
  k.mobil.forEach((m) => {
    let x = m.x0 + m.kec * f;
    x = ((((x + 20) % 40) + 40) % 40) - 20;
    m.g.position.x = x;
    m.g.scale.x = m.kec > 0 ? 1 : -1;
    m.g.position.y = -2.45 + Math.abs(Math.sin(f * 0.6 + m.x0)) * 0.03;
  });
  k.panah.forEach((p, i) => {
    const a = seg(f, B.s2 + 8 + i * 5, B.s2 + 18 + i * 5) * (1 - seg(f, B.s3 - 6, B.s3));
    p.scale.setScalar(eio(a) * 0.9);
    p.position.y = 5.7 + Math.sin(f * 0.25 + i) * 0.18;
  });
  // label diskon jatuh & berayun
  k.label.forEach((l) => {
    const t = f - l.mulai;
    l.g.visible = t > 0 && f < B.s4 + 6;
    if (!l.g.visible) return;
    const turun = 1 - Math.pow(1 - klem(t / 10), 3);
    l.g.position.set(l.x + l.sisi * 0.2, lerp(9, 5.2 + (l.mulai % 3) * 0.25, turun), 0.9 + (l.mulai % 5) * 0.08);
    l.g.rotation.z = Math.sin(t * 0.3) * 0.35 * Math.exp(-t * 0.04) + l.sisi * 0.1;
    l.g.scale.setScalar(t > 11 + 11 ? 0.85 : 1);
  });
  k.koin.forEach((c) => {
    const t = f - c.mulai;
    c.m.visible = t > 0;
    if (!c.m.visible) return;
    c.m.position.set(c.x + Math.sin(t * 0.15 + c.putar) * 0.6, Math.max(-2.4, c.y0 - t * 0.12), 1.6 + (c.putar % 1));
    c.m.rotation.set(t * 0.08 * c.putar, t * 0.11 * c.putar, Math.sin(t * 0.1) * 0.5);
  });
  // konfeti di babak akhir
  const tk = f - (B.s4 + 4);
  k.konfeti.visible = tk > 0;
  if (tk > 0) {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    k.konfInfo.forEach((c, i) => {
      const x = c.x + c.vx * tk * 1.6;
      const y = 2 + c.vy * tk * 1.4 - 0.012 * tk * tk;
      e.set(c.r + tk * 0.2, c.r * 2 + tk * 0.15, 0);
      q.setFromEuler(e);
      m.compose(new THREE.Vector3(x, y, c.z), q, new THREE.Vector3(1, 1, 1));
      k.konfeti.setMatrixAt(i, m);
    });
    k.konfeti.instanceMatrix.needsUpdate = true;
  }
  // kamera
  let pos: THREE.Vector3;
  let lihat: THREE.Vector3;
  let fokusZ = 0.5;
  if (f < B.s2) {
    const u = eio(seg(f, 0, B.s2));
    pos = new THREE.Vector3(lerp(-9, -5, u), lerp(7, 4.2, u), lerp(30, 22, u));
    lihat = new THREE.Vector3(lerp(-1, 0, u), lerp(2.2, 1.6, u), 0);
  } else if (f < B.s3) {
    const u = eio(seg(f, B.s2, B.s3));
    pos = new THREE.Vector3(lerp(-5, 5, u), lerp(4.2, 3.0, u), lerp(22, 18, u));
    lihat = new THREE.Vector3(lerp(0, 0.5, u), 1.5, 0.5);
    fokusZ = 0.9;
  } else if (f < B.s4) {
    const u = eio(seg(f, B.s3, B.s4));
    pos = new THREE.Vector3(lerp(5, 2, u), lerp(3.4, 4.2, u), lerp(17, 19, u));
    lihat = new THREE.Vector3(0, lerp(3.2, 3.0, u), 0.5);
    fokusZ = 1;
  } else {
    const u = eio(seg(f, B.s4, B.akhir));
    pos = new THREE.Vector3(lerp(2, 7, u), lerp(4.2, 6.5, u), lerp(19, 27, u));
    lihat = new THREE.Vector3(0, lerp(2.4, 2.2, u), 0);
    fokusZ = 1.2;
  }
  camera.position.copy(pos);
  (camera as THREE.PerspectiveCamera).fov = 34;
  camera.updateProjectionMatrix();
  camera.lookAt(lihat);
  if (post) {
    post.dof.focus = pos.distanceTo(new THREE.Vector3(lihat.x, lihat.y, fokusZ));
    post.dof.aper = 900;
    post.dof.maxCoc = 10;
  }
};

// ---------- overlay: potongan kertas & tulisan tangan ----------
const sobek = 'polygon(0% 6%, 4% 0%, 9% 5%, 15% 1%, 22% 6%, 30% 0%, 37% 5%, 45% 1%, 52% 6%, 60% 0%, 68% 5%, 75% 1%, 83% 6%, 90% 0%, 96% 5%, 100% 2%, 100% 94%, 95% 100%, 89% 95%, 82% 100%, 74% 94%, 66% 100%, 58% 95%, 50% 100%, 42% 94%, 34% 100%, 27% 95%, 19% 100%, 11% 94%, 5% 100%, 0% 95%)';
const Overlay: React.FC = () => {
  const f = useCurrentFrame();
  const k = useKalimat();
  const masuk = spring({frame: f - k.dari, fps: 24, config: {damping: 14}});
  const pembeli = Math.round(interpolate(f, [B.s2 + 6, B.s3 - 6], [150, 900], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const catatan = f >= B.s2 && f < B.s3 ? `${pembeli} pembeli/hari` : f >= B.s3 && f < B.s4 ? 'Rp15.000 → Rp12.000' : f >= B.s4 ? 'hemat!' : null;
  return (
    <AbsoluteFill>
      {catatan && (
        <div style={{position: 'absolute', top: 200, width: '100%', display: 'flex', justifyContent: 'center'}}>
          <div style={{fontFamily: 'Caveat, cursive', fontWeight: 700, fontSize: 92, color: '#2B2B2B', background: '#FFF7D6', padding: '6px 40px 10px', transform: `rotate(-2.5deg) scale(${masuk})`, boxShadow: '0 14px 30px rgba(80,50,20,0.25)', clipPath: sobek}}>{catatan}</div>
        </div>
      )}
      <div style={{position: 'absolute', bottom: 150, left: 60, right: 60, display: 'flex', justifyContent: 'center'}}>
        <div style={{background: '#FFFDF7', clipPath: sobek, padding: '34px 44px', transform: `rotate(${(k.dari % 2 ? 1 : -1) * 1.5}deg) translateY(${(1 - masuk) * 40}px)`, opacity: masuk, filter: 'drop-shadow(0 18px 24px rgba(60,40,20,0.3))'}}>
          <div style={{fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 800, fontSize: 60, lineHeight: 1.15, color: '#26323F', textAlign: 'center'}}>
            <Sorot teks={k.teks} warna="#E2532D" />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const GayaKertas: React.FC = () => (
  <AbsoluteFill style={{background: '#F4E9D8'}}>
    <Kanvas3D bangun={bangun} perbarui={perbarui} />
    <Overlay />
    <EfekBersama />
  </AbsoluteFill>
);
