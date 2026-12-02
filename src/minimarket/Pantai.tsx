// Dunia pantai kartun untuk perumpamaan "dua penjual es krim" (Hukum Hotelling)
import React from 'react';
import {Bentuk, Model, Toon} from '../bawang/toon';
import {acak} from '../bawang/Efek';
import {fase, halus, halusSekali, lerp, keluarBack} from '../bawang/waktu';
import {Warga} from './Warga';
import {Toko} from './Toko';

export const POS_PANTAI: [number, number, number] = [400, 0, 0];

const Gerobak: React.FC<{warna: string; t: number} & Omit<React.ComponentProps<'group'>, 'children'>> = ({warna, t, ...rest}) => (
  <group {...rest}>
    <Bentuk geo={<boxGeometry args={[1.3, 0.8, 0.8]} />} color={warna} position={[0, 0.75, 0]} />
    <Bentuk geo={<boxGeometry args={[1.35, 0.1, 0.85]} />} color="#ffffff" position={[0, 1.2, 0]} />
    {[-1, 1].map((s) => (
      <Bentuk key={s} geo={<cylinderGeometry args={[0.25, 0.25, 0.1, 16]} />} color="#333" rotation={[Math.PI / 2, 0, 0]} position={[s * 0.4, 0.27, 0.44]} />
    ))}
    {/* payung */}
    <Bentuk geo={<cylinderGeometry args={[0.03, 0.03, 1.6, 6]} />} color="#eee" position={[0, 2.0, 0]} garis={3} />
    <Bentuk geo={<coneGeometry args={[1.1, 0.5, 8]} />} color={warna} position={[0, 2.9, 0]} bahan={{emissive: warna, emissiveIntensity: 0.1}} />
    {/* es krim raksasa di atas */}
    <group position={[0, 3.45 + Math.sin(t * 3) * 0.05, 0]}>
      <Bentuk geo={<coneGeometry args={[0.18, 0.45, 12]} />} color="#e0a96d" rotation={[Math.PI, 0, 0]} />
      <Bentuk geo={<sphereGeometry args={[0.2, 14, 10]} />} color="#ffc1d9" position={[0, 0.27, 0]} />
    </group>
  </group>
);

export const DuniaPantai: React.FC<{t: number}> = ({t}) => {
  // 35-40: gerobak geser dari ujung ke tengah. 40-44: berubah jadi minimarket mini.
  const geser = halusSekali(fase(t, 36.0, 39.4));
  const xA = lerp(-4.6, -1.1, geser);
  const xB = lerp(4.6, 1.1, geser);
  const ubah = fase(t, 40.3, 41.0);
  const gerobakSkala = 1 - halus(ubah);
  const tokoSkala = keluarBack(fase(t, 40.7, 41.3));
  return (
    <group position={POS_PANTAI}>
      {/* pasir & laut */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[80, 30]} />
        <Toon color="#f3dc9b" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, -25]}>
        <planeGeometry args={[200, 40]} />
        <Toon color="#3fb6d9" />
      </mesh>
      {/* ombak */}
      {Array.from({length: 8}).map((_, i) => (
        <Bentuk key={i} geo={<boxGeometry args={[6, 0.08, 0.3]} />} color="#ffffff" position={[-24 + i * 7 + Math.sin(t + i) * 0.6, 0.02, -5.4 + Math.sin(t * 1.5 + i) * 0.25]} garis={3} castShadow={false} />
      ))}
      {/* pohon kelapa */}
      <Model src="nature/tree_palmTall" scale={4.4} position={[-15, 0, 2]} />
      <Model src="nature/tree_palmBend" scale={4.4} position={[14, 0, 3]} rotation={[0, 2.4, 0]} />
      <Model src="nature/tree_palmDetailedTall" scale={4} position={[18, 0, -1]} />
      {/* gerobak es krim */}
      {gerobakSkala > 0.01 && (
        <>
          <Gerobak t={t} warna="#3d8bff" position={[xA, 0, 0]} scale={gerobakSkala * 1.2} />
          <Gerobak t={t + 1} warna="#ff4d4d" position={[xB, 0, 0]} scale={gerobakSkala * 1.2} />
        </>
      )}
      {tokoSkala > 0.01 && (
        <>
          <Toko t={t} tema="biru" position={[xA - 1.3, 0, 1.2]} scale={0.42 * tokoSkala} />
          <Toko t={t} tema="merah" position={[xB + 1.3, 0, 1.2]} scale={0.42 * tokoSkala} />
        </>
      )}
      {/* pengunjung pantai: tersebar, lalu berkumpul di tengah */}
      {Array.from({length: 22}).map((_, i) => {
        const x0 = (acak(i, 1) - 0.5) * 16;
        const z0 = 1.5 + acak(i, 2) * 7;
        const kumpul = halus(fase(t, 36.5 + acak(i, 3) * 1.5, 39.6 + acak(i, 3)));
        const x = lerp(x0, (acak(i, 4) - 0.5) * 7, kumpul * 0.85);
        const z = lerp(z0, 2.4 + acak(i, 5) * 3.5, kumpul * 0.6);
        const bergerak = kumpul > 0.02 && kumpul < 0.98 ? 1 : 0;
        return (
          <Warga
            key={i}
            t={t}
            fase={acak(i, 6) * 3}
            position={[x, 0, z]}
            rotation={[0, bergerak ? (x0 > 0 ? -Math.PI / 2 : Math.PI / 2) * 0.8 : 0, 0]}
            baju={['#ff6b5a', '#ffd23f', '#4fc3f7', '#7bd389', '#c38dff', '#ff9f1c'][i % 6]}
            celana={['#3b4a6b', '#2f6f5e', '#6b3b5a'][i % 3]}
            kerudung={i % 4 === 0 ? ['#f7a1c4', '#9ad0f5', '#ffe08a'][i % 3] : null}
            tinggi={0.95 + acak(i, 7) * 0.2}
            jalan={bergerak}
            lambai={t > 40.8 && i % 3 === 0 ? 1 : 0}
          />
        );
      })}
    </group>
  );
};
