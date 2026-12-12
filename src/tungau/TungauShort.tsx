// Shorts "KAMU TIDAK SENDIRIAN" — fakta tungau wajah.
// Tata letak: latar hitam, teks di atas (y 6–22%), pita footage 16:9 di tengah (y 42–73%),
// nama channel kecil abu-abu di y 90%.
import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, getStaticFiles, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/montserrat/800.css';
import {Mikroskop, Tungau} from './Mikroskop';
import {BATAS_GLITCH, H, NAMA_CHANNEL, PITA_ATAS, PITA_TINGGI as P, POTONG, TEKS, W, acak, clamp, fase, halus, halusSekali, lerp} from './waktu';

const FONT = "'Montserrat', sans-serif";
const KUNING = '#FFD21F';

export const Tata = React.createContext({penuh: false, tinggi: P, tegak: false});

const adaFile = (nama: string) => getStaticFiles().some((s) => s.name === nama);

// ---------- klip stok ----------
const Klip: React.FC<{id: number; detik: number; zoom: (f: number) => number; blur?: (f: number) => number; asal?: string; posisiPenuh?: string}> = ({id, detik, zoom, blur, asal = '50% 50%', posisiPenuh = '50% 50%'}) => {
  const f = useCurrentFrame();
  const {penuh} = React.useContext(Tata);
  if (penuh) asal = posisiPenuh;
  const nama = `stock/${id}.mp4`;
  const gaya: React.CSSProperties = {position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: penuh ? posisiPenuh : '50% 50%', transform: `scale(${zoom(f)})`, transformOrigin: asal, filter: blur ? `blur(${blur(f)}px)` : undefined};
  if (!adaFile(nama)) {
    return <div style={{...gaya, background: '#333', color: '#aaa', fontFamily: FONT, fontSize: 40, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>klip {id} belum diunduh</div>;
  }
  return <OffthreadVideo src={staticFile(nama)} trimBefore={Math.round(detik * 60)} muted style={gaya} />;
};

const Potong: React.FC<{r: readonly [number, number]; children: React.ReactNode}> = ({r, children}) => (
  <Sequence from={r[0]} durationInFrames={r[1] - r[0]} layout="none">
    <AbsoluteFill>{children}</AbsoluteFill>
  </Sequence>
);

// ---------- CTA akhir (desain sendiri) ----------
const CTA: React.FC = () => {
  const f = useCurrentFrame(); // 0..120
  const {tinggi} = React.useContext(Tata);
  const masuk = halusSekali(fase(f, 0, 18));
  const tombol = fase(f, 14, 30);
  const pop = tombol < 1 ? 1 - Math.pow(1 - tombol, 3) * Math.cos(tombol * 8) : 1;
  const tap = fase(f, 62, 70);
  const sudah = f >= 66;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, #26231c 0%, #0d0d0d 75%)', alignItems: 'center', justifyContent: 'center'}}>
      {/* tungau kecil merayap di pinggir */}
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{position: 'absolute', left: ((i * 290 + f * (1.2 + i * 0.3)) % (W + 200)) - 100, top: i % 2 ? 40 + (tinggi - P) * 0.25 : tinggi - 90 - (tinggi - P) * 0.25, transform: `rotate(${i % 2 ? 180 : 0}deg) scale(0.45)`, opacity: 0.35}}>
          <Tungau f={f + i * 20} seed={i + 3} />
        </div>
      ))}
      <div style={{display: 'flex', alignItems: 'center', gap: 34, transform: `translateY(${(1 - masuk) * 60}px)`, opacity: masuk}}>
        <div style={{width: 230, height: 230, borderRadius: '50%', background: KUNING, border: '8px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', boxShadow: '0 0 40px rgba(255,210,31,0.35)'}}>
          <div style={{transform: 'rotate(-30deg) scale(1)', filter: 'brightness(0.4) contrast(1.6)'}}>
            <Tungau f={f} seed={7} />
          </div>
        </div>
        <div style={{display: 'flex', flexDirection: 'column', gap: 18}}>
          <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 66, color: '#fff', letterSpacing: 1}}>{NAMA_CHANNEL}</div>
          <div
            style={{
              alignSelf: 'flex-start',
              transform: `scale(${pop * (1 - Math.sin(tap * Math.PI) * 0.12)})`,
              background: sudah ? '#3a3a3a' : KUNING,
              color: sudah ? '#ddd' : '#111',
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 56,
              padding: '14px 44px',
              borderRadius: 60,
              position: 'relative',
            }}
          >
            {sudah ? '✓ DIIKUTI' : '+ IKUTI'}
            {tap > 0 && tap < 1 ? <div style={{position: 'absolute', left: '50%', top: '50%', width: 40 + tap * 220, height: 40 + tap * 220, marginLeft: -(20 + tap * 110), marginTop: -(20 + tap * 110), borderRadius: '50%', border: `6px solid rgba(255,255,255,${1 - tap})`}} /> : null}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- isi pita ----------
