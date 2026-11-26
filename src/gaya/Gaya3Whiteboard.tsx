// GAYA 3 — Coretan spidol di papan tulis putih (digambar langsung di depan penonton).
import '@fontsource/caveat/700.css';
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, Easing} from 'remotion';
import {babak, dalam, Efek} from './bersama';

const HITAM = '#1F2937';
const MERAH = '#E11D48';
const BIRU = '#2563EB';
const HIJAU = '#16A34A';
const STABILO = 'rgba(253,224,71,0.75)';
const F = 'Caveat, cursive';

// Garis yang "digambar" pelan-pelan
const Garis: React.FC<{d: string; mulai: number; lama?: number; c?: string; w?: number; isi?: string}> = ({d, mulai, lama = 15, c = HITAM, w = 10, isi}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [mulai, mulai + lama], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad)});
  if (p <= 0) return null;
  return (
    <>
      {isi && p >= 1 ? <path d={d} fill={isi} stroke="none" opacity={0.9} /> : null}
      <path d={d} pathLength={1} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - p} />
    </>
  );
};

// Tulisan tangan yang muncul dari kiri ke kanan
const Tulis: React.FC<{teks: string; mulai: number; lama?: number; x?: number; y: number; ukuran?: number; c?: string; tengah?: boolean; stabilo?: boolean; r?: number}> = ({
  teks,
  mulai,
  lama = 20,
  x = 0,
  y,
  ukuran = 110,
  c = HITAM,
  tengah = true,
  stabilo = false,
  r = 0,
}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [mulai, mulai + lama], [0, 100], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (p <= 0) return null;
  return (
    <div style={{position: 'absolute', left: tengah ? 0 : x, right: tengah ? 0 : undefined, top: y, textAlign: tengah ? 'center' : 'left', transform: `rotate(${r}deg)`}}>
      <span
        style={{
          fontFamily: F,
          fontWeight: 700,
          fontSize: ukuran,
          color: c,
          lineHeight: 1,
          clipPath: `inset(-20% ${100 - p}% -20% -5%)`,
          display: 'inline-block',
          background: stabilo && p >= 100 ? `linear-gradient(transparent 55%, ${STABILO} 55%, ${STABILO} 90%, transparent 90%)` : 'none',
          padding: '0 10px',
        }}
      >
        {teks}
      </span>
    </div>
  );
};

// Spidol yang ikut bergerak saat menggambar
const Spidol: React.FC<{x: number; y: number}> = ({x, y}) => (
  <svg width="120" height="320" viewBox="0 0 120 320" style={{position: 'absolute', left: x - 10, top: y - 10, transform: 'rotate(-28deg)', transformOrigin: '10px 10px', filter: 'drop-shadow(10px 14px 6px rgba(0,0,0,0.25))'}}>
    <path d="M10 10 L 30 50 L 50 50 Z" fill={HITAM} />
    <rect x="18" y="50" width="44" height="40" fill="#9CA3AF" />
    <rect x="14" y="90" width="52" height="210" rx="10" fill={HITAM} />
    <rect x="14" y="140" width="52" height="50" fill="white" />
  </svg>
);

const Papan: React.FC = () => (
  <AbsoluteFill style={{background: '#FAFAF7'}}>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 30% 20%, rgba(255,255,255,1), rgba(230,230,225,0.6))'}} />
    <AbsoluteFill style={{backgroundImage: 'linear-gradient(rgba(0,0,0,0.035) 2px, transparent 2px), linear-gradient(90deg, rgba(0,0,0,0.035) 2px, transparent 2px)', backgroundSize: '90px 90px'}} />
  </AbsoluteFill>
);

const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
    {children}
  </svg>
);

// orang lidi
const orangLidi = (x: number, y: number, s = 1) =>
  `M${x} ${y} m-${22 * s} 0 a${22 * s} ${22 * s} 0 1 0 ${44 * s} 0 a${22 * s} ${22 * s} 0 1 0 -${44 * s} 0 M${x} ${y + 22 * s} L${x} ${y + 90 * s} M${x - 30 * s} ${y + 50 * s} L${x + 30 * s} ${y + 50 * s} M${x} ${y + 90 * s} L${x - 25 * s} ${y + 140 * s} M${x} ${y + 90 * s} L${x + 25 * s} ${y + 140 * s}`;

// toko coretan
const toko = (x: number, y: number) => `M${x} ${y + 120} L${x} ${y + 380} L${x + 360} ${y + 380} L${x + 360} ${y + 120} M${x - 20} ${y + 120} L${x + 380} ${y + 120} L${x + 340} ${y} L${x + 20} ${y} Z M${x + 40} ${y + 200} h120 v100 h-120 z M${x + 220} ${y + 200} h100 v180`;

