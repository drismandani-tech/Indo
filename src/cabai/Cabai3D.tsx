// Cabai 3D tiap level. Paprika pakai model Kenney; cabai lain dibentuk dari kurva (tidak ada di Kenney).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Model} from './Model';

type Bentuk = {
  panjang: number;
  tebal: number;
  lengkung: number; // seberapa melengkung
  ujung: number; // 0 = runcing, 1 = tumpul
  benjol: number; // keriput / benjolan
  lentera?: boolean; // bentuk habanero
  ekor?: boolean; // ekor kalajengking (Carolina Reaper)
};

const BENTUK: Record<number, Bentuk> = {
  2: {panjang: 0.13, tebal: 0.028, lengkung: 0.15, ujung: 0.7, benjol: 0}, // jalapeño
  3: {panjang: 0.11, tebal: 0.011, lengkung: 0.3, ujung: 0.0, benjol: 0}, // rawit
  4: {panjang: 0.07, tebal: 0.034, lengkung: 0.05, ujung: 0.3, benjol: 0.25, lentera: true}, // habanero
  5: {panjang: 0.14, tebal: 0.022, lengkung: 0.25, ujung: 0.1, benjol: 0.35}, // ghost pepper
  6: {panjang: 0.08, tebal: 0.03, lengkung: 0.1, ujung: 0.0, benjol: 0.5, ekor: true}, // carolina reaper
  7: {panjang: 0.1, tebal: 0.03, lengkung: 0.35, ujung: 0.2, benjol: 0.6}, // pepper x
};

const buatGeometri = (b: Bentuk) => {
  const nU = 48;
  const nV = 24;
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= nU; i++) {
    const u = i / nU;
    // tulang punggung: melengkung di bidang XY, panjang di arah -Y
    const sx = Math.sin(u * Math.PI * 0.5) * b.lengkung * b.panjang * 1.6 + (b.ekor && u > 0.8 ? Math.pow((u - 0.8) / 0.2, 2) * 0.025 : 0);
    const sy = -u * b.panjang;
    let r: number;
    if (b.lentera) r = Math.sin(Math.min(1, u * 1.15) * Math.PI) * 0.9 + 0.1;
    else r = Math.pow(Math.sin(Math.min(1, u * 0.95 + 0.05) * Math.PI * 0.5 + 0.0), 0.6) * (1 - Math.pow(u, 2.2 - b.ujung)) + (u < 0.06 ? 0.2 : 0);
    if (b.ekor && u > 0.75) r *= Math.max(0.12, 1 - (u - 0.75) * 3.6);
    r = Math.max(0.02, r) * b.tebal;
    for (let j = 0; j <= nV; j++) {
      const v = (j / nV) * Math.PI * 2;
      const keriput = 1 + b.benjol * 0.18 * Math.sin(v * 4 + u * 9) * Math.sin(u * Math.PI) + b.benjol * 0.1 * Math.sin(u * 37 + v * 2);
      const rr = r * keriput;
      pos.push(sx + Math.cos(v) * rr, sy, Math.sin(v) * rr);
    }
  }
  for (let i = 0; i < nU; i++)
    for (let j = 0; j < nV; j++) {
      const a = i * (nV + 1) + j;
      const c = a + nV + 1;
      idx.push(a, c, a + 1, a + 1, c, c + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

export const Cabai3D: React.FC<{level: number; warna: string} & Omit<React.ComponentProps<'group'>, 'children'>> = ({level, warna, ...rest}) => {
  const geo = useMemo(() => (level === 1 ? null : buatGeometri(BENTUK[level])), [level]);
  if (level === 1) return <Model src="food/paprika" {...rest} scale={0.75} />;
  const b = BENTUK[level];
  return (
    <group {...rest}>
      {/* rebah di piring: sumbu panjang ke samping */}
      <group rotation={[0, 0, Math.PI / 2 - 0.15]} position={[-b.panjang * 0.5, b.tebal, 0]}>
        <mesh geometry={geo!} castShadow receiveShadow>
          <meshPhysicalMaterial color={warna} roughness={0.28} clearcoat={0.9} clearcoatRoughness={0.15} />
        </mesh>
        {/* kelopak & tangkai hijau */}
        <mesh position={[0, 0.004, 0]} castShadow>
          <cylinderGeometry args={[b.tebal * 0.75, b.tebal * 0.95, 0.012, 12]} />
          <meshStandardMaterial color="#3f7d22" roughness={0.6} />
        </mesh>
        <mesh position={[0.004, 0.022, 0]} rotation={[0, 0, -0.35]} castShadow>
          <cylinderGeometry args={[0.0035, 0.005, 0.035, 8]} />
          <meshStandardMaterial color="#4f8a2a" roughness={0.6} />
        </mesh>
      </group>
    </group>
  );
};

// Cabai kecil untuk renceng gantung
let _geoRenceng: THREE.BufferGeometry | null = null;
export const geoRenceng = () => (_geoRenceng ??= buatGeometri({panjang: 0.11, tebal: 0.013, lengkung: 0.2, ujung: 0, benjol: 0}));
