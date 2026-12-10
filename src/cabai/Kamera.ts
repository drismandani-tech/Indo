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
export const PUKUL = [35.6, 36.35, 37.1, 37.85, 38.6];
const hentak = (t: number) => {
  let g = 0;
  for (const p of PUKUL) if (t >= p && t < p + 0.35) g = Math.max(g, 1 - (t - p) / 0.35);
  if (t >= 41 && t < 41.8) g = Math.max(g, 1.2 * (1 - (t - 41) / 0.8));
  return g;
};

const dasar = (t: number): Bidikan => {
  const B: V3 = [BUDI[0], 1.05, BUDI[2]];
  const duo: V3 = [0.15, 1.08, -2.0];
  // 0-3 HOOK: dari seberang jalan, dolly masuk ke warung
  if (t < 3) return gerak(t, 0, 3, {pos: [1.6, 2.7, 9.5], lihat: [0.1, 1.4, -2.0], fov: 40, blur: 0, fokus: duo}, {pos: [0.35, 1.78, 3.2], lihat: duo, fov: 42, blur: 0.25, fokus: duo}, halusSekali);
  // 3-7 LV1: orbit pelan, medium shot berdua
  if (t < 7) return orbit(t, 3, 7, [0.15, 0, -2.0], [5.2, 4.8], [-0.2, 0.06], [1.78, 1.7], duo, [42, 41], {blur: 0.25});
  // 7-11 LV2: dolly dari sisi kanan
  if (t < 11) return gerak(t, 7, 11, {pos: [1.7, 1.68, 2.7], lihat: [0.05, 1.05, -2.0], fov: 40, blur: 0.3}, {pos: [1.15, 1.62, 2.25], lihat: [0.0, 1.05, -2.0], fov: 40, blur: 0.3});
  // 11-16 LV3: push-in ke wajah Budi
  if (t < 16) return gerak(t, 11, 16, {pos: [0.1, 1.72, 3.1], lihat: [0.0, 1.05, -2.0], fov: 41, blur: 0.3}, {pos: [-0.1, 1.5, 1.35], lihat: [-0.12, 1.06, -1.95], fov: 38, blur: 0.6});
  // 16-21 LV4: sudut rendah dari kiri, orbit pelan
  if (t < 21) return orbit(t, 16, 21, [BUDI[0], 0, BUDI[2]], [3.5, 3.1], [-0.45, -0.2], [1.38, 1.45], [B[0] + 0.12, 1.05, B[2]], [40, 39], {blur: 0.6});
  // 21-27 LV5: lebar untuk semburan api, lalu push-in saat klimaks
  if (t < 24.5) return gerak(t, 21, 24.5, {pos: [0.55, 1.72, 2.9], lihat: [0.12, 1.08, -2.0], fov: 45, guncang: 0.15, blur: 0.3}, {pos: [0.45, 1.62, 2.35], lihat: [0.15, 1.1, -2.0], fov: 46, guncang: 1, blur: 0.3});
  if (t < 27) return gerak(t, 24.5, 27, {pos: [0.45, 1.62, 2.35], lihat: [0.15, 1.1, -2.0], fov: 46, guncang: 1, blur: 0.3}, {pos: [0.25, 1.52, 1.6], lihat: [0.1, 1.08, -2.0], fov: 46, guncang: 0.7, blur: 0.5});
  // 27-34 PENJELASAN: orbit pelan, Budi di kiri layar (lup di kanan atas)
  if (t < 34) return orbit(t, 27, 34, [BUDI[0], 0, BUDI[2]], [3.6, 3.35], [0.16, -0.06], [1.62, 1.56], [B[0] + 0.36, 1.22, B[2]], [42, 41], {blur: 0.45});
  // 34-40 LV6: sudut rendah dari permukaan meja
  if (t < 40) return gerak(t, 34, 40, {pos: [0.45, 1.12, 1.9], lihat: [-0.1, 1.08, -1.95], fov: 44, blur: 0.4}, {pos: [0.1, 1.12, 1.25], lihat: [-0.15, 1.1, -1.95], fov: 44, blur: 0.5});
  // 40-46 LV7: medium, lalu tilt naik mengikuti roh Budi
  if (t < 41) return gerak(t, 40, 41, {pos: [-0.35, 1.55, 2.1], lihat: [-0.2, 1.08, -1.95], fov: 40, blur: 0.4}, {pos: [-0.32, 1.5, 1.7], lihat: [-0.2, 1.08, -1.95], fov: 39, blur: 0.5});
  if (t < 46)
    return gerak(
      t,
      41,
      46,
      {pos: [-0.32, 1.5, 1.7], lihat: [-0.2, 1.12, -1.95], fov: 39, blur: 0.5},
      {pos: [0.15, 1.75, 3.0], lihat: [-0.15, 1.85, -1.95], fov: 46, blur: 0.25, fokus: [BUDI[0], 2.0, BUDI[2]]},
      halusSekali,
    );
  // 46-50 PENUTUP: dua tokoh, push-in pelan
  return gerak(t, 46, 50, {pos: [1.05, 1.75, 2.9], lihat: duo, fov: 42, blur: 0.25, fokus: duo}, {pos: [0.6, 1.62, 2.1], lihat: duo, fov: 42, blur: 0.4, fokus: duo});
};

export const bidikan = (t: number): Bidikan => {
  const b = dasar(t);
  return {...b, guncang: b.guncang + hentak(t) * 1.4};
};
