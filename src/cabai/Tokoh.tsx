// Tokoh 2D (stickman bergaris hitam tebal) yang digambar di canvas lalu ditempel di bidang 3D.
// Bidang hanya berputar di sumbu Y menghadap kamera, jadi kaki tetap menapak lantai.
import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {clamp} from './waktu';

export type Ekspresi = 'santai' | 'senang' | 'gugup' | 'keringat' | 'api' | 'roh' | 'lega' | 'kaget' | 'melet' | 'kosong';

export type PoseBudi = {
  duduk?: boolean;
  ekspresi: Ekspresi;
  merah?: number; // 0..1 wajah memerah
  keringat?: number; // 0..1 jumlah tetes keringat di kepala
  lenganKanan?: number; // sudut (radian) dari bawah, positif = ke atas (sisi kanan layar)
  lenganKiri?: number;
  sikuKanan?: number;
  sikuKiri?: number;
  pegang?: {jenis: 'cabai' | 'susu' | 'piring' | 'ulekan'; warna?: string} | null;
  pegangKiri?: {jenis: 'cabai' | 'susu' | 'piring' | 'ulekan'; warna?: string} | null;
  tanganKanan?: [number, number] | null; // posisi target tangan (meter, relatif kaki tokoh) -> lengan dihitung otomatis
  tanganKiri?: [number, number] | null;
  langkah?: number; // fase jalan (radian) untuk pejalan kaki
  miring?: number; // badan miring (radian)
  napas?: number; // 0..1 untuk naik turun bahu
  t: number;
  pucat?: boolean; // versi roh (transparan kebiruan)
};

export type Gaya = {
  kaos: string;
  celana: string;
  topi?: string | null;
  hijab?: string | null;
  logoCabai?: boolean;
  rok?: string | null; // gamis
  celemek?: string | null;
  rambut?: string | null;
};

export const GAYA_BUDI: Gaya = {kaos: '#1fb5a8', celana: '#2d3b55', topi: '#ff8a1c', logoCabai: true};
export const GAYA_IBU: Gaya = {kaos: '#7a3e8f', celana: '#3a2a3a', hijab: '#2fa34a', rok: '#7a3e8f', celemek: '#f4ead2'};

const PX = 512; // piksel per meter
const W = 1.4; // lebar bidang (meter)
const H = 2.0; // tinggi bidang (meter)
const GARIS = '#111111';

// koordinat meter (x dari tengah, y dari lantai) -> piksel canvas
const cx = (x: number) => (W / 2 + x) * PX;
const cy = (y: number) => (H - y) * PX;

const lingkaran = (g: CanvasRenderingContext2D, x: number, y: number, r: number, isi: string, tebal = 0.028) => {
  g.beginPath();
  g.arc(cx(x), cy(y), r * PX, 0, Math.PI * 2);
  g.fillStyle = isi;
  g.fill();
  if (tebal > 0) {
    g.lineWidth = tebal * PX;
    g.strokeStyle = GARIS;
    g.stroke();
  }
};

const garis = (g: CanvasRenderingContext2D, titik: [number, number][], tebal = 0.05, warna = GARIS) => {
  g.beginPath();
  titik.forEach(([x, y], i) => (i ? g.lineTo(cx(x), cy(y)) : g.moveTo(cx(x), cy(y))));
  g.lineWidth = tebal * PX;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.strokeStyle = warna;
  g.stroke();
};

// Cabai 2D kecil di tangan
const gambarCabai = (g: CanvasRenderingContext2D, x: number, y: number, warna: string, sudut: number) => {
  g.save();
  g.translate(cx(x), cy(y));
  g.rotate(sudut);
  g.beginPath();
  g.moveTo(0, -0.02 * PX);
  g.quadraticCurveTo(0.09 * PX, -0.05 * PX, 0.16 * PX, 0.04 * PX);
  g.quadraticCurveTo(0.08 * PX, 0.01 * PX, 0, 0.03 * PX);
  g.closePath();
  g.fillStyle = warna;
  g.fill();
  g.lineWidth = 0.018 * PX;
  g.strokeStyle = GARIS;
  g.stroke();
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(-0.05 * PX, -0.03 * PX);
  g.lineWidth = 0.025 * PX;
  g.strokeStyle = '#2f7d1e';
  g.lineCap = 'round';
  g.stroke();
  g.restore();
};