const IsiPita: React.FC = () => {
  const f = useCurrentFrame();
  const {tegak} = React.useContext(Tata);
  // tegak = klip portrait asli (TungauTegak)
  const T = (datar: {id: number; detik: number; asal: string; posisiPenuh: string}, tg: {id: number; detik: number; asal: string}) =>
    tegak ? {...tg, posisiPenuh: '50% 50%'} : datar;
  const kedip = clamp(1 - Math.abs(f - 1103) / 4) + clamp(1 - Math.abs(f - 1163) / 3); // kelopak "kedip"
  const irisMikro = halus(fase(f, 578, 600));
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Potong r={POTONG.mataA}>
        <Klip {...T({id: 6336, detik: 48, asal: '50% 62%', posisiPenuh: '9% 50%'}, {id: 178472, detik: 0.5, asal: '63% 27%'})} zoom={(t) => lerp(1.08, 1.3, t / 150)} />
      </Potong>
      <Potong r={[POTONG.cermin[0], POTONG.salah[1]]}>
        <Klip {...T({id: 42963, detik: 13, asal: '45% 35%', posisiPenuh: '55% 50%'}, {id: 203733, detik: 0.5, asal: '55% 40%'})} zoom={(t) => lerp(1.0, 1.12, t / 240)} />
        {/* "SALAH." : warna dicabut, gelap */}
        <AbsoluteFill style={{background: '#000', opacity: f >= 330 ? 0.25 + 0.2 * acak(f) : 0}} />
      </Potong>
      <Potong r={POTONG.kulit}>
        <Klip
          {...T({id: 43631, detik: 13, asal: '64% 42%', posisiPenuh: '62% 50%'}, {id: 204214, detik: 2, asal: '62% 47%'})}
          zoom={(t) => lerp(1.4, 2.0, t / 150) + Math.pow(fase(t, 120, 150), 2) * 0.9}
          blur={(t) => Math.pow(fase(t, 118, 150), 2) * 10}
        />
      </Potong>
      <Potong r={[POTONG.lensa[0], POTONG.lensa[1]]}>
        <Klip {...T({id: 74254, detik: 0, asal: '38% 30%', posisiPenuh: '24% 40%'}, {id: 321183, detik: 1, asal: '45% 55%'})} zoom={(t) => lerp(1.1, 2.6, Math.pow(t / 60, 1.6))} />
      </Potong>
      <Sequence from={578} durationInFrames={POTONG.mikro[1] - 578} layout="none">
        <AbsoluteFill style={{clipPath: f < 600 ? `circle(${irisMikro * 75}% at 50% 47%)` : undefined}}>
          <MikroWrap />
        </AbsoluteFill>
      </Sequence>
      <Potong r={POTONG.mataB}>
        <Klip {...T({id: 6336, detik: 54, asal: '50% 62%', posisiPenuh: '91% 50%'}, {id: 178472, detik: 4.5, asal: '63% 27%'})} zoom={(t) => lerp(1.3, 1.5, t / 150)} />
        <AbsoluteFill style={{background: '#000', clipPath: `inset(0 0 ${100 - kedip * 50}% 0)`}} />
        <AbsoluteFill style={{background: '#000', clipPath: `inset(${100 - kedip * 50}% 0 0 0)`}} />
      </Potong>
      <Potong r={POTONG.cta}>
        <CTA />
      </Potong>
    </AbsoluteFill>
  );
};
// Mikroskop memakai frame global (Sequence mulai di 578)
const MikroWrap: React.FC = () => {
  const f = useCurrentFrame();
  const {tinggi} = React.useContext(Tata);
  return <Mikroskop f={f + 578} tinggi={tinggi} />;
};

