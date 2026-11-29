// Semua waktu dalam DETIK (bukan frame), supaya gerakan benar di fps berapa pun.
// Ubah fps di Root.tsx saja; durasi frame dihitung otomatis.

export const DURASI = 45; // detik
export const FPS = 60;

// 11 adegan sesuai daftar adegan di spesifikasi
export const ADEGAN = [
  {no: 1, mulai: 0, akhir: 3, nama: 'Dapur dari luar jendela'},
  {no: 2, mulai: 3, akhir: 6, nama: 'Budi pegang bawang'},
  {no: 3, mulai: 6, akhir: 9, nama: 'Budi menangis lebay'},
  {no: 4, mulai: 9, akhir: 13, nama: 'Masuk ke dalam bawang'},
  {no: 5, mulai: 13, akhir: 18, nama: 'Pisau memotong sel'},
  {no: 6, mulai: 18, akhir: 23, nama: 'Gas melayang naik'},
  {no: 7, mulai: 23, akhir: 28, nama: 'Saraf mata & alarm'},
  {no: 8, mulai: 28, akhir: 32, nama: 'Air mata seperti keran'},
  {no: 9, mulai: 32, akhir: 36, nama: 'Nenek santai memotong'},
  {no: 10, mulai: 36, akhir: 41, nama: 'Rahasia kulkas & pisau tajam'},
  {no: 11, mulai: 41, akhir: 45, nama: 'Masak bersama + follow'},
] as const;

// Detik "terbaik" untuk gambar diam pratinjau tiap adegan
export const DETIK_PRATINJAU = [1.0, 5.2, 7.6, 11.6, 14.95, 21.8, 26.6, 30.0, 34.2, 39.6, 43.6];

// Naskah narasi (bisa diganti waktu dari voice.mp3 lewat public/bawang/narasi.json)
export const NASKAH: {mulai: number; akhir: number; teks: string}[] = [
  {mulai: 0, akhir: 3, teks: 'Setiap kali Budi bantu Nenek masak, kejadiannya selalu sama.'},
  {mulai: 3, akhir: 6, teks: 'Dia ambil bawang... lalu mulai menangis.'},
  {mulai: 6, akhir: 9, teks: 'Dia nggak sedih. Ada sesuatu yang tak terlihat sedang menyerangnya.'},
  {mulai: 9, akhir: 13, teks: 'Rahasianya: bawang itu punya senjata. Dia menyimpan dua zat kimia di ruangan yang terpisah.'},
  {mulai: 13, akhir: 18, teks: 'Saat pisau memotong, dindingnya pecah, dan kedua zat itu bercampur.'},
  {mulai: 18, akhir: 23, teks: 'Campurannya berubah jadi gas yang melayang naik, langsung ke arah wajahmu.'},
  {mulai: 23, akhir: 28, teks: 'Gas itu menyentuh saraf di matamu, dan otak langsung membunyikan alarm.'},
  {mulai: 28, akhir: 32, teks: 'Mata pun mengeluarkan air mata sebanyak-banyaknya untuk membilas gas itu.'},
  {mulai: 32, akhir: 36, teks: 'Tapi Nenek nggak pernah menangis. Akhirnya Budi tahu kenapa.'},
  {
    mulai: 36,
    akhir: 41,
    teks: 'Nenek mendinginkan bawang di kulkas tiga puluh menit, dan pakai pisau yang tajam. Dingin memperlambat gas, dan pisau tajam merusak lebih sedikit sel.',
  },
  {mulai: 41, akhir: 45, teks: 'Ternyata bawang nggak bikin Budi sedih. Bawang cuma sedang melawan. Follow untuk rahasia sehari-hari lainnya.'},
];

// Kata kunci yang diwarnai kuning di subtitle
export const KATA_KUNCI = ['bawang', 'gas', 'air mata', 'kulkas', 'pisau tajam', 'pisau yang tajam'];

export type Potongan = {mulai: number; akhir: number; kata: {teks: string; kunci: boolean}[]};

const bersih = (k: string) => k.toLowerCase().replace(/[^a-z]/g, '');

// Pecah naskah jadi potongan 1-3 kata. Waktu tiap potongan sebanding panjang hurufnya.
export const buatSubtitle = (naskah = NASKAH): Potongan[] => {
  const hasil: Potongan[] = [];
  for (const baris of naskah) {
    const kata = baris.teks.split(/\s+/).filter(Boolean);
    // tandai kata kunci (termasuk frasa 2-3 kata)
    const kunci = kata.map(() => false);
    for (const fr of KATA_KUNCI) {
      const b = fr.split(' ');
      for (let i = 0; i + b.length <= kata.length; i++) {
        if (b.every((x, j) => bersih(kata[i + j]) === x)) for (let j = 0; j < b.length; j++) kunci[i + j] = true;
      }
    }
    // kelompokkan: maks 3 kata, putus di tanda baca, kata kunci frasa tidak dipisah
    const grup: number[][] = [];
    let cur: number[] = [];
    kata.forEach((k, i) => {
      cur.push(i);
      const akhirKalimat = /[.,:!?…]$/.test(k);
      const frasaLanjut = kunci[i] && kunci[i + 1];
      const panjang = cur.map((x) => kata[x]).join(' ').length;
      if (!frasaLanjut && (akhirKalimat || cur.length >= 3 || panjang > 14)) {
        grup.push(cur);
        cur = [];
      }
    });
    if (cur.length) grup.push(cur);
    const bobot = grup.map((g) => g.map((x) => kata[x]).join(' ').length + 4);
    const total = bobot.reduce((a, b) => a + b, 0);
    const durasi = baris.akhir - baris.mulai - 0.12;
    let t = baris.mulai + 0.06;
    grup.forEach((g, gi) => {
      const d = (bobot[gi] / total) * durasi;
      hasil.push({mulai: t, akhir: t + d, kata: g.map((x) => ({teks: kata[x], kunci: kunci[x]}))});
      t += d;
    });
  }
  return hasil;
};

// ---------- bantuan animasi ----------
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const halus = (t: number) => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};
export const halusSekali = (t: number) => {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const keluarBack = (t: number) => {
  const x = clamp(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
// 0..1 dalam rentang detik [a,b]
export const fase = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const adeganPada = (t: number) => ADEGAN.find((a) => t >= a.mulai && t < a.akhir) ?? ADEGAN[ADEGAN.length - 1];
