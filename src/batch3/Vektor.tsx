// GAYA: Vektor gradasi sinematik — ilustrasi datar berlapis dengan gradasi kaya, cahaya & partikel (ala channel sains-animasi).
import '@fontsource/plus-jakarta-sans/800.css';
import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate, random, spring, useCurrentFrame} from 'remotion';
import {B} from '../sinema/kota';
import {EfekBersama, useKalimat} from '../sinema/Gaya3D';

const klem = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const eio = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const seg = (f: number, a: number, b: number) => klem((f - a) / (b - a));

const WARNA_ORANG = ['#FF6B6B', '#4ECDC4', '#FFD166', '#A78BFA', '#60A5FA', '#F472B6'];

// karakter bulat lucu dengan mata besar
const Karakter: React.FC<{x: number; y: number; c: string; s: number; fase: number; jalan: boolean; tangan?: number; balik?: boolean}> = ({x, y, c, s, fase, jalan, tangan = 0, balik}) => {
  const lompat = jalan ? Math.abs(Math.sin(fase)) * 8 : 0;
  const kaki = jalan ? Math.sin(fase) * 7 : 0;
  return (
    <g transform={`translate(${x} ${y - lompat}) scale(${balik ? -s : s} ${s})`}>
      <ellipse cx={0} cy={lompat / s + 2} rx={30} ry={7} fill="rgba(10,5,40,0.35)" />
      <rect x={-14 + kaki} y={-16} width={10} height={18} rx={5} fill="#2A1E5C" />
      <rect x={4 - kaki} y={-16} width={10} height={18} rx={5} fill="#2A1E5C" />
      {/* lengan */}
      <rect x={-38} y={-62 - tangan * 30} width={12} height={34} rx={6} fill={c} transform={`rotate(${20 + tangan * 140} -32 -58)`} />
      <rect x={26} y={-62 - tangan * 30} width={12} height={34} rx={6} fill={c} transform={`rotate(${-20 - tangan * 140} 32 -58)`} />
      <rect x={-30} y={-92} width={60} height={80} rx={30} fill={`url(#badan-${c.slice(1)})`} />
      {/* kilau tepi */}
      <path d="M 22 -80 Q 30 -60 26 -30" stroke="rgba(255,240,200,0.75)" strokeWidth={4} fill="none" strokeLinecap="round" />
      <ellipse cx={-9} cy={-66} rx={9} ry={11} fill="#fff" />
      <ellipse cx={11} cy={-66} rx={9} ry={11} fill="#fff" />
      <circle cx={-7} cy={-64} r={4.5} fill="#1B1446" />
      <circle cx={13} cy={-64} r={4.5} fill="#1B1446" />
    </g>
  );
};

const Toko: React.FC<{x: number; nama: string; utama: string; gelap: string; muncul: number; nyala: number; loncat: number}> = ({x, nama, utama, gelap, muncul, nyala, loncat}) => (
  <g transform={`translate(${x} ${1300 - loncat}) scale(${muncul * 0.8})`}>
    {/* sisi samping (gelap) & depan */}
    <path d="M 210 -300 L 250 -270 L 250 20 L 210 0 Z" fill={gelap} />
    <rect x={-210} y={-300} width={420} height={300} rx={10} fill="url(#dinding)" />
    {/* jendela menyala */}
    <rect x={-180} y={-170} width={170} height={150} rx={8} fill="url(#kaca)" />
    <rect x={20} y={-170} width={160} height={170} rx={8} fill="url(#kaca)" />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <rect key={i} x={-170 + (i % 3) * 52} y={-150 + Math.floor(i / 3) * 62} width={40} height={42} rx={6} fill={WARNA_ORANG[(i * 2) % 6]} opacity={0.9} />
    ))}
    {/* papan nama bercahaya */}
    <rect x={-225} y={-300} width={450} height={92} rx={14} fill={utama} filter="url(#pendar)" opacity={0.55 * nyala} />
    <rect x={-225} y={-300} width={450} height={92} rx={14} fill={utama} />
    <rect x={-225} y={-300} width={450} height={30} rx={14} fill="rgba(255,255,255,0.18)" />
    <text x={0} y={-238} textAnchor="middle" fontFamily='"Plus Jakarta Sans"' fontWeight={800} fontSize={54} fill="#fff">
      {nama}
    </text>
    {/* kanopi */}
    {Array.from({length: 9}, (_, i) => (
      <path key={i} d={`M ${-225 + i * 50} -208 h 50 v 26 a 25 25 0 0 1 -50 0 Z`} fill={i % 2 ? '#FFF4E0' : utama} />
    ))}
    {/* cahaya dari pintu ke trotoar */}
    <path d="M 20 0 L 180 0 L 260 90 L -40 90 Z" fill="url(#sinar)" opacity={0.7 * nyala} />
  </g>
);

