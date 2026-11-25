import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Muncul, TeksPop} from '../components/Teks';
import {Panggung} from '../components/Panggung';
import {Kartu} from '../components/Latar';
import {useTata, warna} from '../theme';

const Tombol: React.FC<{teks: string; ikon: string; latar: string; tunda: number}> = ({teks, ikon, latar, tunda}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {u} = useTata();
  const s = spring({frame: frame - tunda, fps, config: {damping: 8}});
  const klik = spring({frame: frame - tunda - 22, fps, config: {damping: 10}});
  const tekan = 1 - Math.sin(Math.min(1, klik) * Math.PI) * 0.12;
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 16 * u,
        background: klik > 0.5 ? warna.tinta : latar,
        color: warna.putih,
        fontSize: 52 * u,
        fontWeight: 800,
        padding: `${20 * u}px ${44 * u}px`,
        borderRadius: 999,
        border: `${5 * u}px solid ${warna.tinta}`,
        boxShadow: `${8 * u}px ${10 * u}px 0 ${warna.tinta}`,
        transform: `scale(${s * tekan})`,
      }}
    >
      <span>{ikon}</span>
      <span>{klik > 0.5 ? `${teks} ✓` : teks}</span>
    </div>
  );
};

export const Penutup: React.FC<{nomor: number; teks?: string; tanya?: string}> = ({nomor, teks, tanya}) => {
  const {vertikal, u} = useTata();
  return (
    <Panggung nomor={nomor}>
      <TeksPop teks={teks ?? 'Kalau bermanfaat, *subscribe* ya!'} ukuran={(vertikal ? 80 : 88) * u} />
      <div style={{display: 'flex', gap: 40 * u, flexDirection: vertikal ? 'column' : 'row', alignItems: 'center'}}>
        <Tombol teks="Like" ikon="👍" latar={warna.biru} tunda={12} />
        <Tombol teks="Subscribe" ikon="🔔" latar={warna.merah} tunda={20} />
      </div>
      {tanya ? (
        <Muncul tunda={40} dari="bawah">
          <Kartu aksen={warna.kuning} style={{padding: `${22 * u}px ${36 * u}px`, display: 'flex', alignItems: 'center', gap: 20 * u}}>
            <span style={{fontSize: 56 * u}}>💬</span>
            <span style={{fontSize: 44 * u, fontWeight: 800, color: warna.tinta}}>{tanya}</span>
          </Kartu>
        </Muncul>
      ) : null}
    </Panggung>
  );
};
