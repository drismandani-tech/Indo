// Dunia voxel: jalan kota Indonesia dengan dua minimarket bersebelahan, orang-orang, mobil,
// dan hujan balok (belanjaan/promo). Satu dunia, bisa didandani jadi beberapa gaya.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type {Dunia} from './Mesin';

export type Varian = 'voxel' | 'tiltshift' | 'neon' | 'iso' | 'stickman';

export const FPS3D = 24;
export const DURASI3D = 12 * FPS3D;
// babak (frame)
export const B = {s1: 0, s2: 72, s3: 156, s4: 228, akhir: DURASI3D};

const acak = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};
const klem = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const eio = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const eo = (t: number) => 1 - Math.pow(1 - t, 3);
const seg = (f: number, a: number, b: number) => klem((f - a) / (b - a));
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

type Pal = {
  langit: string;
  kabut: string;
  jalan: [string, string];
  trotoar: [string, string];
  rumah: string[];
  daun: string;
  kulit: string;
  baju: string[];
  balok: string[];
};

const PALET: Record<Varian, Pal> = {
  stickman: {langit: '#BFE2FF', kabut: '#D8ECFF', jalan: ['#4B5563', '#3F4753'], trotoar: ['#D1D5DB', '#BFC5CC'], rumah: ['#F5E6C8', '#CDE7F0', '#F7D6D0', '#E3F1D4', '#F3E3F5'], daun: '#3FA34D', kulit: '#E9B98C', baju: ['#F2C230', '#2F80ED', '#EB5757', '#27AE60', '#9B51E0', '#F2994A'], balok: ['#E53935', '#1E88E5', '#43A047', '#FDD835', '#FB8C00']},
  voxel: {langit: '#BFE2FF', kabut: '#D8ECFF', jalan: ['#4B5563', '#3F4753'], trotoar: ['#D1D5DB', '#BFC5CC'], rumah: ['#F5E6C8', '#CDE7F0', '#F7D6D0', '#E3F1D4', '#F3E3F5'], daun: '#3FA34D', kulit: '#E9B98C', baju: ['#F2C230', '#2F80ED', '#EB5757', '#27AE60', '#9B51E0', '#F2994A'], balok: ['#E53935', '#1E88E5', '#43A047', '#FDD835', '#FB8C00']},
  tiltshift: {langit: '#CFEFFF', kabut: '#E3F5FF', jalan: ['#56606E', '#4A5361'], trotoar: ['#E5E7EB', '#D1D5DB'], rumah: ['#FFD6A5', '#BDE0FE', '#FFADAD', '#CAFFBF', '#FDFFB6', '#E4C1F9'], daun: '#4CBB5E', kulit: '#E9B98C', baju: ['#FF595E', '#FFCA3A', '#1982C4', '#8AC926', '#6A4C93'], balok: ['#FF595E', '#1982C4', '#8AC926', '#FFCA3A', '#FF924C']},
  neon: {langit: '#0B1030', kabut: '#151A45', jalan: ['#1E2233', '#191C2B'], trotoar: ['#3A3F55', '#33384C'], rumah: ['#3B3355', '#2E3A55', '#4A3550', '#2F4550', '#3D3D5C'], daun: '#1F6B4A', kulit: '#C99A72', baju: ['#F2C230', '#2F80ED', '#EB5757', '#27AE60', '#9B51E0'], balok: ['#FF2E63', '#08D9D6', '#FFD460', '#7A5CFF', '#FF8C42']},
  iso: {langit: '#FDF0E6', kabut: '#FDF0E6', jalan: ['#8E9AAF', '#7F8BA1'], trotoar: ['#EFE9E1', '#E2DBD2'], rumah: ['#FFC8DD', '#BDE0FE', '#CDB4DB', '#FFDAB9', '#B9FBC0'], daun: '#77C97E', kulit: '#F1C7A0', baju: ['#FF8FAB', '#7FB7FF', '#FFD166', '#7BD389', '#B892FF'], balok: ['#FF6B8B', '#5FA8FF', '#FFD166', '#6EDC9A', '#B892FF']},
};

const geoBulat = new RoundedBoxGeometry(1, 1, 1, 2, 0.09);
const geoKotak = new THREE.BoxGeometry(1, 1, 1);
const bahanCache = new Map<string, THREE.MeshStandardMaterial>();
const bahan = (c: string, o: {r?: number; e?: string; ei?: number; m?: number} = {}) => {
  const k = `${c}|${o.r}|${o.e}|${o.ei}|${o.m}`;
  if (!bahanCache.has(k)) {
    bahanCache.set(k, new THREE.MeshStandardMaterial({color: c, roughness: o.r ?? 0.62, metalness: o.m ?? 0, emissive: o.e ?? '#000000', emissiveIntensity: o.ei ?? 0}));
  }
  return bahanCache.get(k)!;
};

