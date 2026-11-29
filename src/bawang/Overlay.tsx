// Lapisan 2D di atas 3D: subtitle, teks pop-up, transisi, tekstur kertas, grain, vignette
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import '@fontsource/montserrat/800.css';
import '@fontsource/montserrat/900.css';
import {buatSubtitle, clamp, fase, keluarBack, type Potongan} from './waktu';

const FONT = "'Montserrat', sans-serif";

// ---------- Subtitle 1-3 kata, ~70% dari atas ----------
export const Subtitle: React.FC<{t: number; data?: Potongan[]}> = ({t, data}) => {
  const potongan = data ?? buatSubtitle();
  const aktif = potongan.find((p) => t >= p.mulai && t < p.akhir);
  if (!aktif) return null;
  const masuk = keluarBack(fase(t, aktif.mulai, aktif.mulai + 0.14));
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          top: '70%',
          left: 60,
          right: 60,
          transform: `translateY(-50%) scale(${0.82 + masuk * 0.18})`,
          textAlign: 'center',
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 92,
          lineHeight: 1.08,
          letterSpacing: -1,
          textTransform: 'uppercase',
          color: 'white',
          WebkitTextStroke: '14px #111',
          paintOrder: 'stroke fill',
          textShadow: '0 8px 0 rgba(0,0,0,0.35)',
          opacity: clamp(masuk * 2),
        }}
      >
        {aktif.kata.map((k, i) => (
          <span key={i} style={{color: k.kunci ? '#FFD21F' : 'white'}}>
            {k.teks}
            {i < aktif.kata.length - 1 ? ' ' : ''}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ---------- Pop-up label (adegan 10) ----------
const Label: React.FC<{t: number; mulai: number; ikon: string[]; teks: string; top: number; warna: string; miring?: number}> = ({t, mulai, ikon, teks, top, warna, miring = -3}) => {
  if (t < mulai) return null;
  const p = keluarBack(fase(t, mulai, mulai + 0.35));
  const goyang = Math.sin((t - mulai) * 3) * 1.2;
  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        transform: `scale(${p}) rotate(${miring + goyang}deg)`,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          background: warna,
          border: '7px solid #111',
          borderRadius: 40,
          padding: '18px 38px 18px 22px',
          boxShadow: '0 12px 0 #111',
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 70,
          color: '#111',
        }}
      >
        {ikon.map((f) => (
          <Img key={f} src={staticFile(`ikon/${f}`)} style={{width: 104, height: 104}} />
        ))}
        {teks}
      </div>
    </div>
  );
};

export const PopUp: React.FC<{t: number}> = ({t}) => {
  if (t < 36 || t >= 41) return null;
  return (
    <AbsoluteFill>
      <Label t={t} mulai={37.4} ikon={['2744-fe0f.webp', '23f0.webp']} teks="30 menit di kulkas" top={120} warna="#BFE9FF" />
      <Label t={t} mulai={38.9} ikon={['1f52a.webp', '2728.webp']} teks="pisau tajam" top={1000} warna="#FFE36B" miring={3} />
    </AbsoluteFill>
  );
};

// ---------- Teks akhir ----------
export const Penutup: React.FC<{t: number}> = ({t}) => {
  if (t < 42.2) return null;
  const p = keluarBack(fase(t, 42.2, 42.7));
  const denyut = 1 + Math.sin((t - 42.2) * 5) * 0.025;
  return (
    <AbsoluteFill style={{alignItems: 'center'}}>
      <div style={{position: 'absolute', top: 210, transform: `scale(${p * denyut})`, textAlign: 'center'}}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 20,
            background: '#FF3B30',
            color: 'white',
            border: '8px solid #111',
            borderRadius: 60,
            padding: '22px 46px',
            boxShadow: '0 14px 0 #111',
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 74,
            lineHeight: 1.05,
          }}
        >
          <Img src={staticFile('ikon/1f9c5.webp')} style={{width: 110, height: 110}} />
          <span>
            Follow untuk
            <br />
            <span style={{color: '#FFE14A'}}>fakta seru</span> lainnya
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Transisi kilat putih / zoom ----------
export const Transisi: React.FC<{t: number}> = ({t}) => {
  const kilat = (a: number, b: number) => {
    if (t < a || t > b) return 0;
    const m = (a + b) / 2;
    return t < m ? (t - a) / (m - a) : 1 - (t - m) / (b - m);
  };
  const putih = Math.max(kilat(9.45, 9.95), kilat(20.35, 20.85), kilat(14.55, 14.8) * 0.6);
  // garis kecepatan saat zoom masuk bawang
  const zoom = t > 9.1 && t < 9.75 ? fase(t, 9.1, 9.7) : 0;
  // denyut merah alarm
  const merah = t > 25.4 && t < 28 ? (Math.sin(t * Math.PI * 2 * 3) > 0 ? 0.28 : 0.06) : 0;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {zoom > 0 && (
        <AbsoluteFill
          style={{
            background: `repeating-conic-gradient(from 0deg at 50% 52%, rgba(255,255,255,${0.32 * zoom}) 0deg 2deg, transparent 2deg 9deg)`,
            maskImage: 'radial-gradient(circle at 50% 52%, transparent 18%, black 60%)',
            WebkitMaskImage: 'radial-gradient(circle at 50% 52%, transparent 18%, black 60%)',
          }}
        />
      )}
      {merah > 0 && <AbsoluteFill style={{boxShadow: `inset 0 0 220px 60px rgba(255,30,30,${merah})`}} />}
      {putih > 0 && <AbsoluteFill style={{background: '#fffaf0', opacity: putih}} />}
    </AbsoluteFill>
  );
};

// ---------- Tekstur kertas + grain halus + vignette tipis ----------
export const Tekstur: React.FC<{frame: number}> = ({frame}) => {
  const seed = Math.floor(frame / 2) % 97;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {/* serat kertas (diam) */}
      <svg width="100%" height="100%" style={{position: 'absolute', inset: 0, opacity: 0.16, mixBlendMode: 'multiply'}}>
        <filter id="kertas">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.04" numOctaves={4} seed={7} />
          <feColorMatrix type="matrix" values="0 0 0 0 0.62  0 0 0 0 0.5  0 0 0 0 0.36  0 0 0 0.9 0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#kertas)" />
      </svg>
      {/* grain bergerak */}
      <svg width="100%" height="100%" style={{position: 'absolute', inset: 0, opacity: 0.12, mixBlendMode: 'overlay'}}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
      {/* vignette tipis + rona hangat */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(40,20,10,0.34) 100%)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(255,190,110,0.04), rgba(255,150,70,0.03))', mixBlendMode: 'soft-light'}} />
    </AbsoluteFill>
  );
};
