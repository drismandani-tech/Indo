// GAYA 1 — Maskot kartun yang "berakting" menjelaskan cerita.
import '@fontsource/baloo-2/700.css';
import '@fontsource/baloo-2/800.css';
import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Easing, random} from 'remotion';
import {babak, dalam, Efek, IkonGaya} from './bersama';

const F = '"Baloo 2", sans-serif';
const C = {langit1: '#7DD3FC', langit2: '#E0F7FF', jalan: '#475569', trotoar: '#CBD5E1', kuning: '#FFC83D', tinta: '#1E1B4B', merah: '#EF4444', biru: '#2563EB', pasir: '#FDE68A', laut: '#38BDF8'};

// ---------- Maskot: koin emas bernama "Si Koin" ----------
const Maskot: React.FC<{x: number; y: number; skala?: number; bicara?: boolean; pose?: 'garuk' | 'tunjuk' | 'senang' | 'biasa'; t: number}> = ({
  x,
  y,
  skala = 1,
  bicara = false,
  pose = 'biasa',
  t,
}) => {
  const kedip = t % 90 > 84 ? 0.1 : 1;
  const mulut = bicara ? 6 + Math.abs(Math.sin(t / 2.2)) * 18 : 6;
  const lompat = pose === 'senang' ? -Math.abs(Math.sin(t / 5)) * 60 : Math.sin(t / 8) * 4;
  const lenganKanan =
    pose === 'garuk' ? 'M150 120 Q 200 60 165 20' : pose === 'tunjuk' ? `M150 130 Q 210 ${100 + Math.sin(t / 3) * 12} 250 ${70 + Math.sin(t / 3) * 20}` : pose === 'senang' ? 'M150 120 Q 210 70 220 10' : 'M150 140 Q 190 170 200 210';
  const lenganKiri = pose === 'senang' ? 'M50 120 Q -10 70 -20 10' : 'M50 140 Q 10 170 0 210';
  return (
    <svg width={300 * skala} height={360 * skala} viewBox="-60 -40 320 400" style={{position: 'absolute', left: x - 150 * skala, top: y - 180 * skala + lompat * skala, overflow: 'visible'}}>
      <ellipse cx="100" cy="345" rx="80" ry="14" fill="rgba(0,0,0,0.18)" />
      {/* kaki */}
      <path d="M75 250 L 65 330" stroke={C.tinta} strokeWidth="12" strokeLinecap="round" />
      <path d="M125 250 L 135 330" stroke={C.tinta} strokeWidth="12" strokeLinecap="round" />
      <ellipse cx="58" cy="334" rx="24" ry="12" fill={C.merah} stroke={C.tinta} strokeWidth="6" />
      <ellipse cx="142" cy="334" rx="24" ry="12" fill={C.merah} stroke={C.tinta} strokeWidth="6" />
      {/* lengan */}
      <path d={lenganKiri} stroke={C.tinta} strokeWidth="12" fill="none" strokeLinecap="round" />
      <path d={lenganKanan} stroke={C.tinta} strokeWidth="12" fill="none" strokeLinecap="round" />
      {/* badan koin */}
      <circle cx="100" cy="150" r="112" fill="#E8A317" stroke={C.tinta} strokeWidth="8" />
      <circle cx="100" cy="150" r="92" fill={C.kuning} />
      <path d="M40 90 A 90 90 0 0 1 120 62" stroke="#FFF3C4" strokeWidth="14" fill="none" strokeLinecap="round" />
      {/* mata */}
      <ellipse cx="72" cy="135" rx="16" ry={22 * kedip} fill="white" stroke={C.tinta} strokeWidth="5" />
      <ellipse cx="128" cy="135" rx="16" ry={22 * kedip} fill="white" stroke={C.tinta} strokeWidth="5" />
      {kedip > 0.5 ? (
        <>
          <circle cx="76" cy="140" r="8" fill={C.tinta} />
          <circle cx="132" cy="140" r="8" fill={C.tinta} />
        </>
      ) : null}
      <path d={pose === 'garuk' ? 'M55 100 L 88 108' : 'M55 104 L 88 100'} stroke={C.tinta} strokeWidth="6" strokeLinecap="round" />
      <path d={pose === 'garuk' ? 'M112 100 L 145 96' : 'M112 100 L 145 104'} stroke={C.tinta} strokeWidth="6" strokeLinecap="round" />
      {/* pipi */}
      <ellipse cx="55" cy="175" rx="14" ry="9" fill="#FB7185" opacity="0.6" />
      <ellipse cx="145" cy="175" rx="14" ry="9" fill="#FB7185" opacity="0.6" />
      {/* mulut */}
      <ellipse cx="100" cy="190" rx={pose === 'senang' ? 30 : 20} ry={pose === 'senang' ? 22 : mulut} fill="#7F1D1D" stroke={C.tinta} strokeWidth="5" />
      <text x="100" y="268" textAnchor="middle" fontFamily={F} fontWeight={800} fontSize="34" fill={C.tinta}>
        Rp
      </text>
    </svg>
  );
};

