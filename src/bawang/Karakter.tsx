// Tokoh BUDI dan NENEK (dibuat dari bentuk dasar, bergaya kartun 3D bergaris tepi)
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Bentuk, Model, Toon} from './toon';

type V3 = [number, number, number];

// titik di permukaan kepala elips (supaya mata/alis menempel pas di wajah)
const permukaan = (x: number, y: number, a: number, b: number, c: number, maju = 0.004): V3 => {
  const k = 1 - (x / a) ** 2 - (y / b) ** 2;
  return [x, y, c * Math.sqrt(Math.max(0, k)) + maju];
};

// ---------- Lengan ----------
const Lengan: React.FC<{
  posisi: V3;
  rot: V3;
  panjang?: number;
  warna?: string;
  warnaTangan?: string;
  tebal?: number;
  lengan?: {warna: string; panjang: number};
  children?: React.ReactNode;
}> = ({posisi, rot, panjang = 0.36, warna = '#141414', warnaTangan = '#141414', tebal = 0.02, lengan, children}) => (
  <group position={posisi} rotation={rot}>
    {lengan && <Bentuk geo={<cylinderGeometry args={[0.06, 0.055, lengan.panjang, 14]} />} color={lengan.warna} position={[0, -lengan.panjang / 2, 0]} />}
    <Bentuk geo={<cylinderGeometry args={[tebal, tebal, panjang, 8]} />} color={warna} position={[0, -panjang / 2, 0]} garis={5.2} />
    <Bentuk geo={<sphereGeometry args={[tebal * 1.9, 14, 10]} />} color={warnaTangan} position={[0, -panjang, 0]} garis={5.8} />
    <group position={[0, -panjang - 0.02, 0]}>{children}</group>
  </group>
);

// ---------- Air mata (tetes / keran) ----------
const AirMata: React.FC<{t: number; level: number; sisi: 1 | -1; asal: V3}> = ({t, level, sisi, asal}) => {
  if (level <= 0) return null;
  const tetes: React.ReactNode[] = [];
  if (level < 1.5) {
    // tetes mengalir di pipi
    for (let i = 0; i < 3; i++) {
      const p = (t * 0.9 + i / 3) % 1;
      tetes.push(
        <mesh key={i} position={[asal[0] + sisi * 0.012, asal[1] - p * 0.2, asal[2] + 0.01]} scale={[1, 1.35, 1]}>
          <sphereGeometry args={[0.018 * Math.min(1, level), 10, 8]} />
          <Toon color="#7fd3ff" emissive="#5bc4ff" emissiveIntensity={0.35} />
        </mesh>,
      );
    }
  } else {
    // seperti keran: busur air memancar ke samping (lucu)
    const n = 22;
    const kuat = Math.min(1, level - 1.5) * 1.0 + 0.4;
    for (let i = 0; i < n; i++) {
      const p = ((t * 2.6 + i / n) % 1) * kuat;
      const x = asal[0] + sisi * p * 0.55;
      const y = asal[1] + p * 0.18 - p * p * 0.9;
      const z = asal[2] + p * 0.12;
      const s = 0.032 * (1 - p * 0.35);
      tetes.push(
        <mesh key={i} position={[x, y, z]}>
          <sphereGeometry args={[s, 10, 8]} />
          <Toon color="#8ad8ff" emissive="#62c7ff" emissiveIntensity={0.4} transparent opacity={0.92} />
        </mesh>,
      );
    }
    // pangkal aliran
    tetes.push(
      <Bentuk key="pangkal" geo={<sphereGeometry args={[0.03, 12, 10]} />} color="#8ad8ff" position={asal} garis={5.2} />,
    );
  }
  return <group>{tetes}</group>;
};

export type Ekspresi = 'biasa' | 'nangis' | 'lebay' | 'melongo' | 'senyum';

