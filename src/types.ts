// Bentuk data yang dikirim dari scripts/siapkan.mjs ke video.
// Penjelasan tiap tipe adegan ada di PANDUAN.md.

export type Kata = {
  teks: string;
  mulai: number; // detik
  selesai: number; // detik
};

type AdeganDasar = {
  mulai: number; // detik (dihitung otomatis)
  durasi: number; // detik (dihitung otomatis)
  narasi?: string;
};

export type ItemBanding = {
  nama: string;
  emoji?: string;
  warna?: string;
  poin?: string[];
};

export type ItemEmoji = {emoji: string; label?: string};
export type ItemGrafik = {label: string; nilai: number; warna?: string; emoji?: string};

export type Adegan = AdeganDasar &
  (
    | {tipe: 'judul'; teks: string; emoji?: string; kecil?: string}
    | {tipe: 'angka'; angka: string; label?: string; emoji?: string}
    | {tipe: 'poin'; judul?: string; poin: string[]}
    | {tipe: 'banding'; judul?: string; kiri: ItemBanding; kanan: ItemBanding}
    | {tipe: 'tanya'; teks: string; emoji?: string}
    | {tipe: 'emoji'; judul?: string; item: ItemEmoji[]}
    | {tipe: 'grafik'; judul?: string; satuan?: string; data: ItemGrafik[]}
    | {tipe: 'kutipan'; teks: string; sumber?: string; emoji?: string}
    | {tipe: 'penutup'; teks?: string; tanya?: string}
    | {tipe: 'sorot'; ikon: string; teks?: string; label?: string[]}
  );

export type DataVideo = {
  judul: string;
  fps: number;
  totalDetik: number;
  suara: string | null; // path di folder public/, misal "_build/slug/suara.wav"
  musik: string | null;
  volumeMusik: number;
  adegan: Adegan[];
  kata: Kata[]; // untuk subtitle kata-per-kata
  subtitle: boolean;
  ikon: Record<string, string>; // emoji -> file ikon 3D di public/
  dekor: string[]; // emoji yang melayang di latar
  efek: {whoosh: string; pop: string; ding: string; klik: string} | null; // efek suara
};
