// Tampilan MIKROSKOP buatan sendiri (bukan stok): latar putih bervignette, bintik abu buram
// melayang seperti fokus mikroskop, dan siluet tungau Demodex semi-transparan yang merayap.
import React from 'react';
import {W, PITA_TINGGI as P, acak, clamp, fase, halusSekali, lerp} from './waktu';

const FONT = "'Montserrat', sans-serif";
const L = 170; // panjang tungau di layar pada zoom 1 (px)

// ---------- Siluet Demodex (koordinat lokal 300 unit, kepala di +x) ----------
const TUBUH =
  'M300 0 C300 -12 291 -19 276 -21 C262 -31 205 -33 172 -31 C112 -28 42 -22 12 -14 C-4 -8 -4 8 12 14 C42 22 112 28 172 31 C205 33 262 31 276 21 C291 19 300 12 300 0 Z';
// setengah lebar tubuh di posisi x (untuk garis-garis cincin di perut)
const lebarDi = (x: number) => (x > 172 ? 31 : lerp(12, 31, x / 172) + Math.sin((x / 172) * Math.PI) * 3);

export const Tungau: React.FC<{f: number; seed: number; opacity?: number}> = ({f, seed, opacity = 1}) => {
  const kaki = [252, 230, 208, 186];
  return (
    <svg viewBox="-20 -60 340 120" width={L * (340 / 300)} height={L * (120 / 300)} style={{overflow: 'visible', opacity}}>
      {/* 8 kaki pendek di sepertiga depan */}
      {kaki.map((x, i) =>
        [-1, 1].map((sisi) => {
          const g = Math.sin(f * 0.22 + i * 1.4 + (sisi > 0 ? Math.PI : 0) + seed) * 6;
          const y0 = sisi * 27;
          return (
            <path
              key={`${i}${sisi}`}
              d={`M${x} ${y0} L${x + 6 + g} ${y0 + sisi * 15} L${x + 15 + g * 1.4} ${y0 + sisi * 21}`}
              stroke="rgba(70,62,56,0.72)"
              strokeWidth={8}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          );
        }),
      )}
      <path d={TUBUH} fill="rgba(150,138,124,0.38)" stroke="rgba(70,62,56,0.78)" strokeWidth={4} />
      {/* cincin-cincin halus di perut panjang */}
      {Array.from({length: 15}).map((_, i) => {
        const x = 18 + i * 10;
        const h = lebarDi(x) - 3;
        return <path key={i} d={`M${x} ${-h} Q${x + 5} 0 ${x} ${h}`} stroke="rgba(70,62,56,0.32)" strokeWidth={2} fill="none" />;
      })}
      {/* mulut kecil */}
      <path d="M296 -6 L312 -3 M296 6 L312 3" stroke="rgba(70,62,56,0.7)" strokeWidth={4} strokeLinecap="round" />
      {/* butiran di dalam tubuh */}
      {Array.from({length: 7}).map((_, i) => (
        <ellipse key={i} cx={60 + acak(seed * 9 + i) * 180} cy={(acak(seed * 7 + i * 3) - 0.5) * 26} rx={6 + acak(i + seed) * 6} ry={4} fill="rgba(90,80,70,0.22)" />
      ))}
    </svg>
  );
};

// ---------- data tungau & bintik ----------
type Mite = {x: number; y: number; a: number; v: number; z: number};
const MITES: Mite[] = [
  {x: 430, y: 330, a: -6, v: 0.32, z: 0.5}, // yang nanti di-zoom
  {x: 860, y: 140, a: 160, v: 0.45, z: 0.32},
  {x: 120, y: 520, a: -35, v: 0.4, z: 0.72},
];
const posMite = (m: Mite, f: number, i: number) => {
  const t = f - 600;
  const r = (m.a * Math.PI) / 180;
  const goyang = Math.sin(t * 0.03 + i) * 6;
  return {
    x: m.x + Math.cos(r) * m.v * t - Math.sin(r) * goyang,
    y: m.y + Math.sin(r) * m.v * t + Math.cos(r) * goyang,
    a: m.a + Math.sin(t * 0.02 + i * 2) * 4,
  };
};

const BINTIK = Array.from({length: 150}).map((_, i) => ({
  x: acak(i * 3.1) * W,
  y: acak(i * 5.7 + 2),
  r: 5 + Math.pow(acak(i * 7.3 + 1), 2) * 55,
  z: acak(i * 2.3 + 9),
  vx: (acak(i * 4.4) - 0.5) * 0.35,
  vy: (acak(i * 6.6) - 0.5) * 0.25,
  a: 0.18 + acak(i * 8.8) * 0.35,
}));

