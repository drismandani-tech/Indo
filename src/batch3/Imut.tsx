// GAYA: Ilustrasi imut 2D (dibedah dari video referensi "lele"):
// - gambar tangan bergaris cokelat tua tipis, gradasi lembut, pipi merona, mata besar berkilau
// - satu latar tetap yang lembut (cahaya jatuh dari atas), kamera diam lalu potong ke close-up
// - teks 2–3 kata per potongan, putih bergaris tebal, kata penting kuning, di sepertiga bawah
// - ikon ekspresi kecil: not musik, hati, keringat, uap marah, kilau, kata "pop" kuning
import '@fontsource/baloo-2/800.css';
import React, {useMemo} from 'react';
import {AbsoluteFill, Html5Audio, interpolate, random, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';

export const FPS_IMUT = 30;
export const DURASI_IMUT = 20 * FPS_IMUT;

const klem = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const eio = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const s2f = (s: number) => Math.round(s * FPS_IMUT);

const GARIS = '#3B2A22';
const G = {stroke: GARIS, strokeWidth: 4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

// ---------- naskah: potongan 2–3 kata (detik mulai) ----------
const POTONGAN: [number, string][] = [
  [0.0, 'Pernah sadar,'],
  [0.9, '*Indomaret*'],
  [1.6, 'dan *Alfamart*'],
  [2.4, 'selalu *sebelahan?*'],
  [3.6, 'Kelihatannya'],
  [4.3, '*musuhan,*'],
  [5.0, 'tapi kok'],
  [5.6, '*tetanggaan?*'],
  [6.6, 'Ternyata mereka'],
  [7.5, 'sengaja cari'],
  [8.3, 'tempat paling *ramai.*'],
  [9.8, 'Begitu yang satu'],
  [10.7, 'kasih *promo,*'],
  [11.9, 'yang sebelah'],
  [12.6, '*nggak mau kalah!*'],
  [14.2, 'Jadi yang untung'],
  [15.1, 'siapa?'],
  [15.7, '*KAMU!*'],
  [17.0, 'Mau trik hemat'],
  [17.9, 'lainnya? *Follow* ya!'],
];

// ---------- shot: kamera diam + potong (cx, cy, zoom) ----------
type Shot = {dari: number; cx: number; cy: number; z: number; dz?: number};
const SHOT: Shot[] = [
  {dari: 0, cx: 540, cy: 1090, z: 1.3, dz: 0.05},
  {dari: 3.6, cx: 540, cy: 1040, z: 1.42, dz: 0.03},
  {dari: 6.6, cx: 540, cy: 1130, z: 1.18, dz: 0.04},
  {dari: 9.8, cx: 330, cy: 1010, z: 2.0, dz: 0.05},
  {dari: 11.9, cx: 750, cy: 1010, z: 2.0, dz: 0.05},
  {dari: 14.2, cx: 540, cy: 1360, z: 2.1, dz: 0.06},
  {dari: 17.0, cx: 540, cy: 1100, z: 1.25, dz: 0.03},
];

// ---------- bagian gambar ----------
const Mata: React.FC<{x: number; y: number; r: number; lirik?: number; senang?: boolean; kedip?: boolean; bulu?: boolean}> = ({x, y, r, lirik = 0, senang, kedip, bulu = true}) => {
  if (senang) return <path d={`M ${x - r} ${y + r * 0.2} Q ${x} ${y - r * 1.1} ${x + r} ${y + r * 0.2}`} fill="none" {...G} strokeWidth={5} />;
  if (kedip) return <path d={`M ${x - r} ${y} Q ${x} ${y + r * 0.5} ${x + r} ${y}`} fill="none" {...G} strokeWidth={5} />;
  return (
    <g>
      <ellipse cx={x} cy={y} rx={r} ry={r * 1.08} fill="#fff" {...G} />
      <circle cx={x + lirik * r * 0.38} cy={y + r * 0.08} r={r * 0.62} fill="url(#iris)" />
      <circle cx={x + lirik * r * 0.38} cy={y + r * 0.1} r={r * 0.32} fill="#1E1410" />
      <circle cx={x + lirik * r * 0.38 - r * 0.22} cy={y - r * 0.18} r={r * 0.2} fill="#fff" />
      <circle cx={x + lirik * r * 0.38 + r * 0.2} cy={y + r * 0.3} r={r * 0.09} fill="#fff" />
      {bulu && <path d={`M ${x - r * 0.5} ${y - r * 0.95} l -6 -12 M ${x} ${y - r * 1.08} l 0 -13 M ${x + r * 0.5} ${y - r * 0.95} l 6 -12`} {...G} strokeWidth={3.5} fill="none" />}
    </g>
  );
};

type Ekspresi = 'biasa' | 'lirik' | 'tekad' | 'senang' | 'kaget';
const Toko: React.FC<{x: number; nama: string; warna: string; warna2: string; eks: Ekspresi; f: number; arahLirik: number; loncat?: number; papan?: string; papanT?: number}> = ({x, nama, warna, warna2, eks, f, arahLirik, loncat = 0, papan, papanT = 0}) => {
  const kedip = f % 97 < 4;
  const napas = Math.sin(f * 0.12) * 4;
  return (
    <g transform={`translate(${x} ${1250 - loncat})`}>
      <ellipse cx={0} cy={6 + loncat} rx={230} ry={22} fill="rgba(80,60,40,0.18)" />
      <g transform={`scale(${1 + napas * 0.002} ${1 - napas * 0.002 + loncat * 0.0006})`}>
        {/* badan */}
        <path d="M -200 0 L -200 -330 Q -200 -360 -170 -360 L 170 -360 Q 200 -360 200 -330 L 200 0 Z" fill="url(#dinding)" {...G} />
        {/* papan nama */}
        <rect x={-215} y={-400} width={430} height={96} rx={26} fill={warna} {...G} />
        <rect x={-200} y={-392} width={400} height={28} rx={14} fill="rgba(255,255,255,0.25)" />
        <text x={0} y={-335} textAnchor="middle" fontFamily='"Baloo 2"' fontWeight={800} fontSize={60} fill="#fff" stroke={GARIS} strokeWidth={8} paintOrder="stroke">
          {nama}
        </text>
        {/* kanopi */}
        {Array.from({length: 8}, (_, i) => (
          <path key={i} d={`M ${-215 + i * 53.75} -304 h 53.75 v 22 a 26.9 26.9 0 0 1 -53.75 0 Z`} fill={i % 2 ? '#FFF8EC' : warna2} {...G} strokeWidth={3} />
        ))}
        {/* wajah */}
        <ellipse cx={-118} cy={-150} rx={30} ry={17} fill="#FF9CA8" opacity={0.55} />
        <ellipse cx={118} cy={-150} rx={30} ry={17} fill="#FF9CA8" opacity={0.55} />
        <Mata x={-72} y={-185} r={34} lirik={eks === 'lirik' ? arahLirik : 0} senang={eks === 'senang'} kedip={kedip && eks !== 'kaget'} />
        <Mata x={72} y={-185} r={34} lirik={eks === 'lirik' ? arahLirik : 0} senang={eks === 'senang'} kedip={kedip && eks !== 'kaget'} />
        {eks === 'tekad' && <path d="M -110 -240 L -40 -222 M 110 -240 L 40 -222" {...G} strokeWidth={7} />}
        {eks === 'lirik' && <path d={`M -100 -238 Q -72 ${-250 + arahLirik * 6} -44 -236 M 44 -236 Q 72 ${-250 - arahLirik * 6} 100 -238`} {...G} strokeWidth={5} fill="none" />}
        {eks === 'kaget' ? (
          <ellipse cx={0} cy={-120} rx={18} ry={24} fill="#7A2E2E" {...G} />
        ) : eks === 'lirik' ? (
          <path d="M -20 -120 q 10 -8 20 0 t 20 0" fill="none" {...G} />
        ) : (
          <path d="M -26 -128 Q 0 -100 26 -128" fill={eks === 'senang' || eks === 'tekad' ? '#7A2E2E' : 'none'} {...G} />
        )}
        {/* pintu kaca */}
        <rect x={-62} y={-92} width={124} height={92} rx={10} fill="url(#kaca)" {...G} />
        <line x1={0} y1={-92} x2={0} y2={0} {...G} strokeWidth={3} />
        <path d="M -40 -80 l 18 -0 M -44 -68 l 10 0" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.8} />
        {/* papan promo */}
        {papan && (
          <g transform={`translate(0 -440) scale(${papanT}) rotate(${Math.sin(f * 0.25) * 4})`}>
            <path d="M -150 -40 L -165 -110 L 165 -110 L 150 -40 Z" fill="#FFD43B" {...G} />
            <text x={0} y={-58} textAnchor="middle" fontFamily='"Baloo 2"' fontWeight={800} fontSize={58} fill="#E8364F" stroke={GARIS} strokeWidth={3} paintOrder="stroke">
              {papan}
            </text>
            <line x1={-90} y1={-40} x2={-90} y2={20} {...G} />
            <line x1={90} y1={-40} x2={90} y2={20} {...G} />
          </g>
        )}
      </g>
    </g>
  );
};

const Orang: React.FC<{x: number; y: number; s: number; baju: string; rambut: string; f: number; jalan: boolean; senang?: boolean; balik?: boolean; tas?: boolean}> = ({x, y, s, baju, rambut, f, jalan, senang, balik, tas}) => {
  const ayun = jalan ? Math.sin(f * 0.4) : 0;
  const naik = jalan ? Math.abs(Math.sin(f * 0.4)) * 7 : 0;
  return (
    <g transform={`translate(${x} ${y - naik}) scale(${balik ? -s : s} ${s})`}>
      <ellipse cx={0} cy={naik / s + 4} rx={38} ry={8} fill="rgba(80,60,40,0.2)" />
      <rect x={-20 + ayun * 6} y={-34} width={16} height={34} rx={8} fill="#5B6B8C" {...G} strokeWidth={3} />
      <rect x={4 - ayun * 6} y={-34} width={16} height={34} rx={8} fill="#5B6B8C" {...G} strokeWidth={3} />
      <path d="M -34 -30 Q -36 -86 0 -88 Q 36 -86 34 -30 Z" fill={baju} {...G} strokeWidth={3.5} />
      {tas && (
        <g transform="translate(36 -50)">
          <path d="M -6 -18 q 14 -22 28 0" fill="none" {...G} strokeWidth={3} />
          <rect x={-12} y={-18} width={40} height={42} rx={6} fill="#FFD43B" {...G} strokeWidth={3} />
        </g>
      )}
      {/* kepala besar */}
      <circle cx={0} cy={-128} r={50} fill="url(#kulit)" {...G} strokeWidth={3.5} />
      <path d="M -50 -130 Q -52 -186 0 -184 Q 52 -186 50 -130 Q 30 -160 -4 -150 Q -30 -146 -50 -130 Z" fill={rambut} {...G} strokeWidth={3.5} />
      <ellipse cx={-28} cy={-108} rx={10} ry={6} fill="#FF9CA8" opacity={0.6} />
      <ellipse cx={28} cy={-108} rx={10} ry={6} fill="#FF9CA8" opacity={0.6} />
      <Mata x={-17} y={-124} r={11} senang={senang} bulu={false} />
      <Mata x={17} y={-124} r={11} senang={senang} bulu={false} />
      <path d={senang ? 'M -10 -104 Q 0 -92 10 -104 Z' : 'M -7 -104 Q 0 -99 7 -104'} fill={senang ? '#7A2E2E' : 'none'} {...G} strokeWidth={3} />
    </g>
  );
};

// ikon ekspresi
const Not: React.FC<{x: number; y: number; f: number; i: number}> = ({x, y, f, i}) => (
  <text x={x + Math.sin(f * 0.1 + i) * 10} y={y - ((f * 1.2 + i * 30) % 80)} fontSize={44} fill={GARIS} opacity={1 - ((f * 1.2 + i * 30) % 80) / 80}>
    ♪
  </text>
);
const Hati: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M 0 10 C -24 -8 -14 -28 0 -16 C 14 -28 24 -8 0 10 Z" fill="#FF6B8A" {...G} strokeWidth={3} />
);
const Keringat: React.FC<{x: number; y: number}> = ({x, y}) => <path transform={`translate(${x} ${y})`} d="M 0 -26 Q 16 0 0 10 Q -16 0 0 -26 Z" fill="#9ADCF5" {...G} strokeWidth={3} />;
const Uap: React.FC<{x: number; y: number; f: number}> = ({x, y, f}) => (
  <g transform={`translate(${x} ${y}) scale(${1 + Math.sin(f * 0.6) * 0.1})`}>
    {[0, 1, 2].map((i) => (
      <circle key={i} cx={i * 26 - 26} cy={-Math.abs(i - 1) * 10} r={18} fill="#fff" {...G} strokeWidth={3} />
    ))}
  </g>
);
const Kilau: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => <path transform={`translate(${x} ${y}) scale(${s})`} d="M 0 -26 Q 4 -4 26 0 Q 4 4 0 26 Q -4 4 -26 0 Q -4 -4 0 -26 Z" fill="#FFE066" {...G} strokeWidth={3} />;

