// Empat contoh gaya premium berbasis dunia voxel 3D (Three.js).
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/800.css';
import '@fontsource/space-grotesk/500.css';
import '@fontsource/space-grotesk/700.css';
import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Html5Audio, Sequence, staticFile} from 'remotion';
import {Kanvas3D} from './Mesin';
import {B, bangunKota, perbaruiKota, type Varian} from './kota';

const JK = '"Plus Jakarta Sans", sans-serif';
const SG = '"Space Grotesk", sans-serif';
const klem = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};

export const Efek: React.FC<{j: string; at: number; v?: number}> = ({j, at, v = 0.35}) => (
  <Sequence from={Math.round(at)} durationInFrames={48} layout="none">
    <Html5Audio src={staticFile(`_build/efek/${j}.wav`)} volume={v} />
  </Sequence>
);

export const EfekBersama: React.FC = () => (
  <>
    <Efek j="whoosh" at={B.s2} v={0.25} />
    <Efek j="whoosh" at={B.s3} v={0.25} />
    <Efek j="boom" at={B.s3 + 4} v={0.45} />
    {Array.from({length: 14}, (_, i) => (
      <Efek key={i} j="klik" at={B.s3 + 8 + i * 6} v={0.18} />
    ))}
    <Efek j="whoosh" at={B.s4} v={0.25} />
    <Efek j="ding" at={B.s4 + 8} v={0.3} />
  </>
);

// teks dengan *kata sorot*
export const Sorot: React.FC<{teks: string; warna: string}> = ({teks, warna}) => (
  <>
    {teks.split(/(\*[^*]+\*)/).map((p, i) =>
      p.startsWith('*') ? (
        <span key={i} style={{color: warna}}>
          {p.slice(1, -1)}
        </span>
      ) : (
        <span key={i}>{p}</span>
      ),
    )}
  </>
);

export const NASKAH = [
  {dari: B.s1, sampai: B.s2, teks: 'Kenapa *Indomaret* & *Alfamart* selalu *sebelahan?*'},
  {dari: B.s2, sampai: B.s3, teks: 'Mereka sengaja buka di tempat paling *ramai*...'},
  {dari: B.s3, sampai: B.s4, teks: '...lalu *adu promo* habis-habisan!'},
  {dari: B.s4, sampai: B.akhir + 1, teks: 'Yang untung? *KAMU!* Belanja jadi *lebih murah*'},
];

export const useKalimat = () => {
  const f = useCurrentFrame();
  return NASKAH.find((n) => f >= n.dari && f < n.sampai) ?? NASKAH[0];
};

// ---------- GAYA A: Voxel siang (paling mirip referensi) ----------
const KartuHarga: React.FC<{label: string; isi: React.ReactNode; mulai: number; warnaIsi?: string}> = ({label, isi, mulai, warnaIsi = '#E11D2E'}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - mulai, fps, config: {damping: 12}});
  return (
    <div style={{position: 'absolute', top: 210, width: '100%', display: 'flex', justifyContent: 'center', transform: `scale(${s})`}}>
      <div style={{background: 'white', borderRadius: 26, padding: '14px 46px 18px', border: '5px solid #E11D2E', boxShadow: '0 16px 40px rgba(0,0,0,0.25)', textAlign: 'center'}}>
        <div style={{fontFamily: JK, fontWeight: 800, fontSize: 30, letterSpacing: 2, color: '#111'}}>{label}</div>
        <div style={{fontFamily: JK, fontWeight: 800, fontSize: 88, color: warnaIsi, lineHeight: 1}}>{isi}</div>
      </div>
    </div>
  );
};

const OverlayVoxel: React.FC = () => {
  const f = useCurrentFrame();
  const k = useKalimat();
  const pembeli = Math.round(interpolate(f, [B.s2 + 6, B.s3 - 6], [150, 900], klem));
  const coret = f > B.s3 + 34;
  return (
    <AbsoluteFill>
      {f >= B.s2 && f < B.s3 && <KartuHarga label="PEMBELI PER HARI" isi={`${pembeli}`} mulai={B.s2 + 4} warnaIsi="#16A34A" />}
      {f >= B.s3 && f < B.s4 && (
        <KartuHarga
          label="1 MIE GORENG + TEH"
          mulai={B.s3 + 6}
          isi={
            <span>
              <span style={{textDecoration: coret ? 'line-through' : 'none', opacity: coret ? 0.45 : 1, fontSize: coret ? 54 : 88}}>Rp 15.000</span>
              {coret && <span style={{display: 'block'}}>Rp 12.000</span>}
            </span>
          }
        />
      )}
      {f >= B.s4 && (
        <div style={{position: 'absolute', top: 210, width: '100%', display: 'flex', justifyContent: 'center'}}>
          <div style={{background: '#E11D2E', color: 'white', fontFamily: JK, fontWeight: 800, fontSize: 64, padding: '12px 44px', borderRadius: 22, transform: `rotate(-3deg) scale(${spring({frame: f - B.s4 - 4, fps: 24, config: {damping: 10}})})`}}>
            PROMO = UNTUNGMU
          </div>
        </div>
      )}
      <div style={{position: 'absolute', top: 1270, left: 70, right: 70, textAlign: 'center', fontFamily: JK, fontWeight: 800, fontSize: 64, lineHeight: 1.15, color: 'white', textShadow: '0 4px 0 #000, 0 0 18px rgba(0,0,0,0.65), 3px 3px 0 #000, -3px 3px 0 #000, 3px -3px 0 #000, -3px -3px 0 #000'}}>
        <Sorot teks={k.teks} warna="#FFD60A" />
      </div>
    </AbsoluteFill>
  );
};