const balok = (p: THREE.Object3D, w: number, h: number, d: number, x: number, y: number, z: number, c: string | THREE.Material, bulat = true) => {
  const m = new THREE.Mesh(bulat ? geoBulat : geoKotak, typeof c === 'string' ? bahan(c) : c);
  m.scale.set(w, h, d);
  m.position.set(x, y + h / 2, z);
  m.castShadow = true;
  m.receiveShadow = true;
  p.add(m);
  return m;
};

// tulisan papan nama sebagai tekstur
const papan = (teks: string, latar: string, warnaTeks: string, aksen: string) => {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 192;
  const g = c.getContext('2d')!;
  g.fillStyle = latar;
  g.fillRect(0, 0, 1024, 192);
  g.fillStyle = aksen;
  g.fillRect(0, 150, 1024, 42);
  g.font = '800 120px "Plus Jakarta Sans", sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = warnaTeks;
  g.fillText(teks, 512, 82);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};

// ---------- toko ----------
const buatToko = (s: THREE.Scene, x0: number, nama: string, warna: string, aksen: string, aksen2: string, malam: boolean, r: () => number) => {
  const g = new THREE.Group();
  g.position.set(x0, 0, -11);
  s.add(g);
  balok(g, 7, 5.2, 5, 0, 0, 2.5, malam ? '#C9CED8' : '#F8F8F4');
  balok(g, 7.2, 0.4, 5.2, 0, 5.2, 2.5, '#9AA3AF');
  // papan nama
  const tex = papan(nama, warna, '#FFFFFF', aksen);
  const mat = new THREE.MeshStandardMaterial({map: tex, roughness: 0.5, emissive: malam ? '#ffffff' : '#000000', emissiveMap: malam ? tex : null, emissiveIntensity: malam ? 1.6 : 0});
  const sign = new THREE.Mesh(geoKotak, mat);
  sign.scale.set(7.2, 1.35, 0.35);
  sign.position.set(0, 4.55, 5.15);
  sign.castShadow = true;
  g.add(sign);
  // kanopi bergaris
  for (let i = 0; i < 9; i++) balok(g, 0.8, 0.25, 1.4, -3.2 + i * 0.8, 3.55, 5.6, i % 2 ? '#FFFFFF' : aksen2);
  // kaca etalase + rak berwarna
  const kaca = bahan(malam ? '#FFF4D6' : '#A9D8F5', {r: 0.15, e: malam ? '#FFE9B0' : '#000000', ei: malam ? 0.9 : 0});
  balok(g, 3.4, 2.6, 0.15, -1.6, 0.5, 5.05, kaca, false);
  balok(g, 1.8, 3, 0.15, 2.3, 0, 5.05, bahan(malam ? '#FFF4D6' : '#8CC8EE', {r: 0.15, e: malam ? '#FFE9B0' : '#000000', ei: malam ? 0.8 : 0}), false);
  for (let rak = 0; rak < 3; rak++)
    for (let i = 0; i < 6; i++) {
      const c = ['#E53935', '#FDD835', '#1E88E5', '#43A047', '#FB8C00', '#EC407A'][Math.floor(r() * 6)];
      balok(g, 0.42, 0.5, 0.3, -3 + i * 0.55, 0.65 + rak * 0.8, 4.75, c);
    }
  balok(g, 7.3, 0.5, 0.3, 0, 0, 5.15, '#6B7280');
  return {sign};
};

const buatRumah = (s: THREE.Scene, x: number, z: number, w: number, h: number, c: string, malam: boolean, r: () => number) => {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  s.add(g);
  balok(g, w, h, 5, 0, 0, 0, c);
  balok(g, w + 0.3, 0.4, 5.3, 0, h, 0, '#8B95A3');
  const jendela = bahan(malam ? '#FFE3A1' : '#9ED0F0', {r: 0.2, e: malam ? '#FFC870' : '#000000', ei: malam ? (r() > 0.35 ? 1.2 : 0) : 0});
  for (let lantai = 0; lantai < Math.floor(h / 2.6); lantai++)
    for (let i = 0; i < Math.max(1, Math.floor(w / 2.4)); i++) {
      const jx = -w / 2 + 1.2 + i * 2.4;
      balok(g, 1.3, 1.3, 0.2, jx, 1 + lantai * 2.6, 2.5, jendela, false);
      balok(g, 1.5, 0.2, 0.4, jx, 0.85 + lantai * 2.6, 2.6, '#FFFFFF');
    }
  return g;
};

const buatPohon = (s: THREE.Scene, x: number, z: number, daun: string, r: () => number) => {
  balok(s, 0.5, 2.2, 0.5, x, 0.3, z, '#8D5A3B');
  const n = 5 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) balok(s, 1.2, 1.1, 1.2, x + (r() - 0.5) * 1.6, 2.3 + r() * 1.4, z + (r() - 0.5) * 1.6, i % 2 ? daun : new THREE.Color(daun).offsetHSL(0, 0, 0.06).getStyle());
};

