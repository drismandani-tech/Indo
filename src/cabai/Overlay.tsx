// Lapisan 2D: HUD level (atas), teks besar (y 70-76%), narasi kecil, lup saraf lidah, kilat.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import '@fontsource/montserrat/800.css';
import '@fontsource/montserrat/900.css';
import {LEVEL, NASKAH, TEKS_BESAR, clamp, fase, keluarBack, levelPada} from './waktu';

const FONT = "'Montserrat', sans-serif";
const W = 1080;
const H = 1920;
// Area aman YouTube Shorts: x 8%-82%, y <= 76%
const KIRI = Math.round(W * 0.08);
const KANAN = Math.round(W * 0.82);
const LEBAR_AMAN = KANAN - KIRI;

// ---------- HUD: y 4%-16% ----------
const HUD: React.FC<{t: number}> = ({t}) => {
  const lv = levelPada(t);
  if (!lv) {
    // hook: tampilkan judul seri
    const p = keluarBack(fase(t, 0.15, 0.5));
    return (
      <div style={{position: 'absolute', top: H * 0.04, left: KIRI, width: LEBAR_AMAN, boxSizing: 'border-box', padding: '22px 0 20px', borderRadius: 44, background: 'rgba(20,12,8,0.5)', display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${p})`}}>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 72, color: '#FFD21F', WebkitTextStroke: '12px #111', paintOrder: 'stroke fill', letterSpacing: 1, lineHeight: 1}}>LEVEL KEPEDASAN</div>
        <div style={{display: 'flex', gap: 10, marginTop: 18}}>
          {Array.from({length: 8}).map((_, i) => (
            <Img key={i} src={staticFile('ikon/1f336-fe0f.webp')} style={{width: 54, height: 54, filter: 'grayscale(1) brightness(0.55)', opacity: 0.75}} />
          ))}
        </div>
      </div>
    );
  }
  const d = t - lv.mulai;
  const pop = keluarBack(fase(d, 0, 0.32));
  const denyut = 1 + Math.max(0, 1 - d / 0.5) * 0.12;
  return (
    <div style={{position: 'absolute', top: H * 0.035, height: H * 0.13, left: KIRI, width: LEBAR_AMAN, boxSizing: 'border-box', padding: '14px 0 12px', borderRadius: 44, background: 'rgba(20,12,8,0.5)', boxShadow: '0 0 0 3px rgba(255,255,255,0.12) inset', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16, transform: `scale(${(0.6 + 0.4 * pop) * denyut})`}}>
        <div
          style={{
            background: lv.no >= 5 ? '#E8261C' : '#FFD21F',
            color: lv.no >= 5 ? '#fff' : '#111',
            border: '6px solid #111',
            borderRadius: 60,
            padding: '2px 22px',
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 40,
            boxShadow: '0 6px 0 #111',
            whiteSpace: 'nowrap',
          }}
        >
          LEVEL {lv.no}
        </div>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 38, color: '#FFD21F', WebkitTextStroke: '9px #111', paintOrder: 'stroke fill', lineHeight: 1, whiteSpace: 'nowrap', opacity: clamp(d / 0.25)}}>{lv.shu}</div>
      </div>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: lv.nama.length > 12 ? 60 : 66, color: '#fff', WebkitTextStroke: '12px #111', paintOrder: 'stroke fill', whiteSpace: 'nowrap', lineHeight: 1, transform: `scale(${0.7 + 0.3 * pop})`}}>{lv.nama}</div>
      <div style={{display: 'flex', gap: 8}}>
        {Array.from({length: 8}).map((_, i) => {
          const nyala = i < lv.no;
          const baru = i === lv.no - 1;
          const s = baru ? 0.4 + 0.6 * keluarBack(fase(d, 0.1, 0.45)) : 1;
          return (
            <Img
              key={i}
              src={staticFile('ikon/1f336-fe0f.webp')}
              style={{
                width: 50,
                height: 50,
                transform: `scale(${s}) rotate(${nyala ? Math.sin(t * 6 + i) * 6 : 0}deg)`,
                filter: nyala ? `drop-shadow(0 0 ${baru ? 14 : 6}px rgba(255,180,40,0.95))` : 'grayscale(1) brightness(0.5)',
                opacity: nyala ? 1 : 0.7,
              }}
            />
          );
        })}
      </div>
    </div>
  );
};

// ---------- teks besar y 70-76% ----------
const TeksBesar: React.FC<{t: number}> = ({t}) => {
  const k = TEKS_BESAR.find((x) => t >= x.mulai && t < x.akhir);
  if (!k) return null;
  const p = keluarBack(fase(t, k.mulai, k.mulai + 0.28));
  const keluar = clamp((k.akhir - t) / 0.15);
  const baris = k.teks.toUpperCase().split('\n');
  const terpanjang = Math.max(...baris.map((b) => b.length));
  const fs = baris.length > 1 ? 58 : Math.min(130, Math.floor((LEBAR_AMAN - 40) / (0.82 * terpanjang)));
  const warna = k.warna === 'kuning' ? '#FFD21F' : k.warna === 'merah' ? '#FF3B30' : '#FFFFFF';
  const goyang = Math.sin((t - k.mulai) * 5) * 1.5;
  return (
    <div
      style={{
        position: 'absolute',
        top: H * 0.7,
        height: H * 0.06,
        left: KIRI,
        width: LEBAR_AMAN,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `scale(${p * keluar}) rotate(${-1.5 + goyang * 0.6}deg)`,
      }}
    >
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: fs, lineHeight: 0.98, color: warna, WebkitTextStroke: `${Math.round(fs * 0.16)}px #111`, paintOrder: 'stroke fill', textAlign: 'center', textShadow: '0 8px 0 rgba(0,0,0,0.45)', whiteSpace: 'nowrap'}}>
        {baris.map((b, i) => (
          <div key={i}>{b}</div>
        ))}
      </div>
    </div>
  );
};

// ---------- narasi kecil (versi teks), y 80-88% ----------
const potongNarasi = () => {
  const hasil: {mulai: number; akhir: number; teks: string}[] = [];
  for (const n of NASKAH) {
    const kalimat = n.teks.match(/[^.!?]+[.!?]*/g)?.map((x) => x.trim()).filter(Boolean) ?? [n.teks];
    // gabungkan kalimat pendek supaya tidak berkedip terlalu cepat
    const grup: string[] = [];
    for (const k of kalimat) {
      if (grup.length && (grup[grup.length - 1].length + k.length < 46)) grup[grup.length - 1] += ' ' + k;
      else grup.push(k);
    }
    const total = grup.reduce((a, g) => a + g.length + 6, 0);
    let m = n.mulai;
    for (const g of grup) {
      const d = ((g.length + 6) / total) * (n.akhir - n.mulai);
      hasil.push({mulai: m, akhir: m + d, teks: g});
      m += d;
    }
  }
  return hasil;
};
const NARASI = potongNarasi();

const Narasi: React.FC<{t: number}> = ({t}) => {
  const n = NARASI.find((x) => t >= x.mulai && t < x.akhir);
  if (!n) return null;
  const p = clamp((t - n.mulai) / 0.15) * clamp((n.akhir - t) / 0.12);
  return (
    <div style={{position: 'absolute', top: H * 0.8, left: 70, right: 70, display: 'flex', justifyContent: 'center', opacity: p}}>
      <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 42, lineHeight: 1.2, color: '#fff', textAlign: 'center', WebkitTextStroke: '8px #111', paintOrder: 'stroke fill', textShadow: '0 4px 0 rgba(0,0,0,0.4)'}}>{n.teks}</div>
    </div>
  );
};

