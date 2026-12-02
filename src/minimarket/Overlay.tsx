// Lapisan 2D: teks dramatis, cap stempel, transisi, gelap/terang, penutup
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import '@fontsource/montserrat/800.css';
import '@fontsource/montserrat/900.css';
import {clamp, fase, keluarBack} from '../bawang/waktu';

const FONT = "'Montserrat', sans-serif";

type Pop = {mulai: number; akhir: number; teks: React.ReactNode; ikon?: string[]; warna: string; warnaTeks?: string; top: number; miring?: number; besar?: number; getar?: boolean};

const POP: Pop[] = [
  {mulai: 13.5, akhir: 15, teks: 'CUMA 1 TEMBOK!', ikon: ['1f631.webp'], warna: '#FF3B30', warnaTeks: '#fff', top: 230, miring: -4, getar: true},
  {mulai: 15.1, akhir: 17, teks: 'PERANG PROMO', ikon: ['2694-fe0f.webp', '1f525.webp'], warna: '#FFD21F', top: 200, miring: 3},
  {mulai: 23.7, akhir: 27, teks: 'SATU PEMILIK?!', ikon: ['1f92b.webp'], warna: '#FFFFFF', top: 240, miring: -3, getar: true},
  {mulai: 40.6, akhir: 44, teks: 'HUKUM HOTELLING', ikon: ['1f9f2.webp'], warna: '#BFE9FF', top: 200, miring: -3},
  {mulai: 46.4, akhir: 48, teks: 'SURVEI GRATIS!', ikon: ['1f60e.webp'], warna: '#FFD21F', top: 220, miring: 4},
  {mulai: 48.5, akhir: 52, teks: 'BANDINGKAN PROMO', ikon: ['1f9fe.webp', '1f4b8.webp'], warna: '#B6F5C8', top: 200, miring: -2},
  {mulai: 53.6, akhir: 56, teks: (<>PEMENANGNYA:<br /><span style={{color: '#FF3B30'}}>KAMU!</span></>), ikon: ['1f3c6.webp'], warna: '#FFD21F', top: 190, miring: -3, besar: 1.15},
];

