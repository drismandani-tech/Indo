// GAYA: Dokumenter peta — peta kertas, spidol merah, struk belanja & stempel (ala video investigasi/dokumenter).
import '@fontsource/special-elite/400.css';
import '@fontsource/caveat/700.css';
import '@fontsource/instrument-serif/400-italic.css';
import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate, random, spring, useCurrentFrame} from 'remotion';
import {B} from '../sinema/kota';
import {Efek, EfekBersama, useKalimat} from '../sinema/Gaya3D';

const klem = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const eio = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const seg = (f: number, a: number, b: number) => klem((f - a) / (b - a));

const KETIK = '"Special Elite", monospace';
const TANGAN = 'Caveat, cursive';
const SERIF = '"Instrument Serif", serif';
const MERAH = '#D62828';
const BIRU = '#1F5FBF';
const KERTAS = '#EFE6D2';

const WW = 2400;
const WH = 3800;

// ---------- peta (dibuat sekali, acak tapi tetap) ----------
type Peta = {xs: number[]; ys: number[]; gedung: {x: number; y: number; w: number; h: number; c: string}[]; pasangan: {x: number; y: number; d: number}[]; fokus: {x: number; y: number}};
const buatPeta = (): Peta => {
  const xs: number[] = [];
  const ys: number[] = [];
  for (let x = 80; x < WW; x += 230 + random(`x${x}`) * 80) xs.push(x);
  for (let y = 80; y < WH; y += 220 + random(`y${y}`) * 90) ys.push(y);
  const gedung: Peta['gedung'] = [];
  for (let i = 0; i < xs.length - 1; i++)
    for (let j = 0; j < ys.length - 1; j++) {
      const x0 = xs[i] + 22;
      const y0 = ys[j] + 22;
      const w = xs[i + 1] - xs[i] - 44;
      const h = ys[j + 1] - ys[j] - 44;
      const taman = random(`t${i}-${j}`) < 0.08;
      if (taman) {
        gedung.push({x: x0, y: y0, w, h, c: '#C9D8A6'});
        continue;
      }
      const n = 3 + Math.floor(random(`n${i}-${j}`) * 5);
      for (let k = 0; k < n; k++) {
        const bw = 30 + random(`bw${i}-${j}-${k}`) * (w / 2.2);
        const bh = 26 + random(`bh${i}-${j}-${k}`) * (h / 2.2);
        gedung.push({x: x0 + random(`bx${i}-${j}-${k}`) * (w - bw), y: y0 + random(`by${i}-${j}-${k}`) * (h - bh), w: bw, h: bh, c: random(`bc${i}-${j}-${k}`) < 0.5 ? '#E2D6BC' : '#DCCFB2'});
      }
    }
  const fi = Math.floor(xs.length / 2);
  const fj = Math.floor(ys.length / 2);
  const pasangan: Peta['pasangan'] = [];
  for (let i = 1; i < xs.length - 1; i++)
    for (let j = 1; j < ys.length - 1; j++) {
      if (random(`p${i}-${j}`) > 0.3) continue;
      if (Math.abs(i - fi) < 2 && Math.abs(j - fj) < 3) continue;
      pasangan.push({x: xs[i] + 30, y: ys[j] - 40, d: random(`pd${i}${j}`) * 40});
    }
  return {xs, ys, gedung, pasangan, fokus: {x: xs[fi], y: ys[fj]}};
};

const Pin: React.FC<{x: number; y: number; warna: string; huruf: string; s: number}> = ({x, y, warna, huruf, s}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={2} rx={14} ry={5} fill="rgba(0,0,0,0.25)" />
    <path d="M0 0 C -6 -18 -26 -30 -26 -50 A 26 26 0 1 1 26 -50 C 26 -30 6 -18 0 0 Z" fill={warna} stroke="#fff" strokeWidth={4} />
    <circle cx={0} cy={-50} r={14} fill="#fff" />
    <text x={0} y={-43} textAnchor="middle" fontFamily="Arial Black, sans-serif" fontWeight={900} fontSize={20} fill={warna}>
      {huruf}
    </text>
  </g>
);

// garis spidol yang "digambar"
const Coretan: React.FC<{d: string; t: number; w?: number; c?: string}> = ({d, t, w = 9, c = MERAH}) => (
  <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - klem(t)} style={{filter: 'url(#spidol)'}} />
);