// label melayang (sprite) untuk gaya miniatur & isometrik
const label = (s: THREE.Scene, teks: string, warna: string, x: number, y: number, z: number, skala = 1) => {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const g = c.getContext('2d')!;
  g.fillStyle = warna;
  g.beginPath();
  g.roundRect(8, 8, 496, 110, 55);
  g.fill();
  g.beginPath();
  g.moveTo(236, 116);
  g.lineTo(256, 152);
  g.lineTo(276, 116);
  g.fill();
  g.font = '800 64px "Plus Jakarta Sans", sans-serif';
  g.fillStyle = '#FFFFFF';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(teks, 256, 66);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({map: t, depthTest: false}));
  sp.scale.set(6.4 * skala, 2 * skala, 1);
  sp.position.set(x, y, z);
  sp.renderOrder = 10;
  s.add(sp);
  return sp;
};

// ---------- orang voxel ----------
export type Orang = {g: THREE.Group; kakiK: THREE.Object3D; kakiN: THREE.Object3D; tanganK: THREE.Object3D; tanganN: THREE.Object3D};
const buatOrang = (s: THREE.Scene, baju: string, kulit: string, rambut: string, celana: string, skala = 1): Orang => {
  const g = new THREE.Group();
  g.scale.setScalar(skala);
  s.add(g);
  const sendi = (x: number, y: number) => {
    const p = new THREE.Group();
    p.position.set(x, y, 0);
    g.add(p);
    return p;
  };
  const kakiK = sendi(-0.24, 1.0);
  const kakiN = sendi(0.24, 1.0);
  balok(kakiK, 0.42, 1.0, 0.45, 0, -1.0, 0, celana);
  balok(kakiN, 0.42, 1.0, 0.45, 0, -1.0, 0, celana);
  balok(g, 1.0, 1.05, 0.6, 0, 0.98, 0, baju);
  const tanganK = sendi(-0.66, 1.95);
  const tanganN = sendi(0.66, 1.95);
  balok(tanganK, 0.3, 0.95, 0.34, 0, -0.95, 0, baju);
  balok(tanganN, 0.3, 0.95, 0.34, 0, -0.95, 0, baju);
  balok(tanganK, 0.3, 0.22, 0.34, 0, -1.12, 0, kulit);
  balok(tanganN, 0.3, 0.22, 0.34, 0, -1.12, 0, kulit);
  balok(g, 0.95, 0.9, 0.9, 0, 2.03, 0, kulit);
  balok(g, 1.0, 0.32, 0.98, 0, 2.8, -0.02, rambut);
  balok(g, 1.0, 0.5, 0.25, 0, 2.45, -0.4, rambut);
  balok(g, 0.13, 0.2, 0.05, -0.2, 2.42, 0.45, '#1B1B1B', false);
  balok(g, 0.13, 0.2, 0.05, 0.2, 2.42, 0.45, '#1B1B1B', false);
  balok(g, 0.3, 0.07, 0.05, 0, 2.2, 0.45, '#8B3A3A', false);
  return {g, kakiK, kakiN, tanganK, tanganN};
};

// ---------- stickman 3D (badan garis tebal, kepala bulat, syal warna) ----------
const geoTulang = new THREE.CapsuleGeometry(0.11, 1, 6, 14);
const geoKepala = new THREE.SphereGeometry(0.44, 32, 24);
const geoMata = new THREE.SphereGeometry(0.075, 16, 12);
const bahanTinta = new THREE.MeshStandardMaterial({color: '#17171D', roughness: 0.38, metalness: 0.05});
const bahanMata = new THREE.MeshStandardMaterial({color: '#FFFFFF', roughness: 0.25});
const tulang = (p: THREE.Object3D, x1: number, y1: number, x2: number, y2: number, tebal = 1) => {
  const a = V(x1, y1, 0);
  const b = V(x2, y2, 0);
  const m = new THREE.Mesh(geoTulang, bahanTinta);
  const pj = a.distanceTo(b);
  m.scale.set(tebal, pj, tebal);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
  m.castShadow = true;
  m.receiveShadow = true;
  p.add(m);
  return m;
};
const buatStickman = (s: THREE.Scene, syal: string, skala = 1): Orang => {
  const g = new THREE.Group();
  g.scale.setScalar(skala);
  s.add(g);
  const sendi = (x: number, y: number) => {
    const p = new THREE.Group();
    p.position.set(x, y, 0);
    g.add(p);
    return p;
  };
  const kakiK = sendi(-0.13, 1.05);
  const kakiN = sendi(0.13, 1.05);
  tulang(kakiK, 0, 0, -0.04, -0.98);
  tulang(kakiN, 0, 0, 0.04, -0.98);
  // telapak kaki kecil
  for (const k of [kakiK, kakiN]) {
    const t = new THREE.Mesh(geoMata, bahanTinta);
    t.scale.set(1.6, 0.9, 2.6);
    t.position.set(0, -1.04, 0.1);
    t.castShadow = true;
    k.add(t);
  }
  tulang(g, 0, 1.05, 0, 1.98, 1.15);
  const tanganK = sendi(-0.06, 1.88);
  const tanganN = sendi(0.06, 1.88);
  tulang(tanganK, 0, 0, -0.16, -0.92, 0.9);
  tulang(tanganN, 0, 0, 0.16, -0.92, 0.9);
  const kepala = new THREE.Mesh(geoKepala, bahanTinta);
  kepala.position.set(0, 2.5, 0);
  kepala.castShadow = true;
  g.add(kepala);
  for (const x of [-0.15, 0.15]) {
    const m = new THREE.Mesh(geoMata, bahanMata);
    m.scale.set(0.9, 1.4, 0.5);
    m.position.set(x, 2.56, 0.41);
    g.add(m);
  }
  const senyum = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.025, 8, 20, Math.PI), bahanMata);
  senyum.rotation.z = Math.PI;
  senyum.position.set(0, 2.42, 0.42);
  g.add(senyum);
  // syal berwarna supaya tiap orang beda
  const sy = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.08, 10, 24), bahan(syal, {r: 0.5}));
  sy.rotation.x = Math.PI / 2;
  sy.position.set(0, 2.0, 0);
  sy.castShadow = true;
  g.add(sy);
  const ujung = new THREE.Mesh(geoBulat, bahan(syal, {r: 0.5}));
  ujung.scale.set(0.14, 0.42, 0.08);
  ujung.position.set(0.1, 1.8, 0.17);
  ujung.rotation.z = 0.15;
  g.add(ujung);
  return {g, kakiK, kakiN, tanganK, tanganN};
};