const gambarGelasSusu = (g: CanvasRenderingContext2D, x: number, y: number) => {
  const w = 0.07;
  const h = 0.17;
  g.beginPath();
  g.moveTo(cx(x - w), cy(y + h));
  g.lineTo(cx(x - w * 0.85), cy(y));
  g.lineTo(cx(x + w * 0.85), cy(y));
  g.lineTo(cx(x + w), cy(y + h));
  g.closePath();
  g.fillStyle = 'rgba(220,240,255,0.9)';
  g.fill();
  g.beginPath();
  g.moveTo(cx(x - w * 0.96), cy(y + h * 0.8));
  g.lineTo(cx(x - w * 0.85), cy(y));
  g.lineTo(cx(x + w * 0.85), cy(y));
  g.lineTo(cx(x + w * 0.96), cy(y + h * 0.8));
  g.closePath();
  g.fillStyle = '#fffdf6';
  g.fill();
  g.beginPath();
  g.moveTo(cx(x - w), cy(y + h));
  g.lineTo(cx(x - w * 0.85), cy(y));
  g.lineTo(cx(x + w * 0.85), cy(y));
  g.lineTo(cx(x + w), cy(y + h));
  g.lineWidth = 0.02 * PX;
  g.strokeStyle = GARIS;
  g.stroke();
};

const gambarPiring = (g: CanvasRenderingContext2D, x: number, y: number) => {
  g.beginPath();
  g.ellipse(cx(x), cy(y), 0.16 * PX, 0.045 * PX, 0, 0, Math.PI * 2);
  g.fillStyle = '#ffffff';
  g.fill();
  g.lineWidth = 0.02 * PX;
  g.strokeStyle = GARIS;
  g.stroke();
  // sambal & cabai di piring
  g.beginPath();
  g.ellipse(cx(x), cy(y + 0.012), 0.08 * PX, 0.02 * PX, 0, 0, Math.PI * 2);
  g.fillStyle = '#d62a12';
  g.fill();
  gambarCabai(g, x - 0.06, y + 0.04, '#e8261c', -0.2);
};

const gambarUlekan = (g: CanvasRenderingContext2D, x: number, y: number, sudut: number) => {
  g.save();
  g.translate(cx(x), cy(y));
  g.rotate(sudut);
  g.beginPath();
  g.moveTo(-0.025 * PX, 0.03 * PX);
  g.lineTo(-0.04 * PX, -0.2 * PX);
  g.quadraticCurveTo(0, -0.26 * PX, 0.04 * PX, -0.2 * PX);
  g.lineTo(0.025 * PX, 0.03 * PX);
  g.closePath();
  g.fillStyle = '#8a6a4a';
  g.fill();
  g.lineWidth = 0.02 * PX;
  g.strokeStyle = GARIS;
  g.stroke();
  g.restore();
};

const gambarBenda = (g: CanvasRenderingContext2D, b: PoseBudi['pegang'], x: number, y: number, sudut: number) => {
  if (!b) return;
  if (b.jenis === 'cabai') gambarCabai(g, x, y, b.warna ?? '#e8261c', -0.4 - sudut * 0.3);
  if (b.jenis === 'susu') gambarGelasSusu(g, x, y - 0.06);
  if (b.jenis === 'piring') gambarPiring(g, x, y + 0.03);
  if (b.jenis === 'ulekan') gambarUlekan(g, x, y, sudut);
};

const campur = (a: string, b: string, p: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), clamp(p)).getHexString();