// ---------- BUDI ----------
export const Budi: React.FC<{
  t: number;
  ekspresi?: Ekspresi;
  airMata?: number; // 0 = tidak, 1 = tetes, 2 = keran
  pegang?: 'bawang' | 'pisau' | 'spatula' | null;
  lenganKanan?: V3;
  lenganKiri?: V3;
  tanya?: number; // 0..1 tanda tanya di atas kepala
  pegangKananBenda?: React.ReactNode;
} & Omit<React.ComponentProps<'group'>, 'children'>> = ({t, ekspresi = 'biasa', airMata = 0, pegang = null, lenganKanan, lenganKiri, tanya = 0, pegangKananBenda, ...rest}) => {
  const A = 0.25, B = 0.29, C = 0.235; // ukuran kepala (elips)
  const kepalaY = 1.0;
  const bob = Math.sin(t * Math.PI * 2 * 0.9) * 0.008;
  const isak = ekspresi === 'lebay' ? Math.sin(t * Math.PI * 2 * 5) * 0.012 : 0;
  const isakRot = ekspresi === 'lebay' ? Math.sin(t * Math.PI * 2 * 2.5) * 0.06 : 0;

  const mata = (sisi: 1 | -1) => {
    const p = permukaan(sisi * 0.085, 0.0, A, B, C);
    if (ekspresi === 'lebay' || ekspresi === 'nangis') {
      // mata terpejam rapat seperti tanda > <
      return (
        <group key={sisi} position={p} rotation={[0, sisi * 0.35, 0]}>
          {[1, -1].map((u) => (
            <mesh key={u} position={[sisi * 0.012, u * 0.012, 0]} rotation={[0, 0, u * sisi * 0.55]}>
              <boxGeometry args={[0.05, 0.013, 0.012]} />
              <Toon color="#111111" />
            </mesh>
          ))}
        </group>
      );
    }
    if (ekspresi === 'senyum') {
      return (
        <mesh key={sisi} position={[p[0], p[1] - 0.01, p[2]]} rotation={[0, sisi * 0.35, 0]}>
          <torusGeometry args={[0.028, 0.008, 6, 14, Math.PI]} />
          <Toon color="#111111" />
        </mesh>
      );
    }
    const besar = ekspresi === 'melongo' ? 0.032 : 0.024;
    return (
      <mesh key={sisi} position={p} scale={[1, 1.25, 0.5]}>
        <sphereGeometry args={[besar, 12, 10]} />
        <Toon color="#111111" />
      </mesh>
    );
  };

  const alis = (sisi: 1 | -1) => {
    const p = permukaan(sisi * 0.09, 0.075, A, B, C, 0.006);
    const miring = ekspresi === 'lebay' || ekspresi === 'nangis' ? sisi * -0.45 : ekspresi === 'melongo' ? sisi * 0.15 : sisi * 0.08;
    const naik = ekspresi === 'melongo' ? 0.02 : 0;
    return (
      <mesh key={'a' + sisi} position={[p[0], p[1] + naik, p[2]]} rotation={[0, sisi * 0.35, miring]}>
        <boxGeometry args={[0.085, 0.024, 0.015]} />
        <Toon color="#111111" />
      </mesh>
    );
  };

  const mulut = () => {
    const p = permukaan(0, -0.12, A, B, C, 0.0);
    if (ekspresi === 'lebay' || ekspresi === 'nangis') {
      const buka = ekspresi === 'lebay' ? 1 + Math.sin(t * 30) * 0.12 : 0.6;
      return (
        <group position={p}>
          <mesh scale={[1.25, 0.8 * buka, 0.3]}>
            <sphereGeometry args={[0.05, 16, 12]} />
            <Toon color="#5a1a1a" />
          </mesh>
          <mesh position={[0, -0.018 * buka, 0.008]} scale={[1, 0.45, 0.3]}>
            <sphereGeometry args={[0.032, 12, 10]} />
            <Toon color="#ff7b8a" />
          </mesh>
        </group>
      );
    }
    if (ekspresi === 'melongo') {
      return (
        <mesh position={p} scale={[0.8, 1.1, 0.3]}>
          <sphereGeometry args={[0.034, 14, 10]} />
          <Toon color="#5a1a1a" />
        </mesh>
      );
    }
    return (
      <mesh position={[p[0], p[1] + 0.02, p[2]]} rotation={[0, 0, Math.PI]}>
        <torusGeometry args={[0.05, 0.009, 6, 16, Math.PI]} />
        <Toon color="#111111" />
      </mesh>
    );
  };

  const benda =
    pegang === 'bawang' ? (
      <Model src="food/onion" scale={0.55} position={[0, -0.07, 0.02]} />
    ) : pegang === 'spatula' ? (
      <group rotation={[0.2, 0, 0]}>
        <Bentuk geo={<cylinderGeometry args={[0.012, 0.012, 0.3, 8]} />} color="#a86b3c" position={[0, -0.1, 0.05]} rotation={[1.2, 0, 0]} />
        <Bentuk geo={<boxGeometry args={[0.08, 0.005, 0.1]} />} color="#c9c9c9" position={[0, -0.16, 0.2]} rotation={[0.4, 0, 0]} />
      </group>
    ) : null;

  const lebay = ekspresi === 'lebay';
  return (
    <group {...rest}>
      <group position={[0, bob + isak, 0]}>
        {/* kaki tipis hitam + sepatu */}
        {[-1, 1].map((s) => (
          <group key={s}>
            <Bentuk geo={<cylinderGeometry args={[0.022, 0.022, 0.36, 8]} />} color="#141414" position={[s * 0.07, 0.19, 0]} garis={5.2} />
            <Bentuk geo={<sphereGeometry args={[0.05, 14, 10]} />} color="#141414" position={[s * 0.075, 0.02, 0.03]} scale={[1, 0.55, 1.5]} garis={5.8} />
          </group>
        ))}
        {/* celana pendek */}
        <Bentuk geo={<cylinderGeometry args={[0.15, 0.16, 0.1, 20]} />} color="#3a4a6b" position={[0, 0.38, 0]} />
        {/* sabuk + gesper */}
        <Bentuk geo={<cylinderGeometry args={[0.158, 0.158, 0.035, 22]} />} color="#5b3a22" position={[0, 0.445, 0]} garis={5.4} />
        <Bentuk geo={<boxGeometry args={[0.05, 0.035, 0.015]} />} color="#f1c24b" position={[0, 0.445, 0.158]} garis={5.2} />
        {/* kaos biru */}
        <Bentuk geo={<cylinderGeometry args={[0.13, 0.165, 0.32, 22]} />} color="#2f7fe0" position={[0, 0.62, 0]} />
        {/* gambar dasi kupu-kupu di kaos */}
        <group position={[0, 0.7, 0.152]} rotation={[-0.11, 0, 0]}>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.026, 0, 0]} rotation={[0, 0, s * Math.PI / 2]}>
              <coneGeometry args={[0.025, 0.05, 3]} />
              <Toon color="#ffd23f" />
            </mesh>
          ))}
          <mesh>
            <sphereGeometry args={[0.012, 10, 8]} />
            <Toon color="#e0a400" />
          </mesh>
        </group>
        {/* lengan tipis hitam */}
        <Lengan posisi={[-0.15, 0.74, 0]} rot={lenganKanan ?? (lebay ? [-2.3 + Math.sin(t * 6) * 0.12, 0, -0.5] : [-0.15, 0, -0.25])}>
          {pegang === 'spatula' ? null : benda}
          {pegangKananBenda}
        </Lengan>
        <Lengan posisi={[0.15, 0.74, 0]} rot={lenganKiri ?? (lebay ? [-2.3 + Math.cos(t * 6) * 0.12, 0, 0.5] : [-0.15, 0, 0.25])}>
          {pegang === 'spatula' ? benda : null}
        </Lengan>
        {/* leher */}
        <Bentuk geo={<cylinderGeometry args={[0.035, 0.035, 0.08, 10]} />} color="#f4f1ea" position={[0, 0.8, 0]} garis={5.2} />
        {/* kepala */}
        <group position={[0, kepalaY, 0]} rotation={[lebay ? -0.32 : 0, 0, isakRot]}>
          <mesh castShadow receiveShadow scale={[A, B, C]}>
            <sphereGeometry args={[1, 40, 28]} />
            <Toon color="#ffffff" emissive="#ffffff" emissiveIntensity={0.3} />
            <OutlineKepala />
          </mesh>
          {/* rambut helm */}
          <mesh castShadow scale={[A * 1.1, B * 1.12, C * 1.14]} rotation={[-0.5, 0, 0]}>
            <sphereGeometry args={[1, 40, 20, 0, Math.PI * 2, 0, 1.5]} />
            <Toon color="#161616" side={THREE.DoubleSide} />
            <OutlineKepala />
          </mesh>
          {mata(1)}
          {mata(-1)}
          {alis(1)}
          {alis(-1)}
          {mulut()}
          {/* pipi merah saat menangis */}
          {(ekspresi === 'lebay' || ekspresi === 'nangis' || ekspresi === 'senyum') &&
            [-1, 1].map((s) => (
              <mesh key={'p' + s} position={permukaan(s * 0.145, -0.06, A, B, C, -0.004)} scale={[1, 0.6, 0.3]}>
                <sphereGeometry args={[0.035, 12, 8]} />
                <Toon color="#ff9fa8" />
              </mesh>
            ))}
          <AirMata t={t} level={airMata} sisi={1} asal={permukaan(0.1, -0.03, A, B, C, 0.01)} />
          <AirMata t={t + 0.37} level={airMata} sisi={-1} asal={permukaan(-0.1, -0.03, A, B, C, 0.01)} />
          {tanya > 0 && <TandaTanya t={t} skala={tanya} position={[0.08, 0.5, 0]} />}
        </group>
      </group>
    </group>
  );
};

