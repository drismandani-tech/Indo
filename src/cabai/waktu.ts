// Shorts "LEVEL KEPEDASAN CABAI" — semua waktu dalam DETIK.
export {clamp, lerp, halus, halusSekali, keluarBack, fase} from '../bawang/waktu';
export {acak} from '../bawang/Efek';

export const DURASI = 50; // detik
export const FPS = 60;

export type Level = {
  no: number;
  mulai: number;
  akhir: number;
  nama: string;
  shu: string; // persis sama dengan naskah
  warna: string; // warna cabai
  teks: string; // teks besar di layar
};

export const LEVEL: Level[] = [
  {no: 1, mulai: 3, akhir: 7, nama: 'PAPRIKA', shu: '0 SHU', warna: '#e8261c', teks: 'Manis!'},
  {no: 2, mulai: 7, akhir: 11, nama: 'JALAPEÑO', shu: '±2.500–8.000 SHU', warna: '#3f8f2a', teks: 'Hangat~'},
  {no: 3, mulai: 11, akhir: 16, nama: 'CABAI RAWIT', shu: '±50.000–100.000 SHU', warna: '#f03a17', teks: 'Pedas?'},
  {no: 4, mulai: 16, akhir: 21, nama: 'HABANERO', shu: '±100.000–350.000 SHU', warna: '#ff8a00', teks: 'Banjir!'},
  {no: 5, mulai: 21, akhir: 34, nama: 'GHOST PEPPER', shu: '±1 JUTA SHU', warna: '#c8140f', teks: 'KEBAKARAN!'},
  {no: 6, mulai: 34, akhir: 40, nama: 'CAROLINA REAPER', shu: '±1,64 JUTA SHU', warna: '#b30d12', teks: 'AMPUN!'},
  {no: 7, mulai: 40, akhir: 50, nama: 'PEPPER X', shu: '±2,69 JUTA SHU', warna: '#d8c21c', teks: 'REKOR!'},
];

export const levelPada = (t: number): Level | null => {
  if (t < 3) return null;
  for (let i = LEVEL.length - 1; i >= 0; i--) if (t >= LEVEL[i].mulai) return LEVEL[i];
  return null;
};

// Teks besar 1-3 kata (y 70-76%)
export const TEKS_BESAR: {mulai: number; akhir: number; teks: string; warna: 'kuning' | 'putih' | 'merah'}[] = [
  {mulai: 0.5, akhir: 3, teks: 'SIAP?', warna: 'kuning'},
  {mulai: 5.0, akhir: 7, teks: 'Manis!', warna: 'putih'},
  {mulai: 9.0, akhir: 11, teks: 'Hangat~', warna: 'kuning'},
  {mulai: 12.7, akhir: 16, teks: 'Pedas?', warna: 'kuning'},
  {mulai: 18.2, akhir: 21, teks: 'Banjir!', warna: 'putih'},
  {mulai: 23.1, akhir: 27, teks: 'KEBAKARAN!', warna: 'kuning'},
  {mulai: 29.6, akhir: 34, teks: 'Otak ditipu!', warna: 'putih'},
  {mulai: 36.3, akhir: 40, teks: 'AMPUN!', warna: 'kuning'},
  {mulai: 41.2, akhir: 46, teks: 'REKOR!', warna: 'kuning'},
  {mulai: 47.4, akhir: 50, teks: 'Kamu kuat\nlevel berapa?', warna: 'putih'},
];

// Narasi (versi teks; kalau voice.mp3 ada, tetap jadi subtitle)
export const NASKAH: {mulai: number; akhir: number; teks: string}[] = [
  {mulai: 0, akhir: 3, teks: 'Ada cabai yang pedasnya setara semprotan merica polisi. Bang Kumis mau coba semuanya.'},
  {mulai: 3, akhir: 7, teks: 'Level satu. Nol pedas.'},
  {mulai: 7, akhir: 11, teks: 'Mulai hangat.'},
  {mulai: 11, akhir: 16, teks: 'Pedas? Masih tahan.'},
  {mulai: 16, akhir: 21, teks: 'Habanero. Keringat mulai bercucuran.'},
  {mulai: 21, akhir: 27, teks: 'Ghost pepper. Sejuta SHU!'},
  {mulai: 27, akhir: 34, teks: 'Padahal mulutnya tidak terbakar. Kapsaisin menipu saraf pendeteksi panas, jadi otak mengira ada api.'},
  {mulai: 34, akhir: 40, teks: 'Setara semprotan merica polisi.'},
  {mulai: 40, akhir: 46, teks: 'Rekor dunia Guinness 2023.'},
  {mulai: 46, akhir: 50, teks: 'Minum air percuma. Kapsaisin larut di lemak, jadi susu lebih ampuh.'},
];

// Detik gambar diam pratinjau (langkah 1)
export const DETIK_PRATINJAU = [13, 24, 30];