// ---------- menggambar satu tokoh ----------
export const gambarTokoh = (g: CanvasRenderingContext2D, gaya: Gaya, p: PoseBudi) => {
  g.clearRect(0, 0, W * PX, H * PX);
  const t = p.t;
  const duduk = !!p.duduk;
  const napas = Math.sin(t * (p.ekspresi === 'api' || p.ekspresi === 'melet' ? 9 : 2.4)) * 0.008 * (p.napas ?? 1);
  const pinggul = duduk ? 0.47 : 0.86;
  const bahu = pinggul + 0.44 + napas;
  const kepalaY = bahu + 0.24;
  const R = 0.2; // jari-jari kepala
  const miring = p.miring ?? 0;

  g.save();
  // putar badan di pinggul
  g.translate(cx(0), cy(pinggul));
  g.rotate(-miring);
  g.translate(-cx(0), -cy(pinggul));

  // ---- kaki ----
  const tebalKaki = 0.055;
  if (duduk) {
    garis(g, [[-0.08, pinggul], [-0.16, pinggul - 0.04], [-0.17, 0.04], [-0.24, 0.03]], tebalKaki);
    garis(g, [[0.08, pinggul], [0.16, pinggul - 0.04], [0.17, 0.04], [0.24, 0.03]], tebalKaki);
  } else {
    const s = p.langkah !== undefined ? Math.sin(p.langkah) * 0.13 : 0;
    garis(g, [[-0.06, pinggul], [-0.08 + s, 0.42], [-0.08 + s * 1.6, 0.04], [-0.15 + s * 1.6, 0.03]], tebalKaki);
    garis(g, [[0.06, pinggul], [0.08 - s, 0.42], [0.08 - s * 1.6, 0.04], [0.15 - s * 1.6, 0.03]], tebalKaki);
  }

  // ---- gamis / rok (Ibu) ----
  if (gaya.rok) {
    g.beginPath();
    g.moveTo(cx(-0.19), cy(bahu - 0.05));
    g.lineTo(cx(-0.27), cy(0.12));
    g.quadraticCurveTo(cx(0), cy(0.08), cx(0.27), cy(0.12));
    g.lineTo(cx(0.19), cy(bahu - 0.05));
    g.closePath();
    g.fillStyle = gaya.rok;
    g.fill();
    g.lineWidth = 0.028 * PX;
    g.strokeStyle = GARIS;
    g.stroke();
  }

  // ---- badan (kaos) ----
  g.beginPath();
  const lebarBahu = 0.2;
  const lebarPinggul = 0.17;
  g.moveTo(cx(-lebarBahu), cy(bahu));
  g.quadraticCurveTo(cx(0), cy(bahu + 0.04), cx(lebarBahu), cy(bahu));
  g.lineTo(cx(lebarPinggul), cy(pinggul - 0.03));
  g.quadraticCurveTo(cx(0), cy(pinggul - 0.06), cx(-lebarPinggul), cy(pinggul - 0.03));
  g.closePath();
  g.fillStyle = p.pucat ? '#d8f0ff' : gaya.kaos;
  g.fill();
  g.lineWidth = 0.028 * PX;
  g.strokeStyle = GARIS;
  g.stroke();

  if (gaya.celemek && !p.pucat) {
    g.beginPath();
    g.moveTo(cx(-0.12), cy(bahu - 0.12));
    g.lineTo(cx(0.12), cy(bahu - 0.12));
    g.lineTo(cx(0.15), cy(pinggul - 0.3));
    g.quadraticCurveTo(cx(0), cy(pinggul - 0.34), cx(-0.15), cy(pinggul - 0.3));
    g.closePath();
    g.fillStyle = gaya.celemek;
    g.fill();
    g.lineWidth = 0.022 * PX;
    g.stroke();
  }
  if (gaya.logoCabai && !p.pucat) gambarCabai(g, -0.07, (bahu + pinggul) / 2 + 0.03, '#e8261c', 0.25);

  // ---- lengan ----
  const lengan = (sisi: 1 | -1, sudut: number, siku: number, benda: PoseBudi['pegang'], target?: [number, number] | null) => {
    const bx = sisi * (lebarBahu - 0.02);
    const by = bahu - 0.04;
    const L1 = 0.27;
    const L2 = 0.25;
    let ex: number, ey: number, hx: number, hy: number;
    if (target) {
      // IK dua ruas: siku menekuk ke luar & ke bawah
      let dx = target[0] - bx;
      let dy = target[1] - by;
      let d = Math.hypot(dx, dy);
      const maks = L1 + L2 - 0.005;
      if (d > maks) {
        dx *= maks / d;
        dy *= maks / d;
        d = maks;
      }
      d = Math.max(d, 0.06);
      const a = Math.atan2(dy, dx);
      const cosB = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d);
      const b = Math.acos(Math.max(-1, Math.min(1, cosB)));
      // pilih tekukan yang membuat siku lebih ke luar (searah sisi)
      const a1 = a + b;
      const a2 = a - b;
      const e1 = [bx + Math.cos(a1) * L1, by + Math.sin(a1) * L1];
      const e2 = [bx + Math.cos(a2) * L1, by + Math.sin(a2) * L1];
      const pilih = (e1[0] - e2[0]) * sisi > 0 ? e1 : e2;
      ex = pilih[0];
      ey = pilih[1];
      hx = bx + dx;
      hy = by + dy;
    } else {
      ex = bx + sisi * Math.sin(sudut) * L1;
      ey = by - Math.cos(sudut) * L1;
      const a2 = sudut + siku;
      hx = ex + sisi * Math.sin(a2) * L2;
      hy = ey - Math.cos(a2) * L2;
    }
    garis(g, [[bx, by], [ex, ey], [hx, hy]], 0.05);
    const arah = Math.atan2(hx - ex, -(hy - ey)) * sisi;
    gambarBenda(g, benda, hx + sisi * 0.02, hy + 0.02, arah);
    lingkaran(g, hx, hy, 0.042, p.pucat ? '#e8f6ff' : '#ffffff', 0.022);
  };

  // ---- kepala ----
  const merah = p.merah ?? 0;
  const kulit = p.pucat ? '#e9f7ff' : campur('#ffffff', '#ff5a3c', merah * 0.85);
  const getar = p.ekspresi === 'api' ? Math.sin(t * 60) * 0.006 : 0;
  const kx = getar;
  const ky = kepalaY;
  if (gaya.hijab) {
    // hijab menutup kepala sampai bahu
    g.beginPath();
    g.moveTo(cx(kx - R - 0.06), cy(bahu - 0.08));
    g.quadraticCurveTo(cx(kx - R - 0.08), cy(ky + R + 0.08), cx(kx), cy(ky + R + 0.06));
    g.quadraticCurveTo(cx(kx + R + 0.08), cy(ky + R + 0.08), cx(kx + R + 0.06), cy(bahu - 0.08));
    g.quadraticCurveTo(cx(kx), cy(bahu - 0.14), cx(kx - R - 0.06), cy(bahu - 0.08));
    g.closePath();
    g.fillStyle = gaya.hijab;
    g.fill();
    g.lineWidth = 0.028 * PX;
    g.strokeStyle = GARIS;
    g.stroke();
    lingkaran(g, kx, ky - 0.005, R * 0.82, kulit, 0.022);
  } else {
    lingkaran(g, kx, ky, R, kulit, 0.03);
  }

  // topi oranye (dengan lidah topi ke kanan)
  if (gaya.topi && !p.pucat) {
    g.beginPath();
    g.arc(cx(kx), cy(ky + 0.02), R * PX * 1.02, Math.PI * 1.02, Math.PI * 1.98);
    g.closePath();
    g.fillStyle = gaya.topi;
    g.fill();
    g.lineWidth = 0.028 * PX;
    g.strokeStyle = GARIS;
    g.stroke();
    g.beginPath();
    g.ellipse(cx(kx + R * 0.95), cy(ky + 0.03), 0.13 * PX, 0.032 * PX, -0.08, 0, Math.PI * 2);
    g.fillStyle = gaya.topi;
    g.fill();
    g.stroke();
    lingkaran(g, kx, ky + R + 0.005, 0.025, gaya.topi, 0.018);
  }

  // ---- wajah ----
  const fx = kx + 0.015;
  const fy = gaya.hijab ? ky - 0.03 : ky - 0.035;
  const mata = (dx: number, gayaMata: string) => {
    const x = fx + dx;
    const y = fy + 0.035;
    g.lineWidth = 0.02 * PX;
    g.strokeStyle = GARIS;
    g.fillStyle = GARIS;
    if (gayaMata === 'titik') {
      g.beginPath();
      g.ellipse(cx(x), cy(y), 0.018 * PX, 0.026 * PX, 0, 0, Math.PI * 2);
      g.fill();
    } else if (gayaMata === 'besar') {
      lingkaran(g, x, y, 0.04, '#ffffff', 0.016);
      g.beginPath();
      g.arc(cx(x + 0.005), cy(y), 0.016 * PX, 0, Math.PI * 2);
      g.fillStyle = GARIS;
      g.fill();
    } else if (gayaMata === 'pejam') {
      garis(g, [[x - 0.03, y - 0.005], [x, y + 0.02], [x + 0.03, y - 0.005]], 0.018);
    } else if (gayaMata === 'kuat') {
      // > <
      const s = Math.sign(dx) || 1;
      garis(g, [[x - 0.03 * s, y + 0.025], [x + 0.025 * s, y], [x - 0.03 * s, y - 0.025]], 0.02);
    } else if (gayaMata === 'x') {
      garis(g, [[x - 0.025, y + 0.025], [x + 0.025, y - 0.025]], 0.018);
      garis(g, [[x - 0.025, y - 0.025], [x + 0.025, y + 0.025]], 0.018);
    } else if (gayaMata === 'kosong') {
      lingkaran(g, x, y, 0.035, '#ffffff', 0.014);
    }
  };
  const e = p.ekspresi;
  const gm =
    e === 'santai' || e === 'senang' ? 'titik' : e === 'gugup' || e === 'keringat' || e === 'kaget' ? 'besar' : e === 'api' ? 'kuat' : e === 'roh' ? 'x' : e === 'lega' ? 'pejam' : e === 'melet' ? 'kuat' : 'kosong';
  mata(-0.065, gm);
  mata(0.065, gm);

  // alis
  if (e === 'gugup' || e === 'keringat' || e === 'kaget') {
    // alis cemas: ujung dalam naik
    garis(g, [[fx - 0.105, fy + 0.085], [fx - 0.035, fy + 0.105]], 0.016);
    garis(g, [[fx + 0.105, fy + 0.085], [fx + 0.035, fy + 0.105]], 0.016);
  }
  if (e === 'api' || e === 'melet') {
    garis(g, [[fx - 0.1, fy + 0.11], [fx - 0.03, fy + 0.085]], 0.02);
    garis(g, [[fx + 0.1, fy + 0.11], [fx + 0.03, fy + 0.085]], 0.02);
  }

  // mulut
  const my = fy - 0.055;
  if (e === 'santai' || e === 'senang') {
    g.beginPath();
    g.arc(cx(fx), cy(my + 0.03), (e === 'senang' ? 0.055 : 0.045) * PX, 0.15 * Math.PI, 0.85 * Math.PI);
    g.lineWidth = 0.02 * PX;
    g.strokeStyle = GARIS;
    g.stroke();
  } else if (e === 'lega') {
    g.beginPath();
    g.arc(cx(fx), cy(my + 0.025), 0.05 * PX, 0.1 * Math.PI, 0.9 * Math.PI);
    g.closePath();
    g.fillStyle = '#7a1d1d';
    g.fill();
    g.lineWidth = 0.018 * PX;
    g.stroke();
    // pipi merona
    g.fillStyle = 'rgba(255,120,120,0.6)';
    g.beginPath();
    g.ellipse(cx(fx - 0.11), cy(fy - 0.02), 0.03 * PX, 0.018 * PX, 0, 0, Math.PI * 2);
    g.ellipse(cx(fx + 0.11), cy(fy - 0.02), 0.03 * PX, 0.018 * PX, 0, 0, Math.PI * 2);
    g.fill();
  } else if (e === 'gugup' || e === 'keringat') {
    const w = 0.05;
    const titik: [number, number][] = [];
    for (let i = 0; i <= 8; i++) titik.push([fx - w + (i / 8) * 2 * w, my + (i % 2 ? 0.012 : -0.008)]);
    garis(g, titik, 0.016);
  } else if (e === 'api' || e === 'kaget' || e === 'roh' || e === 'melet') {
    const buka = e === 'api' ? 0.055 + Math.sin(t * 30) * 0.006 : e === 'kaget' ? 0.04 : 0.035;
    g.beginPath();
    g.ellipse(cx(fx), cy(my), 0.05 * PX, buka * PX, 0, 0, Math.PI * 2);
    g.fillStyle = '#5a0f0f';
    g.fill();
    g.lineWidth = 0.018 * PX;
    g.strokeStyle = GARIS;
    g.stroke();
    if (e === 'melet') {
      // lidah keluar
      g.beginPath();
      g.ellipse(cx(fx), cy(my - 0.055 - Math.sin(t * 9) * 0.008), 0.035 * PX, 0.05 * PX, 0, 0, Math.PI * 2);
      g.fillStyle = '#ff5b6e';
      g.fill();
      g.stroke();
    }
  } else {
    garis(g, [[fx - 0.035, my], [fx + 0.035, my]], 0.016);
  }

  lengan(1, p.lenganKanan ?? 0.25, p.sikuKanan ?? 0.2, p.pegang ?? null, p.tanganKanan);
  lengan(-1, p.lenganKiri ?? 0.25, p.sikuKiri ?? 0.2, p.pegangKiri ?? null, p.tanganKiri);

  // tetes keringat di kepala
  const nk = Math.round((p.keringat ?? 0) * 4);
  const posK: [number, number][] = [[0.2, 0.1], [-0.21, 0.06], [0.16, -0.06], [-0.17, -0.08]];
  for (let i = 0; i < nk; i++) {
    const [dx, dy] = posK[i];
    const jatuh = ((t * 0.7 + i * 0.37) % 1) * 0.08;
    const x = kx + dx;
    const y = ky + dy - jatuh;
    g.beginPath();
    g.moveTo(cx(x), cy(y + 0.05));
    g.quadraticCurveTo(cx(x + 0.03), cy(y), cx(x), cy(y - 0.012));
    g.quadraticCurveTo(cx(x - 0.03), cy(y), cx(x), cy(y + 0.05));
    g.fillStyle = '#8fd6ff';
    g.fill();
    g.lineWidth = 0.012 * PX;
    g.strokeStyle = GARIS;
    g.stroke();
  }
  g.restore();
};