// fokus mikroskop: bergeser pelan + sesekali "geser fokus" cepat; terkunci saat zoom
const fokus = (f: number) => {
  let x = 0.5 + 0.18 * Math.sin(f / 75);
  x += 0.3 * (halusSekali(fase(f, 690, 705)) - halusSekali(fase(f, 735, 755)));
  x -= 0.25 * (halusSekali(fase(f, 800, 812)) - halusSekali(fase(f, 840, 860)));
  const kunci = halusSekali(fase(f, 870, 920));
  return lerp(x, MITES[0].z, kunci);
};
const blurDari = (z: number, f: number) => Math.abs(z - fokus(f)) * 16 + 0.6;

export const Mikroskop: React.FC<{f: number; tinggi?: number}> = ({f, tinggi = P}) => {
  const ry = tinggi / P;
  const nBintik = Math.round(46 * ry);
  // zoom ke satu tungau (14,5–17,5 dtk)
  const pz = halusSekali(fase(f, 870, 940));
  const s = lerp(1, 3.6, pz);
  const m0r = posMite(MITES[0], f, 0);
  const m0 = {...m0r, y: m0r.y * ry};
  const cx = lerp(W / 2, m0.x, pz);
  const cy = lerp(tinggi / 2, m0.y, pz);
  const label = clamp(fase(f, 935, 960));
  const panjangBar = L * s;

  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#f4f2ee'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: tinggi, transformOrigin: '0 0', transform: `translate(${W / 2}px, ${tinggi / 2}px) scale(${s}) translate(${-cx}px, ${-cy}px)`}}>
        {BINTIK.slice(0, nBintik).map((b, i) => {
          const t = f - 600;
          const x = ((b.x + b.vx * t) % W + W) % W;
          const y = ((b.y * tinggi + b.vy * t) % tinggi + tinggi) % tinggi;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: x - b.r,
                top: y - b.r,
                width: b.r * 2,
                height: b.r * 2,
                borderRadius: '50%',
                background: `radial-gradient(circle, rgba(80,80,80,${b.a}) 0%, rgba(80,80,80,${b.a * 0.6}) 60%, rgba(80,80,80,0) 100%)`,
                filter: `blur(${blurDari(b.z, f) * 0.8}px)`,
              }}
            />
          );
        })}
        {MITES.map((m, i) => {
          const p0 = posMite(m, f, i);
          const p = {...p0, y: p0.y * ry};
          const muncul = clamp(fase(f, 600 + i * 25, 640 + i * 25));
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: p.x,
                top: p.y,
                width: 0,
                height: 0,
                filter: `blur(${blurDari(m.z, f) * (i === 0 ? 1 - pz * 0.95 : 1)}px)`,
              }}
            >
              <div style={{position: 'absolute', left: (-L * (340 / 300)) / 2, top: (-L * (120 / 300)) / 2, transform: `rotate(${p.a}deg)`, transformOrigin: 'center'}}>
                <Tungau f={f} seed={i + 1} opacity={muncul} />
              </div>
            </div>
          );
        })}
      </div>
      {/* vignette lensa */}
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 75% 85% at 50% 50%, rgba(255,255,255,0) 55%, rgba(120,112,100,0.35) 85%, rgba(60,55,50,0.6) 100%)'}} />
      {/* label 0,3 mm dengan garis skala */}
      {label > 0 ? (
        <div style={{position: 'absolute', left: W / 2 - panjangBar / 2, top: tinggi / 2 + 0.13 * L * s + 18, width: panjangBar, opacity: label, transform: `translateY(${(1 - label) * 20}px)`}}>
          <div style={{height: 6, background: '#111', position: 'relative', clipPath: `inset(0 ${(1 - label) * 50}% 0 ${(1 - label) * 50}%)`}}>
            <div style={{position: 'absolute', left: 0, top: -12, width: 6, height: 30, background: '#111'}} />
            <div style={{position: 'absolute', right: 0, top: -12, width: 6, height: 30, background: '#111'}} />
          </div>
          <div style={{textAlign: 'center', marginTop: 14, fontFamily: FONT, fontWeight: 800, fontSize: 46, color: '#111', letterSpacing: 1}}>0,3 mm</div>
        </div>
      ) : null}
    </div>
  );
};
