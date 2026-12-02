// Minimarket kartun (dibuat dari bentuk dasar + bahan toon + garis tepi).
// Papan nama memakai warna khas dan tulisan biasa (bukan logo asli).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Billboard} from '@react-three/drei';
import {Bentuk, Toon} from '../bawang/toon';
import {clamp, keluarBack, fase} from '../bawang/waktu';

// ---------- tekstur tulisan dari canvas ----------
const cacheTeks = new Map<string, THREE.CanvasTexture>();
export const teksturTeks = (
  kunci: string,
  w: number,
  h: number,
  gambar: (g: CanvasRenderingContext2D, w: number, h: number) => void,
) => {
  const ada = cacheTeks.get(kunci);
  if (ada) return ada;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  gambar(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  cacheTeks.set(kunci, t);
  return t;
};

const FONT = "900 {s}px 'Montserrat', 'Arial Black', sans-serif";
const font = (s: number) => FONT.replace('{s}', String(s));

export type Tema = 'biru' | 'merah';
export const WARNA: Record<Tema, {utama: string; aksen: string; aksen2: string; teks: string; nama: string}> = {
  biru: {utama: '#1d5fc4', aksen: '#ffd21f', aksen2: '#e3262b', teks: '#ffd21f', nama: 'INDOMARET'},
  merah: {utama: '#e2261c', aksen: '#ffd21f', aksen2: '#1d4fb8', teks: '#ffffff', nama: 'ALFAMART'},
};

const teksturPapan = (tema: Tema) =>
  teksturTeks('papan-' + tema, 1024, 160, (g, w, h) => {
    const c = WARNA[tema];
    g.fillStyle = c.utama;
    g.fillRect(0, 0, w, h);
    g.fillStyle = c.aksen;
    g.fillRect(0, h - 26, w, 14);
    g.fillStyle = c.aksen2;
    g.fillRect(0, h - 12, w, 12);
    g.font = font(104);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineWidth = 10;
    g.strokeStyle = 'rgba(0,0,0,0.35)';
    g.strokeText(c.nama, w / 2, h / 2 - 8);
    g.fillStyle = c.teks;
    g.fillText(c.nama, w / 2, h / 2 - 8);
  });

export const teksturSpanduk = (teks: string, latar: string, warnaTeks: string, sub?: string) =>
  teksturTeks('spanduk-' + teks + latar, 640, 400, (g, w, h) => {
    g.fillStyle = latar;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#111';
    g.lineWidth = 18;
    g.strokeRect(9, 9, w - 18, h - 18);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = warnaTeks;
    const baris = teks.split('\n');
    const s = baris.length > 1 ? 120 : 150;
    g.font = font(s);
    baris.forEach((b, i) => g.fillText(b, w / 2, h / 2 + (i - (baris.length - 1) / 2) * s * 1.02 - (sub ? 30 : 0)));
    if (sub) {
      g.font = font(54);
      g.fillText(sub, w / 2, h - 70);
    }
  });

// Papan tulisan yang selalu menghadap kamera (label di dunia 3D)
export const Label3D: React.FC<{teks: string; latar?: string; warna?: string; lebar?: number; skala?: number} & Omit<React.ComponentProps<'group'>, 'children'>> = ({
  teks,
  latar = '#ffffff',
  warna = '#111111',
  lebar = 2.4,
  skala = 1,
  ...rest
}) => {
  const tex = teksturTeks('label-' + teks + latar, 768, 220, (g, w, h) => {
    g.fillStyle = '#111';
    g.beginPath();
    g.roundRect(0, 0, w, h, 60);
    g.fill();
    g.fillStyle = latar;
    g.beginPath();
    g.roundRect(14, 14, w - 28, h - 28, 48);
    g.fill();
    g.fillStyle = warna;
    let uk = 120;
    g.font = font(uk);
    while (g.measureText(teks).width > w - 90 && uk > 30) {
      uk -= 4;
      g.font = font(uk);
    }
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(teks, w / 2, h / 2 + 6);
  });
  if (skala <= 0.001) return null;
  return (
    <group {...rest}>
      <Billboard>
        <mesh scale={skala}>
          <planeGeometry args={[lebar, (lebar * 220) / 768]} />
          <meshBasicMaterial map={tex} transparent toneMapped={false} fog={false} />
        </mesh>
      </Billboard>
    </group>
  );
};

// ---------- rak barang di dalam toko ----------
const WARNA_BARANG = ['#ff6b5a', '#ffd23f', '#4fc3f7', '#7bd389', '#ff9f1c', '#c38dff', '#ffffff'];
const Rak: React.FC<{x: number; z: number}> = ({x, z}) => (
  <group position={[x, 0, z]}>
    <Bentuk geo={<boxGeometry args={[2.2, 1.8, 0.5]} />} color="#e9edf2" position={[0, 0.9, 0]} garis={3} />
    {[0.45, 0.95, 1.45].map((y, r) =>
      Array.from({length: 6}).map((_, i) => (
        <Bentuk
          key={r + '-' + i}
          geo={<boxGeometry args={[0.28, 0.34, 0.2]} />}
          color={WARNA_BARANG[(i + r * 2) % WARNA_BARANG.length]}
          position={[-0.85 + i * 0.34, y, 0.2]}
          garis={2}
          castShadow={false}
        />
      )),
    )}
  </group>
);

export const TOKO = {lebar: 7.6, tinggi: 4.0, dalam: 7.0};

// Minimarket. Titik asal = tengah bawah sisi depan (kaca menghadap +z).
export const Toko: React.FC<
  {
    tema: Tema;
    tumbuh?: number; // 0..1 (pembangunan)
    nyala?: number; // 0..1 lampu malam
    spanduk?: {teks: string; sub?: string; muncul: number} | null;
    kacamata?: number; // 0..1 kacamata hitam "nyontek" di papan
    kedip?: number; // 0..1 papan berkedip terang (perang lampu)
    t: number;
  } & Omit<React.ComponentProps<'group'>, 'children'>
> = ({tema, tumbuh = 1, nyala = 0, spanduk, kacamata = 0, kedip = 0, t, ...rest}) => {
  const {lebar: W, tinggi: H, dalam: D} = TOKO;
  const c = WARNA[tema];
  const papan = useMemo(() => teksturPapan(tema), [tema]);
  const naik = clamp(tumbuh);
  const tinggiBadan = Math.max(0.02, naik) * H;
  const papanMuncul = keluarBack(clamp((naik - 0.85) / 0.15));
  const lampu = nyala;
  return (
    <group {...rest}>
      {/* lantai teras */}
      <Bentuk geo={<boxGeometry args={[W + 0.2, 0.18, D + 1.0]} />} color="#d9d4c8" position={[0, 0.09, -(D / 2) + 0.5]} garis={3} />
      {/* rangka bangunan saat dibangun */}
      {naik < 1 &&
        [-1, 1].flatMap((sx) =>
          [-1, 1].map((sz) => (
            <Bentuk key={sx + '' + sz} geo={<cylinderGeometry args={[0.07, 0.07, H + 0.6, 6]} />} color="#c98a3c" position={[(sx * W) / 2.05, (H + 0.6) / 2, -D / 2 + (sz * D) / 2.05]} garis={3} />
          )),
        )}
      <group position={[0, 0.18, 0]}>
        {/* badan toko: dinding belakang + samping + atap */}
        <group scale={[1, naik < 1 ? Math.max(0.02, naik) : 1, 1]}>
          <Bentuk geo={<boxGeometry args={[W, H, 0.2]} />} color="#f3f1ec" position={[0, H / 2, -D + 0.1]} />
          <Bentuk geo={<boxGeometry args={[0.2, H, D]} />} color="#f3f1ec" position={[-W / 2 + 0.1, H / 2, -D / 2]} />
          <Bentuk geo={<boxGeometry args={[0.2, H, D]} />} color="#f3f1ec" position={[W / 2 - 0.1, H / 2, -D / 2]} />
          <Bentuk geo={<boxGeometry args={[W + 0.1, 0.3, D + 0.1]} />} color="#e6e2da" position={[0, H + 0.15, -D / 2]} />
          {/* tiang depan & bawah kaca */}
          {[-W / 2 + 0.2, W / 2 - 0.2].map((x) => (
            <Bentuk key={x} geo={<boxGeometry args={[0.4, H, 0.4]} />} color="#f3f1ec" position={[x, H / 2, -0.2]} />
          ))}
          <Bentuk geo={<boxGeometry args={[W, 0.5, 0.3]} />} color={c.utama} position={[0, 0.25, -0.2]} />
        </group>
        {naik >= 0.98 && (
          <>
            {/* kaca depan */}
            <mesh position={[0, 0.5 + (H - 1.6) / 2, -0.25]}>
              <boxGeometry args={[W - 0.8, H - 1.6, 0.06]} />
              <meshToonMaterial color="#bfe3ff" transparent opacity={0.38} emissive="#fff4d6" emissiveIntensity={lampu * 0.5} />
            </mesh>
            {/* bingkai pintu kaca di tengah */}
            <Bentuk geo={<boxGeometry args={[1.8, 0.1, 0.12]} />} color="#9aa3ad" position={[0, 2.55, -0.2]} garis={3} />
            {[-0.9, 0, 0.9].map((x) => (
              <Bentuk key={x} geo={<boxGeometry args={[0.08, 2.1, 0.12]} />} color="#9aa3ad" position={[x, 1.5, -0.2]} garis={3} />
            ))}
            {/* lantai dalam + rak */}
            <Bentuk geo={<boxGeometry args={[W - 0.4, 0.04, D - 0.4]} />} color="#f6f6f6" position={[0, 0.02, -D / 2]} garis={0} tanpaGaris />
            <Rak x={-2.2} z={-2.4} />
            <Rak x={2.2} z={-2.4} />
            <Rak x={-2.2} z={-4.6} />
            <Rak x={2.2} z={-4.6} />
            {/* kasir */}
            <Bentuk geo={<boxGeometry args={[1.4, 1.0, 0.6]} />} color={c.utama} position={[-2.6, 0.5, -1.1]} garis={3} />
            {/* lampu dalam (malam lebih terang) */}
            <mesh position={[0, H - 0.05, -D / 2]} rotation={[Math.PI / 2, 0, 0]}>
              <planeGeometry args={[W - 1, D - 1]} />
              <meshBasicMaterial color="#fffbe8" transparent opacity={0.35 + lampu * 0.6} side={THREE.DoubleSide} />
            </mesh>
            {lampu > 0.01 && <pointLight position={[0, H - 0.6, -1.4]} intensity={lampu * 9} color="#fff6dc" distance={12} decay={1.4} />}
          </>
        )}
        {/* kanopi teras */}
        {naik >= 0.98 && <Bentuk geo={<boxGeometry args={[W + 0.2, 0.16, 1.7]} />} color={c.aksen2} position={[0, H - 0.45, 0.75]} garis={4} />}
        {/* papan nama */}
        {papanMuncul > 0.01 && (
          <group position={[0, H + 0.25, 0.2]} scale={[1, papanMuncul, 1]}>
            <Bentuk geo={<boxGeometry args={[W + 0.3, 1.2, 0.35]} />} color={c.utama} position={[0, 0.3, 0]} />
            <mesh position={[0, 0.3, 0.181]}>
              <planeGeometry args={[W + 0.2, 1.12]} />
              <meshBasicMaterial map={papan} toneMapped={false} color={new THREE.Color(1, 1, 1).multiplyScalar(0.92 + lampu * 0.25 + kedip * 0.5)} />
            </mesh>
            {/* kacamata hitam "nyontek" */}
            {kacamata > 0.01 && (
              <group position={[0, 0.95, 0.35]} scale={keluarBack(kacamata) * 1.0}>
                {[-1, 1].map((s) => (
                  <Bentuk key={s} geo={<cylinderGeometry args={[0.55, 0.55, 0.12, 24]} />} color="#151515" rotation={[Math.PI / 2, 0, 0]} position={[s * 0.68, 0, 0]} scale={[1, 1, 0.75]} bahan={{emissive: '#333', emissiveIntensity: 0.3}} />
                ))}
                <Bentuk geo={<boxGeometry args={[0.4, 0.1, 0.1]} />} color="#151515" position={[0, 0.12, 0]} />
              </group>
            )}
          </group>
        )}
        {/* spanduk promo di kaca */}
        {spanduk && t >= spanduk.muncul && (
          <group position={[tema === 'biru' ? -1.9 : 1.9, 1.9, 0.02]} scale={keluarBack(fase(t, spanduk.muncul, spanduk.muncul + 0.35))} rotation={[0, 0, Math.sin(t * 6) * 0.03]}>
            <mesh>
              <planeGeometry args={[2.4, 1.5]} />
              <meshBasicMaterial map={teksturSpanduk(spanduk.teks, tema === 'biru' ? '#ffd21f' : '#ffffff', tema === 'biru' ? '#d61f1f' : '#e2261c', spanduk.sub)} toneMapped={false} side={THREE.DoubleSide} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
};

// Bulatan cahaya / lampu jalan
export const LampuJalan: React.FC<{nyala: number} & Omit<React.ComponentProps<'group'>, 'children'>> = ({nyala, ...rest}) => (
  <group {...rest}>
    <Bentuk geo={<cylinderGeometry args={[0.07, 0.09, 4.6, 8]} />} color="#4a4f57" position={[0, 2.3, 0]} garis={3} />
    <Bentuk geo={<boxGeometry args={[0.1, 0.1, 1.0]} />} color="#4a4f57" position={[0, 4.55, 0.45]} garis={3} />
    <mesh position={[0, 4.42, 0.9]}>
      <sphereGeometry args={[0.2, 14, 10]} />
      <Toon color="#fff3c4" emissive="#ffd98a" emissiveIntensity={0.2 + nyala * 2} />
    </mesh>
    {nyala > 0.05 && <pointLight position={[0, 4.1, 0.9]} intensity={nyala * 5} color="#ffd59a" distance={9} decay={1.5} />}
  </group>
);

export const Billboarded = Billboard;
export {Toon};
