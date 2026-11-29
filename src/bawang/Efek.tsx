// Efek kecil: langit, sinar matahari, asap, uap dingin, kilau, debu, partikel gas
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Bentuk, Toon} from './toon';

// angka acak yang selalu sama (supaya tiap render hasilnya identik)
export const acak = (i: number, s = 1) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const teksturGradasi = (warna: [number, string][], vertikal = true, w = 4, h = 256) => {
  const c = document.createElement('canvas');
  c.width = vertikal ? w : h;
  c.height = vertikal ? h : w;
  const g = c.getContext('2d')!;
  const gr = vertikal ? g.createLinearGradient(0, 0, 0, h) : g.createLinearGradient(0, 0, h, 0);
  warna.forEach(([p, col]) => gr.addColorStop(p, col));
  g.fillStyle = gr;
  g.fillRect(0, 0, c.width, c.height);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

// Langit sore: gradasi oranye-keemasan ke biru lembut
export const Langit: React.FC<{warna?: [number, string][]} & Omit<React.ComponentProps<'mesh'>, 'children'>> = ({warna, ...rest}) => {
  const tex = useMemo(
    () =>
      teksturGradasi(
        warna ?? [
          [0, '#2f6fd0'],
          [0.3, '#5d9ae6'],
          [0.44, '#9fcdf5'],
          [0.5, '#ffe2b0'],
          [0.53, '#ffc88a'],
          [0.6, '#9fc98a'],
          [1, '#6f9f5a'],
        ],
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  return (
    <mesh {...rest}>
      <sphereGeometry args={[120, 32, 24]} />
      <meshBasicMaterial map={tex} side={THREE.BackSide} fog={false} depthWrite={false} />
    </mesh>
  );
};

// Matahari (bulatan bercahaya)
export const Matahari: React.FC<Omit<React.ComponentProps<'group'>, 'children'>> = (props) => {
  const halo = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d')!;
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, 'rgba(255,240,200,1)');
    r.addColorStop(0.25, 'rgba(255,214,140,0.8)');
    r.addColorStop(1, 'rgba(255,170,90,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);
  return (
    <group {...props}>
      <sprite scale={[22, 22, 1]}>
        <spriteMaterial map={halo} fog={false} depthWrite={false} transparent blending={THREE.AdditiveBlending} />
      </sprite>
      <mesh>
        <circleGeometry args={[2.6, 32]} />
        <meshBasicMaterial color="#fff2c8" fog={false} />
      </mesh>
    </group>
  );
};

// Tekstur bulat lembut (untuk asap, uap, cahaya)
let _bulat: THREE.CanvasTexture | null = null;
export const teksturBulat = () => {
  if (_bulat) return _bulat;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(0.5, 'rgba(255,255,255,0.55)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  _bulat = new THREE.CanvasTexture(c);
  return _bulat;
};

// Sinar matahari masuk lewat jendela (bidang tembus pandang)
export const SinarMatahari: React.FC<{t: number; panjang?: number; lebar?: number; kuat?: number} & Omit<React.ComponentProps<'group'>, 'children'>> = ({
  t,
  panjang = 4,
  lebar = 1,
  kuat = 0.32,
  ...rest
}) => {
  const tex = useMemo(
    () =>
      teksturGradasi(
        [
          [0, 'rgba(255,214,150,0.95)'],
          [0.7, 'rgba(255,200,130,0.35)'],
          [1, 'rgba(255,190,120,0)'],
        ],
        true,
      ),
    [],
  );
  return (
    <group {...rest}>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[(i - 1) * lebar * 0.36, -panjang / 2, i * 0.02]}>
          <planeGeometry args={[lebar * (0.28 + acak(i, 4) * 0.2), panjang]} />
          <meshBasicMaterial
            map={tex}
            transparent
            opacity={kuat * (0.75 + 0.25 * Math.sin(t * 1.3 + i * 2))}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            side={THREE.DoubleSide}
            fog={false}
          />
        </mesh>
      ))}
    </group>
  );
};

// Asap tipis (dari tungku atau panci)
export const Asap: React.FC<{t: number; n?: number; tinggi?: number; warna?: string; skala?: number; opasitas?: number} & Omit<React.ComponentProps<'group'>, 'children'>> = ({
  t,
  n = 10,
  tinggi = 1.6,
  warna = '#f5ece0',
  skala = 1,
  opasitas = 0.38,
  ...rest
}) => (
  <group {...rest}>
    {Array.from({length: n}).map((_, i) => {
      const p = (t * 0.22 + i / n) % 1;
      const x = Math.sin(p * 5 + i) * 0.12 * (0.3 + p) * skala;
      const s = (0.12 + p * 0.38) * skala;
      return (
        <sprite key={i} position={[x, p * tinggi, Math.cos(p * 4 + i) * 0.06]} scale={[s, s, 1]}>
          <spriteMaterial map={teksturBulat()} color={warna} transparent opacity={opasitas * Math.sin(p * Math.PI)} depthWrite={false} />
        </sprite>
      );
    })}
  </group>
);

