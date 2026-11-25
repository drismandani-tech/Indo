import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {useTata, warna} from '../theme';

const warnaSapuan = [warna.kuning, warna.biru, warna.merah];

// Wadah setiap adegan: zoom pelan (agar tidak terasa diam) + sapuan warna saat ganti adegan.
export const Panggung: React.FC<{
  nomor: number;
  children: React.ReactNode;
  rata?: 'center' | 'flex-start';
}> = ({nomor, children, rata = 'center'}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const {vertikal, u} = useTata();
  const zoom = interpolate(frame, [0, Math.max(1, durationInFrames)], [1, 1.05]);
  const sapuan = interpolate(frame, [0, 12], [0, 110], {
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.cubic),
  });
  const keluar = interpolate(frame, [durationInFrames - 5, durationInFrames], [1, 0.96], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          transform: `scale(${zoom * keluar})`,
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
      {nomor > 0 && sapuan < 110 ? (
        <AbsoluteFill
          style={{
            background: warnaSapuan[nomor % warnaSapuan.length],
            transform: `translateX(${sapuan}%) skewX(-12deg)`,
            transformOrigin: 'bottom',
            width: '130%',
            left: '-15%',
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};