// ---------- lup bulat: saraf lidah ditipu kapsaisin (27-34 detik) ----------
const Lup: React.FC<{t: number}> = ({t}) => {
  if (t < 27.2 || t >= 34) return null;
  const p = keluarBack(fase(t, 27.2, 27.65));
  const tutup = clamp((34 - t) / 0.25);
  const D = 430;
  const kiri = KANAN - D;
  const atas = H * 0.175;
  const d = t - 27.2;
  // fase cerita di dalam lup
  const molekul = clamp((d - 0.4) / 1.6); // kapsaisin datang
  const nempel = d > 2.0;
  const sinyal = clamp((d - 2.3) / 1.2);
  const otakApi = d > 3.4;
  const reseptor = [
    [120, 300],
    [200, 318],
    [280, 322],
    [360, 306],
  ];
  return (
    <div style={{position: 'absolute', left: kiri, top: atas, width: D, height: D, transform: `scale(${p * tutup})`, transformOrigin: '20% 90%'}}>
      {/* gagang lup mengarah ke mulut Bang Kumis */}
      <div style={{position: 'absolute', left: -150, top: D - 70, width: 190, height: 40, background: 'linear-gradient(#6b4a2a,#3e2a17)', border: '7px solid #111', borderRadius: 20, transform: 'rotate(-38deg)', transformOrigin: 'right center'}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: '50%', border: '16px solid #111', boxShadow: 'inset 0 0 0 10px #c9ced6, 0 14px 0 rgba(0,0,0,0.35)', overflow: 'hidden', background: '#ffe9e4'}}>
        <svg width={D} height={D} viewBox="0 0 470 470" style={{position: 'absolute', inset: 0}}>
          {/* jaringan lidah */}
          <rect x="0" y="250" width="470" height="220" fill="#ff8f9c" />
          <path d="M0 260 Q 60 230 120 262 T 240 262 T 360 262 T 470 258 L470 470 L0 470 Z" fill="#ff7486" stroke="#111" strokeWidth="6" />
          {/* papila */}
          {[40, 100, 160, 220, 280, 340, 400, 450].map((x, i) => (
            <circle key={i} cx={x} cy={268 + (i % 2) * 6} r="14" fill="#ffa3b0" stroke="#111" strokeWidth="4" />
          ))}
          {/* saraf (kuning) naik ke otak */}
          {reseptor.map(([x, y], i) => (
            <g key={i}>
              <path d={`M${x} ${y + 10} C ${x} 400, ${235 + (i - 1.5) * 20} 420, ${235 + (i - 1.5) * 20} 470`} stroke="#ffcf3a" strokeWidth="9" fill="none" />
              <path d={`M${x} ${y + 10} C ${x} 400, ${235 + (i - 1.5) * 20} 420, ${235 + (i - 1.5) * 20} 470`} stroke="#111" strokeWidth="2.5" fill="none" />
              {/* reseptor (mangkuk) */}
              <path d={`M${x - 20} ${y - 8} Q ${x} ${y + 26} ${x + 20} ${y - 8}`} stroke="#111" strokeWidth="6" fill={nempel ? '#ff5a1f' : '#ffe07a'} />
              {/* pulsa sinyal berjalan */}
              {sinyal > 0 && <circle cx={x + ((235 + (i - 1.5) * 20) - x) * ((sinyal * 1.6 + i * 0.2) % 1)} cy={y + 10 + (460 - y - 10) * ((sinyal * 1.6 + i * 0.2) % 1)} r="11" fill="#fff36a" stroke="#111" strokeWidth="3" />}
            </g>
          ))}
          {/* molekul kapsaisin */}
          {reseptor.map(([x, y], i) => {
            const mx = x + (1 - molekul) * (i % 2 ? 160 : -160);
            const my = y - 18 - (1 - molekul) * 170;
            return (
              <g key={'m' + i} transform={`translate(${mx} ${my}) rotate(${(1 - molekul) * 200 + i * 30})`}>
                <circle cx="-12" cy="0" r="11" fill="#e8261c" stroke="#111" strokeWidth="4" />
                <circle cx="10" cy="-4" r="9" fill="#e8261c" stroke="#111" strokeWidth="4" />
                <line x1="-2" y1="-2" x2="2" y2="-3" stroke="#111" strokeWidth="4" />
              </g>
            );
          })}
          {/* api palsu muncul dari reseptor */}
          {nempel &&
            reseptor.map(([x, y], i) => {
              const s = 0.6 + 0.4 * Math.sin(t * 14 + i);
              return <path key={'f' + i} transform={`translate(${x} ${y - 30}) scale(${s})`} d="M0 -46 C 22 -20 22 0 0 6 C -22 0 -22 -20 0 -46 Z" fill="#ff8a1a" stroke="#111" strokeWidth="4" opacity={0.95} />;
            })}
        </svg>
        {/* label */}
        <div style={{position: 'absolute', top: 138, left: 60, right: 60, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 28, color: '#111'}}>{nempel ? 'Saraf: "ADA API!"' : 'Kapsaisin datang...'}</div>
        <div style={{position: 'absolute', top: 174, left: 70, right: 70, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 20, color: '#7a1a1a'}}>saraf panas di lidah</div>
        {/* otak mengira terbakar */}
        <div style={{position: 'absolute', left: D / 2 - 45, top: 42, width: 90, height: 90, transform: `scale(${otakApi ? 1 + Math.sin(t * 10) * 0.05 : 0.9})`}}>
          <Img src={staticFile('ikon/1f9e0.webp')} style={{width: 90, height: 90, opacity: sinyal > 0 ? 1 : 0.35}} />
          {otakApi && <Img src={staticFile('ikon/1f525.webp')} style={{position: 'absolute', right: -50, top: -6, width: 60, height: 60}} />}
        </div>
      </div>
      {/* kilau kaca */}
      <div style={{position: 'absolute', left: 60, top: 50, width: 140, height: 60, borderRadius: '50%', background: 'rgba(255,255,255,0.35)', transform: 'rotate(-30deg)'}} />
    </div>
  );
};