const KataPop: React.FC<{teks: string; x: number; y: number; t: number; c?: string}> = ({teks, x, y, t, c = '#FFD43B'}) => (
  <text x={x} y={y} textAnchor="middle" fontFamily='"Baloo 2"' fontWeight={800} fontSize={96} fill={c} stroke={GARIS} strokeWidth={12} paintOrder="stroke" transform={`translate(${x} ${y}) scale(${t}) rotate(-6) translate(${-x} ${-y})`}>
    {teks}
  </text>
);

const Efek: React.FC<{j: string; at: number; v?: number}> = ({j, at, v = 0.3}) => (
  <Sequence from={Math.round(at)} durationInFrames={45} layout="none">
    <Html5Audio src={staticFile(`_build/efek/${j}.wav`)} volume={v} />
  </Sequence>
);

const Teks: React.FC<{isi: string}> = ({isi}) => (
  <div style={{position: 'absolute', top: 1520, left: 40, right: 40, textAlign: 'center', fontFamily: '"Baloo 2", sans-serif', fontWeight: 800, fontSize: 84, lineHeight: 1.05, color: '#fff', WebkitTextStroke: `14px ${GARIS}`, paintOrder: 'stroke fill', textShadow: '0 6px 0 rgba(0,0,0,0.25)'}}>
    {isi.split(/(\*[^*]+\*)/).map((p, i) => (p.startsWith('*') ? <span key={i} style={{color: '#FFD43B'}}>{p.slice(1, -1)}</span> : <span key={i}>{p}</span>))}
  </div>
);