// ---------- Balon kata ----------
const Balon: React.FC<{teks: React.ReactNode; x: number; y: number; mulai: number; lebar?: number}> = ({teks, x, y, mulai, lebar = 760}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - mulai, fps, config: {damping: 11}});
  return (
    <div
      style={{
        position: 'absolute',
        left: x - lebar / 2,
        top: y,
        width: lebar,
        background: 'white',
        border: `8px solid ${C.tinta}`,
        borderRadius: 50,
        padding: '26px 40px',
        fontFamily: F,
        fontWeight: 800,
        fontSize: 64,
        lineHeight: 1.1,
        color: C.tinta,
        textAlign: 'center',
        transform: `scale(${s})`,
        transformOrigin: '50% 100%',
        boxShadow: `0 14px 0 rgba(30,27,75,0.25)`,
      }}
    >
      {teks}
      <div style={{position: 'absolute', bottom: -44, left: '50%', marginLeft: -24, width: 0, height: 0, borderLeft: '24px solid transparent', borderRight: '24px solid transparent', borderTop: `44px solid ${C.tinta}`}} />
    </div>
  );
};

const Stabilo: React.FC<{children: React.ReactNode; c?: string}> = ({children, c = C.kuning}) => (
  <span style={{background: `linear-gradient(transparent 55%, ${c} 55%)`, padding: '0 6px'}}>{children}</span>
);

// ---------- Toko SVG ----------
const Toko: React.FC<{x: number; nama: string; warna: string; aksen: string}> = ({x, nama, warna, aksen}) => (
  <svg width="480" height="560" viewBox="0 0 480 560" style={{position: 'absolute', left: x, top: 640}}>
    <rect x="20" y="80" width="440" height="470" fill="#F8FAFC" stroke={C.tinta} strokeWidth="8" />
    <rect x="0" y="40" width="480" height="110" rx="14" fill={warna} stroke={C.tinta} strokeWidth="8" />
    <text x="240" y="118" textAnchor="middle" fontFamily={F} fontWeight={800} fontSize="64" fill="white">
      {nama}
    </text>
    {/* tenda bergaris */}
    {Array.from({length: 8}, (_, i) => (
      <path key={i} d={`M${20 + i * 55} 150 h55 v40 q-27.5 26 -55 0 z`} fill={i % 2 ? 'white' : aksen} stroke={C.tinta} strokeWidth="5" />
    ))}
    <rect x="60" y="240" width="180" height="200" fill="#BAE6FD" stroke={C.tinta} strokeWidth="7" />
    <path d="M80 260 L 130 260 L 80 320 Z" fill="white" opacity="0.6" />
    <rect x="280" y="240" width="140" height="310" fill="#93C5FD" stroke={C.tinta} strokeWidth="7" />
    <circle cx="300" cy="400" r="9" fill={C.tinta} />
  </svg>
);

const Jalan: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill>
    <AbsoluteFill style={{background: `linear-gradient(${C.langit1}, ${C.langit2} 60%)`}} />
    <div style={{position: 'absolute', right: 90, top: 150, width: 170, height: 170, borderRadius: '50%', background: '#FDE047', boxShadow: '0 0 0 30px rgba(253,224,71,0.3), 0 0 0 70px rgba(253,224,71,0.15)'}} />
    {[0, 1, 2].map((i) => (
      <div key={i} style={{position: 'absolute', top: 260 + i * 140, left: ((t * (1 + i * 0.4) + i * 400) % 1500) - 300, width: 260, height: 80, background: 'white', borderRadius: 60, boxShadow: '60px -30px 0 -10px white, -50px -10px 0 -15px white'}} />
    ))}
    <div style={{position: 'absolute', top: 1190, left: 0, right: 0, height: 80, background: C.trotoar, borderTop: `8px solid ${C.tinta}`}} />
    <div style={{position: 'absolute', top: 1270, left: 0, right: 0, bottom: 0, background: C.jalan}} />
    {Array.from({length: 6}, (_, i) => (
      <div key={i} style={{position: 'absolute', top: 1500, left: ((i * 260 - t * 6) % 1560) + 1560 * (((i * 260 - t * 6) % 1560) < -200 ? 1 : 0) - 200, width: 140, height: 22, background: 'white', borderRadius: 10}} />
    ))}
  </AbsoluteFill>
);

