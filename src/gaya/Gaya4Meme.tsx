// GAYA 4 — Meme / TikTok: potongan super cepat, teks raksasa, zoom hentak, stiker, efek lucu.
import '@fontsource/anton/400.css';
import React from 'react';
import {AbsoluteFill, interpolate, random, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Efek, IkonGaya, type JenisEfek} from './bersama';

const KUNING = '#FFE600';
const MERAH = '#FF2D55';
const HITAM = '#0A0A0A';
const PUTIH = '#FFFFFF';
const BIRU = '#2F6BFF';

type Potongan = {
  dari: number;
  latar: string;
  baris: {t: string; c?: string; u?: number}[];
  stiker?: {e: string; x: number; y: number; s: number; r: number}[];
  efek?: JenisEfek;
  goyang?: boolean;
  garisCepat?: boolean;
  atas?: string;
  lingkaran?: boolean;
};

// Satu adegan = beberapa potongan cepat (0.5–1.5 detik)
const potongan: Potongan[] = [
  {dari: 0, latar: HITAM, atas: 'POV:', baris: [{t: 'Kamu baru', u: 150}, {t: 'sadar...', u: 150, c: KUNING}], efek: 'pop'},
  {dari: 30, latar: BIRU, baris: [{t: 'INDOMARET', u: 170}, {t: '🤝', u: 10}, {t: 'ALFAMART', u: 170, c: KUNING}], stiker: [{e: '🏪', x: 230, y: 1320, s: 300, r: -12}, {e: '🏪', x: 850, y: 1320, s: 300, r: 12}], efek: 'boom', goyang: true},
  {dari: 70, latar: KUNING, baris: [{t: 'SELALU', u: 200, c: HITAM}, {t: 'SEBELAHAN', u: 190, c: MERAH}], stiker: [{e: '😱', x: 540, y: 1350, s: 380, r: 8}], efek: 'boing', lingkaran: true},
  {dari: 120, latar: HITAM, baris: [{t: 'BUKAN', u: 220}, {t: 'KEBETULAN', u: 180, c: MERAH}], stiker: [{e: '❌', x: 540, y: 1330, s: 320, r: -6}], efek: 'boom', goyang: true},
  {dari: 160, latar: MERAH, baris: [{t: 'INI', u: 200}, {t: 'STRATEGI', u: 210, c: KUNING}], stiker: [{e: '🧠', x: 300, y: 1350, s: 300, r: -15}, {e: '🔥', x: 790, y: 1330, s: 300, r: 15}], efek: 'boom', goyang: true, garisCepat: true},
  {dari: 210, latar: HITAM, atas: 'Penjual es krim be like:', baris: [], efek: 'whoosh'},
  {dari: 330, latar: KUNING, baris: [{t: 'TENGAH', u: 220, c: HITAM}, {t: '= CUAN', u: 200, c: MERAH}], stiker: [{e: '💰', x: 540, y: 1340, s: 360, r: 0}], efek: 'ding', garisCepat: true},
  {dari: 360, latar: BIRU, baris: [{t: 'RAMAI 👀', u: 190}], stiker: [{e: '🧑‍🤝‍🧑', x: 540, y: 1300, s: 400, r: -5}], efek: 'pop'},
  {dari: 398, latar: HITAM, baris: [{t: 'PEMBELI', u: 190}, {t: 'NAIK', u: 230, c: KUNING}], stiker: [{e: '📈', x: 540, y: 1320, s: 380, r: 6}], efek: 'boom', goyang: true},
  {dari: 435, latar: MERAH, baris: [{t: 'YANG UNTUNG?', u: 150}, {t: 'KAMU', u: 260, c: KUNING}], stiker: [{e: '🤑', x: 540, y: 1350, s: 420, r: -8}], efek: 'boom', goyang: true, garisCepat: true},
  {dari: 480, latar: HITAM, baris: [{t: 'PROMO', u: 200, c: KUNING}, {t: 'PERANG', u: 200}], stiker: [{e: '💸', x: 280, y: 1330, s: 280, r: -14}, {e: '🛍️', x: 800, y: 1330, s: 280, r: 14}], efek: 'ding'},
];

const Teks: React.FC<{t: string; c?: string; u?: number; mulai: number; i: number}> = ({t, c = PUTIH, u = 160, mulai, i}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - mulai - i * 4, fps, config: {damping: 9, stiffness: 260, mass: 0.5}});
  if (f < mulai + i * 4) return null;
  return (
    <div
      style={{
        fontFamily: 'Anton, sans-serif',
        fontSize: u,
        lineHeight: 1.05,
        color: c,
        textAlign: 'center',
        WebkitTextStroke: `${u * 0.09}px ${c === HITAM ? PUTIH : HITAM}`,
        paintOrder: 'stroke fill',
        textShadow: `0 ${u * 0.07}px 0 ${c === HITAM ? PUTIH : HITAM}`,
        transform: `scale(${0.4 + s * 0.6}) rotate(${(i % 2 ? 2 : -2) * (1 - s)}deg)`,
        textTransform: 'uppercase',
      }}
    >
      {t}
    </div>
  );
};

