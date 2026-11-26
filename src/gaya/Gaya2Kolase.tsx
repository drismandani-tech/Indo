// GAYA 2 — Kertas kolase ala stop-motion (potongan kertas, selotip, stempel).
import '@fontsource/anton/400.css';
import '@fontsource/caveat/700.css';
import '@fontsource/baloo-2/800.css';
import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, Easing} from 'remotion';
import {babak, dalam, Efek, IkonGaya} from './bersama';

const kertas = ['#FFF7E8', '#FDE68A', '#FCA5A5', '#93C5FD', '#86EFAC', '#F9A8D4'];
const tinta = '#2B2118';
const fontAcak = ['Anton, sans-serif', '"Baloo 2", sans-serif', 'Caveat, cursive'];

// Stop-motion: gambar hanya berganti tiap 3 frame (10 fps) supaya terasa "buatan tangan".
const useFrameStop = () => Math.floor(useCurrentFrame() / 3) * 3;
const goyang = (seed: string, f: number, kuat = 2) => (random(`${seed}-${Math.floor(f / 3)}`) - 0.5) * kuat;

// pinggiran sobek
const sobek = (seed: string) => {
  const titik: string[] = [];
  const n = 18;
  for (let i = 0; i <= n; i++) titik.push(`${(i / n) * 100}% ${random(`${seed}t${i}`) * 7}%`);
  for (let i = n; i >= 0; i--) titik.push(`${(i / n) * 100}% ${93 + random(`${seed}b${i}`) * 7}%`);
  return `polygon(${titik.join(',')})`;
};

const Latar: React.FC = () => (
  <AbsoluteFill style={{background: '#C8A27A'}}>
    <svg width="100%" height="100%" style={{position: 'absolute', inset: 0, opacity: 0.35}}>
      <filter id="serat">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed="4" />
        <feColorMatrix values="0 0 0 0 0.3  0 0 0 0 0.2  0 0 0 0 0.1  0 0 0 0.6 0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#serat)" />
    </svg>
    {/* kertas bergaris di belakang */}
    <div style={{position: 'absolute', left: 60, top: 260, width: 960, height: 1400, background: '#FFFDF6', transform: 'rotate(-2deg)', boxShadow: '0 20px 40px rgba(0,0,0,0.3)', backgroundImage: 'repeating-linear-gradient(transparent 0 58px, #BFDBFE 58px 61px)'}}>
      <div style={{position: 'absolute', left: 90, top: 0, bottom: 0, width: 4, background: '#FCA5A5'}} />
    </div>
  </AbsoluteFill>
);

const Selotip: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = -8}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 150, height: 46, background: 'rgba(255,255,220,0.65)', transform: `rotate(${r}deg)`, boxShadow: '0 2px 4px rgba(0,0,0,0.15)', clipPath: 'polygon(3% 0, 97% 4%, 100% 100%, 0 96%)'}} />
);

// Kata-kata ala "surat kaleng": tiap kata di kertas berbeda
const KataTempel: React.FC<{kata: string[]; mulai: number; ukuran?: number; seed: string}> = ({kata, mulai, ukuran = 110, seed}) => {
  const f = useFrameStop();
  return (
    <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 18, padding: '0 40px'}}>
      {kata.map((k, i) => {
        if (f < mulai + i * 3) return null;
        const r = (random(`${seed}r${i}`) - 0.5) * 12 + goyang(`${seed}${i}`, f, 2);
        return (
          <div
            key={i}
            style={{
              background: kertas[(i + 1) % kertas.length],
              color: tinta,
              fontFamily: fontAcak[i % 3],
              fontSize: ukuran * (i % 3 === 2 ? 1.25 : 1),
              fontWeight: 800,
              lineHeight: 1,
              padding: '14px 26px 18px',
              transform: `rotate(${r}deg)`,
              boxShadow: '6px 8px 0 rgba(0,0,0,0.25)',
              clipPath: sobek(`${seed}${i}`),
              textTransform: i % 3 === 0 ? 'uppercase' : 'none',
            }}
          >
            {k}
          </div>
        );
      })}
    </div>
  );
};