// ---------- komponen 3D ----------
type V3 = [number, number, number];

export const Tokoh2D: React.FC<{
  gaya: Gaya;
  pose: PoseBudi;
  posisi: V3;
  kamera: V3; // posisi kamera (untuk menghadap)
  skala?: number;
  opacity?: number;
  bayangan?: boolean;
  urutan?: number;
}> = ({gaya, pose, posisi, kamera, skala = 1, opacity = 1, bayangan = true, urutan = 0}) => {
  const {canvas, tex, depth} = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = W * PX;
    c.height = H * PX;
    const tx = new THREE.CanvasTexture(c);
    tx.colorSpace = THREE.SRGBColorSpace;
    tx.anisotropy = 4;
    const d = new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, map: tx, alphaTest: 0.5});
    return {canvas: c, tex: tx, depth: d};
  }, []);
  useLayoutEffect(() => {
    const g = canvas.getContext('2d')!;
    gambarTokoh(g, gaya, pose);
    tex.needsUpdate = true;
  });
  const sudut = Math.atan2(kamera[0] - posisi[0], kamera[2] - posisi[2]);
  return (
    <group position={posisi} rotation={[0, sudut, 0]} scale={skala}>
      <mesh position={[0, H / 2, 0]} castShadow={bayangan} customDepthMaterial={depth} renderOrder={urutan}>
        <planeGeometry args={[W, H]} />
        <meshBasicMaterial map={tex} transparent alphaTest={opacity < 1 ? 0.02 : 0.4} opacity={opacity} toneMapped={false} side={THREE.DoubleSide} depthWrite={opacity >= 1} />
      </mesh>
    </group>
  );
};

// Bayangan kontak lembut di bawah kaki
let _blob: THREE.Texture | null = null;
const teksturBlob = () => {
  if (_blob) return _blob;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(0,0,0,0.55)');
  r.addColorStop(0.6, 'rgba(0,0,0,0.25)');
  r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  _blob = new THREE.CanvasTexture(c);
  return _blob;
};

export const BayanganKaki: React.FC<{posisi: V3; lebar?: number; dalam?: number}> = ({posisi, lebar = 0.6, dalam = 0.35}) => (
  <mesh position={[posisi[0], posisi[1] + 0.004, posisi[2]]} rotation={[-Math.PI / 2, 0, 0]}>
    <planeGeometry args={[lebar, dalam]} />
    <meshBasicMaterial map={teksturBlob()} transparent depthWrite={false} toneMapped={false} />
  </mesh>
);