const GarisCepat: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{opacity: 0.35}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        {Array.from({length: 40}, (_, i) => {
          const a = (i / 40) * Math.PI * 2 + random(`g${i}`) * 0.1;
          const r1 = 500 + random(`r${i}-${Math.floor(f / 2)}`) * 250;
          return <line key={i} x1={540 + Math.cos(a) * r1} y1={960 + Math.sin(a) * r1} x2={540 + Math.cos(a) * 1400} y2={960 + Math.sin(a) * 1400} stroke={PUTIH} strokeWidth={6 + random(`w${i}`) * 10} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

const AdeganEsKrim: React.FC<{mulai: number}> = ({mulai}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const lt = f - mulai;
  const tabrak = spring({frame: lt - 30, fps, config: {damping: 7, stiffness: 200}});
  const kiri = interpolate(tabrak, [0, 1], [-200, 300]);
  const kanan = interpolate(tabrak, [0, 1], [1280, 780]);
  return (
    <>
      <div style={{position: 'absolute', left: kiri - 170, top: 820}}>
        <IkonGaya e="🍦" size={340} style={{transform: 'rotate(-20deg)'}} />
      </div>
      <div style={{position: 'absolute', left: kanan - 170, top: 820}}>
        <IkonGaya e="🍦" size={340} style={{transform: 'scaleX(-1) rotate(-20deg)'}} />
      </div>
      {lt > 40 && (
        <div style={{position: 'absolute', top: 1260, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
          <Teks t="*geser ke tengah*" u={110} c={KUNING} mulai={mulai + 40} i={0} />
          {lt > 70 && <Teks t="WKWKWK 😂" u={130} mulai={mulai + 70} i={0} />}
        </div>
      )}
      <Efek j="boing" at={mulai + 30} />
      <Efek j="boom" at={mulai + 36} v={0.35} />
      <Efek j="pop" at={mulai + 70} />
    </>
  );
};

export const Gaya4Meme: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  let idx = 0;
  for (let i = 0; i < potongan.length; i++) if (f >= potongan[i].dari) idx = i;
  const p = potongan[idx];
  const lt = f - p.dari;
  const hentak = interpolate(lt, [0, 5], [1.35, 1], {extrapolateRight: 'clamp'});
  const goyang = p.goyang && lt < 12 ? {x: (random(`x${f}`) - 0.5) * 50 * (1 - lt / 12), y: (random(`y${f}`) - 0.5) * 50 * (1 - lt / 12)} : {x: 0, y: 0};
  const kilat = lt < 3 ? 1 - lt / 3 : 0;
  return (
    <AbsoluteFill style={{background: p.latar, overflow: 'hidden'}}>
      {p.garisCepat && <GarisCepat />}
      <AbsoluteFill style={{transform: `translate(${goyang.x}px, ${goyang.y}px) scale(${hentak + lt * 0.002})`}}>
        {p.atas && (
          <div style={{position: 'absolute', top: idx === 5 ? 380 : 330, width: '100%', textAlign: 'center', fontFamily: 'Anton', fontSize: idx === 5 ? 86 : 130, color: KUNING, WebkitTextStroke: `10px ${HITAM}`, paintOrder: 'stroke fill'}}>
            {p.atas}
          </div>
        )}
        <div style={{position: 'absolute', top: p.atas ? 560 : 420, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
          {p.baris.map((b, i) =>
            b.t === '🤝' ? (
              <div key={i} style={{transform: `scale(${spring({frame: lt - 4, fps, config: {damping: 8}})})`}}>
                <IkonGaya e="🤝" size={200} />
              </div>
            ) : (
              <Teks key={i} t={b.t} c={b.c} u={b.u} mulai={p.dari} i={i} />
            ),
          )}
        </div>
        {(p.stiker ?? []).map((s, i) => {
          const sp = spring({frame: lt - 6 - i * 4, fps, config: {damping: 8, stiffness: 220}});
          return (
            <div key={i} style={{position: 'absolute', left: s.x - s.s / 2, top: s.y - s.s / 2, transform: `scale(${sp}) rotate(${s.r + Math.sin(f / 4 + i) * 4}deg)`}}>
              <IkonGaya e={s.e} size={s.s} style={{filter: 'drop-shadow(8px 0 0 white) drop-shadow(-8px 0 0 white) drop-shadow(0 8px 0 white) drop-shadow(0 -8px 0 white) drop-shadow(0 20px 20px rgba(0,0,0,0.4))'}} />
            </div>
          );
        })}
        {p.lingkaran && lt > 14 && (
          <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
            <ellipse cx="540" cy="760" rx="470" ry="130" fill="none" stroke={MERAH} strokeWidth="16" pathLength={1} strokeDasharray="1 1" strokeDashoffset={interpolate(lt, [14, 24], [1, 0], {extrapolateRight: 'clamp'})} transform="rotate(-4 540 760)" />
          </svg>
        )}
        {idx === 5 && <AdeganEsKrim mulai={p.dari} />}
      </AbsoluteFill>
      {/* kilat putih tiap potongan */}
      <AbsoluteFill style={{background: PUTIH, opacity: kilat * 0.6}} />
      {/* bar ala TikTok */}
      <div style={{position: 'absolute', bottom: 110, left: 60, right: 60, height: 14, background: 'rgba(255,255,255,0.3)', borderRadius: 10}}>
        <div style={{width: `${(f / (17 * fps)) * 100}%`, height: '100%', background: PUTIH, borderRadius: 10}} />
      </div>
      {potongan.map((q, i) => (q.efek ? <Efek key={i} j={q.efek} at={q.dari} v={q.efek === 'boom' ? 0.45 : 0.35} /> : null))}
    </AbsoluteFill>
  );
};