const Struk: React.FC<{x: number; nama: string; warna: string; mulai: number; miring: number}> = ({x, nama, warna, mulai, miring}) => {
  const f = useCurrentFrame();
  const s = spring({frame: f - mulai, fps: 24, config: {damping: 16}});
  const coret = seg(f, mulai + 26, mulai + 34);
  const baru = f > mulai + 34;
  const pergi = seg(f, B.s4 - 4, B.s4 + 6);
  return (
    <div style={{position: 'absolute', top: 500, left: x, width: 440, transform: `translateY(${(1 - s) * 900 + pergi * 1200}px) rotate(${miring}deg)`, filter: 'drop-shadow(0 22px 28px rgba(0,0,0,0.35))'}}>
      <div style={{background: '#FBFAF5', padding: '30px 30px 46px', fontFamily: KETIK, color: '#2A2A2A', fontSize: 26, lineHeight: 1.5, clipPath: 'polygon(0 0,100% 0,100% 96%,95% 100%,90% 96%,85% 100%,80% 96%,75% 100%,70% 96%,65% 100%,60% 96%,55% 100%,50% 96%,45% 100%,40% 96%,35% 100%,30% 96%,25% 100%,20% 96%,15% 100%,10% 96%,5% 100%,0 96%)'}}>
        <div style={{textAlign: 'center', fontSize: 34, color: warna, letterSpacing: 2}}>{nama.toUpperCase()}</div>
        <div style={{textAlign: 'center', fontSize: 20, opacity: 0.6}}>STRUK BELANJA</div>
        <div style={{borderTop: '2px dashed #999', margin: '14px 0'}} />
        <div style={{display: 'flex', justifyContent: 'space-between'}}>
          <span>MIE GORENG</span>
          <span>3.500</span>
        </div>
        <div style={{display: 'flex', justifyContent: 'space-between'}}>
          <span>TEH BOTOL</span>
          <span>5.000</span>
        </div>
        <div style={{display: 'flex', justifyContent: 'space-between'}}>
          <span>ROTI</span>
          <span>6.500</span>
        </div>
        <div style={{borderTop: '2px dashed #999', margin: '14px 0'}} />
        <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 32, position: 'relative'}}>
          <span>TOTAL</span>
          <span style={{position: 'relative'}}>
            15.000
            <svg width="150" height="40" style={{position: 'absolute', left: -14, top: 4, overflow: 'visible'}}>
              <path d="M2 22 Q 70 8 148 18" fill="none" stroke={MERAH} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - coret} />
            </svg>
          </span>
        </div>
      </div>
      {baru && (
        <div style={{position: 'absolute', right: -10, bottom: -64, fontFamily: TANGAN, fontWeight: 700, fontSize: 84, color: MERAH, transform: `rotate(-8deg) scale(${spring({frame: f - mulai - 34, fps: 24, config: {damping: 9}})})`}}>12.000!</div>
      )}
    </div>
  );
};

const Stempel: React.FC<{teks: string; x: number; y: number; mulai: number; r: number}> = ({teks, x, y, mulai, r}) => {
  const f = useCurrentFrame();
  if (f < mulai || f > B.s4) return null;
  const t = klem((f - mulai) / 5);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `rotate(${r}deg) scale(${lerp(2.2, 1, eio(t))})`, opacity: t * 0.9, border: `8px solid ${MERAH}`, borderRadius: 14, padding: '6px 26px', fontFamily: KETIK, fontSize: 64, color: MERAH, letterSpacing: 4, mixBlendMode: 'multiply'}}>
      {teks}
    </div>
  );
};

// teks dengan stabilo kuning
const Stabilo: React.FC<{teks: string; n: number}> = ({teks, n}) => {
  let sisa = n;
  return (
    <>
      {teks.split(/(\*[^*]+\*)/).map((p, i) => {
        const sorot = p.startsWith('*');
        const isi = sorot ? p.slice(1, -1) : p;
        const tampil = isi.slice(0, Math.max(0, sisa));
        sisa -= isi.length;
        return (
          <span key={i} style={sorot ? {background: 'linear-gradient(transparent 45%, rgba(255,214,10,0.85) 45%, rgba(255,214,10,0.85) 92%, transparent 92%)', padding: '0 4px'} : undefined}>
            {tampil}
          </span>
        );
      })}
    </>
  );
};

