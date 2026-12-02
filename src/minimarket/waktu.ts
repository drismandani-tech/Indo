// Shorts "Perang Minimarket di Kampung Budi" — semua waktu dalam DETIK.
import type {Potongan} from '../bawang/waktu';

export const DURASI = 60; // detik
export const FPS = 60;

export const ADEGAN = [
  {no: 1, mulai: 0, akhir: 3, nama: 'Malam, kampung heboh'},
  {no: 2, mulai: 3, akhir: 7, nama: 'Toko biru buka'},
  {no: 3, mulai: 7, akhir: 11, nama: 'Truk datang'},
  {no: 4, mulai: 11, akhir: 15, nama: 'Toko merah tumbuh menempel'},
  {no: 5, mulai: 15, akhir: 19, nama: 'Perang promo'},
  {no: 6, mulai: 19, akhir: 23, nama: 'Budi bingung'},
  {no: 7, mulai: 23, akhir: 27, nama: 'Warga berbisik'},
  {no: 8, mulai: 27, akhir: 30, nama: 'Pemilik beda'},
  {no: 9, mulai: 30, akhir: 35, nama: 'Nenek & es lilin'},
  {no: 10, mulai: 35, akhir: 40, nama: 'Es krim di pantai'},
  {no: 11, mulai: 40, akhir: 44, nama: 'Hukum Hotelling'},
  {no: 12, mulai: 44, akhir: 48, nama: 'Survei gratis'},
  {no: 13, mulai: 48, akhir: 52, nama: 'Bandingkan promo'},
  {no: 14, mulai: 52, akhir: 56, nama: 'Pemenangnya kamu'},
  {no: 15, mulai: 56, akhir: 60, nama: 'Warung Nenek sepi'},
] as const;

export const DETIK_PRATINJAU = [1.6, 5.4, 9.4, 13.8, 16.6, 21.9, 25.6, 28.8, 33.2, 38.6, 42.6, 46.6, 50.4, 54.6, 58.8];

export const NASKAH: {mulai: number; akhir: number; teks: string}[] = [
  {mulai: 0, akhir: 3, teks: 'Malam itu, satu kampung mendadak heboh.'},
  {mulai: 3, akhir: 7, teks: 'Indomaret buka di ujung jalan. Semua warga senang.'},
  {mulai: 7, akhir: 11, teks: 'Tapi tiga puluh hari kemudian... truk-truk datang lagi.'},
  {mulai: 11, akhir: 15, teks: 'Dan Alfamart dibangun TEPAT di sebelahnya. Cuma dipisah satu tembok.'},
  {mulai: 15, akhir: 19, teks: 'Perang pun dimulai. Promo dibalas promo. Lampu dibalas lampu.'},
  {mulai: 19, akhir: 23, teks: 'Budi bingung. Tanah kosong masih banyak. Kenapa harus berdempetan?'},
  {mulai: 23, akhir: 27, teks: 'Warga mulai berbisik... jangan-jangan mereka satu pemilik?'},
  {mulai: 27, akhir: 30, teks: 'Ternyata bukan. Pemiliknya beda, dan mereka benar-benar saingan.'},
  {mulai: 30, akhir: 35, teks: 'Nenek tersenyum. "Budi, bayangkan dua penjual es krim di pantai."'},
  {mulai: 35, akhir: 40, teks: 'Awalnya mereka berjauhan. Tapi pelan-pelan, dua-duanya geser ke tengah, tempat pembeli paling banyak.'},
  {mulai: 40, akhir: 44, teks: 'Namanya Hukum Hotelling. Pesaing selalu berkumpul di titik paling ramai.'},
  {mulai: 44, akhir: 48, teks: 'Toko pertama sudah riset lokasi mahal-mahal. Toko kedua? Tinggal ikut. Survei gratis!'},
  {mulai: 48, akhir: 52, teks: 'Pembeli juga suka bandingkan promo, jadi tempat itu makin ramai. Dua-duanya untung.'},
  {mulai: 52, akhir: 56, teks: 'Jadi, siapa pemenang perang ini? Ternyata... kamu, pembeli.'},
  {mulai: 56, akhir: 60, teks: 'Tapi ada satu pihak yang diam-diam kalah. Dan dia ada di rumah Budi sendiri. Follow untuk bagian dua.'},
];

export const KATA_KUNCI = ['indomaret', 'alfamart', 'perang', 'satu pemilik', 'saingan', 'es krim', 'hukum hotelling', 'survei gratis', 'promo', 'kamu', 'bagian dua', 'tepat'];

const bersih = (k: string) => k.toLowerCase().replace(/[^a-z]/g, '');

// Pecah naskah jadi potongan 1-3 kata. Waktu tiap potongan sebanding panjang hurufnya.
export const buatSubtitle = (naskah = NASKAH): Potongan[] => {
  const hasil: Potongan[] = [];
  for (const baris of naskah) {
    const kata = baris.teks.split(/\s+/).filter(Boolean);
    const kunci = kata.map(() => false);
    for (const fr of KATA_KUNCI) {
      const b = fr.split(' ');
      for (let i = 0; i + b.length <= kata.length; i++) {
        if (b.every((x, j) => bersih(kata[i + j]) === x)) for (let j = 0; j < b.length; j++) kunci[i + j] = true;
      }
    }
    const grup: number[][] = [];
    let cur: number[] = [];
    kata.forEach((k, i) => {
      cur.push(i);
      const akhirKalimat = /[.,:!?…"]$/.test(k);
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
      hasil.push({mulai: t, akhir: t + d, kata: g.map((x) => ({teks: kata[x].replace(/"/g, ''), kunci: kunci[x]}))});
      t += d;
    });
  }
  return hasil;
};
