// Gerakan kamera per adegan (dihitung dari DETIK)
import {fase, halus, halusSekali, lerp} from '../bawang/waktu';
import {POS_PANTAI} from './Pantai';
import {LAHAN_KOSONG, WARUNG, X_BIRU, X_MERAH} from './Dunia';

type V3 = [number, number, number];
export type Bidikan = {pos: V3; lihat: V3; fov: number; guncang?: number; roll?: number};

const L = (a: V3, b: V3, p: number): V3 => [lerp(a[0], b[0], p), lerp(a[1], b[1], p), lerp(a[2], b[2], p)];
const P = (v: V3): V3 => [v[0] + POS_PANTAI[0], v[1] + POS_PANTAI[1], v[2] + POS_PANTAI[2]];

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

export const bidikan = (t: number): Bidikan => {
  // 1. Malam, dari atas kampung, kamera turun
  if (t < 3) return gerak(t, 0, 3, {pos: [10, 18, 22], lihat: [-1, 1, -5], fov: 50}, {pos: [3, 8.5, 9], lihat: [-2.5, 2.0, -5], fov: 50}, halusSekali);
  // 2. Toko biru buka, Budi bersorak
  if (t < 7) return gerak(t, 3, 7, {pos: [-1.6, 1.7, 6.8], lihat: [-3.6, 2.5, -4], fov: 54}, {pos: [-2.4, 1.45, 4.6], lihat: [-3.5, 2.2, -4], fov: 54});
  // 3. Truk datang (kamera rendah di seberang lahan kosong)
  if (t < 11) return gerak(t, 7, 11, {pos: [14, 1.0, 4.2], lihat: [4, 1.8, -6], fov: 52, guncang: 0.3}, {pos: [13, 1.1, 3.8], lihat: [4, 1.9, -6], fov: 50, guncang: 0.8});
  // 4. Toko merah tumbuh (kamera memutar), lalu dorong ke celah satu tembok
  if (t < 13.4) {
    const p = halus(fase(t, 11, 13.4));
    const a = lerp(0.85, 0.25, p);
    const r = lerp(19, 15, p);
    return {pos: [Math.sin(a) * r, lerp(7, 4, p), -6 + Math.cos(a) * r], lihat: [1.5, 2, -8], fov: 48};
  }
  if (t < 15) return gerak(t, 13.4, 15, {pos: [1.5, 3, 6], lihat: [0, 2.6, -5], fov: 50}, {pos: [0.1, 2.6, 2.8], lihat: [0, 2.7, -5], fov: 50}, halusSekali);
  // 5. Perang promo: potongan cepat
  if (t < 16) return gerak(t, 15, 16, {pos: [X_BIRU - 1.6, 2.2, 0.6], lihat: [X_BIRU - 1.9, 2.3, -4.6], fov: 50}, {pos: [X_BIRU - 1.7, 2.15, 0.0], lihat: [X_BIRU - 1.9, 2.3, -4.6], fov: 50});
  if (t < 17) return gerak(t, 16, 17, {pos: [X_MERAH + 1.6, 2.2, 0.6], lihat: [X_MERAH + 1.9, 2.3, -4.6], fov: 50, roll: 0.05}, {pos: [X_MERAH + 1.7, 2.15, 0.0], lihat: [X_MERAH + 1.9, 2.3, -4.6], fov: 50, roll: 0.05});
  if (t < 18) return gerak(t, 17, 18, {pos: [-1.2, 1.6, 2.2], lihat: [X_BIRU, 4.6, -4.4], fov: 50, roll: -0.12}, {pos: [1.2, 1.6, 2.2], lihat: [X_MERAH, 4.6, -4.4], fov: 50, roll: 0.12}, (x) => x);
  if (t < 19) return gerak(t, 18, 19, {pos: [0, 0.5, 5.5], lihat: [0, 3, -5], fov: 60, guncang: 0.6}, {pos: [0, 0.6, 4.6], lihat: [0, 3, -5], fov: 60, guncang: 0.6});
  // 6. Budi bingung di tengah jalan, lalu pan ke lahan kosong
  if (t < 20.8) return gerak(t, 19, 20.8, {pos: [0.3, 1.45, 4.6], lihat: [0, 1.2, 0.5], fov: 44}, {pos: [0.1, 1.4, 3.9], lihat: [0, 1.15, 0.5], fov: 44});
  if (t < 23) return gerak(t, 20.8, 23, {pos: [-1.6, 1.5, 3.2], lihat: [0.5, 1.4, 0], fov: 46}, {pos: [-2.4, 1.9, 3.8], lihat: [LAHAN_KOSONG[0], 2.4, LAHAN_KOSONG[2] + 3], fov: 40}, halusSekali);
  // 7. Warga berbisik di pagar
  if (t < 27) return gerak(t, 23, 27, {pos: [-8.0, 1.5, 2.4], lihat: [-8.15, 1.3, 5.8], fov: 42}, {pos: [-8.1, 1.45, 3.5], lihat: [-8.15, 1.32, 5.8], fov: 38});
  // 8. Dua toko dipisah garis merah
  if (t < 30) return gerak(t, 27, 30, {pos: [0, 2.5, 3.2], lihat: [0, 2.8, -5], fov: 62}, {pos: [0, 2.4, 2.4], lihat: [0, 2.8, -5], fov: 62});
  // 9. Nenek di warung dengan es lilin
  if (t < 35)
    return gerak(t, 30, 35, {pos: [WARUNG[0] + 0.6, 1.5, 1.6], lihat: [WARUNG[0], 1.15, WARUNG[2] - 1.6], fov: 42}, {pos: [WARUNG[0] + 0.25, 1.3, 3.4], lihat: [WARUNG[0], 1.15, WARUNG[2] - 1.6], fov: 36});
  // 10. Pantai: gerobak bergeser ke tengah
  if (t < 40) return gerak(t, 35, 40, {pos: P([0, 9, 19]), lihat: P([0, 0.8, 0]), fov: 50}, {pos: P([0, 6, 14]), lihat: P([0, 1.0, 1]), fov: 50});
  // 11. Gerobak berubah jadi minimarket
  if (t < 44) return gerak(t, 40, 44, {pos: P([0, 3.4, 9.5]), lihat: P([0, 1.4, 0.5]), fov: 46}, {pos: P([0, 3.0, 8.2]), lihat: P([0, 1.4, 0.5]), fov: 46});
  // 12. Peta kampung dari atas, lalu turun ke papan toko merah berkacamata
  if (t < 46.4) {
    const p = fase(t, 44, 46.4);
    const a = lerp(-0.25, 0.1, p);
    return {pos: [Math.sin(a) * 30, 46, 1 + Math.cos(a) * 30], lihat: [-1, 0, 0], fov: 68};
  }
  if (t < 48) return gerak(t, 46.4, 48, {pos: [X_MERAH + 0.5, 3.8, 3.4], lihat: [X_MERAH, 4.7, -4.4], fov: 44}, {pos: [X_MERAH + 0.2, 4.1, 1.6], lihat: [X_MERAH, 4.8, -4.4], fov: 42});
  // 13. Budi membandingkan struk, toko ramai
  if (t < 52) return gerak(t, 48, 52, {pos: [0.8, 1.5, 3.2], lihat: [0, 1.5, -3], fov: 52}, {pos: [0.35, 1.4, 2.2], lihat: [0, 1.5, -3], fov: 52});
  // 14. Low angle Budi mengangkat kantong seperti piala
  if (t < 56) return gerak(t, 52, 56, {pos: [0.5, 0.35, 1.4], lihat: [0, 1.8, -1.6], fov: 58}, {pos: [0.25, 0.3, 0.9], lihat: [0, 1.9, -1.6], fov: 58});
  // 15. Kamera berputar ke warung Nenek yang sepi
  return gerak(t, 56, 60, {pos: [0, 1.7, 1.2], lihat: [0, 2.2, -5], fov: 48}, {pos: [0.5, 1.5, 0.6], lihat: [WARUNG[0], 1.4, WARUNG[2] - 1], fov: 44}, halusSekali);
};