export const GayaImut: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS_IMUT;
  let si = 0;
  SHOT.forEach((s, i) => {
    if (t >= s.dari) si = i;
  });
  const shot = SHOT[si];
  const lamaShot = t - shot.dari;
  const z = shot.z + (shot.dz ?? 0) * eio(klem(lamaShot / 3));
  let pi = 0;
  POTONGAN.forEach((p, i) => {
    if (t >= p[0]) pi = i;
  });

  // ekspresi & aksi toko per bagian cerita
  const eksI: Ekspresi = t < 3.6 ? 'biasa' : t < 6.6 ? 'lirik' : t < 9.8 ? 'senang' : t < 11.9 ? 'tekad' : t < 14.2 ? 'kaget' : 'senang';
  const eksA: Ekspresi = t < 3.6 ? 'biasa' : t < 6.6 ? 'lirik' : t < 9.8 ? 'senang' : t < 11.9 ? 'kaget' : t < 14.2 ? 'tekad' : 'senang';
  const popI = spring({frame: f - s2f(10.2), fps: FPS_IMUT, config: {damping: 9}});
  const popA = spring({frame: f - s2f(12.3), fps: FPS_IMUT, config: {damping: 8}});
  const loncatI = t > 10 && t < 11.9 ? Math.abs(Math.sin((t - 10) * 7)) * 22 : 0;
  const loncatA = t > 12.2 && t < 14.2 ? Math.abs(Math.sin((t - 12.2) * 8)) * 30 : t > 14.2 ? Math.abs(Math.sin(t * 5)) * 10 : 0;

  const orang = useMemo(
    () =>
      Array.from({length: 10}, (_, i) => ({
        dari: i % 2 ? 1250 + random(`a${i}`) * 300 : -170 - random(`a${i}`) * 300,
        ke: (i % 2 ? 640 : 160) + random(`k${i}`) * 300,
        y: 1400 + (i % 3) * 40,
        mulai: 6.6 + i * 0.25,
        baju: ['#FF8FA3', '#7BC8F6', '#FFD166', '#9ED99A', '#C3A6F2'][i % 5],
        rambut: ['#4A3226', '#2B2B2B', '#7A4E2E'][i % 3],
      })),
    [],
  );
  const kerikil = useMemo(() => Array.from({length: 140}, (_, i) => ({x: random(`px${i}`) * 1500 - 210, y: 1270 + random(`py${i}`) * 900, r: 2 + random(`pr${i}`) * 6, c: ['#B8A58C', '#9AA6B5', '#C9B79C'][i % 3]})), []);

  return (
    <AbsoluteFill style={{background: '#CFEFFF', overflow: 'hidden'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <linearGradient id="langit" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#5EC3F2" />
            <stop offset="0.6" stopColor="#A9E2FA" />
            <stop offset="1" stopColor="#E6F7FF" />
          </linearGradient>
          <linearGradient id="trotoar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#F3E3C3" />
            <stop offset="1" stopColor="#E8CFA3" />
          </linearGradient>
          <linearGradient id="dinding" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFF9EF" />
            <stop offset="1" stopColor="#F2E3CC" />
          </linearGradient>
          <linearGradient id="kaca" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#D8F3FF" />
            <stop offset="1" stopColor="#8CCFEF" />
          </linearGradient>
          <radialGradient id="iris" cx="0.4" cy="0.35">
            <stop offset="0" stopColor="#A86A3C" />
            <stop offset="1" stopColor="#5A3418" />
          </radialGradient>
          <radialGradient id="kulit" cx="0.4" cy="0.35">
            <stop offset="0" stopColor="#FFE3CC" />
            <stop offset="1" stopColor="#F2C29E" />
          </radialGradient>
          <filter id="kaburKuat">
            <feGaussianBlur stdDeviation={9} />
          </filter>
          <filter id="kabur">
            <feGaussianBlur stdDeviation={5} />
          </filter>
          <linearGradient id="sinar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity={0.55} />
            <stop offset="1" stopColor="#fff" stopOpacity={0} />
          </linearGradient>
        </defs>
        <g transform={`translate(540 960) scale(${z}) translate(${-shot.cx} ${-shot.cy})`}>
          <rect x={-400} y={-200} width={1880} height={1500} fill="url(#langit)" />
          {/* sinar matahari jatuh */}
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M ${80 + i * 230} -200 L ${180 + i * 230} -200 L ${300 + i * 230 + Math.sin(f * 0.02 + i) * 30} 1300 L ${100 + i * 230 + Math.sin(f * 0.02 + i) * 30} 1300 Z`} fill="url(#sinar)" opacity={0.35 + Math.sin(f * 0.03 + i * 2) * 0.15} />
          ))}
          {/* gedung jauh, kabur (kedalaman) */}
          <g filter="url(#kabur)" opacity={0.75}>
            {Array.from({length: 9}, (_, i) => (
              <rect key={i} x={-300 + i * 200} y={760 - (i % 3) * 90 - random(`g${i}`) * 80} width={170} height={600} rx={18} fill={['#BFD8EA', '#CFE3EF', '#B4CFE3'][i % 3]} />
            ))}
            {Array.from({length: 8}, (_, i) => (
              <ellipse key={`p${i}`} cx={-260 + i * 230} cy={1150} rx={110} ry={90} fill="#8FD18B" />
            ))}
          </g>
          {/* trotoar berbintik */}
          <rect x={-400} y={1250} width={1880} height={1000} fill="url(#trotoar)" />
          <path d="M -400 1250 L 1480 1250" {...G} strokeWidth={4} opacity={0.5} />
          {kerikil.map((k, i) => (
            <ellipse key={i} cx={k.x} cy={k.y} rx={k.r * 1.4} ry={k.r} fill={k.c} opacity={0.7} />
          ))}
          {/* rumput di tepi */}
          {[-120, 1180].map((x, i) => (
            <path key={i} d={`M ${x} 1260 q -10 -80 -30 -120 M ${x + 14} 1260 q 6 -90 30 -140 M ${x + 28} 1260 q 10 -60 40 -90`} stroke="#5DAA5A" strokeWidth={10} fill="none" strokeLinecap="round" />
          ))}

          <g filter={t >= 14.2 && t < 17 ? 'url(#kaburKuat)' : undefined}>
          <Toko x={330} nama="Indomaret" warna="#2F6FDE" warna2="#E8364F" eks={eksI} f={f} arahLirik={1} loncat={loncatI} papan={t > 10.1 ? 'DISKON!' : undefined} papanT={popI} />
          <Toko x={750} nama="Alfamart" warna="#E8364F" warna2="#2F6FDE" eks={eksA} f={f + 40} arahLirik={-1} loncat={loncatA} papan={t > 12.2 ? 'LEBIH MURAH!' : undefined} papanT={popA * 0.85} />
          </g>

          {/* ekspresi tambahan */}
          {t >= 3.6 && t < 6.6 && (
            <>
              <Keringat x={545 - 8} y={940 + ((f * 2) % 30)} />
            </>
          )}
          {t < 3.6 && [0, 1, 2].map((i) => <Not key={i} x={480 + i * 40} y={800} f={f} i={i} />)}
          {t >= 12.4 && t < 14.2 && <Uap x={330} y={760} f={f} />}
          {t >= 10.3 && t < 11.9 && [0, 1, 2].map((i) => <Kilau key={i} x={190 + i * 140} y={720 + (i % 2) * 40} s={0.8 + Math.sin(f * 0.4 + i) * 0.3} />)}

          {/* orang berdatangan */}
          {t >= 6.6 &&
            (t < 14.2 || t >= 17) &&
            orang.map((o, i) => {
              const p = klem((t - o.mulai) / 1.6);
              if (p <= 0) return null;
              const x = lerp(o.dari, o.ke, eio(p));
              return <Orang key={i} x={x} y={o.y} s={0.95} baju={o.baju} rambut={o.rambut} f={f + i * 7} jalan={p < 1} senang={t > 14.2 || (t > 8.4 && t < 9.8)} balik={o.dari > 540} tas={t > 14.2} />;
            })}
          {t >= 8.4 && t < 9.8 && [0, 1, 2, 3].map((i) => <Hati key={i} x={200 + i * 230} y={1180 - ((f * 1.5 + i * 20) % 60)} s={1.1} />)}

          {/* pembeli utama (close-up KAMU) */}
          {t >= 14.2 && t < 17 && (
            <>
              <Orang x={540} y={1600} s={2.0} baju="#FFD166" rambut="#2B2B2B" f={f} jalan={false} senang={t > 15.7} tas={t > 15.7} />
              {t > 15.7 && <KataPop teks="HEMAT!" x={540} y={1150} t={spring({frame: f - s2f(15.7), fps: FPS_IMUT, config: {damping: 8}})} />}
              {t > 15.7 && [0, 1].map((i) => <Hati key={i} x={390 + i * 300} y={1270 - ((f * 1.5 + i * 25) % 50)} s={1.2} />)}
              {t < 15.7 && (
                <text x={690} y={1270} fontFamily='"Baloo 2"' fontWeight={800} fontSize={90} fill="#FF4D4D" stroke={GARIS} strokeWidth={8} paintOrder="stroke">
                  ?
                </text>
              )}
            </>
          )}
        </g>
      </svg>

      {/* penutup: panah putar + jempol */}
      {t >= 17 && (
        <AbsoluteFill>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
            <ellipse cx={540} cy={1050} rx={460} ry={180} fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - klem((t - 17) / 0.8)} style={{filter: 'drop-shadow(0 0 0 #3B2A22)'}} />
          </svg>
          <div style={{position: 'absolute', left: 430, top: 470, width: 220, height: 220, borderRadius: 110, background: '#fff', border: `8px solid ${GARIS}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${spring({frame: f - s2f(17.4), fps: FPS_IMUT, config: {damping: 9}})})`}}>
            <svg width="130" height="130" viewBox="0 0 130 130">
              <rect x="14" y="58" width="26" height="58" rx="8" fill="#2F6FDE" stroke={GARIS} strokeWidth="5" />
              <path d="M 44 60 L 66 18 Q 74 8 82 16 Q 88 24 82 44 L 108 44 Q 122 46 118 60 L 110 104 Q 106 116 94 116 L 44 116 Z" fill="#FFC94A" stroke={GARIS} strokeWidth="5" strokeLinejoin="round" />
              <path d="M 86 64 h 24 M 84 82 h 24 M 80 100 h 22" stroke={GARIS} strokeWidth="4" strokeLinecap="round" />
            </svg>
          </div>
        </AbsoluteFill>
      )}
      <Teks isi={POTONGAN[pi][1]} />
      {/* suara: pop tiap potong gambar, ding saat promo & KAMU */}
      {SHOT.map((s, i) => (i ? <Efek key={i} j="pop" at={s2f(s.dari)} v={0.25} /> : null))}
      <Efek j="ding" at={s2f(10.2)} v={0.3} />
      <Efek j="boing" at={s2f(12.3)} v={0.3} />
      <Efek j="ding" at={s2f(15.7)} v={0.35} />
      <Efek j="whoosh" at={s2f(17)} v={0.2} />
    </AbsoluteFill>
  );
};
