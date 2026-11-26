// GAYA 5 — Infografis 3D modern: peta isometrik, grafik bercahaya, kartu kaca.
import '@fontsource/space-grotesk/500.css';
import '@fontsource/space-grotesk/700.css';
import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Easing, random} from 'remotion';
import {babak, dalam, Efek, IkonGaya} from './bersama';

const F = '"Space Grotesk", sans-serif';
const C = {latar: '#070B1F', cyan: '#22D3EE', magenta: '#F472B6', lime: '#A3E635', biru: '#3B82F6', merah: '#F43F5E', kuning: '#FACC15', teks: '#E2E8F0', redup: '#64748B'};
const klem = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};

const Latar: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 30%, #1E1B4B 0%, ${C.latar} 65%)`}}>
      {Array.from({length: 40}, (_, i) => (
        <div key={i} style={{position: 'absolute', left: random(`b${i}`) * 1080, top: random(`t${i}`) * 1920, width: 4, height: 4, borderRadius: 4, background: 'white', opacity: 0.2 + 0.4 * Math.abs(Math.sin(f / 20 + i))}} />
      ))}
    </AbsoluteFill>
  );
};

// Kartu kaca (glassmorphism)
const Kaca: React.FC<{children: React.ReactNode; style?: React.CSSProperties; mulai?: number}> = ({children, style, mulai = 0}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - mulai, fps, config: {damping: 16}});
  return (
    <div
      style={{
        background: 'linear-gradient(135deg, rgba(255,255,255,0.14), rgba(255,255,255,0.04))',
        border: '2px solid rgba(255,255,255,0.22)',
        borderRadius: 40,
        boxShadow: '0 30px 80px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.3)',
        padding: 44,
        opacity: s,
        transform: `translateY(${(1 - s) * 80}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

const Judul: React.FC<{kecil: string; besar: React.ReactNode; mulai: number}> = ({kecil, besar, mulai}) => {
  const f = useCurrentFrame();
  const o = interpolate(f - mulai, [0, 10], [0, 1], klem);
  return (
    <div style={{position: 'absolute', top: 170, left: 70, right: 70, opacity: o, transform: `translateY(${(1 - o) * 30}px)`}}>
      <div style={{fontFamily: F, fontWeight: 700, fontSize: 40, letterSpacing: 8, color: C.cyan, textTransform: 'uppercase'}}>{kecil}</div>
      <div style={{fontFamily: F, fontWeight: 700, fontSize: 96, lineHeight: 1.02, color: 'white', marginTop: 16, textShadow: `0 0 40px rgba(34,211,238,0.35)`}}>{besar}</div>
    </div>
  );
};

const Neon: React.FC<{c: string; children: React.ReactNode}> = ({c, children}) => <span style={{color: c, textShadow: `0 0 30px ${c}`}}>{children}</span>;

// Kotak 3D di atas peta isometrik
const Kotak3D: React.FC<{x: number; y: number; w: number; d: number; h: number; c: string; label?: string}> = ({x, y, w, d, h, c}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: d, transformStyle: 'preserve-3d'}}>
    <div style={{position: 'absolute', inset: 0, background: c, transform: `translateZ(${h}px)`, boxShadow: `0 0 60px ${c}`}} />
    <div style={{position: 'absolute', left: 0, top: d, width: w, height: h, background: c, filter: 'brightness(0.7)', transformOrigin: 'top', transform: 'rotateX(90deg)'}} />
    <div style={{position: 'absolute', left: w, top: 0, width: h, height: d, background: c, filter: 'brightness(0.5)', transformOrigin: 'left', transform: 'rotateY(-90deg)'}} />
  </div>
);

const PetaIso: React.FC<{tinggiA: number; tinggiB: number; panas?: number}> = ({tinggiA, tinggiB, panas = 0}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 640, height: 1000, perspective: 2400, perspectiveOrigin: '50% 0%'}}>
      <div style={{position: 'absolute', left: 140, top: 60, width: 800, height: 800, transformStyle: 'preserve-3d', transform: `rotateX(58deg) rotateZ(${-40 + Math.sin(f / 60) * 4}deg)`}}>
        <div style={{position: 'absolute', inset: 0, background: 'rgba(59,130,246,0.08)', border: `3px solid ${C.cyan}55`, backgroundImage: `linear-gradient(${C.cyan}33 2px, transparent 2px), linear-gradient(90deg, ${C.cyan}33 2px, transparent 2px)`, backgroundSize: '80px 80px', boxShadow: `0 0 120px ${C.biru}55`}} />
        {/* jalan */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 480, height: 90, background: 'rgba(148,163,184,0.25)'}} />
        <div style={{position: 'absolute', left: 360, top: 0, bottom: 0, width: 90, background: 'rgba(148,163,184,0.25)'}} />
        {/* panas keramaian */}
        {panas > 0 && <div style={{position: 'absolute', left: 260, top: 330, width: 380, height: 380, borderRadius: '50%', background: `radial-gradient(circle, rgba(244,63,94,${0.7 * panas}) 0%, rgba(250,204,21,${0.35 * panas}) 45%, transparent 70%)`}} />}
        {/* gedung lain */}
        {[[60, 60, 120], [600, 80, 90], [620, 640, 140], [80, 640, 70], [180, 200, 60], [560, 260, 100]].map(([x, y, h], i) => (
          <Kotak3D key={i} x={x} y={y} w={110} d={110} h={h * Math.min(1, (f - i * 3) / 20)} c="#334155" />
        ))}
        <Kotak3D x={250} y={360} w={100} d={100} h={tinggiA} c={C.biru} />
        <Kotak3D x={250} y={250} w={100} d={100} h={tinggiB} c={C.merah} />
      </div>
    </div>
  );
};

const Pin: React.FC<{x: number; y: number; teks: string; c: string; mulai: number}> = ({x, y, teks, c, mulai}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - mulai, fps, config: {damping: 10}});
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -100%) scale(${s})`, transformOrigin: '50% 100%', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{fontFamily: F, fontWeight: 700, fontSize: 46, color: 'white', background: c, padding: '10px 26px', borderRadius: 20, boxShadow: `0 0 40px ${c}`}}>{teks}</div>
      <div style={{width: 4, height: 70, background: c}} />
      <div style={{width: 22, height: 22, borderRadius: 22, background: c, boxShadow: `0 0 30px ${c}`}} />
    </div>
  );
};

