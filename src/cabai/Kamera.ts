// Gerakan kamera per adegan. Kamera selalu bergerak (dolly, orbit, push-in, goyang).
import {fase, halus, halusSekali, lerp} from './waktu';

type V3 = [number, number, number];
export type Bidikan = {pos: V3; lihat: V3; fov: number; guncang: number; fokus: V3; blur: number};

export const BUDI: V3 = [-0.25, 0, -1.95];
export const IBU: V3 = [1.0, 0, -2.45];
export const KEPALA_BUDI: V3 = [BUDI[0], 1.12, BUDI[2]];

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
    fokus: L(A.fokus ?? KEPALA_BUDI, B.fokus ?? KEPALA_BUDI, p),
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
    fokus: extra.fokus ?? KEPALA_BUDI,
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

// Shot lebar: kamera ±3 m di atas tanah, agak menunduk, memperlihatkan warung + jalan + ruko + motor + gerobak + orang lewat
const LEBAR = (k: number): Kunci => ({
  pos: [-0.3 + (k % 2 ? 0.8 : -0.8), 3.1, 11.2],
  lihat: [-0.2, 2.2, -2.4],
  fov: 54,
  blur: 0,
  fokus: [-0.2, 1.1, -2.0],
});
export const lebarPada = (t: number) => (bidikan(t).pos[1] > 2.4 ? 1 : 0);

// tiap level: mulai dari shot lebar, lalu push-in ke shot dekat A (dalam 2,2 detik), lalu gerak pelan A -> B
const level = (t: number, m: number, akhir: number, k: number, A: Kunci, B: Kunci): Bidikan => {
  if (t < m + 2.2) return gerak(t, m, m + 2.2, LEBAR(k), A, halusSekali);
  return gerak(t, m + 2.2, akhir, A, B);
};

const dasar = (t: number): Bidikan => {
  const B: V3 = [BUDI[0], 1.05, BUDI[2]];
  const duo: V3 = [0.3, 1.08, -2.1];
  // 0-3 HOOK: shot lebar jalan, lalu dolly masuk ke warung
  if (t < 3) return gerak(t, 0, 3, {...LEBAR(0), pos: [-0.2, 3.1, 11.4]}, {pos: [0.4, 1.85, 4.0], lihat: duo, fov: 44, blur: 0.1, fokus: duo}, halusSekali);
  // 3-7 LV1 (dua tokoh utuh di frame)
  if (t < 7) return level(t, 3, 7, 1, {pos: [0.35, 1.85, 4.2], lihat: duo, fov: 44, blur: 0.12, fokus: duo}, {pos: [0.15, 1.8, 3.9], lihat: duo, fov: 44, blur: 0.12, fokus: duo});
  // 7-11 LV2: dari sisi kanan
  if (t < 11) return level(t, 7, 11, 2, {pos: [1.2, 1.75, 3.6], lihat: duo, fov: 44, blur: 0.12, fokus: duo}, {pos: [0.9, 1.7, 3.3], lihat: duo, fov: 44, blur: 0.12, fokus: duo});
  // 11-16 LV3: push-in ke Budi (Ibu keluar frame di kanan)
  if (t < 16) return level(t, 11, 16, 3, {pos: [-0.5, 1.6, 2.1], lihat: [-0.38, 1.1, -1.95], fov: 40, blur: 0.15}, {pos: [-0.5, 1.5, 1.55], lihat: [-0.38, 1.1, -1.95], fov: 40, blur: 0.18});
  // 16-21 LV4: dari kiri, sudut rendah
  if (t < 21) return level(t, 16, 21, 4, {pos: [-1.35, 1.45, 1.4], lihat: [B[0] + 0.1, 1.06, B[2]], fov: 42, blur: 0.15}, {pos: [-1.05, 1.42, 1.1], lihat: [B[0] + 0.1, 1.06, B[2]], fov: 42, blur: 0.18});
  // 21-27 LV5: api menyembur ke samping kiri/ke kamera, Ibu utuh & kaget di kanan
  if (t < 27) return level(t, 21, 27, 5, {pos: [0.25, 1.85, 3.9], lihat: [0.15, 1.12, -2.1], fov: 46, blur: 0.1, guncang: 0.3}, {pos: [0.15, 1.8, 3.5], lihat: [0.15, 1.12, -2.1], fov: 46, blur: 0.12, guncang: 1});
  // 27-34 PENJELASAN: Budi di kiri layar (lup di kanan atas), Ibu sudah pergi
  if (t < 34) return orbit(t, 27, 34, [BUDI[0], 0, BUDI[2]], [3.6, 3.35], [0.12, -0.06], [1.62, 1.56], [B[0] + 0.36, 1.22, B[2]], [42, 41], {blur: 0.15});
  // 34-40 LV6: sudut rendah dari meja
  if (t < 40) return level(t, 34, 40, 6, {pos: [0.3, 1.2, 1.9], lihat: [-0.15, 1.08, -1.95], fov: 44, blur: 0.15}, {pos: [0.05, 1.18, 1.35], lihat: [-0.18, 1.1, -1.95], fov: 44, blur: 0.18});
  // 40-46 LV7: lebar singkat, lalu tilt naik mengikuti roh Budi
  if (t < 41) return gerak(t, 40, 41, LEBAR(7), {pos: [-0.32, 1.5, 1.7], lihat: [-0.2, 1.08, -1.95], fov: 39, blur: 0.15}, halusSekali);
  if (t < 46)
    return gerak(t, 41, 46, {pos: [-0.32, 1.5, 1.7], lihat: [-0.2, 1.12, -1.95], fov: 39, blur: 0.15}, {pos: [0.15, 1.75, 3.0], lihat: [-0.15, 1.85, -1.95], fov: 46, blur: 0.1, fokus: [BUDI[0], 2.0, BUDI[2]]}, halusSekali);
  // 46-50 PENUTUP: dua tokoh utuh, push-in pelan
  return gerak(t, 46, 50, {pos: [0.6, 1.9, 4.3], lihat: duo, fov: 44, blur: 0.1, fokus: duo}, {pos: [0.4, 1.8, 3.7], lihat: duo, fov: 44, blur: 0.12, fokus: duo});
};

export const bidikan = (t: number): Bidikan => {
  const b = dasar(t);
  return {...b, guncang: b.guncang + hentak(t) * 1.4};
};