// ---------- kilat, warna hangat, merah saat pedas ----------
const Suasana: React.FC<{t: number}> = ({t}) => {
  const kilat = (a: number, b: number) => (t < a || t > b ? 0 : 1 - (t - a) / (b - a));
  let putih = Math.max(kilat(41, 41.35) * 0.85, kilat(23.1, 23.3) * 0.4);
  for (const l of LEVEL) putih = Math.max(putih, kilat(l.mulai, l.mulai + 0.15) * 0.35);
  const lv = levelPada(t);
  const panas = lv ? (lv.no >= 5 && t < 27 ? 0.22 : lv.no === 6 ? 0.18 : lv.no === 4 ? 0.1 : 0) : 0;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {/* color grading hangat-cerah */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(255,190,120,0.10), rgba(255,140,60,0.06))', mixBlendMode: 'soft-light'}} />
      {panas > 0 && <AbsoluteFill style={{boxShadow: `inset 0 0 220px 60px rgba(255,40,0,${panas * (0.75 + 0.25 * Math.sin(t * 8))})`}} />}
      {putih > 0 && <AbsoluteFill style={{background: '#fffaf0', opacity: putih}} />}
    </AbsoluteFill>
  );
};

export const Lapisan: React.FC<{t: number}> = ({t}) => (
  <>
    <Suasana t={t} />
    <HUD t={t} />
    <Lup t={t} />
    <TeksBesar t={t} />
  </>
);
