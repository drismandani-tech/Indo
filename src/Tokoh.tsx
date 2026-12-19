// Komponen tokoh Bulat Lidi untuk Remotion.
// Taruh folder `karakter/` di `public/karakter/`, lalu impor komponen ini.
// Mata (ekspresi) dan mulut (bicara) adalah lapisan TERPISAH:
//  - mata hanya berganti di kata kunci (tahan minimal 0,8 detik)
//  - mulut berganti per suku kata selama tokoh bicara
import React from 'react';
import {AbsoluteFill, Img, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import rig from '../public/karakter/rig.json';

export type Kata = {teks: string; mulai: number; selesai: number}; // detik, dari Whisper

type Props = {
  nama: keyof typeof rig;
  ekspresi: string;             // nama file di mata/, mis. 'senyum', 'kaget'
  kata?: Kata[];                // kata yang diucapkan tokoh ini (kosongkan kalau diam)
  lenganKiri?: number;          // derajat, + = ke luar/atas
  lenganKanan?: number;
  kedip?: boolean;              // default true
  cermin?: boolean;             // hadap kiri
  style?: React.CSSProperties;  // ukuran & posisi (rasio 400:640)
};

const VOKAL_LEBAR = /[aeo]/i;
const VOKAL = /[aiueo]+/gi;

// 0 = tertutup, 1 = terbuka sedikit, 2 = terbuka lebar
export const levelMulut = (kata: Kata[], t: number): number | null => {
  const k = kata.find((w) => t >= w.mulai && t < w.selesai);
  if (!k) {
    const sedangBicara = kata.some((w) => t >= w.mulai - 0.15 && t < w.selesai + 0.25);
    return sedangBicara ? 0 : null; // null = diam (pakai mulut diam-<ekspresi>)
  }
  const suku = k.teks.match(VOKAL) ?? ['a'];
  const dur = (k.selesai - k.mulai) / suku.length;
  const i = Math.min(suku.length - 1, Math.floor((t - k.mulai) / dur));
  const posisi = (t - k.mulai - i * dur) / dur; // 0..1 di dalam suku kata
  if (posisi > 0.75) return 0; // konsonan penutup
  return VOKAL_LEBAR.test(suku[i]) ? 2 : 1;
};

export const Tokoh: React.FC<Props> = ({nama, ekspresi, kata = [], lenganKiri = 0, lenganKanan = 0, kedip = true, cermin = false, style}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const r = rig[nama] as any;
  const dasar = `karakter/${nama}`;

  // kedip: tiap 3-5 detik, 3 frame, acak tapi tetap (deterministik)
  let mata = ekspresi;
  if (kedip && r.ekspresi.includes('kedip') && !['ketawa', 'ngantuk', 'kedip', 'ngakak'].includes(ekspresi)) {
    const siklus = Math.floor(t / 4);
    const offset = 3 + random(`kedip-${nama}-${siklus}`) * 0.9;
    const mulai = siklus * 4 + offset - 3;
    if (t >= mulai && t < mulai + 3 / fps) mata = 'kedip';
  }

  // mulut
  const lv = levelMulut(kata, t);
  const suasana = r.suasana_mulut[ekspresi] ?? 'senang';
  const mulut = lv === null ? `diam-${ekspresi}` : `${suasana}-${lv}`;

  // bernapas
  const napas = 1 + Math.sin((t / 2) * Math.PI * 2) * 0.012;

  const lapis = (nm: string, src: string, rot = 0) => {
    const p = r.titik_putar_persen[nm];
    return (
      <Img
        key={nm}
        src={staticFile(src)}
        style={{position: 'absolute', inset: 0, width: '100%', height: '100%',
          transform: rot ? `rotate(${nm === 'lengan-kiri' ? rot : -rot}deg)` : undefined,
          transformOrigin: p ? `${p[0]}% ${p[1]}%` : undefined}}
      />
    );
  };

  return (
    <div style={{position: 'absolute', aspectRatio: '400 / 640', ...style,
      transform: `${style?.transform ?? ''} ${cermin ? 'scaleX(-1)' : ''}`}}>
      <AbsoluteFill style={{transform: `scaleY(${napas})`, transformOrigin: '50% 95%'}}>
        {r.lapisan.map((l: string) => {
          if (l === 'mata') return lapis('mata', `${dasar}/mata/${mata}.svg`);
          if (l === 'mulut') return lapis('mulut', `${dasar}/mulut/${mulut}.svg`);
          if (l === 'lengan-kiri') return lapis(l, `${dasar}/${l}.svg`, lenganKiri);
          if (l === 'lengan-kanan') return lapis(l, `${dasar}/${l}.svg`, lenganKanan);
          return lapis(l, `${dasar}/${l}.svg`);
        })}
      </AbsoluteFill>
    </div>
  );
};
