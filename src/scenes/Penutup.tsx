import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {Muncul, TeksPop} from '../components/Teks';
import {Panggung} from '../components/Panggung';
import {Kartu} from '../components/Latar';
import {Confetti, EfekSuara, Ikon} from '../components/Efek';
import {useTata, warna} from '../theme';

const KLIK_LIKE = 34;
const KLIK_SUB = 58;

const Tombol: React.FC<{teks: string; ikon: string; latar: string; tunda: number; klikPada: number}> = ({
  teks,
  ikon,
  latar,
  tunda,
  klikPada,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {u} = useTata();
  const s = spring({frame: frame - tunda, fps, config: {damping: 8}});
  const tekan = frame >= klikPada && frame < klikPada + 6 ? 0.9 : 1;
  const sudah = frame >= klikPada;
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 18 * u,
        background: sudah ? warna.tinta : latar,
        color: warna.putih,
        fontSize: 54 * u,
        fontWeight: 800,
        padding: `${16 * u}px ${44 * u}px ${16 * u}px ${26 * u}px`,
        borderRadius: 999,
        border: `${5 * u}px solid ${warna.tinta}`,
        boxShadow: `${8 * u}px ${10 * u}px 0 ${warna.tinta}`,
        transform: `scale(${s * tekan})`,
      }}
    >
      <Ikon emoji={sudah ? '✅' : ikon} ukuran={80 * u} />
      <span>{sudah && teks === 'Subscribe' ? 'Subscribed' : teks}</span>
    </div>
  );
};

// Tangan (ikon 3D) yang bergerak dan "menekan" tombol like lalu subscribe.
const Tangan: React.FC = () => {
  const frame = useCurrentFrame();
  const {vertikal, u} = useTata();
  // titik relatif terhadap tengah baris tombol
  const like = vertikal ? {x: 60, y: -40} : {x: -200, y: 30};
  const sub = vertikal ? {x: 60, y: 140} : {x: 220, y: 30};
  const awal = {x: 500, y: 420};
  const ease = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const, easing: Easing.inOut(Easing.cubic)};
  const x =
    frame < KLIK_LIKE
      ? interpolate(frame, [16, KLIK_LIKE - 2], [awal.x, like.x], ease)
      : interpolate(frame, [KLIK_LIKE + 4, KLIK_SUB - 2], [like.x, sub.x], ease);
  const y =
    frame < KLIK_LIKE
      ? interpolate(frame, [16, KLIK_LIKE - 2], [awal.y, like.y], ease)
      : interpolate(frame, [KLIK_LIKE + 4, KLIK_SUB - 2], [like.y, sub.y], ease);
  const tekan = (frame >= KLIK_LIKE && frame < KLIK_LIKE + 6) || (frame >= KLIK_SUB && frame < KLIK_SUB + 6) ? 0.85 : 1;
  const pergi = interpolate(frame, [KLIK_SUB + 14, KLIK_SUB + 26], [0, 600], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        transform: `translate(${(x + pergi) * u}px, ${(y + pergi * 0.4) * u}px) scale(${tekan})`,
        zIndex: 5,
      }}
    >
      <Ikon emoji="👆" ukuran={130 * u} />
    </div>
  );
};

export const Penutup: React.FC<{nomor: number; teks?: string; tanya?: string}> = ({nomor, teks, tanya}) => {
  const {vertikal, u} = useTata();
  return (
    <Panggung nomor={nomor}>
      <TeksPop teks={teks ?? 'Kalau bermanfaat, *subscribe* ya!'} ukuran={(vertikal ? 80 : 88) * u} />
      <div style={{position: 'relative', display: 'flex', gap: 50 * u, flexDirection: vertikal ? 'column' : 'row', alignItems: 'center'}}>
        <Tombol teks="Like" ikon="👍" latar={warna.biru} tunda={10} klikPada={KLIK_LIKE} />
        <Tombol teks="Subscribe" ikon="🔔" latar={warna.merah} tunda={16} klikPada={KLIK_SUB} />
        <Tangan />
      </div>
      {tanya ? (
        <Muncul tunda={KLIK_SUB + 12} dari="bawah">
          <Kartu aksen={warna.kuning} style={{padding: `${18 * u}px ${36 * u}px`, display: 'flex', alignItems: 'center', gap: 20 * u}}>
            <Ikon emoji="💬" ukuran={80 * u} />
            <span style={{fontSize: 46 * u, fontWeight: 800, color: warna.tinta}}>{tanya}</span>
          </Kartu>
        </Muncul>
      ) : null}
      <EfekSuara jenis="klik" pada={KLIK_LIKE} volume={0.5} />
      <EfekSuara jenis="klik" pada={KLIK_SUB} volume={0.5} />
      <EfekSuara jenis="ding" pada={KLIK_SUB + 2} volume={0.3} />
      <Confetti mulai={KLIK_SUB + 2} seed="penutup" asalY={0.55} />
    </Panggung>
  );
};