export const Gaya5Infografis: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tumbuh = (m: number, t: number) => interpolate(f, [m, m + 20], [0, t], {...klem, easing: Easing.out(Easing.cubic)});
  return (
    <AbsoluteFill style={{fontFamily: F, overflow: 'hidden'}}>
      <Latar />

      {dalam(f, babak.hook) && (
        <>
          <Judul kecil="Data · Ritel Indonesia" besar={<>Kenapa <Neon c={C.cyan}>Indomaret</Neon> & <Neon c={C.magenta}>Alfamart</Neon> selalu sebelahan?</>} mulai={0} />
          <PetaIso tinggiA={tumbuh(20, 160)} tinggiB={tumbuh(34, 140)} />
          <Pin x={420} y={1050} teks="Indomaret" c={C.biru} mulai={44} />
          <Pin x={680} y={980} teks="Alfamart" c={C.merah} mulai={54} />
          <Kaca mulai={70} style={{position: 'absolute', left: 70, right: 70, bottom: 170, padding: 34, display: 'flex', alignItems: 'center', gap: 26}}>
            <IkonGaya e="📍" size={90} />
            <div style={{fontSize: 46, color: C.teks, fontWeight: 500}}>Jaraknya sering cuma <b style={{color: C.lime}}>beberapa langkah</b></div>
          </Kaca>
          <Efek j="whoosh" at={0} v={0.3} />
          <Efek j="pop" at={44} v={0.3} />
          <Efek j="pop" at={54} v={0.3} />
        </>
      )}

      {dalam(f, babak.bukan) && (() => {
        const m = babak.bukan.dari;
        const n = Math.round(interpolate(f, [m + 6, m + 40], [0, 20000], {...klem, easing: Easing.out(Easing.cubic)}));
        return (
          <>
            <Judul kecil="Bukan kebetulan" besar={<>Ini <Neon c={C.lime}>strategi</Neon> berbasis data</>} mulai={m} />
            <Kaca mulai={m + 4} style={{position: 'absolute', left: 70, right: 70, top: 640}}>
              <div style={{fontSize: 40, color: C.redup, fontWeight: 500}}>Gerai Indomaret</div>
              <div style={{fontSize: 190, fontWeight: 700, color: 'white', lineHeight: 1, textShadow: `0 0 50px ${C.cyan}`, fontVariantNumeric: 'tabular-nums'}}>
                {n.toLocaleString('id-ID')}+
              </div>
              <svg width="860" height="200" viewBox="0 0 860 200" style={{marginTop: 20}}>
                <defs>
                  <linearGradient id="gr" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0" stopColor={C.cyan} stopOpacity="0.5" />
                    <stop offset="1" stopColor={C.cyan} stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path d="M0 180 L 120 160 L 240 150 L 360 120 L 480 110 L 600 70 L 720 50 L 860 20 L 860 200 L 0 200 Z" fill="url(#gr)" opacity={interpolate(f, [m + 20, m + 40], [0, 1], klem)} />
                <path d="M0 180 L 120 160 L 240 150 L 360 120 L 480 110 L 600 70 L 720 50 L 860 20" fill="none" stroke={C.cyan} strokeWidth="8" pathLength={1} strokeDasharray="1 1" strokeDashoffset={interpolate(f, [m + 6, m + 40], [1, 0], klem)} style={{filter: `drop-shadow(0 0 12px ${C.cyan})`}} />
              </svg>
            </Kaca>
            <div style={{position: 'absolute', left: 70, right: 70, top: 1350, display: 'flex', gap: 30}}>
              {[{e: '🎯', t: 'Lokasi dipilih', s: 'pakai data'}, {e: '🧠', t: 'Bukan', s: 'kebetulan'}].map((k, i) => (
                <Kaca key={i} mulai={m + 30 + i * 8} style={{flex: 1, padding: 30, display: 'flex', alignItems: 'center', gap: 20}}>
                  <IkonGaya e={k.e} size={100} />
                  <div style={{fontSize: 40, color: C.teks, lineHeight: 1.1}}>
                    {k.t}
                    <br />
                    <b style={{color: C.lime}}>{k.s}</b>
                  </div>
                </Kaca>
              ))}
            </div>
            <Efek j="whoosh" at={m} v={0.3} />
            <Efek j="ding" at={m + 40} v={0.25} />
          </>
        );
      })()}

      {dalam(f, babak.eskrim) && (() => {
        const m = babak.eskrim.dari;
        const g = interpolate(f, [m + 40, m + 110], [0, 1], {...klem, easing: Easing.inOut(Easing.cubic)});
        const a = interpolate(g, [0, 1], [25, 45]);
        const b = interpolate(g, [0, 1], [75, 55]);
        const kiriPersen = Math.round((a + b) / 2);
        const X = (p: number) => 90 + (p / 100) * 900;
        return (
          <>
            <Judul kecil="Hukum Hotelling · 1929" besar={<>Dua penjual es krim di <Neon c={C.kuning}>satu pantai</Neon></>} mulai={m} />
            <Kaca mulai={m + 4} style={{position: 'absolute', left: 40, right: 40, top: 720, height: 640, padding: 0}}>
              <svg width="1000" height="640" viewBox="0 0 1000 640">
                {/* pembeli tersebar rata */}
                {Array.from({length: 30}, (_, i) => {
                  const p = (i + 0.5) * (100 / 30);
                  const keA = Math.abs(p - a) <= Math.abs(p - b);
                  return <circle key={i} cx={X(p) - 40} cy={380 + (i % 3) * 36} r="12" fill={keA ? C.cyan : C.magenta} opacity={interpolate(f, [m + 10 + i, m + 20 + i], [0, 0.9], klem)} />;
                })}
                <line x1="50" y1="320" x2="950" y2="320" stroke="white" strokeOpacity="0.3" strokeWidth="4" />
                <rect x={X(0) - 40} y="300" width={X(kiriPersen) - X(0)} height="40" fill={C.cyan} opacity="0.25" />
                <rect x={X(kiriPersen) - 40} y="300" width={X(100) - X(kiriPersen)} height="40" fill={C.magenta} opacity="0.25" />
                {[{p: a, c: C.cyan, l: 'A'}, {p: b, c: C.magenta, l: 'B'}].map((s, i) => (
                  <g key={i} transform={`translate(${X(s.p) - 40} 200)`}>
                    <circle r="54" fill={s.c} style={{filter: `drop-shadow(0 0 20px ${s.c})`}} />
                    <text y="18" textAnchor="middle" fontFamily={F} fontWeight={700} fontSize="54" fill="#0B1026">
                      {s.l}
                    </text>
                  </g>
                ))}
                <text x="500" y="560" textAnchor="middle" fontFamily={F} fontWeight={700} fontSize="46" fill="white">
                  Pangsa pasar: <tspan fill={C.cyan}>{kiriPersen}%</tspan> vs <tspan fill={C.magenta}>{100 - kiriPersen}%</tspan>
                </text>
                <text x="500" y="90" textAnchor="middle" fontFamily={F} fontWeight={500} fontSize="40" fill={C.redup}>
                  {g < 0.99 ? '→ keduanya bergeser ke tengah ←' : 'Titik paling ramai = paling untung'}
                </text>
              </svg>
            </Kaca>
            <div style={{position: 'absolute', left: 0, right: 0, top: 1420, display: 'flex', justifyContent: 'center'}}>
              <IkonGaya e="🍦" size={180} style={{filter: `drop-shadow(0 0 30px ${C.kuning})`}} />
            </div>
            <Efek j="whoosh" at={m} v={0.3} />
            <Efek j="whoosh" at={m + 40} v={0.25} />
            <Efek j="ding" at={m + 110} v={0.25} />
          </>
        );
      })()}

      {dalam(f, babak.ramai) && (() => {
        const m = babak.ramai.dari;
        return (
          <>
            <Judul kecil="Efek keramaian · ilustrasi" besar={<>Lokasi ramai = <Neon c={C.lime}>pembeli berlipat</Neon></>} mulai={m} />
            <PetaIso tinggiA={160} tinggiB={140} panas={interpolate(f, [m, m + 20], [0, 1], klem)} />
            <Kaca mulai={m + 8} style={{position: 'absolute', left: 70, right: 70, bottom: 150, display: 'flex', alignItems: 'flex-end', gap: 40, height: 330}}>
              {[{l: 'Jalan sepi', v: 150, c: C.redup}, {l: 'Jalan ramai', v: 900, c: C.lime}].map((d, i) => (
                <div key={i} style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
                  <div style={{fontSize: 44, fontWeight: 700, color: 'white'}}>{Math.round(interpolate(f, [m + 10, m + 40], [0, d.v], klem))}</div>
                  <div style={{width: '70%', height: interpolate(f, [m + 10, m + 40], [0, (d.v / 900) * 170], klem), background: d.c, borderRadius: 14, boxShadow: `0 0 30px ${d.c}`}} />
                  <div style={{fontSize: 34, color: C.redup}}>{d.l}</div>
                </div>
              ))}
            </Kaca>
            <Efek j="whoosh" at={m} v={0.3} />
          </>
        );
      })()}

      {dalam(f, babak.untung) && (() => {
        const m = babak.untung.dari;
        const p = interpolate(f, [m + 6, m + 40], [0, 0.78], {...klem, easing: Easing.out(Easing.cubic)});
        const r = 210;
        const kel = 2 * Math.PI * r;
        return (
          <>
            <Judul kecil="Kesimpulan" besar={<>Yang paling untung? <Neon c={C.kuning}>Kamu.</Neon></>} mulai={m} />
            <div style={{position: 'absolute', top: 700, width: '100%', display: 'flex', justifyContent: 'center'}}>
              <svg width="560" height="560" viewBox="0 0 560 560">
                <circle cx="280" cy="280" r={r} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="56" />
                <circle cx="280" cy="280" r={r} fill="none" stroke={C.kuning} strokeWidth="56" strokeLinecap="round" strokeDasharray={`${kel * p} ${kel}`} transform="rotate(-90 280 280)" style={{filter: `drop-shadow(0 0 24px ${C.kuning})`}} />
              </svg>
              <div style={{position: 'absolute', top: 150, textAlign: 'center'}}>
                <IkonGaya e="🤑" size={170} />
                <div style={{fontSize: 64, fontWeight: 700, color: 'white'}}>PROMO ↑</div>
              </div>
            </div>
            <Kaca mulai={m + 20} style={{position: 'absolute', left: 70, right: 70, top: 1340, padding: 34}}>
              <div style={{fontSize: 48, color: C.teks, lineHeight: 1.25}}>
                Persaingan dekat = <b style={{color: C.kuning}}>promo lebih sering</b> & harga lebih bersaing
              </div>
            </Kaca>
            <Efek j="whoosh" at={m} v={0.3} />
            <Efek j="ding" at={m + 40} v={0.3} />
          </>
        );
      })()}

      {/* ID kecil ala kanal data */}
      <div style={{position: 'absolute', bottom: 70, left: 70, fontSize: 30, color: C.redup, letterSpacing: 4}}>● BISNIS SEHARI-HARI · {String(Math.floor(f / fps)).padStart(2, '0')}s</div>
    </AbsoluteFill>
  );
};