export const GayaVektor: React.FC = () => {
  const f = useCurrentFrame();
  const k = useKalimat();
  // kamera: turun dari langit ke jalan, lalu sedikit zoom saat promo
  const turun = eio(seg(f, 0, B.s2 - 6));
  const camY = lerp(-1100, 0, turun);
  const zoom = 1 + eio(seg(f, B.s3, B.s3 + 20)) * 0.12 * (1 - eio(seg(f, B.s4, B.s4 + 24))) + (f > B.s4 ? eio(seg(f, B.s4, B.akhir)) * 0.04 : 0);
  const lapis = (d: number) => `translate(0 ${-camY * d})`;

  const bintang = useMemo(() => Array.from({length: 90}, (_, i) => ({x: random(`sx${i}`) * 1080, y: random(`sy${i}`) * 1500 - 1300, r: 1 + random(`sr${i}`) * 2.6, t: random(`st${i}`) * 6})), []);
  const debu = useMemo(() => Array.from({length: 40}, (_, i) => ({x: random(`dx${i}`) * 1080, y: 400 + random(`dy${i}`) * 1300, r: 2 + random(`dr${i}`) * 5, v: 0.3 + random(`dv${i}`)})), []);
  const orang = useMemo(
    () =>
      Array.from({length: 12}, (_, i) => ({
        c: WARNA_ORANG[i % 6],
        dari: random(`od${i}`) < 0.5 ? -120 - random(`ox${i}`) * 300 : 1200 + random(`ox${i}`) * 300,
        ke: (i % 2 ? 300 : 780) + (random(`ok${i}`) - 0.5) * 220,
        y: 1440 + (i % 3) * 38,
        mulai: B.s2 + i * 4,
        s: 0.95 + random(`os${i}`) * 0.25,
      })),
    [],
  );

  const muncul = (d: number) => spring({frame: f - d, fps: 24, config: {damping: 11}});
  const nyalaI = 0.7 + 0.3 * Math.sin(f * 0.3);
  // adu promo: kedua toko bergantian meloncat & melempar koin
  const ritme = (i: number) => (f > B.s3 && f < B.s4 + 6 ? Math.max(0, Math.sin((f - B.s3) * 0.26 + i * Math.PI)) * 26 : 0);

  return (
    <AbsoluteFill style={{background: '#1B1446', overflow: 'hidden'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <linearGradient id="langit" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0E0A2E" />
            <stop offset="0.45" stopColor="#3A1C71" />
            <stop offset="0.72" stopColor="#B33A7A" />
            <stop offset="0.9" stopColor="#FF8A5B" />
            <stop offset="1" stopColor="#FFC27A" />
          </linearGradient>
          <radialGradient id="matahari">
            <stop offset="0" stopColor="#FFF6D5" />
            <stop offset="0.35" stopColor="#FFD27A" />
            <stop offset="1" stopColor="#FF8A5B" stopOpacity={0} />
          </radialGradient>
          <linearGradient id="kota1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8C3B86" />
            <stop offset="1" stopColor="#C2577E" />
          </linearGradient>
          <linearGradient id="kota2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#4B2275" />
            <stop offset="1" stopColor="#7A2E80" />
          </linearGradient>
          <linearGradient id="kota3" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2A1652" />
            <stop offset="1" stopColor="#3E1C66" />
          </linearGradient>
          <linearGradient id="jalan" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2B1B5A" />
            <stop offset="1" stopColor="#140C33" />
          </linearGradient>
          <linearGradient id="dinding" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#FFE9D2" />
            <stop offset="0.8" stopColor="#F6CDB4" />
            <stop offset="1" stopColor="#E9B39E" />
          </linearGradient>
          <linearGradient id="kaca" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFF3C4" />
            <stop offset="1" stopColor="#FFC56E" />
          </linearGradient>
          <linearGradient id="sinar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFD58A" stopOpacity={0.8} />
            <stop offset="1" stopColor="#FFD58A" stopOpacity={0} />
          </linearGradient>
          <radialGradient id="koin" cx="0.35" cy="0.3">
            <stop offset="0" stopColor="#FFF7C2" />
            <stop offset="0.5" stopColor="#FFC93C" />
            <stop offset="1" stopColor="#E08A00" />
          </radialGradient>
          {WARNA_ORANG.map((c) => (
            <linearGradient key={c} id={`badan-${c.slice(1)}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={c} />
              <stop offset="1" stopColor={c} stopOpacity={0.75} />
            </linearGradient>
          ))}
          <filter id="pendar" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={28} />
          </filter>
          <filter id="pendarKecil" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation={6} />
          </filter>
        </defs>

        <g transform={`translate(540 1250) scale(${zoom * 1.3}) translate(-540 -1250)`}>
          {/* langit (paling jauh) */}
          <g transform={lapis(0.15)}>
            <rect x={-200} y={-1500} width={1480} height={2800} fill="url(#langit)" />
            <rect x={-200} y={1290} width={1480} height={900} fill="#FFC27A" />
          </g>
          <g transform={lapis(0.2)}>
            {bintang.map((b, i) => (
              <circle key={i} cx={b.x} cy={b.y} r={b.r} fill="#FFF" opacity={0.35 + 0.65 * Math.abs(Math.sin(f * 0.06 + b.t))} />
            ))}
            <circle cx={760} cy={-700} r={60} fill="#FFF4D6" opacity={0.9} />
          </g>
          <g transform={lapis(0.3)}>
            <circle cx={540} cy={800} r={560} fill="url(#matahari)" opacity={0.95} />
            <circle cx={540} cy={800} r={170} fill="#FFE7A8" />
          </g>
          {/* kota jauh berlapis (perspektif udara) */}
          <g transform={lapis(0.45)}>
            <path d={kotaPath(1, 960, 160, 360)} fill="url(#kota1)" />
          </g>
          <g transform={lapis(0.62)}>
            <path d={kotaPath(2, 1060, 220, 480)} fill="url(#kota2)" />
            {Array.from({length: 60}, (_, i) => (
              <rect key={i} x={random(`wx${i}`) * 1080} y={760 + random(`wy${i}`) * 300} width={10} height={14} fill="#FFD27A" opacity={0.25 + 0.6 * (Math.sin(f * 0.05 + i) > 0.6 ? 1 : 0.5)} />
            ))}
          </g>
          <g transform={lapis(0.8)}>
            <path d={kotaPath(3, 1160, 260, 560)} fill="url(#kota3)" />
          </g>

          {/* jalan & trotoar (paling dekat) */}
          <g transform={lapis(1)}>
            <rect x={-200} y={1280} width={1480} height={900} fill="url(#jalan)" />
            <rect x={-200} y={1280} width={1480} height={14} fill="#FF9E7A" opacity={0.6} />
            {Array.from({length: 7}, (_, i) => (
              <rect key={i} x={((i * 220 - f * 6) % 1540) - 200} y={1640} width={120} height={12} rx={6} fill="#FFD58A" opacity={0.5} />
            ))}
            <Toko x={322} nama="Indomaret" utama="#2F6BFF" gelap="#1C3E9A" muncul={muncul(12)} nyala={nyalaI} loncat={ritme(0)} />
            <Toko x={758} nama="Alfamart" utama="#FF3D5A" gelap="#A11F37" muncul={muncul(18)} nyala={1.3 - nyalaI} loncat={ritme(1)} />
            {/* cincin keramaian */}
            {f > B.s2 + 10 &&
              f < B.s3 + 10 &&
              [0, 1].map((i) => {
                const p = ((f - B.s2) / 28 + i * 0.5) % 1;
                return <ellipse key={i} cx={540} cy={1420} rx={200 + p * 520} ry={(200 + p * 520) * 0.18} fill="none" stroke="#FFD58A" strokeWidth={6} opacity={(1 - p) * 0.8} />;
              })}
            {/* orang berdatangan */}
            {orang.map((o, i) => {
              const t = seg(f, o.mulai, o.mulai + 40);
              const x = lerp(o.dari, o.ke, eio(t));
              const tiba = t >= 1;
              const sorak = f > B.s4 ? Math.max(0, Math.sin((f - B.s4) * 0.3 + i)) : 0;
              return f > o.mulai - 1 ? <Karakter key={i} x={x} y={o.y - sorak * 20} c={o.c} s={o.s} fase={f * 0.45 + i} jalan={!tiba} tangan={sorak} balik={o.dari > 540} /> : null;
            })}
            {/* pemenang */}
            {f > B.s4 - 4 && <Karakter x={540} y={1580 - Math.abs(Math.sin((f - B.s4) * 0.3)) * 50} c="#FFD166" s={2.1 * muncul(B.s4 - 4)} fase={0} jalan={false} tangan={0.75 + Math.sin(f * 0.3) * 0.15} />}
          </g>

          {/* koin melambung antar toko (adu promo) */}
          {f > B.s3 + 4 &&
            f < B.s4 + 4 &&
            Array.from({length: 10}, (_, i) => {
              const mulai = B.s3 + 4 + i * 6;
              const t = (f - mulai) / 24;
              if (t < 0 || t > 1) return null;
              const dariKiri = i % 2 === 0;
              const x = lerp(dariKiri ? 330 : 750, dariKiri ? 750 : 330, t);
              const y = 1060 - Math.sin(t * Math.PI) * 420;
              return (
                <g key={i} transform={`translate(${x} ${y}) scale(${Math.abs(Math.cos(t * 10)) * 0.6 + 0.4} 1)`}>
                  <circle r={44} fill="#FFC93C" filter="url(#pendarKecil)" opacity={0.6} />
                  <circle r={36} fill="url(#koin)" />
                  <text y={13} textAnchor="middle" fontFamily='"Plus Jakarta Sans"' fontWeight={800} fontSize={34} fill="#B36B00">%</text>
                </g>
              );
            })}
          {/* label harga hologram */}
          {f > B.s3 + 8 &&
            f < B.s4 &&
            [0, 1].map((i) => {
              const s = spring({frame: f - B.s3 - 8 - i * 6, fps: 24, config: {damping: 12}});
              const harga = f > B.s3 + 40 + i * 6 ? ['Rp12.500', 'Rp12.000'][i] : 'Rp15.000';
              return (
                <g key={i} transform={`translate(${i ? 745 : 335} ${900 + Math.sin(f * 0.1 + i) * 8}) scale(${s * 0.8})`}>
                  <rect x={-150} y={-60} width={300} height={110} rx={22} fill={i ? '#FF3D5A' : '#2F6BFF'} filter="url(#pendar)" opacity={0.5} />
                  <rect x={-150} y={-60} width={300} height={110} rx={22} fill="rgba(255,255,255,0.14)" stroke="rgba(255,255,255,0.8)" strokeWidth={3} />
                  <text y={14} textAnchor="middle" fontFamily='"Plus Jakarta Sans"' fontWeight={800} fontSize={54} fill="#fff">{harga}</text>
                </g>
              );
            })}
          {/* konfeti bercahaya di akhir */}
          {f > B.s4 + 4 &&
            Array.from({length: 70}, (_, i) => {
              const t = (f - B.s4 - 4) / 24;
              const a = random(`ca${i}`) * Math.PI - Math.PI;
              const v = 500 + random(`cv${i}`) * 700;
              const x = 540 + Math.cos(a) * v * t;
              const y = 1300 + Math.sin(a) * v * t + 380 * t * t;
              return <rect key={i} x={x} y={y} width={14} height={22} rx={3} fill={WARNA_ORANG[i % 6]} transform={`rotate(${t * 400 + i * 30} ${x + 7} ${y + 11})`} />;
            })}
          {/* debu cahaya melayang */}
          {debu.map((d, i) => (
            <circle key={i} cx={(d.x + f * d.v * 2) % 1080} cy={d.y - camY * 0.9 - f * d.v} r={d.r} fill="#FFE7A8" opacity={0.25 + 0.25 * Math.sin(f * 0.1 + i)} filter="url(#pendarKecil)" />
          ))}
        </g>
      </svg>

      {/* teks naskah */}
      <div style={{position: 'absolute', top: 210, left: 70, right: 70, textAlign: 'center', fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 800, fontSize: 70, lineHeight: 1.12, color: '#FFFFFF', filter: 'drop-shadow(0 6px 22px rgba(20,8,60,0.8))', opacity: interpolate(f - k.dari, [0, 8], [0, 1], {extrapolateRight: 'clamp'}), transform: `translateY(${interpolate(f - k.dari, [0, 10], [24, 0], {extrapolateRight: 'clamp'})}px)`}}>
        {k.teks.split(/(\*[^*]+\*)/).map((p, i) =>
          p.startsWith('*') ? (
            <span key={i} style={{background: 'linear-gradient(90deg, #FFD166, #FF8A5B)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'}}>
              {p.slice(1, -1)}
            </span>
          ) : (
            <span key={i}>{p}</span>
          ),
        )}
      </div>
      {f >= B.s2 && f < B.s3 && (
        <div style={{position: 'absolute', top: 560, width: '100%', textAlign: 'center', fontFamily: '"Plus Jakarta Sans", sans-serif', color: '#FFE7A8'}}>
          <div style={{fontWeight: 800, fontSize: 120, lineHeight: 1, textShadow: '0 0 40px rgba(255,180,90,0.7)'}}>{Math.round(interpolate(f, [B.s2 + 6, B.s3 - 6], [150, 900], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}))}</div>
          <div style={{fontWeight: 800, fontSize: 34, letterSpacing: 6, opacity: 0.8}}>PEMBELI / HARI</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// siluet kota acak tapi tetap
function kotaPath(seed: number, dasar: number, hMin: number, hMax: number) {
  let d = `M -200 ${dasar + 600} L -200 ${dasar}`;
  let x = -200;
  let i = 0;
  while (x < 1280) {
    const w = 60 + random(`kw${seed}-${i}`) * 110;
    const h = hMin + random(`kh${seed}-${i}`) * (hMax - hMin);
    const atap = random(`ka${seed}-${i}`);
    d += ` L ${x} ${dasar - h}`;
    if (atap < 0.25) d += ` L ${x + w / 2} ${dasar - h - 40}`;
    d += ` L ${x + w} ${dasar - h} L ${x + w} ${dasar}`;
    x += w;
    i++;
  }
  return d + ` L 1280 ${dasar + 600} Z`;
}
