import React from 'react';
import {
  AbsoluteFill,
  Html5Audio,
  Img,
  Sequence,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {useDataVideo} from '../konteks';
import {warna} from '../theme';

// ---------- Ikon 3D ----------
// Emoji di naskah otomatis diganti ikon 3D (Fluent Emoji 3D, lisensi MIT).
// Kalau ikon 3D-nya tidak ada, tetap tampil sebagai emoji biasa.
export const Ikon: React.FC<{emoji: string; ukuran: number; style?: React.CSSProperties; bayangan?: boolean}> = ({
  emoji,
  ukuran,
  style,
  bayangan = true,
}) => {
  const {ikon} = useDataVideo();
  const file = ikon[emoji];
  const filter = bayangan ? `drop-shadow(0 ${ukuran * 0.06}px ${ukuran * 0.05}px rgba(29,27,58,0.28))` : undefined;
  if (file) {
    return <Img src={staticFile(file)} style={{width: ukuran, height: ukuran, objectFit: 'contain', filter, ...style}} />;
  }
  return <div style={{fontSize: ukuran * 0.86, lineHeight: 1, width: ukuran, textAlign: 'center', filter, ...style}}>{emoji}</div>;
};

// ---------- Sinar berputar (sunburst) di belakang ikon utama ----------
export const Sinar: React.FC<{ukuran: number; warnaSinar?: string; tunda?: number}> = ({
  ukuran,
  warnaSinar = warna.kuning,
  tunda = 0,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - tunda, fps, config: {damping: 20}});
  const sinar = Array.from({length: 12}, (_, i) => `${warnaSinar} ${i * 30}deg ${i * 30 + 13}deg, transparent ${i * 30 + 13}deg ${i * 30 + 30}deg`).join(', ');
  return (
    <div
      style={{
        position: 'absolute',
        width: ukuran,
        height: ukuran,
        left: '50%',
        top: '50%',
        marginLeft: -ukuran / 2,
        marginTop: -ukuran / 2,
        borderRadius: '50%',
        background: `conic-gradient(${sinar})`,
        WebkitMaskImage: 'radial-gradient(circle, black 18%, rgba(0,0,0,0.55) 45%, transparent 70%)',
        maskImage: 'radial-gradient(circle, black 18%, rgba(0,0,0,0.55) 45%, transparent 70%)',
        opacity: 0.55 * s,
        transform: `rotate(${frame * 0.6}deg) scale(${s})`,
      }}
    />
  );
};

// ---------- Bintang kilau kecil ----------
const Bintang: React.FC<{ukuran: number; warnaBintang: string}> = ({ukuran, warnaBintang}) => (
  <svg width={ukuran} height={ukuran} viewBox="0 0 100 100">
    <path d="M50 0 C55 35 65 45 100 50 C65 55 55 65 50 100 C45 65 35 55 0 50 C35 45 45 35 50 0 Z" fill={warnaBintang} />
  </svg>
);

export const Kilau: React.FC<{lebar: number; tinggi: number; jumlah?: number; seed?: string; tunda?: number}> = ({
  lebar,
  tinggi,
  jumlah = 6,
  seed = 'kilau',
  tunda = 0,
}) => {
  const frame = useCurrentFrame();
  const pilihan = [warna.kuning, warna.putih, warna.merah, warna.biru];
  return (
    <div style={{position: 'absolute', left: '50%', top: '50%', width: 0, height: 0, pointerEvents: 'none'}}>
      {Array.from({length: jumlah}, (_, i) => {
        const sudut = (i / jumlah) * Math.PI * 2 + random(`${seed}-a-${i}`) * 0.8;
        const jarak = 0.42 + random(`${seed}-d-${i}`) * 0.18;
        const x = Math.cos(sudut) * lebar * jarak;
        const y = Math.sin(sudut) * tinggi * jarak;
        const fase = random(`${seed}-f-${i}`) * 40;
        const kedip = Math.max(0, Math.sin((frame - tunda + fase) / 7));
        const muncul = frame > tunda + i * 3 ? 1 : 0;
        const u = 22 + random(`${seed}-u-${i}`) * 30;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x - u / 2,
              top: y - u / 2,
              transform: `scale(${kedip * muncul}) rotate(${frame * 2}deg)`,
            }}
          >
            <Bintang ukuran={u} warnaBintang={pilihan[i % pilihan.length]} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- Ledakan confetti ----------
export const Confetti: React.FC<{mulai: number; jumlah?: number; seed?: string; asalY?: number}> = ({
  mulai,
  jumlah = 40,
  seed = 'konfeti',
  asalY = 0.45,
}) => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const t = (frame - mulai) / fps;
  if (t < 0 || t > 2.2) return null;
  const pilihan = [warna.kuning, warna.merah, warna.biru, warna.hijau, warna.putih];
  const skala = Math.min(width, height) / 1080;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {Array.from({length: jumlah}, (_, i) => {
        const sudut = -Math.PI / 2 + (random(`${seed}-s-${i}`) - 0.5) * Math.PI * 1.4;
        const kec = (900 + random(`${seed}-v-${i}`) * 1100) * skala;
        const x = width / 2 + Math.cos(sudut) * kec * t;
        const y = height * asalY + Math.sin(sudut) * kec * t + 0.5 * 2600 * skala * t * t;
        const putar = random(`${seed}-r-${i}`) * 720 * t * (i % 2 ? 1 : -1);
        const w = (14 + random(`${seed}-w-${i}`) * 14) * skala;
        const pudar = interpolate(t, [1.5, 2.2], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: w,
              height: i % 3 === 0 ? w : w * 0.45,
              borderRadius: i % 3 === 0 ? '50%' : 3,
              background: pilihan[i % pilihan.length],
              transform: `rotate(${putar}deg)`,
              opacity: pudar,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- Efek suara ----------
export const EfekSuara: React.FC<{jenis: 'whoosh' | 'pop' | 'ding' | 'klik'; pada?: number; volume?: number}> = ({
  jenis,
  pada = 0,
  volume = 0.35,
}) => {
  const {efek} = useDataVideo();
  const {fps} = useVideoConfig();
  if (!efek) return null;
  return (
    <Sequence from={Math.max(0, Math.round(pada))} durationInFrames={fps * 2} layout="none">
      <Html5Audio src={staticFile(efek[jenis])} volume={volume} />
    </Sequence>
  );
};
