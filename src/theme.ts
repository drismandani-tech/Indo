import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/800.css';
import {useVideoConfig} from 'remotion';

// Palet warna cerah (maksimal 4 warna utama + latar), sesuai riset gaya visual.
export const warna = {
  latar: '#FFF6E5', // krem hangat
  tinta: '#1D1B3A', // biru tua hampir hitam (teks)
  kuning: '#FFC83D',
  biru: '#3B82F6',
  merah: '#FF5A6E',
  hijau: '#22C55E',
  putih: '#FFFFFF',
};

// Nama warna yang boleh dipakai di naskah (misal: warna: merah)
export const pilihWarna = (nama: string | undefined, cadangan: string) => {
  if (!nama) return cadangan;
  const kunci = nama.toLowerCase() as keyof typeof warna;
  return warna[kunci] ?? nama; // boleh juga kode hex, misal "#0057B8"
};

export const huruf =
  '"Plus Jakarta Sans", "Noto Color Emoji", "Apple Color Emoji", sans-serif';

// Ukuran yang menyesuaikan video horizontal (YouTube) dan vertikal (Shorts)
export const useTata = () => {
  const {width, height} = useVideoConfig();
  const vertikal = height > width;
  const u = Math.min(width, height) / 1080; // satuan skala
  return {vertikal, u, width, height};
};