const Orang: React.FC<{x: number; y: number; c: string; t: number; i: number}> = ({x, y, c, t, i}) => {
  const ayun = Math.sin(t / 3 + i) * 10;
  return (
    <svg width="90" height="170" viewBox="0 0 90 170" style={{position: 'absolute', left: x, top: y}}>
      <circle cx="45" cy="30" r="24" fill="#FCD9B6" stroke={C.tinta} strokeWidth="5" />
      <rect x="20" y="58" width="50" height="62" rx="18" fill={c} stroke={C.tinta} strokeWidth="5" />
      <path d={`M35 118 L ${30 + ayun} 165`} stroke={C.tinta} strokeWidth="9" strokeLinecap="round" />
      <path d={`M55 118 L ${60 - ayun} 165`} stroke={C.tinta} strokeWidth="9" strokeLinecap="round" />
    </svg>
  );
};

const Judul: React.FC<{teks: React.ReactNode; mulai: number}> = ({teks, mulai}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - mulai, fps, config: {damping: 12}});
  return (
    <div style={{position: 'absolute', top: 120, left: 50, right: 50, textAlign: 'center', fontFamily: F, fontWeight: 800, fontSize: 92, lineHeight: 1.02, color: 'white', WebkitTextStroke: `14px ${C.tinta}`, paintOrder: 'stroke fill', transform: `translateY(${(1 - s) * -200}px) rotate(-2deg)`, textShadow: `0 12px 0 ${C.tinta}`}}>
      {teks}
    </div>
  );
};

