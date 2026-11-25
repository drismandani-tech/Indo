import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {useTata, warna} from '../theme';

// Latar krem dengan bentuk-bentuk yang melayang pelan + pola titik.
const bentuk = [
  {x: 0.08, y: 0.18, r: 0.16, c: warna.kuning, kec: 1},
  {x: 0.92, y: 0.2, r: 0.11, c: warna.biru, kec: 1.3},
  {x: 0.86, y: 0.86, r: 0.18, c: warna.merah, kec: 0.8},
  {x: 0.12, y: 0.9, r: 0.09, c: warna.biru, kec: 1.6},
  {x: 0.5, y: 0.04, r: 0.06, c: warna.merah, kec: 1.1},
];

export const Latar: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const {u} = useTata();
  return (
    <AbsoluteFill style={{background: warna.latar, overflow: 'hidden'}}>
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(${warna.tinta}14 ${3 * u}px, transparent ${3.5 * u}px)`,
          backgroundSize: `${44 * u}px ${44 * u}px`,
          backgroundPosition: `${(frame * 0.4) % (44 * u)}px ${(frame * 0.4) % (44 * u)}px`,
        }}
      />
      {bentuk.map((b, i) => {
        const r = b.r * Math.min(width, height);
        const dx = Math.sin((frame / 60) * b.kec + i) * 30 * u;
        const dy = Math.cos((frame / 70) * b.kec + i * 2) * 30 * u;
        const putar = interpolate(frame, [0, 600], [0, 40 * b.kec]);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: b.x * width - r + dx,
              top: b.y * height - r + dy,
              width: r * 2,
              height: r * 2,
              borderRadius: i % 2 === 0 ? '50%' : '28%',
              background: b.c,
              opacity: 0.22,
              transform: `rotate(${putar}deg)`,
            }}
          />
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