const jalanKaki = (o: Orang, fase: number, kuat = 0.55) => {
  const a = Math.sin(fase) * kuat;
  o.kakiK.rotation.x = a;
  o.kakiN.rotation.x = -a;
  o.tanganK.rotation.x = -a * 0.9;
  o.tanganN.rotation.x = a * 0.9;
  o.g.position.y = Math.abs(Math.cos(fase)) * 0.08;
};

// ---------- mobil ----------
const buatMobil = (s: THREE.Scene, c: string, malam: boolean) => {
  const g = new THREE.Group();
  s.add(g);
  balok(g, 3.6, 0.9, 1.8, 0, 0.35, 0, c);
  balok(g, 2.0, 0.8, 1.6, -0.2, 1.25, 0, bahan('#BFE3F7', {r: 0.15}));
  balok(g, 2.1, 0.12, 1.7, -0.2, 2.05, 0, c);
  for (const [x, z] of [[-1.1, 0.85], [1.1, 0.85], [-1.1, -0.85], [1.1, -0.85]]) balok(g, 0.7, 0.7, 0.3, x, 0, z, '#222222');
  if (malam) {
    balok(g, 0.1, 0.25, 0.4, 1.82, 0.6, 0.55, bahan('#FFFFFF', {e: '#FFF6D0', ei: 3}), false);
    balok(g, 0.1, 0.25, 0.4, 1.82, 0.6, -0.55, bahan('#FFFFFF', {e: '#FFF6D0', ei: 3}), false);
  }
  return g;
};

// ---------- tumpukan balok (hujan belanjaan) ----------
const buatTumpukan = (s: THREE.Scene, warna: string[], r: () => number, pusat: THREE.Vector3) => {
  const target: THREE.Vector3[] = [];
  // gundukan berbentuk kubah
  for (let lapis = 0; lapis < 9; lapis++) {
    const rad = 6.2 - lapis * 0.68;
    for (let x = -Math.ceil(rad); x <= Math.ceil(rad); x++)
      for (let z = -Math.ceil(rad); z <= Math.ceil(rad); z++) {
        if (x * x + z * z > rad * rad) continue;
        target.push(V(pusat.x + x * 0.92, lapis * 0.62, pusat.z + z * 0.92));
      }
  }
  target.sort((a, b) => a.y - b.y || r() - 0.5);
  const n = target.length;
  const mesh = new THREE.InstancedMesh(geoBulat, new THREE.MeshStandardMaterial({roughness: 0.45}), n);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  const col = new THREE.Color();
  const info = target.map((t, i) => {
    col.set(warna[Math.floor(r() * warna.length)]);
    mesh.setColorAt(i, col);
    return {t, putar: V(r() * 6, r() * 6, r() * 6), jatuh: i / n, ox: (r() - 0.5) * 2, oz: (r() - 0.5) * 2};
  });
  s.add(mesh);
  return {mesh, info, n, puncak: pusat.clone().setY(9 * 0.62)};
};

