// Lembar katalog aset (hanya untuk memilih model, tidak masuk video)
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Model} from '../bawang/toon';

const DAFTAR: Record<string, string[]> = {
  kota: 'abcdefghijklmn'.split('').map((c) => `kota/building-${c}`),
  perumahan: 'abcdefghijklmnopqrstu'.split('').map((c) => `perumahan/building-type-${c}`),
  mobil: ['truck', 'truck-flat', 'delivery', 'delivery-flat', 'van', 'sedan', 'suv', 'taxi', 'garbage-truck', 'box', 'cone', 'police'].map((c) => `mobil/${c}`),
  detail: ['kota/detail-awning', 'kota/detail-awning-wide', 'kota/detail-overhang', 'kota/detail-overhang-wide', 'kota/detail-parasol-a', 'kota/detail-parasol-b', 'perumahan/tree-large', 'perumahan/tree-small', 'perumahan/planter', 'perumahan/fence-1x3', 'perumahan/path-long', 'perumahan/driveway-long'],
};

export const Katalog: React.FC<{grup: string}> = ({grup}) => {
  const items = DAFTAR[grup];
  const kol = 5;
  return (
    <AbsoluteFill style={{background: '#cfe2f2'}}>
      <ThreeCanvas width={1920} height={1440} camera={{position: [10, 18, 22], fov: 35}}>
        <ambientLight intensity={1.2} />
        <directionalLight position={[5, 10, 6]} intensity={2} />
        <group position={[-8, 0, -6]}>
          {items.map((s, i) => (
            <Model key={s} src={s} position={[(i % kol) * 4, 0, Math.floor(i / kol) * 4]} scale={grup === 'mobil' ? 1 : 1} />
          ))}
        </group>
      </ThreeCanvas>
      <div style={{position: 'absolute', bottom: 10, left: 10, fontSize: 28, fontFamily: 'monospace'}}>
        {items.map((s, i) => `${i}:${s.split('/')[1]}`).join('  ')}
      </div>
    </AbsoluteFill>
  );
};
