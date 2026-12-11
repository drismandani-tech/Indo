// Gerakan kamera per adegan. Kamera selalu bergerak (dolly, orbit, push-in, goyang).
import {fase, halus, halusSekali, lerp} from './waktu';

type V3 = [number, number, number];
export type Bidikan = {pos: V3; lihat: V3; fov: number; guncang: number; fokus: V3; blur: number};

export const KUMIS: V3 = [-0.75, 0, -1.4]; // Bang Kumis duduk di bangku, meja di kanannya
export const IBU: V3 = [0.0, 0, -3.35]; // Ibu Sri berdiri di balik etalase
export const KEPALA_KUMIS: V3 = [KUMIS[0], 1.23, KUMIS[2]];

const L = (a: V3, b: V3, p: number): V3 => [lerp(a[0], b[0], p), lerp(a[1], b[1], p), lerp(a[2], b[2], p)];

type Kunci = {pos: V3; lihat: V3; fov: number; guncang?: number; blur?: number; fokus?: V3};

const gerak = (t: number, a: number, b: number, A: Kunci, B: Kunci, ease = halus): Bidikan => {
  const p = ease(fase(t, a, b));
  return {
    pos: L(A.pos, B.pos, p),
    lihat: L(A.lihat, B.lihat, p),
    fov: lerp(A.fov, B.fov, p),
    guncang: lerp(A.guncang ?? 0, B.guncang ?? 0, p),
    blur: lerp(A.blur ?? 0, B.blur ?? 0, p),
    fokus: L(A.fokus ?? KEPALA_KUMIS, B.fokus ?? KEPALA_KUMIS, p),
  };
};

// orbit pelan mengelilingi titik pusat
const orbit = (t: number, a: number, b: number, pusat: V3, r: [number, number], sudut: [number, number], tinggi: [number, number], lihat: V3, fov: [number, number], extra: Partial<Kunci> = {}): Bidikan => {
  const p = halus(fase(t, a, b));
  const s = lerp(sudut[0], sudut[1], p);
  const rr = lerp(r[0], r[1], p);
  return {
    pos: [pusat[0] + Math.sin(s) * rr, lerp(tinggi[0], tinggi[1], p), pusat[2] + Math.cos(s) * rr],
    lihat: lihat,
    fov: lerp(fov[0], fov[1], p),
    guncang: extra.guncang ?? 0,
    blur: extra.blur ?? 0,
    fokus: extra.fokus ?? KEPALA_KUMIS,
  };
};

// guncangan singkat saat meja dipukul / gong
export const PUKUL = [36.3, 37.05, 37.8, 38.55, 39.3];
const hentak = (t: number) => {
  let g = 0;
  for (const p of PUKUL) if (t >= p && t < p + 0.35) g = Math.max(g, 1 - (t - p) / 0.35);
  if (t >= 41 && t < 41.8) g = Math.max(g, 1.2 * (1 - (t - 41) / 0.8));
  return g;
};

// Shot lebar: kamera rendah (±1,85 m) di seberang, warung memenuhi layar, kucing & kursi plastik di latar depan
const LEBAR = (k: number): Kunci => ({
  pos: [k % 2 ? -0.65 : -0.8, 1.55, 7.0],
  lihat: [k % 2 ? -0.45 : -0.6, 1.2, -1.8],
  fov: 56,
  blur: 0,
  fokus: [-0.4, 1.0, -1.6],
});
export const lebarPada = (t: number) => (bidikan(t).pos[2] > 5 ? 1 : 0);

// tiap level: mulai dari shot lebar, lalu push-in ke shot dekat A (dalam 2,2 detik), lalu gerak pelan A -> B
const level = (t: number, m: number, akhir: number, k: number, A: Kunci, B: Kunci): Bidikan => {
  if (t < m + 2.2) return gerak(t, m, m + 2.2, LEBAR(k), A, halusSekali);
  return gerak(t, m + 2.2, akhir, A, B);
};

