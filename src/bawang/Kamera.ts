// Gerakan kamera per adegan. Semua dihitung dari DETIK, jadi halus di 60 fps.
import {POS_SEL} from './DalamBawang';
import {fase, halus, halusSekali, lerp} from './waktu';

type V3 = [number, number, number];
export type Bidikan = {pos: V3; lihat: V3; fov: number; guncang?: number; roll?: number};

const L = (a: V3, b: V3, p: number): V3 => [lerp(a[0], b[0], p), lerp(a[1], b[1], p), lerp(a[2], b[2], p)];
const sel = (v: V3): V3 => [v[0] + POS_SEL[0], v[1] + POS_SEL[1], v[2] + POS_SEL[2]];

// Kamera bergerak dari A ke B selama rentang [mulai, akhir]
const gerak = (t: number, mulai: number, akhir: number, A: Bidikan, B: Bidikan, ease = halus): Bidikan => {
  const p = ease(fase(t, mulai, akhir));
  return {
    pos: L(A.pos, B.pos, p),
    lihat: L(A.lihat, B.lihat, p),
    fov: lerp(A.fov, B.fov, p),
    guncang: lerp(A.guncang ?? 0, B.guncang ?? 0, p),
    roll: lerp(A.roll ?? 0, B.roll ?? 0, p),
  };
};

export const BUDI: V3 = [-0.3, 0.07, -1.5];
export const KEPALA_BUDI: V3 = [-0.3, 1.07, -1.5];
export const BAWANG_TALENAN: V3 = [-0.2, 0.78, -0.75];

export const bidikan = (t: number): Bidikan => {
  // 1. Dari luar jendela, dolly masuk
  if (t < 3)
    return gerak(t, 0, 3, {pos: [3.0, 3.4, 24], lihat: [0, 2.2, -1], fov: 40}, {pos: [-0.38, 1.6, 3.3], lihat: [-0.05, 1.2, -1.5], fov: 34}, halusSekali);
  // 2. Medium shot Budi, zoom pelan ke wajah
  if (t < 6) return gerak(t, 3, 6, {pos: [0.35, 1.45, 1.25], lihat: [-0.22, 0.86, -1.5], fov: 38}, {pos: [0.05, 1.3, 0.45], lihat: [-0.28, 0.9, -1.5], fov: 34});
  // 3. Close-up menangis, kamera bergoyang
  if (t < 9) return gerak(t, 6, 9, {pos: [0.22, 2.4, 0.1], lihat: [-0.22, 0.5, -1.72], fov: 42, guncang: 1}, {pos: [0.14, 2.32, -0.05], lihat: [-0.22, 0.5, -1.72], fov: 40, guncang: 1});
  // 4. Zoom masuk ke bawang, lalu dunia sel
  if (t < 9.7)
    return gerak(t, 9, 9.7, {pos: [0.25, 1.35, 0.5], lihat: BAWANG_TALENAN, fov: 38}, {pos: [-0.19, 0.86, -0.6], lihat: BAWANG_TALENAN, fov: 20}, (x) => x * x * x);
  if (t < 13) return gerak(t, 9.7, 13, {pos: sel([1.2, 0.6, 7.8]), lihat: sel([0, 0, 0]), fov: 40}, {pos: sel([0.5, 0.3, 5.6]), lihat: sel([0, 0.05, 0]), fov: 40}, halusSekali);
  // 5. Pisau memotong (slow motion), guncang saat pecah
  if (t < 18) {
    const b = gerak(t, 13, 18, {pos: sel([0.6, 0.9, 5.4]), lihat: sel([0, 0.6, 0]), fov: 44}, {pos: sel([-0.3, 0.3, 3.9]), lihat: sel([0, 0.15, 0]), fov: 42});
    const g = t > 14.6 && t < 15.3 ? 1.6 : 0;
    return {...b, guncang: g};
  }
  // 6. Gas naik, kamera ikut naik, kembali ke dapur
  if (t < 20.6) return gerak(t, 18, 20.6, {pos: sel([-0.2, 0.4, 3.8]), lihat: sel([0, 0.4, 0]), fov: 42}, {pos: sel([0, 3.0, 3.6]), lihat: sel([0, 3.6, 0]), fov: 46}, halusSekali);
  if (t < 23) return gerak(t, 20.6, 23, {pos: [0.6, 0.95, 0.3], lihat: [-0.28, 0.92, -1.4], fov: 42}, {pos: [0.5, 1.02, 0.1], lihat: [-0.3, 0.97, -1.5], fov: 38});
  // 7. Close-up mata + saraf, lalu mundur memperlihatkan alarm
  if (t < 25.4) return gerak(t, 23, 25.4, {pos: [-0.02, 1.2, 0.05], lihat: [-0.26, 1.0, -1.5], fov: 32}, {pos: [-0.06, 1.19, -0.15], lihat: [-0.26, 1.01, -1.5], fov: 30});
  if (t < 28) return gerak(t, 25.4, 28, {pos: [0.15, 1.3, -0.05], lihat: [-0.28, 1.13, -1.5], fov: 36}, {pos: [0.25, 1.32, 0.15], lihat: [-0.3, 1.13, -1.5], fov: 38});
  // 8. Air mata seperti keran
  if (t < 32) return gerak(t, 28, 32, {pos: [0.7, 1.35, 0.9], lihat: [-0.3, 0.86, -1.5], fov: 40}, {pos: [0.45, 1.3, 0.55], lihat: [-0.3, 0.88, -1.5], fov: 40});
  // 9. Low angle Nenek santai memotong, Budi melongo
  if (t < 36) return gerak(t, 32, 36, {pos: [0.3, 0.78, 1.3], lihat: [-0.3, 1.0, -1.45], fov: 48}, {pos: [0.15, 0.82, 1.0], lihat: [-0.32, 1.02, -1.45], fov: 46});
  // 10. Kulkas tua di pojok + pisau tajam
  if (t < 41) return gerak(t, 36, 41, {pos: [-0.9, 1.75, 0.8], lihat: [-3.0, 1.25, -2.2], fov: 44}, {pos: [-1.35, 1.65, 0.35], lihat: [-2.8, 1.25, -1.85], fov: 42});
  // 11. Budi memotong bawang sambil tersenyum, Nenek bertepuk tangan, kamera mundur pelan
  return gerak(t, 41, 45, {pos: [0.4, 1.95, 0.3], lihat: [-0.45, 0.8, -1.2], fov: 42}, {pos: [0.7, 2.1, 1.1], lihat: [-0.55, 0.86, -1.25], fov: 47}, (x) => 1 - (1 - x) ** 3);
};