export const Gaya1Maskot: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{fontFamily: F, overflow: 'hidden'}}>
      {/* --- Jalan dengan dua toko --- */}
      {(dalam(f, babak.hook) || dalam(f, babak.bukan) || dalam(f, babak.ramai) || dalam(f, babak.untung)) && (
        <AbsoluteFill
          style={{
            transform: dalam(f, babak.bukan)
              ? `scale(${interpolate(f, [babak.bukan.dari, babak.bukan.dari + 12], [1, 1.35], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)})}) translateY(-120px)`
              : 'none',
          }}
        >
          <Jalan t={f} />
          <Toko x={40} nama="Indomaret" warna={C.biru} aksen="#FACC15" />
          <Toko x={560} nama="Alfamart" warna={C.merah} aksen="#3B82F6" />
          {dalam(f, babak.ramai) || dalam(f, babak.untung)
            ? Array.from({length: 9}, (_, i) => {
                const lt = f - babak.ramai.dari;
                const x = ((i * 170 + lt * (5 + (i % 3))) % 1300) - 150;
                return <Orang key={i} x={x} y={1130 + (i % 3) * 30} c={[C.merah, C.biru, '#22C55E', '#A855F7'][i % 4]} t={f} i={i} />;
              })
            : null}
          {dalam(f, babak.ramai)
            ? [0, 1, 2, 3].map((i) => {
                const m = babak.ramai.dari + 8 + i * 12;
                const s = spring({frame: f - m, fps, config: {damping: 10}});
                return (
                  <div key={i} style={{position: 'absolute', left: 140 + i * 220, top: 560 - (f - m) * 2, transform: `scale(${s})`, fontWeight: 800, fontSize: 64, color: '#16A34A', WebkitTextStroke: `8px white`, paintOrder: 'stroke fill'}}>
                    +Rp
                  </div>
                );
              })
            : null}
        </AbsoluteFill>
      )}

      {dalam(f, babak.hook) && (
        <>
          <Judul teks={<>Kenapa SELALU<br />sebelahan? 🤔</>} mulai={2} />
          <Maskot x={540} y={1450} skala={1.3} pose="garuk" bicara={f > 30} t={f} />
          <Balon teks={<>Kok mereka <Stabilo>dempetan</Stabilo> terus ya?</>} x={540} y={900} mulai={28} lebar={700} />
          <Efek j="pop" at={2} />
          <Efek j="boing" at={28} v={0.3} />
        </>
      )}

      {dalam(f, babak.bukan) && (
        <>
          <Maskot x={540} y={1450} skala={1.5} pose="tunjuk" bicara t={f} />
          <Balon teks={<>Bukan kebetulan!<br /><Stabilo>Ini strategi</Stabilo> 🧠</>} x={540} y={640} mulai={babak.bukan.dari + 4} />
          <Efek j="whoosh" at={babak.bukan.dari} />
          <Efek j="pop" at={babak.bukan.dari + 4} />
        </>
      )}

      {/* --- Pantai: penjual es krim pindah ke tengah --- */}
      {dalam(f, babak.eskrim) && (() => {
        const lt = f - babak.eskrim.dari;
        const geser = interpolate(lt, [40, 100], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
        const kiri = interpolate(geser, [0, 1], [90, 330]);
        const kanan = interpolate(geser, [0, 1], [790, 560]);
        return (
          <AbsoluteFill>
            <AbsoluteFill style={{background: `linear-gradient(${C.langit1}, ${C.langit2} 40%)`}} />
            <div style={{position: 'absolute', top: 640, left: -50, right: -50, height: 260, background: C.laut, borderRadius: '0 0 50% 50% / 0 0 40px 40px'}} />
            {Array.from({length: 7}, (_, i) => (
              <div key={i} style={{position: 'absolute', top: 700 + (i % 2) * 60, left: ((i * 190 + lt * 3) % 1300) - 150, width: 120, height: 14, borderRadius: 10, background: 'rgba(255,255,255,0.7)'}} />
            ))}
            <div style={{position: 'absolute', top: 880, left: 0, right: 0, bottom: 0, background: C.pasir}} />
            {/* pengunjung pantai berkumpul di tengah */}
            {Array.from({length: 10}, (_, i) => (
              <Orang key={i} x={300 + (random(`o${i}`) - 0.5) * 500 + 140} y={1380 + (i % 3) * 80} c={['#F97316', '#22C55E', C.biru, '#A855F7'][i % 4]} t={f} i={i} />
            ))}
            {[{x: kiri, l: 'A', c: '#F472B6'}, {x: kanan, l: 'B', c: '#60A5FA'}].map((p, i) => (
              <div key={i} style={{position: 'absolute', left: p.x, top: 960, width: 200, textAlign: 'center'}}>
                <div style={{width: 200, height: 70, background: p.c, border: `6px solid ${C.tinta}`, borderRadius: '100px 100px 10px 10px'}} />
                <div style={{width: 10, height: 90, background: C.tinta, margin: '0 auto'}} />
                <div style={{width: 170, height: 110, margin: '0 auto', background: 'white', border: `6px solid ${C.tinta}`, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                  <IkonGaya e="🍦" size={90} />
                </div>
                <div style={{fontWeight: 800, fontSize: 52, color: C.tinta}}>Penjual {p.l}</div>
              </div>
            ))}
            <div style={{position: 'absolute', top: 130, left: 60, right: 60}}>
              <Balon teks={<>Penjual es krim pasti<br />pindah ke <Stabilo>tengah</Stabilo>!</>} x={480} y={0} mulai={babak.eskrim.dari + 6} lebar={880} />
            </div>
            {geser > 0.98 ? (
              <div style={{position: 'absolute', top: 480, width: '100%', textAlign: 'center', fontWeight: 800, fontSize: 74, color: C.merah, WebkitTextStroke: '10px white', paintOrder: 'stroke fill', transform: `scale(${spring({frame: lt - 100, fps, config: {damping: 9}})})`}}>
                Tempat pembeli paling banyak!
              </div>
            ) : null}
            <Maskot x={900} y={1700} skala={0.8} pose="tunjuk" bicara t={f} />
            <Efek j="whoosh" at={babak.eskrim.dari} />
            <Efek j="whoosh" at={babak.eskrim.dari + 40} v={0.3} />
            <Efek j="ding" at={babak.eskrim.dari + 100} v={0.3} />
          </AbsoluteFill>
        );
      })()}

      {dalam(f, babak.ramai) && (
        <>
          <Judul teks={<>Ikut keramaian =<br />pembeli banjir! 👥</>} mulai={babak.ramai.dari} />
          <Efek j="whoosh" at={babak.ramai.dari} />
        </>
      )}

      {dalam(f, babak.untung) && (
        <>
          <AbsoluteFill style={{background: 'rgba(30,27,75,0.35)'}} />
          <Maskot x={540} y={1380} skala={1.5} pose="senang" t={f} />
          <Balon teks={<>Yang untung? <Stabilo>KAMU!</Stabilo><br />Promo makin banyak 🤑</>} x={540} y={420} mulai={babak.untung.dari + 4} />
          {Array.from({length: 30}, (_, i) => {
            const lt = (f - babak.untung.dari) / fps;
            const x = 540 + (random(`c${i}`) - 0.5) * 1400 * lt;
            const y = 1000 - 1500 * lt * (0.5 + random(`v${i}`)) + 1800 * lt * lt;
            return <div key={i} style={{position: 'absolute', left: x, top: y, width: 22, height: 12, background: [C.kuning, C.merah, C.biru, '#22C55E'][i % 4], transform: `rotate(${lt * 600 * (i % 2 ? 1 : -1)}deg)`}} />;
          })}
          <Efek j="whoosh" at={babak.untung.dari} />
          <Efek j="ding" at={babak.untung.dari + 4} />
        </>
      )}
    </AbsoluteFill>
  );
};
