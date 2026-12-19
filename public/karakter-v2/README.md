# Karakter v2: Kang Ulik dan kawan-kawan

Paket tokoh untuk proyek Indo, siap dianimasikan di Remotion.

## Isi folder

| Folder | Isi |
|---|---|
| `kang-ulik/` | Narator. Bagian terpisah, dua pose lengan kanan (`tunjuk`, `santai`), enam wajah, dan gambar utuh depan/samping/belakang |
| `si-oyen/` | Kucing Kang Ulik: `ekor`, `badan`, `kepala`, `wajah`, `aksesori` (plester dan bandana) |
| `mbah-ratmi/`, `pak-kades-darto/`, `mbak-tika/` | Tokoh pendukung, bagian terpisah plus `utuh-depan.svg` |
| `figuran/` | Enam figuran jadi dan delapan kepala yang bisa ditukar |
| `generator/` | Skrip Python yang menggambar semua tokoh, untuk membuat kombinasi figuran baru |
| `pratinjau/pemeran.png` | Gambar semua tokoh berjajar |
| `rig.json` | Urutan lapisan dan titik putar setiap tokoh |

## Aturan penting

- Semua bagian satu tokoh memakai **viewBox yang sama** (manusia `0 0 400 640`, Oyen `0 0 640 700`). Tumpuk saja di posisi yang sama dan semuanya akan pas.
- Urutan tumpukan ikuti `urutan_lapisan` di `rig.json`, dari bawah ke atas.
- Untuk menggerakkan lengan, kepala, atau ekor, putar bagian itu dengan `transform-origin` dari `titik_putar` di `rig.json` (sudah dalam persen).
- Ganti ekspresi dengan menukar file `wajah-*.svg`. Setiap tokoh punya enam wajah (daftarnya ada di `wajah` pada `rig.json`):
  - Kang Ulik, Mbah Ratmi, Pak Kades: senyum, kaget, mikir, heran, ketawa, serius
  - Mbak Tika: skeptis, senyum, kaget, mikir, ketawa, serius
  - Si Oyen: sok-tahu, kaget, ngakak, ngantuk, curiga, kesal

## Contoh di Remotion

Taruh folder ini di `public/karakter-v2/`.

```tsx
import {Img, staticFile, useCurrentFrame, interpolate} from 'remotion';

const Lapisan: React.FC<{nama: string; style?: React.CSSProperties}> = ({nama, style}) => (
  <Img
    src={staticFile(`karakter-v2/kang-ulik/${nama}.svg`)}
    style={{position: 'absolute', inset: 0, width: '100%', height: '100%', ...style}}
  />
);

export const KangUlik: React.FC<{wajah?: string}> = ({wajah = 'senyum'}) => {
  const frame = useCurrentFrame();
  const ayun = interpolate(Math.sin(frame / 8), [-1, 1], [-8, 8]);
  return (
    <div style={{position: 'relative', width: 400, height: 640}}>
      <Lapisan nama="bayangan" />
      <Lapisan nama="ransel" />
      <Lapisan nama="kaki" />
      <Lapisan nama="badan" />
      <Lapisan nama="lengan-kiri" />
      <Lapisan nama="lengan-kanan-tunjuk" style={{transformOrigin: '66% 47.8%', transform: `rotate(${ayun}deg)`}} />
      <Lapisan nama="kepala" />
      <Lapisan nama={`wajah-${wajah}`} />
    </div>
  );
};
```

## Ciri yang tidak boleh berubah

- **Kang Ulik:** topi bucket krem dengan pin teal, pensil di telinga kiri, rompi teal dengan lencana kaca pembesar, ransel kuning, buku catatan merah.
- **Si Oyen:** telinga kanan sompel, tiga bekas cakaran, plester di pipi kiri, bandana kawung, ekor bengkok, kaki putih.
- **Mbah Ratmi:** sanggul putih dengan tusuk konde, kacamata bulat, kebaya kutubaru, jarik parang, tongkat.
- **Pak Kades Darto:** peci, kumis tebal, kemeja batik, pin nama, toa.
- **Mbak Tika:** hijab sage, kacamata kotak, jaket denim, HP dengan tanda centang.

Figuran sekitar 85% tinggi tokoh utama, wajahnya lebih sederhana, dan tanpa logo merek.
