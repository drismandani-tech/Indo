import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {warna} from '../theme';
import {Ikon, Kilau, Sinar} from './Efek';

// Pecah teks menjadi kata. Kata di antara *bintang* diberi stabilo kuning.
export const pecahKata = (teks: string) => {
  const hasil: {kata: string; tebal: boolean}[] = [];
  let tebal = false;
  for (const potong of teks.split(/\s+/).filter(Boolean)) {
    const bintang = (potong.match(/\*/g) ?? []).length;
    const kata = potong.replace(/\*/g, '');
    if (kata) hasil.push({kata, tebal: tebal || bintang > 0});
    if (bintang % 2 === 1) tebal = !tebal;
  }
  return hasil;
};

export const bersihkan = (teks: string) => teks.replace(/\*/g, '');

// Teks yang muncul kata demi kata dengan efek "pop".
export const TeksPop: React.FC<{
  teks: string;
  ukuran: number;
  tunda?: number; // frame
  jeda?: number; // frame antar kata
  warnaTeks?: string;
  warnaStabilo?: string;
  rata?: 'center' | 'left';
}> = ({
  teks,
  ukuran,
  tunda = 0,
  jeda = 3,
  warnaTeks = warna.tinta,
  warnaStabilo = warna.kuning,
  rata = 'center',
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const kata = pecahKata(teks);
  return (
    <div
      style={{
        fontSize: ukuran,
        fontWeight: 800,
        lineHeight: 1.18,
        color: warnaTeks,
        textAlign: rata,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: rata === 'center' ? 'center' : 'flex-start',
        gap: `${ukuran * 0.12}px ${ukuran * 0.26}px`,
      }}
    >
      {kata.map((k, i) => {
        const s = spring({
          frame: frame - tunda - i * jeda,
          fps,
          config: {damping: 12, stiffness: 180, mass: 0.6},
        });
        const stabilo = interpolate(
          frame - tunda - i * jeda - 6,
          [0, 8],
          [0, 1],
          {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
        );
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              position: 'relative',
              transform: `translateY(${(1 - s) * ukuran * 0.5}px) scale(${0.6 + s * 0.4})`,
              opacity: Math.min(1, s * 1.5),
            }}
          >
            {k.tebal ? (
              <span
                style={{
                  position: 'absolute',
                  left: -ukuran * 0.08,
                  right: -ukuran * 0.08,
                  bottom: ukuran * 0.08,
                  height: ukuran * 0.42,
                  background: warnaStabilo,
                  borderRadius: ukuran * 0.1,
                  transform: `scaleX(${stabilo}) rotate(-1.5deg)`,
                  transformOrigin: 'left center',
                  zIndex: -1,
                }}
              />
            ) : null}
            <span style={{position: 'relative'}}>{k.kata}</span>
          </span>
        );
      })}
    </div>
  );
};

// Animasi masuk sederhana (memantul) untuk elemen apa saja.
export const Muncul: React.FC<{
  tunda?: number;
  dari?: 'bawah' | 'kiri' | 'kanan' | 'atas' | 'zoom';
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({tunda = 0, dari = 'zoom', children, style}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - tunda, fps, config: {damping: 13, mass: 0.7}});
  const jarak = (1 - s) * 220;
  const transform =
    dari === 'bawah'
      ? `translateY(${jarak}px)`
      : dari === 'atas'
        ? `translateY(${-jarak}px)`
        : dari === 'kiri'
          ? `translateX(${-jarak}px)`
          : dari === 'kanan'
            ? `translateX(${jarak}px)`
            : `scale(${s})`;
  return (
    <div style={{transform, opacity: Math.min(1, s * 1.4), ...style}}>
      {children}
    </div>
  );
};

// Ikon 3D yang memantul pelan terus-menerus agar layar tidak "diam".
// sinar = sunburst berputar di belakangnya, kilau = bintang-bintang kecil.
export const EmojiGoyang: React.FC<{
  emoji: string;
  ukuran: number;
  tunda?: number;
  sinar?: boolean;
  kilau?: boolean;
  warnaSinar?: string;
}> = ({emoji, ukuran, tunda = 0, sinar = false, kilau = false, warnaSinar}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - tunda, fps, config: {damping: 8, mass: 0.8}});
  const goyang = Math.sin((frame - tunda) / 9) * 5;
  const naik = Math.sin((frame - tunda) / 14) * ukuran * 0.04;
  return (
    <div style={{position: 'relative', width: ukuran, height: ukuran, flexShrink: 0}}>
      {sinar ? <Sinar ukuran={ukuran * 2.3} tunda={tunda} warnaSinar={warnaSinar} /> : null}
      <div style={{transform: `translateY(${naik}px) rotate(${goyang}deg) scale(${s})`}}>
        <Ikon emoji={emoji} ukuran={ukuran} />
      </div>
      {kilau ? <Kilau lebar={ukuran * 1.6} tinggi={ukuran * 1.4} tunda={tunda + 6} seed={emoji} /> : null}
    </div>
  );
};
