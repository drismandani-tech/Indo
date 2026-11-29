// Ilustrasi saraf mata (garis kuning bercahaya) + alarm merah di atas kepala
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Bentuk, Toon} from './toon';
import {teksturBulat} from './Efek';
import {clamp} from './waktu';

type V3 = [number, number, number];

// jalur saraf relatif terhadap pusat kepala Budi (wajah menghadap +z)
const JALUR: V3[][] = [
  [[-0.085, 0.0, 0.24], [-0.14, 0.09, 0.235], [-0.12, 0.2, 0.2], [-0.05, 0.28, 0.12]],
  [[-0.085, 0.0, 0.24], [-0.05, 0.1, 0.25], [0.0, 0.2, 0.22], [0.02, 0.29, 0.1]],
  [[-0.085, 0.0, 0.24], [-0.19, 0.04, 0.2], [-0.21, 0.16, 0.12], [-0.12, 0.27, 0.02]],
  [[0.085, 0.0, 0.24], [0.12, 0.11, 0.235], [0.09, 0.22, 0.19], [0.03, 0.29, 0.1]],
];

export const Saraf: React.FC<{t: number; muncul: number} & Omit<React.ComponentProps<'group'>, 'children'>> = ({t, muncul, ...rest}) => {
  const kurva = useMemo(() => JALUR.map((j) => new THREE.CatmullRomCurve3(j.map((p) => new THREE.Vector3(...p)))), []);
  const geo = useMemo(() => kurva.map((k) => new THREE.TubeGeometry(k, 40, 0.007, 6, false)), [kurva]);
  if (muncul <= 0) return null;
  const nyala = 0.6 + 0.4 * Math.sin(t * 9);
  return (
    <group {...rest}>
      {geo.map((g, i) => (
        <mesh key={i} geometry={g} scale={[1, 1, 1]}>
          <Toon color="#ffe14a" emissive="#ffd000" emissiveIntensity={0.6 + 0.4 * nyala} transparent opacity={clamp(muncul * 1.5)} />
        </mesh>
      ))}
      {/* sinyal listrik berjalan di sepanjang saraf */}
      {kurva.map((k, i) =>
        [0, 0.5].map((o) => {
          const p = (t * 1.4 + o + i * 0.21) % 1;
          if (p > muncul) return null;
          const v = k.getPointAt(p);
          return (
            <group key={`${i}-${o}`} position={v}>
              <mesh>
                <sphereGeometry args={[0.014, 10, 8]} />
                <meshBasicMaterial color="#fffbe0" />
              </mesh>
              <sprite scale={[0.08, 0.08, 1]}>
                <spriteMaterial map={teksturBulat()} color="#ffe14a" transparent opacity={0.9} blending={THREE.AdditiveBlending} depthWrite={false} />
              </sprite>
            </group>
          );
        }),
      )}
      {/* titik otak kecil bercahaya di ujung saraf */}
      <sprite position={[-0.02, 0.29, 0.08]} scale={[0.16 * nyala, 0.16 * nyala, 1]}>
        <spriteMaterial map={teksturBulat()} color="#ffd84a" transparent opacity={0.8 * muncul} blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>
    </group>
  );
};

// Lampu alarm merah berkedip
export const Alarm: React.FC<{t: number; skala: number} & Omit<React.ComponentProps<'group'>, 'children'>> = ({t, skala, ...rest}) => {
  if (skala <= 0) return null;
  const kedip = Math.sin(t * Math.PI * 2 * 3) > 0 ? 1 : 0.25;
  const putar = t * 7;
  return (
    <group {...rest} scale={skala}>
      <Bentuk geo={<cylinderGeometry args={[0.11, 0.13, 0.05, 20]} />} color="#3a3a46" position={[0, 0, 0]} />
      <mesh position={[0, 0.03, 0]}>
        <sphereGeometry args={[0.095, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <Toon color="#ff2b2b" emissive="#ff1a1a" emissiveIntensity={0.3 + kedip * 0.9} />
      </mesh>
      <mesh position={[0, 0.06, 0.07]}>
        <sphereGeometry args={[0.02, 10, 8]} />
        <meshBasicMaterial color="#ffd6d6" />
      </mesh>
      {/* pancaran cahaya berputar */}
      <group position={[0, 0.07, 0]} rotation={[0, putar, 0]}>
        {[0, Math.PI].map((r) => (
          <mesh key={r} rotation={[0, r, Math.PI / 2]} position={[Math.cos(r) * 0.25, 0, -Math.sin(r) * 0.25]}>
            <coneGeometry args={[0.08, 0.4, 16, 1, true]} />
            <meshBasicMaterial color="#ff4040" transparent opacity={0.35 * kedip} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
        ))}
      </group>
      <sprite position={[0, 0.07, 0]} scale={[0.6 * kedip, 0.6 * kedip, 1]}>
        <spriteMaterial map={teksturBulat()} color="#ff3030" transparent opacity={0.7} blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>
      <pointLight position={[0, 0.1, 0.1]} color="#ff3030" intensity={kedip * 0.8} distance={1.2} />
    </group>
  );
};