const eskrim = (x: number, y: number) => `M${x} ${y} a60 60 0 1 1 120 0 a60 60 0 1 1 -120 0 M${x} ${y + 10} L${x + 60} ${y + 170} L${x + 120} ${y + 10} M${x + 20} ${y + 50} l70 50 M${x + 100} ${y + 50} l-70 50`;

export const Gaya3Whiteboard: React.FC = () => {
  const f = useCurrentFrame();
  // posisi spidol (kasar) mengikuti apa yang sedang digambar
  const spidol = (() => {
    const jalur: [number, number, number][] = [
      [0, 160, 330], [18, 900, 330], [24, 100, 760], [44, 470, 1150], [50, 600, 760], [70, 960, 1150], [86, 540, 1480], [110, 600, 1600],
      [120, 180, 500], [140, 900, 500], [150, 180, 900], [170, 900, 1050], [190, 540, 1400], [209, 600, 1450],
      [210, 100, 380], [228, 960, 380], [236, 140, 900], [250, 800, 900], [270, 300, 1250], [330, 760, 1250], [359, 700, 1300],
      [360, 120, 360], [380, 950, 360], [395, 300, 900], [430, 800, 700], [434, 800, 700],
      [435, 160, 360], [455, 920, 360], [470, 540, 900], [500, 540, 1250], [509, 600, 1300],
    ];
    let a = jalur[0];
    let b = jalur[jalur.length - 1];
    for (let i = 0; i < jalur.length - 1; i++) {
      if (f >= jalur[i][0] && f < jalur[i + 1][0]) {
        a = jalur[i];
        b = jalur[i + 1];
        break;
      }
    }
    const t = b[0] === a[0] ? 0 : (f - a[0]) / (b[0] - a[0]);
    const goyang = Math.sin(f * 1.7) * 8;
    return {x: a[1] + (b[1] - a[1]) * t + goyang, y: a[2] + (b[2] - a[2]) * t + Math.cos(f * 2.1) * 6};
  })();

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Papan />

      {dalam(f, babak.hook) && (
        <>
          <Tulis teks="Kenapa selalu" mulai={0} lama={10} y={250} ukuran={130} />
          <Tulis teks="SEBELAHAN?" mulai={10} lama={10} y={390} ukuran={170} c={MERAH} stabilo />
          <Svg>
            <Garis d={toko(90, 760)} mulai={24} lama={22} w={11} />
            <Garis d={toko(630, 760)} mulai={50} lama={22} w={11} />
            <Garis d="M60 1240 Q 540 1290 1020 1230" mulai={72} lama={12} c={HITAM} w={8} />
            <Garis d="M540 1500 m-430 0 a 430 200 0 1 0 860 0 a 430 200 0 1 0 -860 0" mulai={86} lama={24} c={MERAH} w={9} />
          </Svg>
          <Tulis teks="Indomaret" mulai={44} lama={8} x={110} y={1170} ukuran={74} c={BIRU} tengah={false} />
          <Tulis teks="Alfamart" mulai={70} lama={8} x={670} y={1170} ukuran={74} c={MERAH} tengah={false} />
          <Tulis teks="selalu dempetan!?" mulai={88} lama={18} y={1440} ukuran={100} />
          <Efek j="sret" at={0} v={0.3} />
          <Efek j="sret" at={24} v={0.3} />
          <Efek j="sret" at={50} v={0.3} />
          <Efek j="sret" at={86} v={0.3} />
        </>
      )}

      {dalam(f, babak.bukan) && (
        <>
          <Tulis teks="kebetulan?" mulai={babak.bukan.dari} lama={12} y={420} ukuran={150} />
          <Svg>
            <Garis d="M200 400 L 880 620 M880 400 L 200 620" mulai={babak.bukan.dari + 16} lama={10} c={MERAH} w={16} />
            {/* bohlam ide */}
            <Garis d="M540 1060 m-130 0 a130 130 0 1 1 260 0 c0 70 -60 100 -60 170 h-140 c0 -70 -60 -100 -60 -170 z M480 1250 h120 M490 1290 h100" mulai={babak.bukan.dari + 30} lama={22} w={11} isi="rgba(253,224,71,0.55)" />
            <Garis d="M540 850 v-60 M380 920 l-45 -40 M700 920 l45 -40 M330 1070 h-60 M750 1070 h60" mulai={babak.bukan.dari + 52} lama={8} c={HIJAU} w={10} />
          </Svg>
          <Tulis teks="STRATEGI!" mulai={babak.bukan.dari + 60} lama={14} y={1380} ukuran={190} c={HIJAU} stabilo />
          <Efek j="sret" at={babak.bukan.dari + 16} />
          <Efek j="ding" at={babak.bukan.dari + 60} v={0.3} />
        </>
      )}

      {dalam(f, babak.eskrim) && (() => {
        const lt = f - babak.eskrim.dari;
        const geser = interpolate(lt, [70, 120], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
        return (
          <>
            <Tulis teks="Ingat penjual es krim" mulai={babak.eskrim.dari} lama={16} y={330} ukuran={110} />
            <Svg>
              <Garis d="M40 1450 Q 180 1400 320 1450 T 600 1450 T 880 1450 T 1160 1450" mulai={babak.eskrim.dari + 20} lama={14} c={BIRU} w={10} />
              <g transform={`translate(${geser * 200} 0)`}>
                <Garis d={eskrim(110, 760)} mulai={babak.eskrim.dari + 26} lama={18} c={MERAH} w={10} />
              </g>
              <g transform={`translate(${-geser * 200} 0)`}>
                <Garis d={eskrim(850, 760)} mulai={babak.eskrim.dari + 40} lama={18} c={BIRU} w={10} />
              </g>
              {[440, 540, 640, 490, 590].map((x, i) => (
                <Garis key={i} d={orangLidi(x, 1120 + (i > 2 ? 60 : 0), 0.8)} mulai={babak.eskrim.dari + 56 + i * 3} lama={10} w={7} />
              ))}
              <Garis d="M150 1040 Q 300 1000 380 1080 l-30 -40 m30 40 l-50 5" mulai={babak.eskrim.dari + 120} lama={10} c={HITAM} w={8} />
              <Garis d="M930 1040 Q 780 1000 700 1080 l30 -40 m-30 40 l50 5" mulai={babak.eskrim.dari + 120} lama={10} c={HITAM} w={8} />
            </Svg>
            <Tulis teks="semua pindah ke tengah!" mulai={babak.eskrim.dari + 120} lama={18} y={1560} ukuran={100} c={MERAH} stabilo />
            <Efek j="sret" at={babak.eskrim.dari + 26} v={0.3} />
            <Efek j="sret" at={babak.eskrim.dari + 40} v={0.3} />
            <Efek j="whoosh" at={babak.eskrim.dari + 70} v={0.3} />
          </>
        );
      })()}

      {dalam(f, babak.ramai) && (
        <>
          <Tulis teks="Ramai = pembeli naik" mulai={babak.ramai.dari} lama={16} y={300} ukuran={112} />
          <Svg>
            <Garis d="M140 1400 L140 700 M140 1400 L 960 1400" mulai={babak.ramai.dari + 18} lama={10} w={9} />
            <Garis d="M180 1320 L 380 1200 L 560 1250 L 760 960 L 920 760 m-80 0 l80 0 l0 80" mulai={babak.ramai.dari + 30} lama={22} c={HIJAU} w={14} />
          </Svg>
          <Efek j="sret" at={babak.ramai.dari + 30} v={0.3} />
        </>
      )}

      {dalam(f, babak.untung) && (
        <>
          <Tulis teks="Yang untung?" mulai={babak.untung.dari} lama={12} y={300} ukuran={130} />
          <Svg>
            <Garis d="M540 900 m-230 0 a230 230 0 1 0 460 0 a230 230 0 1 0 -460 0" mulai={babak.untung.dari + 14} lama={16} w={12} isi="rgba(253,224,71,0.5)" />
            <Garis d="M450 840 v40 M630 840 v40 M420 960 Q 540 1080 660 960" mulai={babak.untung.dari + 30} lama={10} w={12} />
            <Garis d="M200 640 l20 40 l40 5 l-30 30 l10 42 l-40 -22 l-40 22 l10 -42 l-30 -30 l40 -5 z" mulai={babak.untung.dari + 40} lama={8} c={MERAH} w={7} />
            <Garis d="M860 640 l20 40 l40 5 l-30 30 l10 42 l-40 -22 l-40 22 l10 -42 l-30 -30 l40 -5 z" mulai={babak.untung.dari + 44} lama={8} c={BIRU} w={7} />
          </Svg>
          <Tulis teks="KAMU!" mulai={babak.untung.dari + 46} lama={8} y={1220} ukuran={190} c={MERAH} stabilo />
          <Tulis teks="promo makin banyak" mulai={babak.untung.dari + 54} lama={12} y={1440} ukuran={100} />
          <Efek j="ding" at={babak.untung.dari + 46} v={0.3} />
        </>
      )}

      <Spidol x={spidol.x} y={spidol.y} />
    </AbsoluteFill>
  );
};