// Potongan ikon dengan pinggiran putih tebal (seperti stiker digunting)
const Guntingan: React.FC<{e: string; size: number; x: number; y: number; seed: string; mulai?: number; r?: number}> = ({e, size, x, y, seed, mulai = 0, r = 0}) => {
  const f = useFrameStop();
  if (f < mulai) return null;
  const jatuh = interpolate(f - mulai, [0, 9], [-1, 0], {extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', left: x - size / 2, top: y - size / 2 + jatuh * 120, transform: `rotate(${r + goyang(seed, f, 4)}deg)`}}>
      <IkonGaya
        e={e}
        size={size}
        style={{filter: 'drop-shadow(5px 0 0 white) drop-shadow(-5px 0 0 white) drop-shadow(0 5px 0 white) drop-shadow(0 -5px 0 white) drop-shadow(8px 12px 0 rgba(0,0,0,0.3))'}}
      />
    </div>
  );
};

const Label: React.FC<{teks: string; x: number; y: number; c: string; r?: number}> = ({teks, x, y, c, r = 0}) => {
  const f = useFrameStop();
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translateX(-50%) rotate(${r + goyang(teks, f, 2)}deg)`, background: c, fontFamily: '"Baloo 2"', fontWeight: 800, fontSize: 56, color: tinta, padding: '6px 28px', boxShadow: '5px 6px 0 rgba(0,0,0,0.25)'}}>
      {teks}
    </div>
  );
};

const Stempel: React.FC<{teks: string; mulai: number; y: number}> = ({teks, mulai, y}) => {
  const f = useFrameStop();
  if (f < mulai) return null;
  const s = interpolate(f - mulai, [0, 6], [2.2, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  return (
    <div style={{position: 'absolute', top: y, width: '100%', display: 'flex', justifyContent: 'center'}}>
      <div style={{border: '12px solid #DC2626', color: '#DC2626', fontFamily: 'Anton', fontSize: 120, padding: '6px 40px', transform: `rotate(-12deg) scale(${s})`, opacity: 0.9, letterSpacing: 4, borderRadius: 18, mixBlendMode: 'multiply'}}>
        {teks}
      </div>
    </div>
  );
};

const Konfeti: React.FC<{mulai: number}> = ({mulai}) => {
  const f = useFrameStop();
  const t = (f - mulai) / 30;
  if (t < 0) return null;
  return (
    <>
      {Array.from({length: 26}, (_, i) => (
        <div key={i} style={{position: 'absolute', left: random(`k${i}`) * 1080, top: -60 + t * (500 + random(`kv${i}`) * 500), width: 50, height: 34, background: kertas[i % kertas.length], transform: `rotate(${t * 300 * (i % 2 ? 1 : -1) + i * 20}deg)`, clipPath: sobek(`k${i}`), boxShadow: '3px 3px 0 rgba(0,0,0,0.2)'}} />
      ))}
    </>
  );
};

export const Gaya2Kolase: React.FC = () => {
  const f = useFrameStop();
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Latar />

      {dalam(f, babak.hook) && (
        <>
          <div style={{position: 'absolute', top: 330, width: '100%'}}>
            <KataTempel kata={['Kenapa', 'selalu', 'SEBELAHAN?']} mulai={0} seed="h" />
          </div>
          <Guntingan e="🏪" size={330} x={330} y={1150} seed="s1" mulai={30} r={-6} />
          <Guntingan e="🏪" size={330} x={760} y={1150} seed="s2" mulai={39} r={6} />
          {f >= 48 && <Label teks="Indomaret" x={330} y={1340} c="#93C5FD" r={-4} />}
          {f >= 54 && <Label teks="Alfamart" x={760} y={1340} c="#FCA5A5" r={3} />}
          {f >= 30 && <Selotip x={260} y={960} r={-12} />}
          {f >= 39 && <Selotip x={690} y={960} r={10} />}
          {f >= 70 && <Guntingan e="🤔" size={200} x={540} y={1600} seed="t" mulai={70} />}
          <Efek j="sret" at={0} />
          <Efek j="sret" at={30} />
          <Efek j="sret" at={39} />
          <Efek j="pop" at={70} />
        </>
      )}

      {dalam(f, babak.bukan) && (
        <>
          <div style={{position: 'absolute', top: 420, width: '100%'}}>
            <KataTempel kata={['Ini', 'namanya', 'STRATEGI']} mulai={babak.bukan.dari} seed="b" ukuran={120} />
          </div>
          <Guntingan e="🧠" size={360} x={540} y={1200} seed="otak" mulai={babak.bukan.dari + 6} />
          <Stempel teks="BUKAN KEBETULAN" mulai={babak.bukan.dari + 30} y={880} />
          <Efek j="sret" at={babak.bukan.dari} />
          <Efek j="boom" at={babak.bukan.dari + 30} v={0.5} />
        </>
      )}

      {dalam(f, babak.eskrim) && (() => {
        const lt = f - babak.eskrim.dari;
        // gerak patah-patah (stop-motion) ke tengah
        const langkah = Math.min(6, Math.max(0, Math.floor((lt - 30) / 9)));
        const kiri = 200 + langkah * 45;
        const kanan = 880 - langkah * 45;
        return (
          <>
            <div style={{position: 'absolute', left: -40, right: -40, top: 1130, height: 900, background: '#FDE68A', clipPath: sobek('pasir'), transform: 'rotate(-1deg)'}} />
            <div style={{position: 'absolute', left: -40, right: -40, top: 930, height: 260, background: '#60A5FA', clipPath: sobek('laut'), transform: `rotate(${1 + goyang('laut', f, 1)}deg)`}} />
            <div style={{position: 'absolute', top: 260, width: '100%'}}>
              <KataTempel kata={['Ingat', 'penjual', 'ES KRIM', 'di pantai']} mulai={babak.eskrim.dari} seed="e" ukuran={96} />
            </div>
            <Guntingan e="🏖️" size={220} x={880} y={760} seed="p" mulai={babak.eskrim.dari + 6} r={8} />
            <Guntingan e="🧑‍🤝‍🧑" size={260} x={540} y={1560} seed="org" mulai={babak.eskrim.dari + 12} />
            <Guntingan e="🍦" size={230} x={kiri} y={1290} seed="a" r={-10} />
            <Guntingan e="🍦" size={230} x={kanan} y={1290} seed="b2" r={10} />
            {lt > 95 && (
              <div style={{position: 'absolute', top: 1730, width: '100%', textAlign: 'center', fontFamily: 'Caveat', fontWeight: 700, fontSize: 96, color: tinta, transform: `rotate(-3deg)`}}>
                ← pindah ke tengah! →
              </div>
            )}
            <Efek j="sret" at={babak.eskrim.dari} />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <Efek key={i} j="klik" at={babak.eskrim.dari + 30 + i * 9} v={0.25} />
            ))}
          </>
        );
      })()}

      {dalam(f, babak.ramai) && (
        <>
          <div style={{position: 'absolute', top: 300, width: '100%'}}>
            <KataTempel kata={['Ramai', '=', 'CUAN']} mulai={babak.ramai.dari} seed="r" ukuran={140} />
          </div>
          {[
            {e: '🧑‍🤝‍🧑', x: 300, y: 1000, r: -8},
            {e: '🛒', x: 780, y: 1080, r: 7},
            {e: '💰', x: 520, y: 1430, r: -3},
          ].map((p, i) => (
            <React.Fragment key={i}>
              {f >= babak.ramai.dari + 6 + i * 9 && (
                <div style={{position: 'absolute', left: p.x - 170, top: p.y - 170, width: 340, height: 400, background: 'white', transform: `rotate(${p.r + goyang(p.e, f, 2)}deg)`, boxShadow: '10px 14px 0 rgba(0,0,0,0.3)', padding: 20}}>
                  <div style={{width: 300, height: 290, background: kertas[i + 2], display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                    <IkonGaya e={p.e} size={220} />
                  </div>
                </div>
              )}
              <Efek j="sret" at={babak.ramai.dari + 6 + i * 9} v={0.3} />
            </React.Fragment>
          ))}
        </>
      )}

      {dalam(f, babak.untung) && (
        <>
          <div style={{position: 'absolute', top: 300, width: '100%'}}>
            <KataTempel kata={['Yang', 'untung?', 'KAMU!']} mulai={babak.untung.dari} seed="u" ukuran={130} />
          </div>
          <Guntingan e="🤑" size={420} x={540} y={1200} seed="u1" mulai={babak.untung.dari + 9} />
          <Guntingan e="🛍️" size={200} x={230} y={1500} seed="u2" mulai={babak.untung.dari + 15} r={-12} />
          <Guntingan e="💸" size={200} x={860} y={1480} seed="u3" mulai={babak.untung.dari + 18} r={12} />
          <Konfeti mulai={babak.untung.dari + 9} />
          <Efek j="sret" at={babak.untung.dari} />
          <Efek j="ding" at={babak.untung.dari + 9} />
        </>
      )}
    </AbsoluteFill>
  );
};
