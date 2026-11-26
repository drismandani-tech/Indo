import React, {useMemo} from 'react';
import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Kata} from '../types';
import {useTata, warna} from '../theme';

type Halaman = {mulai: number; selesai: number; kata: Kata[]};

// Kelompokkan kata menjadi potongan pendek (3-5 kata) agar mudah dibaca.
const buatHalaman = (kata: Kata[], maks: number): Halaman[] => {
  const hasil: Halaman[] = [];
  let kini: Kata[] = [];
  const tutup = () => {
    if (kini.length === 0) return;
    hasil.push({mulai: kini[0].mulai, selesai: kini[kini.length - 1].selesai, kata: kini});
    kini = [];
  };
  kata.forEach((k, i) => {
    const sebelum = kata[i - 1];
    if (sebelum && k.mulai - sebelum.selesai > 0.6) tutup();
    kini.push(k);
    if (kini.length >= maks || /[.,!?;:]$/.test(k.teks)) tutup();
  });
  tutup();
  // Biarkan subtitle tetap tampil sampai potongan berikutnya mulai (maks 0.8 detik)
  hasil.forEach((h, i) => {
    const lanjut = hasil[i + 1];
    h.selesai = lanjut ? Math.min(lanjut.mulai, h.selesai + 0.8) : h.selesai + 0.8;
  });
  return hasil;
};

export const Subtitle: React.FC<{kata: Kata[]}> = ({kata}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {vertikal, u} = useTata();
  const halaman = useMemo(() => buatHalaman(kata, vertikal ? 3 : 5), [kata, vertikal]);
  const t = frame / fps;
  const aktif = halaman.find((h) => t >= h.mulai && t < h.selesai);
  if (!aktif) return null;
  const masuk = spring({frame: frame - aktif.mulai * fps, fps, config: {damping: 14, mass: 0.5}});
  const ukuran = (vertikal ? 78 : 62) * u;
  return (
    <AbsoluteFill
      style={{
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingBottom: vertikal ? 330 * u : 56 * u,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: `0 ${ukuran * 0.34}px`,
          maxWidth: vertikal ? '90%' : '80%',
          padding: `${14 * u}px ${30 * u}px`,
          background: 'rgba(29,27,58,0.88)',
          borderRadius: 24 * u,
          transform: `scale(${0.85 + masuk * 0.15})`,
          opacity: masuk,
        }}
      >
        {aktif.kata.map((k, i) => {
          const sedang = t >= k.mulai && t < Math.max(k.selesai, k.mulai + 0.15);
          const lewat = t >= k.selesai;
          return (
            <span
              key={i}
              style={{
                fontSize: ukuran,
                fontWeight: 800,
                color: sedang ? warna.kuning : lewat ? warna.putih : 'rgba(255,255,255,0.75)',
                display: 'inline-block',
                textTransform: 'uppercase',
                letterSpacing: 0.5,
              }}
            >
              {k.teks}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