export const GayaDokumenter: React.FC = () => {
  const f = useCurrentFrame();
  const peta = useMemo(buatPeta, []);
  const k = useKalimat();
  const {fokus} = peta;
  // kamera peta
  let cx: number;
  let cy: number;
  let z: number;
  if (f < B.s2) {
    const u = eio(seg(f, 0, B.s2));
    cx = lerp(WW / 2, WW / 2 - 60, u);
    cy = lerp(WH / 2 + 200, WH / 2, u);
    z = lerp(0.42, 0.5, u);
  } else if (f < B.s3) {
    const u = eio(seg(f, B.s2, B.s2 + 30));
    cx = lerp(WW / 2 - 60, fokus.x, u);
    cy = lerp(WH / 2, fokus.y - 20, u);
    z = lerp(0.5, 2.1, u) + seg(f, B.s2 + 30, B.s3) * 0.15;
  } else if (f < B.s4) {
    cx = fokus.x;
    cy = fokus.y - 20;
    z = 2.25 + seg(f, B.s3, B.s4) * 0.1;
  } else {
    const u = eio(seg(f, B.s4, B.s4 + 30));
    cx = fokus.x + 40;
    cy = fokus.y + lerp(-20, 60, u);
    z = lerp(2.35, 1.5, u);
  }
  // goyangan kamera tangan
  cx += Math.sin(f * 0.07) * 6 + Math.sin(f * 0.19) * 3;
  cy += Math.cos(f * 0.05) * 6;
  const rot = Math.sin(f * 0.03) * 0.6;
  const redup = f >= B.s3 && f < B.s4 ? 0.45 * seg(f, B.s3, B.s3 + 8) * (1 - seg(f, B.s4 - 6, B.s4)) : 0;

  // arus orang (titik) menuju pasangan toko
  const arah = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];
  const kuatArus = seg(f, B.s2 + 20, B.s2 + 40);
  const huruf = Math.round(interpolate(f - k.dari, [0, 30], [0, k.teks.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));

  return (
    <AbsoluteFill style={{background: KERTAS, overflow: 'hidden'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <defs>
          <filter id="spidol">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={1} seed={3} />
            <feDisplacementMap in="SourceGraphic" scale={4} />
          </filter>
          <filter id="serat">
            <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves={3} seed={8} />
            <feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.28  0 0 0 0 0.18  0 0 0 0.22 0" />
          </filter>
          <radialGradient id="panas">
            <stop offset="0%" stopColor="#FF3B1F" stopOpacity={0.75} />
            <stop offset="45%" stopColor="#FF8C1F" stopOpacity={0.4} />
            <stop offset="100%" stopColor="#FFC21F" stopOpacity={0} />
          </radialGradient>
        </defs>
        <g transform={`translate(540 960) rotate(${rot}) scale(${z}) translate(${-cx} ${-cy})`}>
          <rect x={-400} y={-400} width={WW + 800} height={WH + 800} fill="#E8DCC2" />
          {/* sungai */}
          <path d={`M -200 ${WH * 0.18} C 600 ${WH * 0.25}, 900 ${WH * 0.05}, 1500 ${WH * 0.3} S 2200 ${WH * 0.55}, ${WW + 200} ${WH * 0.62}`} fill="none" stroke="#A9CFCB" strokeWidth={120} />
          {peta.gedung.map((g, i) => (
            <rect key={i} x={g.x} y={g.y} width={g.w} height={g.h} rx={4} fill={g.c} stroke="#CDBF9F" strokeWidth={2} />
          ))}
          {/* jalan */}
          {peta.xs.map((x, i) => (
            <line key={`vx${i}`} x1={x} y1={-400} x2={x} y2={WH + 400} stroke="#BFB194" strokeWidth={i % 3 === 0 ? 42 : 30} />
          ))}
          {peta.ys.map((y, i) => (
            <line key={`vy${i}`} x1={-400} y1={y} x2={WW + 400} y2={y} stroke="#BFB194" strokeWidth={i % 4 === 0 ? 42 : 30} />
          ))}
          {peta.xs.map((x, i) => (
            <line key={`x${i}`} x1={x} y1={-400} x2={x} y2={WH + 400} stroke="#FBF7EE" strokeWidth={i % 3 === 0 ? 34 : 22} />
          ))}
          {peta.ys.map((y, i) => (
            <line key={`y${i}`} x1={-400} y1={y} x2={WW + 400} y2={y} stroke="#FBF7EE" strokeWidth={i % 4 === 0 ? 34 : 22} />
          ))}
          <line x1={-400} y1={WH * 0.85} x2={WW + 400} y2={WH * 0.35} stroke="#F6D58E" strokeWidth={46} />
          <text x={fokus.x - 420} y={fokus.y + 160} fontFamily={SERIF} fontStyle="italic" fontSize={54} fill="#8C7B5C" opacity={0.8}>Jl. Merdeka</text>
          <text x={WW * 0.2} y={WH * 0.3} fontFamily={SERIF} fontStyle="italic" fontSize={110} fill="#8C7B5C" opacity={0.55}>Kec. Sukamaju</text>
          <text x={WW * 0.55} y={WH * 0.72} fontFamily={SERIF} fontStyle="italic" fontSize={110} fill="#8C7B5C" opacity={0.55}>Kec. Cempaka</text>

          {/* panas keramaian */}
          {f > B.s2 + 16 &&
            [0, 1, 2].map((i) => {
              const p = ((f - B.s2 - 16) / 30 + i / 3) % 1;
              return <circle key={i} cx={fokus.x} cy={fokus.y - 30} r={60 + p * 380} fill="url(#panas)" opacity={(1 - p) * kuatArus} />;
            })}
          {/* arus orang */}
          {kuatArus > 0 &&
            arah.flatMap(([dx, dy], a) =>
              Array.from({length: 14}, (_, i) => {
                const p = ((f * 0.012 + i / 14 + a * 0.13) % 1) ** 1.1;
                const d = 700 * (1 - p);
                return <circle key={`${a}-${i}`} cx={fokus.x + dx * d + (dy ? (i % 2 ? 6 : -6) : 0)} cy={fokus.y - 10 + dy * d + (dx ? (i % 2 ? 6 : -6) : 0)} r={7} fill="#1A1A1A" opacity={kuatArus * (p > 0.92 ? (1 - p) / 0.08 : 0.85)} />;
              }),
            )}
          {/* pasangan toko di seluruh kota */}
          {peta.pasangan.map((p, i) => {
            const s = spring({frame: f - 8 - (i % 24) * 2, fps: 24, config: {damping: 10}});
            const kecil = f > B.s2 + 10 ? 0.7 : 1;
            return (
              <g key={i} opacity={f > B.s2 + 10 ? 0.55 : 1}>
                <Pin x={p.x - 16} y={p.y} warna={BIRU} huruf="I" s={s * 1.6 * kecil} />
                <Pin x={p.x + 30} y={p.y + 4} warna={MERAH} huruf="A" s={s * 1.6 * kecil} />
              </g>
            );
          })}
          {/* pasangan utama */}
          <Pin x={fokus.x - 34} y={fokus.y - 24} warna={BIRU} huruf="I" s={spring({frame: f - 10, fps: 24, config: {damping: 10}}) * 1.25} />
          <Pin x={fokus.x + 34} y={fokus.y - 20} warna={MERAH} huruf="A" s={spring({frame: f - 14, fps: 24, config: {damping: 10}}) * 1.25} />
          {/* lingkaran spidol di sekitar pasangan utama */}
          {f > B.s1 + 50 && <Coretan d={`M ${fokus.x - 140} ${fokus.y - 80} C ${fokus.x - 150} ${fokus.y - 220}, ${fokus.x + 160} ${fokus.y - 230}, ${fokus.x + 150} ${fokus.y - 70} S ${fokus.x - 120} ${fokus.y + 70}, ${fokus.x - 150} ${fokus.y - 60}`} t={seg(f, B.s1 + 50, B.s1 + 64)} w={f > B.s2 + 30 ? 5 : 12} />}
          {/* babak 4: KAMU */}
          {f > B.s4 + 12 && (
            <g>
              <circle cx={fokus.x + 40} cy={fokus.y + 230} r={34} fill="#1A1A1A" />
              <rect x={fokus.x + 12} y={fokus.y + 268} width={56} height={70} rx={24} fill="#1A1A1A" />
              <Coretan d={`M ${fokus.x - 50} ${fokus.y + 250} C ${fokus.x - 60} ${fokus.y + 150}, ${fokus.x + 140} ${fokus.y + 140}, ${fokus.x + 130} ${fokus.y + 260} S ${fokus.x - 40} ${fokus.y + 380}, ${fokus.x - 55} ${fokus.y + 240}`} t={seg(f, B.s4 + 14, B.s4 + 24)} w={7} />
              <Coretan d={`M ${fokus.x + 230} ${fokus.y + 420} Q ${fokus.x + 170} ${fokus.y + 400} ${fokus.x + 130} ${fokus.y + 330} M ${fokus.x + 130} ${fokus.y + 330} l -4 34 M ${fokus.x + 130} ${fokus.y + 330} l 30 18`} t={seg(f, B.s4 + 22, B.s4 + 30)} w={7} />
              <text x={fokus.x + 150} y={fokus.y + 500} fontFamily={TANGAN} fontWeight={700} fontSize={84} fill={MERAH} opacity={seg(f, B.s4 + 28, B.s4 + 32)} transform={`rotate(-6 ${fokus.x + 260} ${fokus.y + 480})`}>
                KAMU!
              </text>
            </g>
          )}
        </g>
        {/* tekstur kertas */}
        <rect width={1080} height={1920} filter="url(#serat)" style={{mixBlendMode: 'multiply'}} />
        <rect width={1080} height={1920} fill="#000" opacity={redup} />
      </svg>

      {/* label lokasi ketik */}
      <div style={{position: 'absolute', top: 150, left: 70, fontFamily: KETIK, fontSize: 30, color: '#2A2A2A', background: 'rgba(251,250,245,0.92)', padding: '10px 20px', transform: 'rotate(-1.5deg)', boxShadow: '0 6px 14px rgba(0,0,0,0.18)'}}>
        {f < B.s2 ? `ARSIP #027 · ${Math.min(36, Math.floor(f / 2))} pasang toko ditemukan` : f < B.s3 ? `LOKASI: Jl. Merdeka · ${Math.round(interpolate(f, [B.s2 + 20, B.s3 - 6], [150, 900], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}))} orang/hari` : f < B.s4 ? 'BUKTI #2 · struk belanja' : 'KESIMPULAN'}
      </div>
      <div style={{position: 'absolute', top: 132, left: 64, width: 120, height: 34, background: 'rgba(240,220,150,0.7)', transform: 'rotate(-8deg)'}} />

      {f >= B.s3 - 2 && f < B.s4 + 8 && (
        <>
          <Struk x={50} nama="Indomaret" warna={BIRU} mulai={B.s3 + 2} miring={-5} />
          <Struk x={590} nama="Alfamart" warna={MERAH} mulai={B.s3 + 10} miring={4} />
          <Stempel teks="PROMO" x={130} y={1180} mulai={B.s3 + 46} r={-12} />
          <Stempel teks="DISKON" x={560} y={1240} mulai={B.s3 + 54} r={9} />
        </>
      )}

      {/* teks naskah di pita kertas */}
      <div style={{position: 'absolute', bottom: 190, left: 60, right: 60, display: 'flex', justifyContent: 'center'}}>
        <div style={{background: '#FBFAF5', padding: '26px 34px', fontFamily: KETIK, fontSize: 52, lineHeight: 1.3, color: '#1E1E1E', textAlign: 'center', boxShadow: '0 14px 30px rgba(0,0,0,0.28)', transform: 'rotate(-1deg)'}}>
          <Stabilo teks={k.teks} n={huruf} />
          <span style={{opacity: Math.floor(f / 6) % 2 ? 1 : 0}}>▍</span>
        </div>
      </div>

      {/* butiran film & vinyet */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 55%, rgba(40,25,10,0.45) 100%)'}} />
      <AbsoluteFill style={{opacity: 0.08, backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' seed='${f % 8}'/></filter><rect width='300' height='300' filter='url(%23n)'/></svg>")`}} />
      {Array.from({length: 12}, (_, i) => (
        <Efek key={i} j="klik" at={10 + i * 4} v={0.12} />
      ))}
    </AbsoluteFill>
  );
};
