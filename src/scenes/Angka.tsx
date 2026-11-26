import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {EmojiGoyang, TeksPop} from '../components/Teks';
import {Panggung} from '../components/Panggung';
import {useTata, warna} from '../theme';
import {Confetti, EfekSuara, Sinar} from '../components/Efek';

// "Rp 20.000+" -> awalan "Rp ", nilai 20000, akhiran "+"
const urai = (s: string) => {
  const m = s.match(/^(\D*?)([\d.,]+)(.*)$/);
  if (!m) return null;
  const pakaiKoma = /,\d{1,2}$/.test(m[2]);
  const angka = Number(m[2].replace(/\./g, '').replace(',', '.'));
  if (Number.isNaN(angka)) return null;
  return {awalan: m[1], angka, akhiran: m[3], desimal: pakaiKoma ? 1 : 0};
};

const format = (n: number, desimal: number) =>
  n.toLocaleString('id-ID', {minimumFractionDigits: desimal, maximumFractionDigits: desimal});

export const Angka: React.FC<{nomor: number; angka: string; label?: string; emoji?: string}> = ({
  nomor,
  angka,
  label,
  emoji,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {vertikal, u} = useTata();
  const data = urai(angka);
  const jalan = interpolate(frame, [6, 6 + fps * 1.2], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const pop = spring({frame: frame - 4, fps, config: {damping: 9}});
  const teks = data ? `${data.awalan}${format(data.angka * jalan, data.desimal)}${data.akhiran}` : angka;
  return (
    <Panggung nomor={nomor}>
      {emoji ? <EmojiGoyang emoji={emoji} ukuran={(vertikal ? 190 : 170) * u} kilau /> : null}
      <div style={{position: 'relative'}}>
      <Sinar ukuran={(vertikal ? 900 : 760) * u} tunda={4} />
      <div
        style={{
          position: 'relative',
          fontSize: (vertikal ? 190 : 230) * u,
          fontWeight: 800,
          color: warna.biru,
          lineHeight: 1,
          transform: `scale(${pop})`,
          textShadow: `${10 * u}px ${10 * u}px 0 ${warna.kuning}`,
          fontVariantNumeric: 'tabular-nums',
          whiteSpace: 'nowrap',
        }}
      >
        {teks}
      </div>
      </div>
      <EfekSuara jenis="ding" pada={6 + fps * 1.2} volume={0.3} />
      <Confetti mulai={6 + fps * 1.2} jumlah={30} seed={angka} asalY={0.4} />
      {label ? <TeksPop teks={label} ukuran={(vertikal ? 64 : 66) * u} tunda={14} /> : null}
    </Panggung>
  );
};