export type DataKota = {
  varian: Varian;
  orang: {o: Orang; x0: number; z: number; kec: number; fase: number; arah: number}[];
  pahlawan: Orang;
  mobil: {g: THREE.Group; x0: number; z: number; kec: number}[];
  tumpukan: ReturnType<typeof buatTumpukan>;
  matahari: THREE.DirectionalLight | null;
  lampu: THREE.PointLight[];
  label3d: THREE.Sprite[];
};

export const bangunKota = (varian: Varian) => (d: Dunia): DataKota => {
  const {scene} = d;
  const P = PALET[varian];
  const malam = varian === 'neon';
  const r = acak(7);
  scene.background = new THREE.Color(P.langit);
  if (varian !== 'iso') scene.fog = new THREE.Fog(P.kabut, malam ? 40 : 55, malam ? 120 : 160);

  // langit gradasi untuk malam
  if (malam) {
    const c = document.createElement('canvas');
    c.width = 4;
    c.height = 256;
    const g = c.getContext('2d')!;
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#05061A');
    gr.addColorStop(0.6, '#1B1F5A');
    gr.addColorStop(1, '#5B3A7A');
    g.fillStyle = gr;
    g.fillRect(0, 0, 4, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    scene.background = t;
  }

  // cahaya
  const hemi = new THREE.HemisphereLight(malam ? '#4A5AA8' : '#FFFFFF', malam ? '#1A1A2E' : '#9DB38A', malam ? 0.55 : varian === 'iso' ? 1.5 : 1.25);
  scene.add(hemi);
  let matahari: THREE.DirectionalLight | null = null;
  if (!malam) {
    matahari = new THREE.DirectionalLight(varian === 'iso' ? '#FFF1E0' : '#FFF4E0', varian === 'iso' ? 2.0 : 2.6);
    matahari.position.set(-40, 70, 45);
    matahari.castShadow = true;
    matahari.shadow.mapSize.set(2048, 2048);
    matahari.shadow.bias = -0.0005;
    matahari.shadow.normalBias = 0.03;
    Object.assign(matahari.shadow.camera, {left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 250});
    scene.add(matahari);
    scene.add(matahari.target);
  } else {
    const bulan = new THREE.DirectionalLight('#8EA2FF', 0.6);
    bulan.position.set(30, 60, 40);
    bulan.castShadow = true;
    bulan.shadow.mapSize.set(1024, 1024);
    Object.assign(bulan.shadow.camera, {left: -40, right: 40, top: 40, bottom: -40});
    scene.add(bulan);
  }

  // jalan & trotoar dari ubin voxel (instanced)
  const batas = varian === 'iso' ? 16 : 46;
  const ubin: {x: number; z: number; c: string; y: number}[] = [];
  for (let x = -batas; x < batas; x++)
    for (let z = -16; z < 16; z++) {
      if (varian === 'iso' && (z < -14 || z > 13)) continue;
      const diJalan = z >= -3 && z < 5;
      const garis = z === 0 && x % 4 < 2;
      const c = garis ? '#F5F5F5' : diJalan ? P.jalan[(x + z) & 1 ? 0 : 1] : z >= -6 && z < -3 ? P.trotoar[(x + z) & 1] : z >= 5 && z < 8 ? P.trotoar[(x + z) & 1] : z < -6 ? '#9CA3AF' : P.daun;
      ubin.push({x, z, c, y: diJalan ? -0.5 : -0.3});
    }
  const um = new THREE.InstancedMesh(geoBulat, new THREE.MeshStandardMaterial({roughness: malam ? 0.35 : 0.8}), ubin.length);
  const mtx = new THREE.Matrix4();
  const warnaU = new THREE.Color();
  ubin.forEach((u, i) => {
    mtx.makeScale(0.98, 0.5, 0.98).setPosition(u.x + 0.5, u.y, u.z + 0.5);
    um.setMatrixAt(i, mtx);
    warnaU.set(u.c).offsetHSL(0, 0, (r() - 0.5) * 0.04);
    um.setColorAt(i, warnaU);
  });
  um.receiveShadow = true;
  scene.add(um);
  // pinggir trotoar belang (khas Indonesia)
  for (let x = -batas; x < batas; x++) {
    balok(scene, 0.98, 0.35, 0.5, x + 0.5, -0.3, -3.2, x % 2 ? '#F5F5F5' : '#1F2937');
    balok(scene, 0.98, 0.35, 0.5, x + 0.5, -0.3, 5.2, x % 2 ? '#F5F5F5' : '#1F2937');
  }
  // alas pulau (gaya iso)
  if (varian === 'iso') {
    balok(scene, batas * 2, 4, 28, 0, -4.3, -0.5, '#C89F7A', false);
    balok(scene, batas * 2 + 0.01, 0.6, 28.01, 0, -1.0, -0.5, '#8FCB8A', false);
  }

  // dua minimarket bersebelahan
  buatToko(scene, -3.8, 'Indomaret', '#1D4ED8', '#FACC15', '#EF4444', malam, r);
  buatToko(scene, 3.8, 'Alfamart', '#DC2626', '#2563EB', '#FACC15', malam, r);
  // rumah & ruko di kiri-kanan
  let xk = -8.3;
  let xn = 8.3;
  for (let i = 0; i < 6; i++) {
    const w1 = 4 + Math.floor(r() * 3);
    const w2 = 4 + Math.floor(r() * 3);
    if (Math.abs(xk) < batas - 2) buatRumah(scene, xk - w1 / 2, -8.5, w1, 3 + Math.floor(r() * 3) * 2.6, P.rumah[i % P.rumah.length], malam, r);
    if (Math.abs(xn) < batas - 2) buatRumah(scene, xn + w2 / 2, -8.5, w2, 3 + Math.floor(r() * 3) * 2.6, P.rumah[(i + 2) % P.rumah.length], malam, r);
    xk -= w1 + 0.3;
    xn += w2 + 0.3;
  }
  // gedung tinggi di belakang
  if (varian !== 'iso')
    for (let i = 0; i < 14; i++) {
      const x = -60 + i * 9 + r() * 3;
      buatRumah(scene, x, -26 - r() * 10, 6 + r() * 3, 10 + r() * 16, P.rumah[i % P.rumah.length], malam, r);
    }
  // pohon & tiang lampu di seberang
  const lampu: THREE.PointLight[] = [];
  for (let x = -batas + 3; x < batas - 2; x += 7) {
    buatPohon(scene, x, 6.5, P.daun, r);
    balok(scene, 0.25, 6, 0.25, x + 3.5, 0, 6.0, '#4B5563');
    balok(scene, 1.6, 0.2, 0.3, x + 2.9, 6, 6.0, '#4B5563');
    const kepala = balok(scene, 0.6, 0.25, 0.5, x + 2.3, 5.75, 6.0, bahan('#FFFFFF', {e: '#FFE2A0', ei: malam ? 4 : 0}), false);
    if (malam && Math.abs(x) < 26) {
      const pl = new THREE.PointLight('#FFC777', 16, 14, 1.6);
      pl.position.set(kepala.position.x, 5.3, 5.6);
      scene.add(pl);
      lampu.push(pl);
    }
  }
  // kabel listrik (khas)
  if (varian !== 'iso')
    for (let k = 0; k < 2; k++) {
      const titik: THREE.Vector3[] = [];
      for (let x = -batas; x <= batas; x += 1) titik.push(V(x, 6.6 + k * 0.4 - Math.abs(Math.sin((x / 7) * Math.PI)) * 0.6, 6.1));
      const kabel = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(titik), 200, 0.04, 4), bahan('#111111'));
      scene.add(kabel);
    }
  // lampu toko malam
  if (malam) {
    for (const x of [-3.8, 3.8]) {
      const pl = new THREE.PointLight(x < 0 ? '#9DB8FF' : '#FFB3B3', 18, 16, 1.5);
      pl.position.set(x, 3.2, -3.6);
      scene.add(pl);
      lampu.push(pl);
    }
  }

  // orang-orang
  const orang: DataKota['orang'] = [];
  for (let i = 0; i < 18; i++) {
    const o = varian === 'stickman' ? buatStickman(scene, P.baju[i % P.baju.length], 0.9) : buatOrang(scene, P.baju[i % P.baju.length], P.kulit, ['#2B1D14', '#1A1A1A', '#5A3A22'][i % 3], ['#1F3A93', '#333333', '#5C4033'][i % 3], 0.85);
    const arah = i % 3 === 0 ? -1 : 1;
    orang.push({o, x0: -30 + r() * 26 + (arah < 0 ? 40 : 0), z: -5.2 + (i % 2) * 1.1 + (i % 4 === 3 ? 10.8 : 0), kec: 0.06 + r() * 0.03, fase: r() * 6, arah});
  }
  const pahlawan = varian === 'stickman' ? buatStickman(scene, '#FFC21A', 1.25) : buatOrang(scene, '#F2C230', P.kulit, '#1A1A1A', '#1F3A93', 1.15);

  // mobil
  const mobil: DataKota['mobil'] = [];
  const wm = ['#EF4444', '#3B82F6', '#F59E0B', '#10B981', '#FFFFFF', '#8B5CF6'];
  for (let i = 0; i < (varian === 'tiltshift' ? 8 : 4); i++) {
    const g = buatMobil(scene, wm[i % wm.length], malam);
    mobil.push({g, x0: -45 + r() * 90, z: i % 2 ? -1.2 : 2.8, kec: (i % 2 ? 1 : -1) * (0.18 + r() * 0.1)});
    if (i % 2 === 0) g.rotation.y = Math.PI;
  }

  const tumpukan = buatTumpukan(scene, P.balok, r, V(0, 0, 1.2));
  const label3d: THREE.Sprite[] = [];
  if (varian === 'tiltshift' || varian === 'iso') {
    const sk = varian === 'iso' ? 1.1 : 1.6;
    label3d.push(label(scene, 'Indomaret', '#1D4ED8', -3.8, 8.5, -6, sk));
    label3d.push(label(scene, 'Alfamart', '#DC2626', 3.8, 8.5, -6, sk));
  }

  // gradasi warna & cahaya pasca-proses per gaya
  if (d.post) {
    const u = d.post.vig.uniforms;
    const atur: Record<Varian, {bloom: number; amb: number; vig: number; warm: number; kontras: number; sat: number}> = {
      stickman: {bloom: 0.12, amb: 1.2, vig: 0.3, warm: 0.15, kontras: 0.22, sat: 1.12},
      voxel: {bloom: 0.12, amb: 1.2, vig: 0.3, warm: 0.15, kontras: 0.2, sat: 1.12},
      tiltshift: {bloom: 0.1, amb: 1.25, vig: 0.42, warm: 0.25, kontras: 0.28, sat: 1.35},
      neon: {bloom: 0.38, amb: 0.35, vig: 0.5, warm: -0.2, kontras: 0.3, sat: 1.2},
      iso: {bloom: 0.08, amb: 1.4, vig: 0.15, warm: 0.2, kontras: 0.12, sat: 1.0},
    };
    const a = atur[varian];
    d.post.bloom.strength = a.bloom;
    d.post.bloom.threshold = varian === 'neon' ? 0.92 : a.amb;
    d.post.bloom.radius = varian === 'neon' ? 0.45 : 0.4;
    u.amt.value = a.vig;
    u.warm.value = a.warm;
    u.contrast.value = a.kontras;
    u.sat.value = a.sat;
  }
  return {varian, orang, pahlawan, mobil, tumpukan, matahari, lampu, label3d};
};