const Pil: React.FC<{p: Pop; t: number}> = ({p, t}) => {
  if (t < p.mulai || t >= p.akhir) return null;
  const s = keluarBack(fase(t, p.mulai, p.mulai + 0.35));
  const keluar = clamp((p.akhir - t) / 0.18);
  const goyang = Math.sin((t - p.mulai) * 3) * 1.2 + (p.getar ? Math.sin(t * 60) * 1.4 : 0);
  return (
    <div style={{position: 'absolute', top: p.top, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${s * keluar * (p.besar ?? 1)}) rotate(${(p.miring ?? -3) + goyang}deg)`}}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          background: p.warna,
          border: '8px solid #111',
          borderRadius: 40,
          padding: '18px 40px 18px 24px',
          boxShadow: '0 14px 0 #111',
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 76,
          lineHeight: 1.05,
          color: p.warnaTeks ?? '#111',
          textAlign: 'center',
        }}
      >
        {p.ikon?.map((f) => <Img key={f} src={staticFile(`ikon/${f}`)} style={{width: 110, height: 110}} />)}
        <span>{p.teks}</span>
      </div>
    </div>
  );
};

// Cap stempel "PEMILIK BEDA" (adegan 8)
const Stempel: React.FC<{t: number}> = ({t}) => {
  if (t < 27.9 || t >= 30) return null;
  const p = fase(t, 27.9, 28.15);
  const s = 2.2 - 1.2 * p;
  return (
    <AbsoluteFill style={{alignItems: 'center'}}>
      <div style={{position: 'absolute', top: 260, transform: `scale(${s}) rotate(-10deg)`, opacity: p, textAlign: 'center'}}>
        <div style={{border: '14px solid #e01f1f', borderRadius: 26, padding: '14px 40px', color: '#e01f1f', fontFamily: FONT, fontWeight: 900, fontSize: 118, letterSpacing: 2, background: 'rgba(255,255,255,0.86)', boxShadow: '0 10px 0 rgba(0,0,0,0.35)'}}>
          PEMILIK BEDA
        </div>
      </div>
      <div style={{position: 'absolute', top: 500, opacity: clamp(fase(t, 28.4, 28.8)), display: 'flex', gap: 26, fontFamily: FONT, fontWeight: 800, fontSize: 40, color: '#111'}}>
        <span style={{background: '#cfe1ff', border: '6px solid #111', borderRadius: 24, padding: '10px 22px'}}>Grup Salim</span>
        <span style={{background: '#ffd0cc', border: '6px solid #111', borderRadius: 24, padding: '10px 22px'}}>Sumber Alfaria Trijaya</span>
      </div>
    </AbsoluteFill>
  );
};

// Penutup: BAGIAN 2 + follow
const Penutup: React.FC<{t: number}> = ({t}) => {
  if (t < 57.3) return null;
  const a = keluarBack(fase(t, 57.3, 57.8));
  const b = keluarBack(fase(t, 58.3, 58.8));
  const denyut = 1 + Math.sin((t - 58.3) * 5) * 0.03;
  return (
    <AbsoluteFill style={{alignItems: 'center'}}>
      <div style={{position: 'absolute', top: 210, transform: `scale(${a})`, fontFamily: FONT, fontWeight: 900, fontSize: 130, color: '#fff', WebkitTextStroke: '16px #111', paintOrder: 'stroke fill', textShadow: '0 10px 0 rgba(0,0,0,0.4)', letterSpacing: 2}}>
        BAGIAN 2...
      </div>
      {b > 0 && (
        <div style={{position: 'absolute', top: 420, transform: `scale(${b * denyut})`}}>
          <div style={{display: 'inline-flex', alignItems: 'center', gap: 18, background: '#FF3B30', color: 'white', border: '8px solid #111', borderRadius: 60, padding: '18px 42px', boxShadow: '0 14px 0 #111', fontFamily: FONT, fontWeight: 900, fontSize: 64}}>
            <Img src={staticFile('ikon/1f514.webp')} style={{width: 96, height: 96}} />
            <span>
              Follow biar
              <br />
              <span style={{color: '#FFE14A'}}>nggak ketinggalan</span>
            </span>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// Transisi kilat, suasana gelap saat berbisik, "jeda" saat stempel, senja
const Suasana: React.FC<{t: number}> = ({t}) => {
  const kilat = (a: number, b: number) => {
    if (t < a || t > b) return 0;
    const m = (a + b) / 2;
    return t < m ? (t - a) / (m - a) : 1 - (t - m) / (b - m);
  };
  const putih = Math.max(kilat(6.85, 7.2), kilat(34.85, 35.2), kilat(43.85, 44.2), kilat(40.2, 40.7) * 0.8, kilat(27.75, 27.95) * 0.7);
  const bisik = t >= 23 && t < 27 ? clamp(fase(t, 23, 23.8)) * (1 - clamp(fase(t, 26.7, 27))) : 0;
  const senja = t >= 56 ? clamp(fase(t, 56.5, 59.5)) : 0;
  const tegang = t >= 7 && t < 15 ? 0.5 : 0;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {tegang > 0 && <AbsoluteFill style={{boxShadow: `inset 0 0 260px 40px rgba(20,10,40,${tegang * 0.6})`}} />}
      {bisik > 0 && <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 42%, transparent 30%, rgba(15,10,30,${0.75 * bisik}) 85%)`}} />}
      {senja > 0 && <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 50%, rgba(40,20,60,${0.15 * senja}) 20%, rgba(15,8,30,${0.7 * senja}) 100%)`}} />}
      {putih > 0 && <AbsoluteFill style={{background: '#fffaf0', opacity: putih}} />}
    </AbsoluteFill>
  );
};

export const Lapisan: React.FC<{t: number}> = ({t}) => (
  <>
    <Suasana t={t} />
    <AbsoluteFill>
      {POP.map((p, i) => (
        <Pil key={i} p={p} t={t} />
      ))}
    </AbsoluteFill>
    <Stempel t={t} />
    <Penutup t={t} />
  </>
);
