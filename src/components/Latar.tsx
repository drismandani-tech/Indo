import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Ikon} from './Efek';
import {useTata, warna} from '../theme';

// Latar krem dengan bentuk-bentuk yang melayang pelan + pola titik.
const bentuk = [
  {x: 0.08, y: 0.18, r: 0.16, c: warna.kuning, kec: 1},
  {x: 0.92, y: 0.2, r: 0.11, c: warna.biru, kec: 1.3},
  {x: 0.86, y: 0.86, r: 0.18, c: warna.merah, kec: 0.8},
  {x: 0.12, y: 0.9, r: 0.09, c: warna.biru, kec: 1.6},
  {x: 0.5, y: 0.04, r: 0.06, c: warna.merah, kec: 1.1},
];

// Posisi ikon dekor (relatif terhadap layar), diletakkan di pinggir agar tidak menutupi isi.
const posisiDekor = [
  {x: 0.06, y: 0.14},
  {x: 0.94, y: 0.12},
  {x: 0.05, y: 0.62},
  {x: 0.95, y: 0.58},
  {x: 0.2, y: 0.05},
  {x: 0.8, y: 0.9},
];

export const Latar: React.FC<{dekor?: string[]}> = ({dekor = []}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const {u, vertikal} = useTata();
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: `radial-gradient(ellipse at 50% 40%, #FFFDF7 0%, ${warna.latar} 55%, #FFE9C2 100%)`}}>
      {/* sinar lembut berputar sangat pelan di belakang semua */}
      <AbsoluteFill
        style={{
          background: `repeating-conic-gradient(from ${frame * 0.15}deg at 50% 42%, rgba(255,200,61,0.10) 0deg 9deg, transparent 9deg 18deg)`,
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(${warna.tinta}12 ${3 * u}px, transparent ${3.5 * u}px)`,
          backgroundSize: `${44 * u}px ${44 * u}px`,
          backgroundPosition: `${(frame * 0.4) % (44 * u)}px ${(frame * 0.4) % (44 * u)}px`,
        }}
      />
      {bentuk.map((b, i) => {
        const r = b.r * Math.min(width, height);
        const dx = Math.sin((frame / 60) * b.kec + i) * 30 * u;
        const dy = Math.cos((frame / 70) * b.kec + i * 2) * 30 * u;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: b.x * width - r + dx,
              top: b.y * height - r + dy,
              width: r * 2,
              height: r * 2,
              borderRadius: '50%',
              background: `radial-gradient(circle, ${b.c}55 0%, ${b.c}22 45%, transparent 70%)`,
            }}
          />
        );
      })}
      {dekor.slice(0, posisiDekor.length).map((e, i) => {
        const p = posisiDekor[i];
        const ukuran = (vertikal ? 120 : 105) * u;
        const dy = Math.sin(frame / 40 + i * 1.7) * 18 * u;
        const rot = Math.sin(frame / 55 + i) * 10 + (i % 2 ? 12 : -12);
        return (
          <div
            key={`d${i}`}
            style={{
              position: 'absolute',
              left: p.x * width - ukuran / 2,
              top: p.y * height - ukuran / 2 + dy,
              transform: `rotate(${rot}deg)`,
              opacity: 0.55,
            }}
          >
            <Ikon emoji={e} ukuran={ukuran} bayangan={false} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// Kotak putih dengan bayangan tebal ala "flat cartoon".
export const Kartu: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
  aksen?: string;
}> = ({children, style, aksen = warna.tinta}) => {
  const {u} = useTata();
  return (
    <div
      style={{
        background: warna.putih,
        border: `${5 * u}px solid ${warna.tinta}`,
        borderRadius: 36 * u,
        boxShadow: `${12 * u}px ${14 * u}px 0 ${aksen}`,
        padding: 40 * u,
        ...style,
      }}
    >
      {children}
    </div>
  );
};