// ---------- kamera & animasi per frame ----------
export const perbaruiKota = (d: Dunia, f: number, raw: unknown) => {
  const k = raw as DataKota;
  const {camera, post} = d;
  const v = k.varian;
  const cepat = v === 'tiltshift' ? 2.2 : 1;

  // orang berjalan; di babak 2 sebagian berbelok masuk ke toko
  k.orang.forEach((p, i) => {
    let x = p.x0 + p.arah * p.kec * f * cepat * 10;
    const rentang = 92;
    x = ((((x + 46) % rentang) + rentang) % rentang) - 46;
    p.o.g.position.set(x, 0, p.z);
    p.o.g.rotation.y = p.arah > 0 ? Math.PI / 2 : -Math.PI / 2;
    jalanKaki(p.o, p.fase + f * 0.42 * cepat);
    // sembunyikan yang ketimpa tumpukan
    p.o.g.visible = !(f > B.s3 + 20 && p.z > -3 && p.z < 5 && Math.abs(x) < 7) && !(v === 'iso' && Math.abs(x) > 15.5);
  });
  k.mobil.forEach((m) => {
    let x = m.x0 + m.kec * f * cepat * 4;
    x = ((((x + 50) % 100) + 100) % 100) - 50;
    m.g.position.set(x, 0, m.z);
    // mobil berhenti di tengah saat hujan balok
    m.g.visible = !(f > B.s3 && Math.abs(x) < 8) && !(v === 'iso' && Math.abs(x) > 14);
  });

  // hujan balok
  const t3 = seg(f, B.s3, B.s4 + 20);
  const mtx = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const pos = new THREE.Vector3();
  const sk = new THREE.Vector3(0.9, 0.9, 0.9);
  let tinggi = 0;
  k.tumpukan.info.forEach((b, i) => {
    const u = klem((t3 - b.jatuh * 0.82) / 0.18);
    if (u <= 0) {
      mtx.makeScale(0, 0, 0);
    } else {
      const jatuh = 1 - eo(u);
      pos.set(b.t.x + b.ox * jatuh, b.t.y + 0.45 + jatuh * 26, b.t.z + b.oz * jatuh);
      e.set(b.putar.x * jatuh, b.putar.y * jatuh, b.putar.z * jatuh);
      q.setFromEuler(e);
      mtx.compose(pos, q, sk);
      if (u >= 1) tinggi = Math.max(tinggi, b.t.y + 0.9);
    }
    k.tumpukan.mesh.setMatrixAt(i, mtx);
  });
  k.tumpukan.mesh.instanceMatrix.needsUpdate = true;

  // pahlawan
  const h = k.pahlawan;
  // stickman: lengan dari leher, jadi angkat membentuk huruf V supaya tidak ketutup kepala
  const angkat = v === 'stickman' ? 0.78 : 1;
  if (f < B.s3) {
    const x = lerp(-16, -3.5, seg(f, B.s2 - 10, B.s3));
    h.g.position.set(x, 0, -4.3);
    h.g.rotation.y = Math.PI / 2;
    jalanKaki(h, f * 0.42);
  } else if (f < B.s4) {
    h.g.position.set(-3.5, 0, -4.3);
    h.g.rotation.y = lerp(Math.PI / 2, 0, seg(f, B.s3, B.s3 + 10));
    jalanKaki(h, 0, 0);
    // kaget melihat hujan balok
    h.tanganK.rotation.z = -2.6 * angkat * seg(f, B.s3 + 8, B.s3 + 16);
    h.tanganN.rotation.z = 2.6 * angkat * seg(f, B.s3 + 8, B.s3 + 16);
  } else {
    // berdiri di puncak tumpukan, bersorak
    h.g.position.set(0, Math.max(tinggi, k.tumpukan.puncak.y * 0.9), 1.2);
    h.g.rotation.y = Math.sin(f / 10) * 0.2;
    const sorak = Math.sin(f * 0.5) * 0.25;
    h.tanganK.rotation.z = (-2.8 + sorak) * angkat;
    h.tanganN.rotation.z = (2.8 - sorak) * angkat;
    h.kakiK.rotation.x = h.kakiN.rotation.x = 0;
    h.g.position.y += Math.abs(Math.sin(f * 0.5)) * 0.4;
  }

  k.label3d.forEach((l, i) => {
    const m = klem((f - 18 - i * 6) / 10);
    l.visible = m > 0 && f < B.s3 + 30;
    l.position.y = 8.5 + Math.sin(f / 12 + i) * 0.25;
    l.material.opacity = m;
  });

  // ---------- kamera ----------
  let posK: THREE.Vector3;
  let lihat: THREE.Vector3;
  let fokus: THREE.Vector3;
  let fov = 38;
  let aper = 300;
  if (v === 'iso') {
    const sudut = -0.7 + f * 0.0016;
    const jarak = 80;
    posK = V(Math.sin(sudut) * jarak, 62, Math.cos(sudut) * jarak);
    lihat = V(0, f < B.s4 ? 2 : 3, 0);
    fokus = lihat;
    const cam = camera as THREE.OrthographicCamera;
    const zoom = lerp(25, 34, eio(seg(f, 0, B.s2))) + (f > B.s4 ? lerp(0, 10, eio(seg(f, B.s4, B.akhir))) : 0);
    cam.zoom = zoom / 1.6;
    cam.near = -200;
    cam.far = 400;
  } else if (v === 'tiltshift') {
    const u = f / B.akhir;
    posK = V(lerp(-28, 18, eio(u)), lerp(70, 52, eio(u)), lerp(70, 58, u));
    lihat = V(lerp(-6, 2, eio(u)), 0, lerp(-1, 0, u));
    fokus = f < B.s3 ? V(lerp(-10, -2, seg(f, 0, B.s3)), 0, -3) : V(0, 2, 0);
    fov = 18;
    aper = 2600;
  } else {
    // voxel & neon: rangkaian shot sinematik
    if (f < B.s2) {
      const u = eio(seg(f, 0, B.s2));
      posK = V(lerp(14, 6, u), lerp(30, 6.5, u), lerp(42, 17, u));
      lihat = V(0, lerp(0, 3.5, u), -6);
      fokus = V(0, 3.5, -6);
      fov = 40;
    } else if (f < B.s3) {
      const u = seg(f, B.s2, B.s3);
      const hx = lerp(-16, -3.5, seg(f, B.s2 - 10, B.s3));
      posK = V(hx + 2.5, 2.8, 5.5 - u);
      lihat = V(hx - 0.3, 2.4, -6.5);
      fokus = V(hx, 2.3, -4.3);
      fov = 44;
      aper = 420;
    } else if (f < B.s4) {
      const u = eio(seg(f, B.s3, B.s4));
      posK = V(lerp(9, 12, u), lerp(5, 11, u), lerp(16, 22, u));
      lihat = V(0, lerp(3, 2.5, u), -1);
      fokus = V(0, 2.5, 0);
      fov = 42;
      aper = 260;
    } else {
      const u = eio(seg(f, B.s4, B.akhir));
      const a = lerp(0.4, -0.5, u);
      const r = lerp(13, 20, u);
      posK = V(Math.sin(a) * r, lerp(8, 14, u), 1.2 + Math.cos(a) * r);
      lihat = V(0, lerp(6.5, 5, u), 1.2);
      fokus = V(0, 6.5, 1.2);
      fov = 40;
      aper = 380;
    }
  }
  camera.position.copy(posK);
  if ((camera as THREE.PerspectiveCamera).isPerspectiveCamera) (camera as THREE.PerspectiveCamera).fov = fov;
  camera.updateProjectionMatrix();
  camera.lookAt(lihat);
  if (post) {
    post.dof.focus = camera.position.distanceTo(fokus);
    post.dof.aper = v === 'iso' ? 0 : aper;
    post.dof.maxCoc = v === 'tiltshift' ? 14 : v === 'iso' ? 0 : 9;
  }
  if (k.matahari) {
    k.matahari.target.position.copy(fokus);
    k.matahari.position.copy(fokus).add(V(-40, 70, 45));
  }
};