// ---------- glitch garis horizontal + RGB split ----------
const kekuatanGlitch = (f: number) => {
  let k = 0;
  for (const b of BATAS_GLITCH) if (f >= b - 3 && f < b + 3) k = Math.max(k, 1 - Math.abs(f - b + 0.5) / 4);
  if (f >= 330 && f < 390) k = Math.max(k, acak(Math.floor(f / 3)) > 0.45 ? 0.5 + 0.5 * acak(f * 1.7) : 0.15); // "SALAH."
  if ((f >= 1098 && f < 1105) || (f >= 1159 && f < 1165)) k = Math.max(k, 0.8); // kedip glitch
  return k;
};

const Glitch: React.FC<{k: number; f: number; children: React.ReactNode}> = ({k, f, children}) => {
  if (k <= 0) return <>{children}</>;
  const dx = Math.round(5 + 22 * k);
  const id = `rgb${f}`;
  const pita = Array.from({length: 5}).map((_, i) => {
    const a = acak(f * 3.3 + i * 11);
    const y = a * 92;
    const h = 2 + acak(f * 5.1 + i) * 12 * k;
    const geser = (acak(f * 7.7 + i * 3) - 0.5) * 160 * k;
    return {y, h, geser};
  });
  return (
    <>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id={id} x="-5%" y="0%" width="110%" height="100%" colorInterpolationFilters="sRGB">
          <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
          <feOffset in="r" dx={dx} dy={0} result="r2" />
          <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
          <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />
          <feOffset in="b" dx={-dx} dy={0} result="b2" />
          <feBlend in="r2" in2="g" mode="screen" result="rg" />
          <feBlend in="rg" in2="b2" mode="screen" />
        </filter>
      </svg>
      <AbsoluteFill style={{filter: `url(#${id})`}}>{children}</AbsoluteFill>
      {pita.map((p, i) => (
        <AbsoluteFill key={i} style={{clipPath: `inset(${p.y}% 0 ${Math.max(0, 100 - p.y - p.h)}% 0)`, transform: `translateX(${p.geser}px)`, filter: `url(#${id})`}}>
          {children}
        </AbsoluteFill>
      ))}
      {/* garis-garis tipis */}
      {Array.from({length: 4}).map((_, i) => (
        <div key={`l${i}`} style={{position: 'absolute', left: 0, right: 0, top: `${acak(f * 9.1 + i) * 100}%`, height: 2 + acak(f + i * 2) * 4, background: i % 2 ? 'rgba(255,255,255,0.55)' : 'rgba(0,255,230,0.4)', opacity: k}} />
      ))}
    </>
  );
};

// ---------- teks atas: typewriter + miring 3D + goyang + sapuan keluar ----------
type Seg = {c: string; kuning: boolean};
const urai = (baris: string): Seg[] => {
  const out: Seg[] = [];
  let kuning = false;
  for (const c of baris) {
    if (c === '*') kuning = !kuning;
    else out.push({c, kuning});
  }
  return out;
};