// Debu berkilau melayang di cahaya
export const Debu: React.FC<{t: number; n?: number; ukuran?: [number, number, number]} & Omit<React.ComponentProps<'group'>, 'children'>> = ({t, n = 40, ukuran = [3, 2, 2], ...rest}) => (
  <group {...rest}>
    {Array.from({length: n}).map((_, i) => {
      const x = (acak(i, 1) - 0.5) * ukuran[0] + Math.sin(t * 0.4 + i) * 0.08;
      const y = ((acak(i, 2) + t * 0.03 * (0.5 + acak(i, 5))) % 1) * ukuran[1];
      const z = (acak(i, 3) - 0.5) * ukuran[2];
      const s = 0.012 + acak(i, 4) * 0.02;
      return (
        <sprite key={i} position={[x, y, z]} scale={[s * 3, s * 3, 1]}>
          <spriteMaterial map={teksturBulat()} color="#ffe2a8" transparent opacity={0.7 * (0.5 + 0.5 * Math.sin(t * 2 + i))} blending={THREE.AdditiveBlending} depthWrite={false} />
        </sprite>
      );
    })}
  </group>
);

// Kilau bintang kecil (✦) 3D
export const Kilau: React.FC<{t: number; mulai: number; n?: number; sebar?: number; warna?: string; durasi?: number} & Omit<React.ComponentProps<'group'>, 'children'>> = ({
  t,
  mulai,
  n = 8,
  sebar = 1,
  warna = '#fff27a',
  durasi = 0.8,
  ...rest
}) => {
  if (t < mulai) return null;
  return (
    <group {...rest}>
      {Array.from({length: n}).map((_, i) => {
        const tt = t - mulai - acak(i, 9) * 0.6;
        if (tt < 0 || tt > durasi) return null;
        const p = tt / durasi;
        const s = Math.sin(p * Math.PI) * (0.08 + acak(i, 7) * 0.08) * sebar * 1.6;
        const a = acak(i, 1) * Math.PI * 2;
        const r = sebar * (0.3 + acak(i, 2) * 0.7) * (0.6 + p * 0.4);
        return (
          <group key={i} position={[Math.cos(a) * r, Math.sin(a) * r * 0.8, acak(i, 3) * 0.3]} rotation={[0, 0, p * 2 + i]} scale={s}>
            <Bentuk geo={<octahedronGeometry args={[1, 0]} />} color={warna} scale={[0.35, 1, 0.35]} garis={2} bahan={{emissive: warna, emissiveIntensity: 0.7}} castShadow={false} />
            <Bentuk geo={<octahedronGeometry args={[1, 0]} />} color={warna} scale={[1, 0.35, 0.35]} garis={2} bahan={{emissive: warna, emissiveIntensity: 0.7}} castShadow={false} />
          </group>
        );
      })}
    </group>
  );
};

// Uap dingin dari kulkas / mangkuk dingin
export const UapDingin: React.FC<{t: number; kuat: number; n?: number; arah?: number} & Omit<React.ComponentProps<'group'>, 'children'>> = ({t, kuat, n = 14, arah = 1, ...rest}) => {
  if (kuat <= 0) return null;
  return (
    <group {...rest}>
      {Array.from({length: n}).map((_, i) => {
        const p = (t * 0.35 + i / n) % 1;
        const s = (0.15 + p * 0.45) * (0.7 + acak(i, 2) * 0.6);
        return (
          <sprite
            key={i}
            position={[(acak(i, 1) - 0.5) * 0.4 + Math.sin(p * 3 + i) * 0.1, p * 0.55 * arah - 0.05, p * 0.5 + acak(i, 3) * 0.2]}
            scale={[s, s, 1]}
          >
            <spriteMaterial map={teksturBulat()} color="#d9f3ff" transparent opacity={0.55 * kuat * Math.sin(p * Math.PI)} depthWrite={false} />
          </sprite>
        );
      })}
    </group>
  );
};

// Gas iritan (bola hijau muda bercahaya). posisi tiap partikel ditentukan fungsi f(i)
export const PartikelGas: React.FC<{
  n: number;
  posisi: (i: number) => [number, number, number] | null;
  ukuran?: number;
  opasitas?: number;
}> = ({n, posisi, ukuran = 0.06, opasitas = 0.85}) => (
  <group>
    {Array.from({length: n}).map((_, i) => {
      const p = posisi(i);
      if (!p) return null;
      const s = ukuran * (0.7 + acak(i, 8) * 0.6);
      return (
        <group key={i} position={p}>
          <mesh>
            <sphereGeometry args={[s, 12, 10]} />
            <Toon color="#b6f27a" emissive="#9be35b" emissiveIntensity={0.45} transparent opacity={opasitas} />
          </mesh>
          <sprite scale={[s * 4.5, s * 4.5, 1]}>
            <spriteMaterial map={teksturBulat()} color="#c8ff8a" transparent opacity={0.35 * opasitas} blending={THREE.AdditiveBlending} depthWrite={false} />
          </sprite>
        </group>
      );
    })}
  </group>
);