const dasar = (t: number): Bidikan => {
  const K: V3 = [KUMIS[0], 1.0, KUMIS[2]];
  const duo: V3 = [-0.3, 1.02, -2.0];
  const dekat: V3 = [KUMIS[0] + 0.2, 0.82, KUMIS[2]]; // tokoh agak tinggi di layar: pinggang di atas y 68% (teks besar di y 70-76%)
  // 0-3 HOOK: shot lebar warung, lalu dolly masuk
  if (t < 3) return gerak(t, 0.9, 3, LEBAR(0), {pos: [-0.2, 1.55, 3.6], lihat: duo, fov: 42, blur: 0.1, fokus: duo}, halusSekali);
  // 3-7 LV1 (dua tokoh utuh di frame)
  if (t < 7) return level(t, 3, 7, 1, {pos: [-0.2, 1.55, 3.5], lihat: duo, fov: 42, blur: 0.12, fokus: duo}, {pos: [-0.4, 1.5, 3.2], lihat: duo, fov: 42, blur: 0.12, fokus: duo});
  // 7-11 LV2: dari sisi kanan
  if (t < 11) return level(t, 7, 11, 2, {pos: [0.35, 1.6, 3.3], lihat: duo, fov: 42, blur: 0.12, fokus: duo}, {pos: [0.15, 1.55, 3.0], lihat: duo, fov: 42, blur: 0.12, fokus: duo});
  // 11-16 LV3: push-in ke Bang Kumis dari kiri (Ibu Sri tersembunyi di belakangnya), cabai rawit dipegang di tangkainya
  if (t < 16) return level(t, 11, 16, 3, {pos: [-1.95, 1.2, 1.6], lihat: dekat, fov: 40, blur: 0.15}, {pos: [-1.85, 1.15, 1.25], lihat: dekat, fov: 40, blur: 0.18});
  // 16-21 LV4: dari kanan, sudut rendah
  if (t < 21) return level(t, 16, 21, 4, {pos: [0.6, 1.2, 1.4], lihat: dekat, fov: 42, blur: 0.15}, {pos: [0.45, 1.15, 1.1], lihat: dekat, fov: 42, blur: 0.18});
  // 21-27 LV5 KLIMAKS: push-in sampai Bang Kumis ±45% lebar layar, api ke kiri atas, Ibu Sri kaget di kanan
  if (t < 27)
    return level(
      t, 21, 27, 5,
      {pos: [-0.68, 1.25, 2.85], lihat: [-0.68, 0.88, -1.4], fov: 40, blur: 0.1, guncang: 0.4, fokus: [KUMIS[0], 1.05, KUMIS[2]]},
      {pos: [-0.68, 1.22, 2.5], lihat: [-0.68, 0.85, -1.4], fov: 40, blur: 0.12, guncang: 1, fokus: [KUMIS[0], 1.05, KUMIS[2]]},
    );
  // 27-34 PENJELASAN: Bang Kumis di kiri layar (lup di kanan atas), Ibu sudah pergi
  if (t < 34) return orbit(t, 27, 34, [KUMIS[0], 0, KUMIS[2]], [3.4, 3.2], [0.12, -0.06], [1.42, 1.38], [K[0] + 0.4, 1.12, K[2]], [42, 41], {blur: 0.15});
  // 34-40 LV6: sudut rendah dari meja
  if (t < 40) return level(t, 34, 40, 6, {pos: [-0.1, 1.05, 1.6], lihat: dekat, fov: 44, blur: 0.15}, {pos: [-0.3, 1.05, 1.2], lihat: dekat, fov: 44, blur: 0.18});
  // 40-46 LV7: lebar singkat, lalu tilt naik mengikuti roh Bang Kumis
  if (t < 41) return gerak(t, 40, 41, LEBAR(7), {pos: [-0.6, 1.3, 1.7], lihat: dekat, fov: 40, blur: 0.15}, halusSekali);
  if (t < 46)
    return gerak(t, 41, 46, {pos: [-0.6, 1.3, 1.7], lihat: dekat, fov: 40, blur: 0.15}, {pos: [-0.5, 1.6, 2.9], lihat: [KUMIS[0] + 0.1, 1.75, KUMIS[2]], fov: 46, blur: 0.1, fokus: [KUMIS[0], 1.9, KUMIS[2]]}, halusSekali);
  // 46-50 PENUTUP: dua tokoh utuh, push-in pelan
  return gerak(t, 46, 50, {pos: [-0.45, 1.6, 3.8], lihat: duo, fov: 42, blur: 0.1, fokus: duo}, {pos: [-0.5, 1.55, 3.3], lihat: duo, fov: 42, blur: 0.12, fokus: duo});
};

export const bidikan = (t: number): Bidikan => {
  const b = dasar(t);
  return {...b, guncang: b.guncang + hentak(t) * 1.4};
};
