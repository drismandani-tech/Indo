// Efek 3D: api dari mulut, semburan keringat, uap kepala, kilau, debu hentakan.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {acak, clamp} from './waktu';

type V3 = [number, number, number];

let _bulat: THREE.Texture | null = null;
export const teksturBulat = () => {
  if (_bulat) return _bulat;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(0.35, 'rgba(255,255,255,0.75)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  _bulat = new THREE.CanvasTexture(c);
  return _bulat;
};

// Tekstur 2D bergaris hitam (sama gaya dengan tokoh)
const kanvas2D = (w: number, h: number, f: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  f(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
let _tetes: THREE.Texture | null = null;
export const teksturTetes = () =>
  (_tetes ??= kanvas2D(128, 128, (g) => {
    g.beginPath();
    g.moveTo(64, 10);
    g.quadraticCurveTo(100, 70, 92, 88);
    g.arc(64, 86, 28, 0, Math.PI);
    g.quadraticCurveTo(28, 70, 64, 10);
    g.closePath();
    g.fillStyle = '#7fd0ff';
    g.fill();
    g.lineWidth = 9;
    g.strokeStyle = '#111';
    g.lineJoin = 'round';
    g.stroke();
    g.beginPath();
    g.ellipse(52, 80, 7, 12, 0.3, 0, Math.PI * 2);
    g.fillStyle = '#ffffff';
    g.fill();
  }));
let _gumpal: THREE.Texture | null = null;
export const teksturGumpal = () =>
  (_gumpal ??= kanvas2D(256, 256, (g) => {
    const bulat: [number, number, number][] = [
      [128, 150, 62],
      [80, 140, 48],
      [176, 140, 50],
      [104, 100, 50],
      [156, 96, 46],
    ];
    g.lineWidth = 14;
    g.strokeStyle = '#111';
    for (const [x, y, r] of bulat) {
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.stroke();
    }
    g.fillStyle = '#ffffff';
    for (const [x, y, r] of bulat) {
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = '#dfe6ee';
    g.beginPath();
    g.arc(140, 165, 34, 0, Math.PI * 2);
    g.fill();
  }));

const Stiker: React.FC<{p: V3; s: number; tex: THREE.Texture; kamera: V3; rot?: number; sy?: number}> = ({p, s, tex, kamera, rot = 0, sy = 1}) => {
  const r = hadap(kamera, p);
  return (
    <group position={p} rotation={[0, r[1], 0]}>
      <mesh rotation={[r[0], 0, rot]} scale={[s, s * sy, s]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={tex} transparent alphaTest={0.5} toneMapped={false} />
      </mesh>
    </group>
  );
};

// Bidang yang selalu menghadap kamera (dihitung manual supaya deterministik)
const hadap = (kamera: V3, p: V3): [number, number, number] => {
  const dx = kamera[0] - p[0];
  const dy = kamera[1] - p[1];
  const dz = kamera[2] - p[2];
  return [Math.atan2(dy, Math.hypot(dx, dz)) * -1, Math.atan2(dx, dz), 0];
};

const Sprite: React.FC<{p: V3; s: number; warna: THREE.Color | string; opacity: number; kamera: V3; aditif?: boolean; rot?: number}> = ({p, s, warna, opacity, kamera, aditif, rot = 0}) => {
  const r = hadap(kamera, p);
  return (
    <group position={p} rotation={[0, r[1], 0]}>
      <mesh rotation={[r[0], 0, rot]} scale={s}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          map={teksturBulat()}
          color={warna}
          transparent
          opacity={opacity}
          depthWrite={false}
          blending={aditif ? THREE.AdditiveBlending : THREE.NormalBlending}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
};

const lerpV = (a: V3, b: V3, p: number): V3 => [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p, a[2] + (b[2] - a[2]) * p];

// ---------- api menyembur dari mulut ----------
// api partikel dikurangi (gaya utama api = kartun 2D)
const API_INTI = new THREE.Color(2.6, 2.2, 1.3);
const API_TENGAH = new THREE.Color(2.2, 0.9, 0.12);
const API_LUAR = new THREE.Color(1.2, 0.22, 0.04);
const ASAP = new THREE.Color('#3a3330');

export const Api: React.FC<{t: number; mulai: number; akhir: number; mulut: V3; arah: V3; kamera: V3; kuat?: number; n?: number}> = ({
  t,
  mulai,
  akhir,
  mulut,
  arah,
  kamera,
  kuat = 1,
  n = 150,
}) => {
  if (t < mulai || t > akhir + 0.8) return null;
  const hidup = 0.55; // umur partikel (detik)
  const isi: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const lahir = mulai + (i / n) * hidup + Math.floor((t - mulai - (i / n) * hidup) / hidup) * hidup;
    const umur = t - lahir;
    if (umur < 0 || umur > hidup || lahir > akhir) continue;
    const u = umur / hidup;
    const sebar = 0.03 + u * 0.28;
    const jx = (acak(i, 1) - 0.5) * sebar;
    const jy = (acak(i, 2) - 0.5) * sebar + u * u * 0.35; // api naik
    const jz = (acak(i, 3) - 0.5) * sebar;
    const jarak = u * (1.25 + acak(i, 4) * 0.4) * kuat;
    const p: V3 = [mulut[0] + arah[0] * jarak + jx, mulut[1] + arah[1] * jarak + jy, mulut[2] + arah[2] * jarak + jz];
    const warna = u < 0.2 ? API_INTI.clone().lerp(API_TENGAH, u / 0.2) : u < 0.6 ? API_TENGAH.clone().lerp(API_LUAR, (u - 0.2) / 0.4) : API_LUAR.clone().lerp(ASAP, (u - 0.6) / 0.4);
    const s = (0.05 + u * 0.32) * (0.7 + acak(i, 5) * 0.6) * kuat;
    const op = (u < 0.1 ? u / 0.1 : 1 - Math.pow((u - 0.1) / 0.9, 1.5)) * 0.35;
    isi.push(<Sprite key={i} p={p} s={s} warna={warna} opacity={op} kamera={kamera} aditif={u < 0.7} rot={acak(i, 6) * 6} />);
  }
  return <group>{isi}</group>;
};

// ---------- semburan keringat ----------
export const Keringat: React.FC<{t: number; mulai: number; akhir: number; kepala: V3; kamera: V3; deras?: number; jumlah?: number; sebar?: number; ukuran?: number}> = ({t, mulai, akhir, kepala, kamera, deras = 1, jumlah, sebar = 1, ukuran = 0.06}) => {
  if (t < mulai || t > akhir) return null;
  const n = jumlah ?? Math.round(26 * deras);
  const hidup = 0.9;
  const isi: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const off = acak(i, 9) * hidup;
    const umur = (((t - mulai + off) % hidup) + hidup) % hidup;
    if (t - mulai < umur) continue;
    const sisi = i % 2 ? 1 : -1;
    const a = acak(i, 1);
    const v: V3 = [sisi * (0.6 + a * 0.9) * sebar, (1.2 + acak(i, 2) * 1.1) * sebar, (acak(i, 3) - 0.3) * 0.8 * sebar];
    const p: V3 = [kepala[0] + sisi * 0.15 + v[0] * umur, kepala[1] + 0.1 + v[1] * umur - 4.9 * umur * umur, kepala[2] + v[2] * umur];
    if (p[1] < 0.77) continue;
    isi.push(<Stiker key={i} p={p} s={ukuran} tex={teksturTetes()} kamera={kamera} rot={-sisi * 0.4} />);
  }
  void kamera;
  return <group>{isi}</group>;
};

// ---------- uap / asap dari kepala ----------
export const Uap: React.FC<{t: number; kuat: number; pos: V3; kamera: V3; warna?: string; n?: number}> = ({t, kuat, pos, kamera, warna = '#ffffff', n = 16}) => {
  if (kuat <= 0.01) return null;
  const hidup = 1.4;
  const isi: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const umur = (((t + acak(i, 1) * hidup) % hidup) + hidup) % hidup;
    const u = umur / hidup;
    const p: V3 = [pos[0] + (acak(i, 2) - 0.5) * 0.3 + Math.sin(t * 2 + i) * 0.05 * u, pos[1] + u * 0.9, pos[2] + (acak(i, 3) - 0.5) * 0.2];
    const besar = Math.sin(Math.min(1, u * 1.3) * Math.PI) * (0.12 + u * 0.18) * kuat;
    if (besar > 0.02) isi.push(<Stiker key={i} p={p} s={besar} tex={teksturGumpal()} kamera={kamera} rot={acak(i, 4) * 6} />);
    void warna;
  }
  return <group>{isi}</group>;
};

// ---------- kilau bintang ----------
export const Kilau: React.FC<{t: number; mulai: number; pos: V3; kamera: V3; n?: number; sebar?: number; warna?: string}> = ({t, mulai, pos, kamera, n = 18, sebar = 0.7, warna = '#fff3b0'}) => {
  const d = t - mulai;
  if (d < 0 || d > 1.6) return null;
  const isi: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const a = acak(i, 1) * Math.PI * 2;
    const r = sebar * (0.3 + acak(i, 2) * 0.7) * clamp(d * 2.2);
    const p: V3 = [pos[0] + Math.cos(a) * r, pos[1] + Math.sin(a) * r * 0.8 + d * 0.1, pos[2] + (acak(i, 3) - 0.5) * 0.2];
    const op = Math.max(0, 1 - d / 1.6) * (0.6 + 0.4 * Math.sin(d * 20 + i));
    isi.push(<Sprite key={i} p={p} s={0.07 + acak(i, 4) * 0.08} warna={new THREE.Color(warna).multiplyScalar(2.5)} opacity={op} kamera={kamera} aditif />);
  }
  return <group>{isi}</group>;
};

// ---------- cincin kejut (hentakan meja / gong) ----------
export const Gelombang: React.FC<{t: number; mulai: number; pos: V3; warna?: string; besar?: number; datar?: boolean}> = ({t, mulai, pos, warna = '#ffffff', besar = 1, datar = true}) => {
  const d = t - mulai;
  if (d < 0 || d > 0.6) return null;
  const u = d / 0.6;
  return (
    <mesh position={pos} rotation={datar ? [-Math.PI / 2, 0, 0] : [0, 0, 0]} scale={(0.2 + u * 1.2) * besar}>
      <ringGeometry args={[0.85, 1, 48]} />
      <meshBasicMaterial color={warna} transparent opacity={(1 - u) * 0.8} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
    </mesh>
  );
};

export {lerpV, Sprite};

// Cahaya oranye berkedip saat api menyembur
export const CahayaApi: React.FC<{t: number; kuat: number; pos: V3}> = ({t, kuat, pos}) =>
  kuat > 0 ? <pointLight position={pos} color="#ff7a1a" intensity={kuat * (6 + Math.sin(t * 40) * 1.5 + Math.sin(t * 23) * 1)} distance={5} decay={2} /> : null;

export const useNol = () => useMemo(() => 0, []);

// ---------- api kartun 2D (bergaris hitam, cocok dengan tokoh stickman) ----------
export const ApiKartun: React.FC<{t: number; kuat: number; mulut: V3; kamera: V3; panjang?: number; naik?: number; kiri?: boolean; dz?: number; geser?: number; lengkung?: number; tebal?: number}> = ({
  t,
  kuat,
  mulut,
  kamera,
  panjang = 1.5,
  naik = 0.25,
  kiri = true,
  dz = 0.04,
  geser = 0.035,
  lengkung = 0,
  tebal = 1,
}) => {
  // kanvas 1024x768; mulut di (16, Y0). lengkung = berapa piksel ujung api naik (api melengkung ke atas)
  const CW = 1024;
  const CH = 768;
  const Y0 = 520;
  const {canvas, tex} = React.useMemo(() => {
    const c = document.createElement('canvas');
    c.width = CW;
    c.height = CH;
    const tx = new THREE.CanvasTexture(c);
    tx.colorSpace = THREE.SRGBColorSpace;
    return {canvas: c, tex: tx};
  }, []);
  React.useLayoutEffect(() => {
    const g = canvas.getContext('2d')!;
    g.clearRect(0, 0, CW, CH);
    if (kuat <= 0.01) {
      tex.needsUpdate = true;
      return;
    }
    // bentuk lidah api: tipis di mulut, melebar & melengkung naik ke ujung, tepi bergelombang
    const pusat = (u: number) => Y0 - lengkung * u * u;
    const lapis = (skala: number, warna: string, garis: boolean, fase: number) => {
      const L = 1000 * skala * kuat;
      const R = 200 * tebal * skala * (0.6 + 0.4 * kuat);
      const n = 12;
      const lebar = (u: number) => R * Math.pow(u, 1.15 + 0.5 * (tebal - 1)) * (1 - Math.pow(u, 4) * 0.45) * (1 + 0.4 * (tebal - 1));
      g.beginPath();
      g.moveTo(16, Y0);
      for (let i = 1; i <= n; i++) {
        const u = i / n;
        const x = 16 + L * u;
        const gel = Math.sin(t * 26 + i * 1.7 + fase) * 22 * u;
        const um = (i - 0.5) / n;
        g.quadraticCurveTo(x - L / n / 2, pusat(um) - lebar(um) * 1.15 - 20 * u + gel, x, pusat(u) - lebar(u) * 0.8 + gel);
      }
      g.quadraticCurveTo(16 + L * 1.06, pusat(1) + Math.sin(t * 20 + fase) * 30, 16 + L * 0.95, pusat(0.95) + R * 0.35);
      for (let i = n; i >= 1; i--) {
        const u = i / n;
        const x = 16 + L * u;
        const gel = Math.cos(t * 24 + i * 1.3 + fase) * 22 * u;
        const um = (i - 0.5) / n;
        g.quadraticCurveTo(x - L / n / 2, pusat(um) + lebar(um) * 1.1 + 16 * u + gel, x - L / n, pusat(Math.max(0, u - 1 / n)) + lebar(Math.max(0, u - 1 / n)) * 0.8 + gel);
      }
      g.closePath();
      g.fillStyle = warna;
      g.fill();
      if (garis) {
        g.lineWidth = 12;
        g.strokeStyle = '#111';
        g.lineJoin = 'round';
        g.stroke();
      }
    };
    lapis(0.98, '#e8261c', true, 0);
    lapis(0.78, '#ff8a1a', false, 1.3);
    lapis(0.55, '#ffd21f', false, 2.1);
    lapis(0.3, '#fff6c8', false, 3.0);
    tex.needsUpdate = true;
  });
  if (kuat <= 0.01) return null;
  const sudut = Math.atan2(kamera[0] - mulut[0], kamera[2] - mulut[2]);
  const W = panjang;
  const H = (W * CH) / CW;
  return (
    <group position={mulut} rotation={[0, sudut, 0]}>
      <group scale={[kiri ? -1 : 1, 1, 1]}>
        <group rotation={[0, 0, naik]}>
          <mesh position={[W / 2 + geser, H / 2 - (H * (CH - Y0)) / CH, dz]} renderOrder={5}>
            <planeGeometry args={[W, H]} />
            <meshBasicMaterial map={tex} transparent depthWrite={false} toneMapped={false} color={new THREE.Color(1.15, 1.15, 1.15)} />
          </mesh>
        </group>
      </group>
    </group>
  );
};
