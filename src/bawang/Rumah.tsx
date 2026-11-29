// Rumah kampung dari potongan Fantasy Town Kit (Kenney, CC0)
import React from 'react';
import {Model} from './toon';

type Sisi = 'px' | 'nx' | 'pz' | 'nz';
const ROT: Record<Sisi, number> = {px: 0, nx: Math.PI, pz: -Math.PI / 2, nz: Math.PI / 2};

// Rumah lebar w x dalam d petak. pintu/jendela: daftar "sisi:indeks" yang diberi jendela/pintu.
export const Rumah: React.FC<{
  w: number;
  d: number;
  jendela?: string[];
  pintu?: string;
  warnaAtap?: string;
  warnaDinding?: string;
  tanpaAtap?: boolean;
  lewati?: string[]; // petak dinding yang dikosongkan
  arahAtap?: 'x' | 'z';
} & Omit<React.ComponentProps<'group'>, 'children'>> = ({w, d, jendela = [], pintu, warnaAtap, warnaDinding, tanpaAtap, lewati = [], arahAtap = 'x', ...rest}) => {
  const potong: React.ReactNode[] = [];
  const dinding = (sisi: Sisi, i: number, x: number, z: number) => {
    const kunci = `${sisi}:${i}`;
    if (lewati.includes(kunci)) return;
    const src = pintu === kunci ? 'town/wall-wood-door' : jendela.includes(kunci) ? 'town/wall-wood-window-shutters' : 'town/wall-wood';
    potong.push(
      <Model key={kunci} src={src} position={[x, 0, z]} rotation={[0, ROT[sisi], 0]} warna={warnaDinding ? {colormap: warnaDinding} : undefined} />,
    );
  };
  for (let i = 0; i < w; i++) {
    dinding('pz', i, i, d - 1);
    dinding('nz', i, i, 0);
  }
  for (let j = 0; j < d; j++) {
    dinding('px', j, w - 1, j);
    dinding('nx', j, 0, j);
  }
  if (!tanpaAtap) {
    if (arahAtap === 'x') {
      for (let i = 0; i < w; i++) potong.push(<Model key={'r' + i} src="town/roof-gable" position={[i, 1, (d - 1) / 2]} scale={[1, 1, d]} rotation={[0, 0, 0]} warna={warnaAtap ? {colormap: warnaAtap} : undefined} />);
    } else {
      for (let j = 0; j < d; j++) potong.push(<Model key={'r' + j} src="town/roof-gable" position={[(w - 1) / 2, 1, j]} scale={[w, 1, 1]} rotation={[0, Math.PI / 2, 0]} warna={warnaAtap ? {colormap: warnaAtap} : undefined} />);
    }
  }
  return <group {...rest}>{potong}</group>;
};