// garis tepi untuk kepala (pakai Outlines dengan sudut halus)
import {Outlines} from '@react-three/drei';
const OutlineKepala = () => <Outlines thickness={7.2} color="#1b130e" />;

// ---------- Tanda tanya 3D (dibuat dari torus + tabung + bola) ----------
export const TandaTanya: React.FC<{t: number; skala: number} & Omit<React.ComponentProps<'group'>, 'children'>> = ({t, skala, ...rest}) => (
  <group {...rest} scale={skala * 0.9} rotation={[0, Math.sin(t * 2.2) * 0.35, Math.sin(t * 3) * 0.08]}>
    <Bentuk geo={<torusGeometry args={[0.09, 0.03, 10, 24, Math.PI * 1.35]} />} color="#ffd23f" position={[0, 0.16, 0]} rotation={[0, 0, -0.75]} bahan={{emissive: '#ffb300', emissiveIntensity: 0.25}} />
    <Bentuk geo={<cylinderGeometry args={[0.03, 0.03, 0.08, 12]} />} color="#ffd23f" position={[0.0, 0.04, 0]} bahan={{emissive: '#ffb300', emissiveIntensity: 0.25}} />
    <Bentuk geo={<sphereGeometry args={[0.036, 14, 10]} />} color="#ffd23f" position={[0, -0.07, 0]} bahan={{emissive: '#ffb300', emissiveIntensity: 0.25}} />
  </group>
);