const TeksAtas: React.FC<{f: number}> = ({f}) => {
  const idx = TEKS.findIndex((t) => f >= t.mulai && f < t.akhir);
  if (idx < 0) return null;
  const t = TEKS[idx];
  const lokal = f - t.mulai;
  const baris = t.baris.map(urai);
  const total = baris.reduce((s, b) => s + b.length, 0);
  const salah = t.baris[0].includes('SALAH');
  const kecepatan = salah ? 2.5 : 1.15; // huruf per frame
  const tampil = Math.floor(lokal * kecepatan);
  const terpanjang = Math.max(...baris.map((b) => b.length));
  const size = salah ? 190 : Math.min(108, Math.floor(940 / (terpanjang * 0.74)));
  const arah = idx % 2 ? 1 : -1;
  const miring = arah * lerp(8, 4, halus(fase(lokal, 0, 40))) + Math.sin(f / 23) * 1.2;
  const goyangY = Math.sin(f / 13 + idx) * 4;
  const goyangZ = Math.sin(f / 17 + idx * 2) * 0.6;
  const keluar = halus(fase(f, t.akhir - 11, t.akhir - 1));
  const jitter = salah ? (acak(f) - 0.5) * 18 : 0;
  let n = 0;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: H * 0.06, height: H * 0.16, display: 'flex', alignItems: 'center', justifyContent: 'center', perspective: 900}}>
      <div
        style={{
          transform: `translateX(${keluar * 70 + jitter}px) translateY(${goyangY}px) rotateY(${miring}deg) rotateZ(${goyangZ}deg)`,
          clipPath: `inset(-20% -5% -20% ${keluar * 105}%)`,
          position: 'relative',
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: size,
          lineHeight: 1.08,
          color: '#fff',
          textAlign: 'center',
          letterSpacing: 1,
          textShadow: '0 4px 0 rgba(0,0,0,0.55), 0 6px 24px rgba(0,0,0,0.8)',
        }}
      >
        {baris.map((b, bi) => (
          <div key={bi} style={{whiteSpace: 'pre'}}>
            {b.map((s, si) => {
              const ke = n++;
              const muncul = ke < tampil;
              const baru = muncul && ke >= tampil - 2;
              return (
                <span key={si} style={{color: s.kuning ? KUNING : '#fff', visibility: muncul ? 'visible' : 'hidden', display: 'inline-block', transform: baru ? 'translateY(-6px) scale(1.12)' : undefined}}>
                  {s.c === ' ' ? ' ' : s.c}
                </span>
              );
            })}
          </div>
        ))}
        {/* kursor ketik */}
        {tampil < total ? <div style={{position: 'absolute', right: -24, bottom: 10, width: 14, height: size * 0.8, background: KUNING, opacity: Math.floor(f / 6) % 2 ? 1 : 0.3}} /> : null}
      </div>
    </div>
  );
};

// ---------- komposisi utama ----------
export const TungauShort: React.FC<{penuh?: boolean; tegak?: boolean}> = ({penuh = false, tegak = false}) => {
  const f = useCurrentFrame();
  const tinggi = penuh ? H : P;
  const k = kekuatanGlitch(f);
  const suara = ['tungau/voice.mp3', 'voice.mp3'].find(adaFile);
  const musik = getStaticFiles().find((s) => s.name.startsWith('audio/') && /musik|music/i.test(s.name));
  const sfxGlitch = getStaticFiles().find((s) => s.name.startsWith('audio/') && /glitch/i.test(s.name));
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Tata.Provider value={{penuh, tinggi, tegak}}>
        <div style={{position: 'absolute', left: 0, top: penuh ? 0 : PITA_ATAS, width: W, height: tinggi, overflow: 'hidden'}}>
          <Glitch k={k} f={f}>
            <IsiPita />
          </Glitch>
        </div>
      </Tata.Provider>
      {penuh ? (
        <>
          {/* gelap di atas & bawah supaya teks dan nama channel terbaca */}
          <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.78) 0%, rgba(0,0,0,0.55) 18%, rgba(0,0,0,0) 32%, rgba(0,0,0,0) 80%, rgba(0,0,0,0.55) 100%)'}} />
        </>
      ) : null}
      <TeksAtas f={f} />
      <div style={{position: 'absolute', left: 0, right: 0, top: H * 0.9 - 20, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 30, color: penuh ? 'rgba(255,255,255,0.7)' : '#7a7a7a', letterSpacing: 2}}>{NAMA_CHANNEL}</div>
      {suara ? <Audio src={staticFile(suara)} /> : null}
      {musik ? <Audio src={musik.src} volume={suara ? 0.126 : 0.35} loop /> : null}
      {sfxGlitch
        ? BATAS_GLITCH.map((b) => (
            <Sequence key={b} from={b - 3} durationInFrames={30}>
              <Audio src={sfxGlitch.src} volume={0.5} />
            </Sequence>
          ))
        : null}
    </AbsoluteFill>
  );
};
