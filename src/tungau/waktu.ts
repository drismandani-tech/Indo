// Shorts "KAMU TIDAK SENDIRIAN" (fakta tungau wajah) — semua waktu dalam FRAME (60 fps).
export const FPS = 60;
export const DURASI = 1320; // 22 detik
export const W = 1080;
export const H = 1920;

// Nama channel (kecil, abu-abu, y 90%) dan di CTA akhir. Ganti di sini.
export const NAMA_CHANNEL = '@namachannel';

// Pita footage 16:9 selebar layar, di tengah (y 42%–73,6%)
export const PITA_ATAS = Math.round(H * 0.42);
export const PITA_TINGGI = Math.round((W * 9) / 16); // 608

// Teks layar: maksimal 2 baris, 3–5 kata. *kata* = kuning.
export type Teks = {mulai: number; akhir: number; baris: string[]};
export const TEKS: Teks[] = [
  {mulai: 0, akhir: 150, baris: ['KAMU TIDAK', 'SENDIRIAN.']},
  {mulai: 150, akhir: 240, baris: ['COBA LIHAT', 'CERMIN.']},
  {mulai: 240, akhir: 330, baris: ['KAMU KIRA CUMA', 'SATU WAJAH?']},
  {mulai: 330, akhir: 390, baris: ['*SALAH.*']},
  {mulai: 390, akhir: 510, baris: ['RATUSAN *TUNGAU*', 'MIKROSKOPIS']},
  {mulai: 510, akhir: 630, baris: ['TINGGAL DI', 'PORI-PORI WAJAHMU']},
  {mulai: 630, akhir: 750, baris: ['MEREKA MAKAN', 'MINYAK KULITMU']},
  {mulai: 750, akhir: 870, baris: ['MENCARI PASANGAN', 'SAAT KAMU TIDUR']},
  {mulai: 870, akhir: 960, baris: ['HAMPIR SEMUA', 'ORANG DEWASA PUNYA']},
  {mulai: 960, akhir: 1050, baris: ['TERMASUK', 'KAMU.']},
  {mulai: 1050, akhir: 1125, baris: ['KAMU BUKAN', 'CUMA MANUSIA']},
  {mulai: 1125, akhir: 1200, baris: ['KAMU SEBUAH', '*EKOSISTEM.*']},
  {mulai: 1200, akhir: 1320, baris: ['IKUTI UNTUK', 'FAKTA ANEH LAINNYA']},
];

// Narasi (untuk subtitle .srt & panduan rekam suara), detik.
export const NARASI: {mulai: number; akhir: number; teks: string}[] = [
  {mulai: 0, akhir: 2.5, teks: 'Kamu tidak sendirian.'},
  {mulai: 2.5, akhir: 5.5, teks: 'Coba lihat cermin. Kamu kira cuma ada satu wajah?'},
  {mulai: 5.5, akhir: 6.5, teks: 'Salah.'},
  {mulai: 6.5, akhir: 10.5, teks: 'Saat ini, ratusan tungau mikroskopis tinggal di pori-pori wajahmu.'},
  {mulai: 10.5, akhir: 14.5, teks: 'Mereka makan minyak kulitmu, dan keluar mencari pasangan saat kamu tidur.'},
  {mulai: 14.5, akhir: 17.5, teks: 'Hampir semua orang dewasa punya. Termasuk kamu.'},
  {mulai: 17.5, akhir: 20, teks: 'Kamu bukan cuma manusia. Kamu sebuah ekosistem.'},
  {mulai: 20, akhir: 22, teks: 'Ikuti untuk fakta aneh lainnya.'},
];

// Potongan adegan di pita (frame). Glitch 6 frame di setiap batas potongan.
export const POTONG = {
  mataA: [0, 150],
  cermin: [150, 330],
  salah: [330, 390],
  kulit: [390, 540],
  lensa: [540, 600],
  mikro: [600, 1050],
  mataB: [1050, 1200],
  cta: [1200, 1320],
} as const;
export const BATAS_GLITCH = [150, 330, 390, 540, 600, 1050, 1200];

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const fase = (f: number, a: number, b: number) => clamp((f - a) / (b - a));
export const halus = (x: number) => x * x * (3 - 2 * x);
export const halusSekali = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
// angka acak tetap (deterministik) dari seed
export const acak = (s: number) => {
  const x = Math.sin(s * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};
