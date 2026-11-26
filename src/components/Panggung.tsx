import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {useTata, warna} from '../theme';
import {EfekSuara} from './Efek';

const urutanWarna = [warna.kuning, warna.biru, warna.merah];

// Transisi: tiga pita warna menyapu layar bergantian (lebih dinamis dari satu warna).
const SapuanPita: React.FC<{nomor: number}> = ({nomor}) => {
  const frame = useCurrentFrame();
  if (frame > 20) return null;
  const pita = [0, 1, 2].map((i) => urutanWarna[(nomor + i) % urutanWarna.length]);
  return (
    <AbsoluteFill style={{overflow: 'hidden', pointerEvents: 'none'}}>
      {pita.map((c, i) => {
        const x = interpolate(frame, [i * 2, 12 + i * 2], [0, 135], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.in(Easing.cubic),
        });
        return (
          <AbsoluteFill
            key={i}
            style={{
              background: c,
              width: '140%',
              left: '-20%',
              transform: `translateX(${x}%) skewX(-14deg)`,
              zIndex: 3 - i,
              boxShadow: i === 0 ? 'none' : `-30px 0 0 rgba(29,27,58,0.12)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// Wadah setiap adegan: lampu sorot berwarna, zoom pelan, dan transisi saat ganti adegan.
export const Panggung: React.FC<{
  nomor: number;
  children: React.ReactNode;
  rata?: 'center' | 'flex-start';
}> = ({nomor, children, rata = 'center'}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const {vertikal, u} = useTata();
  const zoom = interpolate(frame, [0, Math.max(1, durationInFrames)], [1, 1.05]);
  const masuk = interpolate(frame, [4, 16], [1.08, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const keluar = interpolate(frame, [durationInFrames - 5, durationInFrames], [1, 0.96], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const aksen = urutanWarna[nomor % urutanWarna.length];
  return (
    <AbsoluteFill>
      {/* lampu sorot lembut di belakang isi, warnanya berganti tiap adegan */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% ${vertikal ? 40 : 45}%, ${aksen}40 0%, ${aksen}14 30%, transparent 58%)`,
        }}
      />
      <AbsoluteFill
        style={{
          transform: `scale(${zoom * keluar * (nomor > 0 ? masuk : 1)})`,
          justifyContent: rata,
          alignItems: 'center',
          padding: vertikal
            ? `${200 * u}px ${70 * u}px ${520 * u}px`
            : `${80 * u}px ${150 * u}px ${210 * u}px`,
          gap: 40 * u,
        }}
      >
        {children}
      </AbsoluteFill>
      {nomor > 0 ? <SapuanPita nomor={nomor} /> : null}
      {nomor > 0 ? <EfekSuara jenis="whoosh" volume={0.22} /> : null}
    </AbsoluteFill>
  );
};