// ---------- GAYA B: Miniatur tilt-shift ----------
const OverlayMiniatur: React.FC = () => {
  const f = useCurrentFrame();
  const k = useKalimat();
  const jam = Math.floor(interpolate(f, [0, B.akhir], [6, 21], klem));
  const menit = Math.floor(interpolate(f, [0, B.akhir], [0, 60 * 15], klem)) % 60;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 130, left: 70, right: 70, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: JK, color: 'white'}}>
        <div style={{fontWeight: 800, fontSize: 34, letterSpacing: 6, textShadow: '0 2px 12px rgba(0,0,0,0.5)'}}>KOTA MINIATUR</div>
        <div style={{fontWeight: 800, fontSize: 44, background: 'rgba(0,0,0,0.45)', padding: '6px 22px', borderRadius: 14, fontVariantNumeric: 'tabular-nums'}}>
          {String(jam).padStart(2, '0')}:{String(menit).padStart(2, '0')}
        </div>
      </div>
      <div style={{position: 'absolute', bottom: 260, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <div style={{maxWidth: 900, background: 'rgba(255,255,255,0.92)', color: '#111827', fontFamily: JK, fontWeight: 800, fontSize: 52, lineHeight: 1.2, padding: '22px 36px', borderRadius: 28, textAlign: 'center', boxShadow: '0 20px 50px rgba(0,0,0,0.3)'}}>
          <Sorot teks={k.teks} warna="#E11D48" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- GAYA C: Malam neon sinematik ----------
const OverlayNeon: React.FC = () => {
  const f = useCurrentFrame();
  const k = useKalimat();
  const masuk = interpolate(f - k.dari, [0, 10], [0, 1], klem);
  const bab = ['01 · SEBELAHAN', '02 · KERAMAIAN', '03 · PERANG PROMO', '04 · PEMENANG'][NASKAH.indexOf(k)];
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 150, background: '#000'}} />
      <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: 150, background: '#000'}} />
      <div style={{position: 'absolute', top: 210, left: 70, fontFamily: SG, fontWeight: 700, fontSize: 30, letterSpacing: 10, color: '#08D9D6', opacity: masuk, textShadow: '0 0 18px #08D9D6'}}>{bab}</div>
      <div style={{position: 'absolute', bottom: 260, left: 70, right: 70, fontFamily: SG, fontWeight: 700, fontSize: 62, lineHeight: 1.15, color: 'white', opacity: masuk, transform: `translateY(${(1 - masuk) * 20}px)`, textShadow: '0 0 30px rgba(0,0,0,0.9)'}}>
        <Sorot teks={k.teks} warna="#FF2E63" />
      </div>
    </AbsoluteFill>
  );
};

// ---------- GAYA D: Isometrik (diorama infografis) ----------
const LANGKAH = ['Cari lokasi paling ramai', 'Buka toko bersebelahan', 'Adu promo & diskon', 'Pembeli yang untung'];
const OverlayIso: React.FC = () => {
  const f = useCurrentFrame();
  const k = useKalimat();
  const idx = NASKAH.indexOf(k);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 150, left: 70, right: 70}}>
        <div style={{display: 'inline-block', background: '#1F2937', color: 'white', fontFamily: JK, fontWeight: 800, fontSize: 28, letterSpacing: 4, padding: '8px 20px', borderRadius: 12}}>EKONOMI SEHARI-HARI</div>
        <div style={{fontFamily: JK, fontWeight: 800, fontSize: 70, lineHeight: 1.08, color: '#1F2937', marginTop: 18}}>
          <Sorot teks={k.teks} warna="#E85D75" />
        </div>
      </div>
      <div style={{position: 'absolute', bottom: 190, left: 70, right: 70, display: 'flex', flexDirection: 'column', gap: 14}}>
        {LANGKAH.map((l, i) => {
          const aktif = i === idx;
          const lewat = i < idx;
          return (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 20, opacity: aktif ? 1 : lewat ? 0.75 : 0.35, transform: `translateX(${aktif ? interpolate(f - k.dari, [0, 8], [-20, 0], klem) : 0}px)`}}>
              <div style={{width: 64, height: 64, borderRadius: 18, background: aktif ? '#E85D75' : lewat ? '#7BD389' : '#CBD5E1', color: 'white', fontFamily: JK, fontWeight: 800, fontSize: 34, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{lewat ? '✓' : i + 1}</div>
              <div style={{fontFamily: JK, fontWeight: 800, fontSize: 40, color: '#1F2937'}}>{l}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const buatGaya = (v: Varian, Overlay: React.FC, opsi: Parameters<typeof Kanvas3D>[0]['opsi'] = {}) => {
  const bangun = bangunKota(v);
  const K: React.FC = () => (
    <AbsoluteFill style={{background: '#000'}}>
      <Kanvas3D bangun={bangun} perbarui={perbaruiKota} opsi={opsi} />
      <Overlay />
      <EfekBersama />
    </AbsoluteFill>
  );
  return K;
};

export const Gaya3DVoxel = buatGaya('voxel', OverlayVoxel);
export const Gaya3DMiniatur = buatGaya('tiltshift', OverlayMiniatur);
export const Gaya3DNeon = buatGaya('neon', OverlayNeon);
export const Gaya3DIso = buatGaya('iso', OverlayIso, {orto: true});
export const Gaya3DStickman = buatGaya('stickman', OverlayVoxel);