// ---------- Tekstur batik (kawung sederhana, dibuat dengan canvas) ----------
const useBatik = () =>
  useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d')!;
    g.fillStyle = '#6b3f1f';
    g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 4; y++)
      for (let x = 0; x < 4; x++) {
        const cx = x * 64 + 32, cy = y * 64 + 32;
        g.fillStyle = '#d9a65a';
        for (let k = 0; k < 4; k++) {
          g.save();
          g.translate(cx, cy);
          g.rotate((k * Math.PI) / 2 + Math.PI / 4);
          g.beginPath();
          g.ellipse(0, -15, 8, 14, 0, 0, Math.PI * 2);
          g.fill();
          g.restore();
        }
        g.fillStyle = '#3d2210';
        g.beginPath();
        g.arc(cx, cy, 5, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#f3dfb4';
        g.beginPath();
        g.arc(x * 64, y * 64, 3.5, 0, Math.PI * 2);
        g.fill();
      }
    const tx = new THREE.CanvasTexture(c);
    tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
    tx.repeat.set(3, 2);
    tx.colorSpace = THREE.SRGBColorSpace;
    return tx;
  }, []);

// ---------- NENEK ----------
export const Nenek: React.FC<{
  t: number;
  lenganKanan?: V3;
  lenganKiri?: V3;
  pegangKanan?: React.ReactNode;
  pegangKiri?: React.ReactNode;
  kepalaRot?: V3;
} & Omit<React.ComponentProps<'group'>, 'children'>> = ({t, lenganKanan, lenganKiri, pegangKanan, pegangKiri, kepalaRot, ...rest}) => {
  const batik = useBatik();
  const A = 0.2, B = 0.235, C = 0.19;
  const bob = Math.sin(t * Math.PI * 2 * 0.6) * 0.006;
  return (
    <group {...rest}>
      <group position={[0, bob, 0]}>
        {/* sandal */}
        {[-1, 1].map((s) => (
          <Bentuk key={s} geo={<sphereGeometry args={[0.055, 14, 10]} />} color="#6b4a2f" position={[s * 0.08, 0.02, 0.05]} scale={[1, 0.4, 1.6]} garis={5.4} />
        ))}
        {/* sarung batik */}
        <mesh castShadow receiveShadow position={[0, 0.39, 0]}>
          <cylinderGeometry args={[0.24, 0.27, 0.74, 28]} />
          <Toon color="#ffffff" map={batik} />
          <Outlines thickness={6.8} color="#1b130e" />
        </mesh>
        {/* kebaya hijau muda */}
        <Bentuk geo={<cylinderGeometry args={[0.17, 0.25, 0.42, 26]} />} color="#a8dc9c" position={[0, 0.94, 0]} />
        {/* bros / kancing */}
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[0, 1.07 - i * 0.1, 0.19 + i * 0.022]}>
            <sphereGeometry args={[0.016, 10, 8]} />
            <Toon color="#e8b84a" />
          </mesh>
        ))}
        {/* kerudung: bagian bahu (jatuh menutupi bahu) */}
        {/* dibuat lebar di leher supaya kebaya tidak menembus kerudung */}
        <Bentuk geo={<cylinderGeometry args={[0.13, 0.3, 0.27, 30, 1, false]} />} color="#e0bb80" position={[0, 1.205, 0]} />
        {/* lengan */}
        <Lengan posisi={[-0.2, 1.08, 0]} rot={lenganKanan ?? [-0.2, 0, -0.18]} panjang={0.42} warna="#f4efe4" warnaTangan="#f7f2e8" tebal={0.025} lengan={{warna: '#a8dc9c', panjang: 0.34}}>
          {pegangKanan}
        </Lengan>
        <Lengan posisi={[0.2, 1.08, 0]} rot={lenganKiri ?? [-0.2, 0, 0.18]} panjang={0.42} warna="#f4efe4" warnaTangan="#f7f2e8" tebal={0.025} lengan={{warna: '#a8dc9c', panjang: 0.34}}>
          {pegangKiri}
        </Lengan>
        {/* kepala */}
        <group position={[0, 1.42, 0]} rotation={kepalaRot ?? [0, 0, Math.sin(t * 1.3) * 0.03]}>
          {/* kerudung (lebih besar, sedikit ke belakang) */}
          <mesh castShadow receiveShadow position={[0, 0.01, -0.035]} scale={[A * 1.28, B * 1.22, C * 1.25]}>
            <sphereGeometry args={[1, 36, 26]} />
            <Toon color="#e0bb80" />
            <Outlines thickness={7.2} color="#1b130e" />
          </mesh>
          {/* wajah putih bulat */}
          <mesh castShadow receiveShadow position={[0, -0.01, 0.06]} scale={[A * 0.92, B * 0.88, C * 0.9]}>
            <sphereGeometry args={[1, 36, 26]} />
            <Toon color="#ffffff" emissive="#ffffff" emissiveIntensity={0.3} />
            <Outlines thickness={6.2} color="#1b130e" />
          </mesh>
          {/* mata tersenyum (lengkung ke atas) */}
          {[-1, 1].map((s) => {
            const p = permukaan(s * 0.065, 0.01, A * 0.92, B * 0.88, C * 0.9);
            return (
              <mesh key={s} position={[p[0], p[1], p[2] + 0.06]} rotation={[0, s * 0.3, 0]}>
                <torusGeometry args={[0.024, 0.0065, 6, 14, Math.PI]} />
                <Toon color="#111111" />
              </mesh>
            );
          })}
          {/* senyum kalem */}
          {(() => {
            const p = permukaan(0, -0.075, A * 0.92, B * 0.88, C * 0.9);
            return (
              <mesh position={[p[0], p[1] + 0.012, p[2] + 0.06]} rotation={[0, 0, Math.PI]}>
                <torusGeometry args={[0.04, 0.0075, 6, 16, Math.PI]} />
                <Toon color="#111111" />
              </mesh>
            );
          })()}
          {/* pipi merona */}
          {[-1, 1].map((s) => {
            const p = permukaan(s * 0.11, -0.04, A * 0.92, B * 0.88, C * 0.9, -0.003);
            return (
              <mesh key={'p' + s} position={[p[0], p[1], p[2] + 0.06]} scale={[1, 0.6, 0.3]}>
                <sphereGeometry args={[0.028, 12, 8]} />
                <Toon color="#ffb0b5" />
              </mesh>
            );
          })}
        </group>
      </group>
    </group>
  );
};
