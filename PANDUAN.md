# 📘 Panduan Membuat Video (dari HP / Tablet)

Panduan ini pakai bahasa sederhana. Kamu **tidak perlu bisa coding**.
Cukup: tulis naskah, rekam suara, upload ke GitHub, tunggu, lalu download videonya.

---

## Gambaran besarnya

```
1. Naskah (naskah.yaml)  ─┐
2. Rekaman suara (suara.m4a) ─┼─►  GitHub merender otomatis  ─►  Video MP4 siap download
3. (Opsional) musik.mp3  ─┘
```

GitHub yang bekerja keras (render animasi, subtitle otomatis, merapikan suara).
HP kamu cukup untuk menulis, merekam, dan upload.

---

## Langkah 1 — Buat folder video baru

Setiap video punya folder sendiri di dalam folder `videos/`.

**Cara paling gampang:** minta Claude, misalnya:
> "Buatkan naskah video tentang *kenapa harga cabai naik turun*, simpan di folder `videos/harga-cabai`."

Claude akan membuat file `naskah.yaml` untukmu.

**Kalau mau sendiri dari HP (browser):**
1. Buka repo di github.com → masuk folder `videos/`.
2. Tekan **Add file → Create new file**.
3. Di kolom nama, ketik: `nama-video-kamu/naskah.yaml`
   (tanda `/` otomatis membuat folder baru). Pakai huruf kecil dan tanda `-`, tanpa spasi.
4. Salin isi dari `videos/contoh-indomaret-alfamart/naskah.yaml`, lalu ubah sesuai idemu.
5. Tekan **Commit changes**.

---

## Langkah 2 — Rekam suara

1. Buka aplikasi **Perekam Suara** di Xiaomi 15T Pro.
2. Baca semua bagian `narasi:` dari naskah **berurutan dari atas ke bawah**, dalam **satu rekaman**.
3. Tips agar suara bagus:
   - Rekam di ruangan kecil yang banyak barang (kamar tidur, lemari baju) supaya tidak bergema.
   - Jarak mulut ke HP sekitar 1 jengkal, jangan tepat di depan mulut.
   - Bicara sedikit lebih semangat dari biasanya. Senyum saat bicara = suara terdengar ramah.
   - Salah ucap? Diam 2 detik, ulangi kalimatnya. (Sementara ini bagian salahnya ikut masuk, jadi
     usahakan rekaman bersih, atau potong dulu di aplikasi perekam.)
4. Ganti nama file rekaman menjadi **`suara.m4a`** (atau `suara.mp3`, sesuai format dari HP).

> Suara akan otomatis dirapikan: dengung dikurangi, noise dikurangi, volume disamakan.

---

## Langkah 3 — Upload suara ke GitHub

1. Buka folder video kamu di github.com (misal `videos/harga-cabai/`).
2. Tekan **Add file → Upload files** → pilih `suara.m4a`.
3. Tekan **Commit changes**.

Begitu kamu commit, GitHub **langsung mulai merender**. 🎬

> Mau tambah musik latar? Upload juga file bernama `musik.mp3` di folder yang sama.
> Ambil musik gratis dari **YouTube Audio Library** (YouTube Studio → Audio Library) supaya aman dari klaim hak cipta.

---

## Langkah 4 — Tunggu & download video

1. Buka tab **Actions** di repo → lihat proses **Render Video** (bulatan kuning = sedang jalan, centang hijau = selesai).
2. Lama render kira-kira:
   - Video 1 menit ≈ 5 menit
   - Video 10 menit ≈ 40–60 menit (pakai `kualitas: draft` dulu kalau mau cek cepat)
3. Kalau sudah centang hijau, buka halaman **Releases** (di halaman depan repo, kolom kanan / bawah).
4. Tekan file **.mp4** → video langsung ter-download ke HP. 🎉

Lalu tinggal poles di **CapCut** (Xiaomi Pad 6S Pro), tambah efek suara kalau mau, dan upload ke YouTube.

> Ada tanda silang merah ❌? Buka proses yang gagal → klik langkah yang merah → baca pesan yang diawali ❌.
> Biasanya salah ketik di naskah. Atau kirim screenshot-nya ke Claude.

### Render ulang tanpa upload apa-apa
Tab **Actions** → **Render Video** → **Run workflow** → isi nama folder video → **Run workflow**.

---

## Cara menulis naskah.yaml

Bagian atas (pengaturan):

```yaml
judul: Kenapa Harga Cabai Naik Turun?
format: horizontal     # horizontal = YouTube biasa | vertikal = Shorts | keduanya
kualitas: final        # final = 1080p | draft = 720p (lebih cepat, untuk cek)
```

Lalu daftar adegan. Setiap adegan dimulai dengan `- tipe:`.

**Aturan penting:**
- Spasi di depan baris itu penting. Ikuti persis seperti contoh (pakai spasi, bukan Tab).
- Kata di antara `*bintang*` akan diberi **stabilo kuning** (penekanan).
- `narasi:` = kalimat yang kamu ucapkan saat adegan itu tampil. Panjang narasi menentukan berapa lama adegannya.
- Kalau teks mengandung tanda titik dua `:`, bungkus dengan tanda kutip. Contoh: `judul: "Ilustrasi: harga per kg"`

### Pilihan tipe adegan

| Tipe | Kegunaan | Isi wajib |
|---|---|---|
| `judul` | Pembuka / hook / kalimat besar | `teks` (opsional: `emoji`, `kecil`) |
| `tanya` | Pertanyaan yang bikin penasaran | `teks` (opsional: `emoji`) |
| `angka` | Angka besar yang menghitung naik | `angka` (opsional: `label`, `emoji`) |
| `banding` | Membandingkan dua hal (A vs B) | `kiri`, `kanan` |
| `poin` | Daftar alasan / langkah (muncul satu-satu) | `poin` |
| `emoji` | Ilustrasi pakai emoji + label | `item` |
| `grafik` | Grafik batang naik | `data` |
| `kutipan` | Kutipan / istilah / definisi | `teks` (opsional: `sumber`) |
| `sorot` | Satu ikon besar dikelilingi label (maks 4) | `ikon` (opsional: `teks`, `label`) |
| `penutup` | Ajakan like, subscribe, komentar + tangan yang menekan tombol | (opsional: `teks`, `tanya`, `detik`) |

### Ikon 3D otomatis ✨

Semua emoji yang kamu tulis di naskah (di `emoji:`, `ikon:`, `dekor:`) **otomatis diganti ikon 3D**
yang lebih cantik (Fluent Emoji 3D dari Microsoft, gratis dan boleh dipakai untuk YouTube).
Jadi cukup ketik emoji dari keyboard HP seperti biasa: 🏪 🛒 💰 📈 🚚 🏦 📱 🍜 dan lainnya.

Kalau ada emoji yang tidak punya versi 3D, tetap tampil sebagai emoji biasa.

### Contoh setiap tipe

```yaml
adegan:
  - tipe: judul
    kecil: Fakta Bisnis          # label merah kecil di atas judul
    emoji: 🌶️
    teks: Kenapa harga *cabai* bisa naik 3 kali lipat?
    narasi: Pernah kaget lihat harga cabai tiba-tiba mahal banget?

  - tipe: tanya
    emoji: 🤔
    teks: Siapa yang *untung*?
    narasi: Terus, sebenarnya siapa yang untung?

  - tipe: angka
    emoji: 💸
    angka: Rp120.000      # boleh pakai Rp, titik, koma, %, +
    label: per kilo di bulan Desember
    narasi: Harganya bisa tembus seratus dua puluh ribu per kilo!

  - tipe: banding
    judul: Musim hujan vs kemarau
    kiri:
      nama: Hujan
      emoji: 🌧️
      warna: biru         # pilihan: biru, merah, kuning, hijau, atau kode #hex
      poin:
        - Banyak cabai busuk
        - Harga naik
    kanan:
      nama: Kemarau
      emoji: ☀️
      warna: merah
      poin:
        - Panen melimpah
        - Harga turun
    narasi: Saat musim hujan banyak cabai busuk, saat kemarau panen melimpah.

  - tipe: poin
    judul: 3 penyebab utama
    poin:
      - Cuaca *ekstrem*
      - Rantai distribusi panjang
      - Permintaan naik saat hari raya
    narasi: Ada tiga penyebab. Pertama cuaca. Kedua distribusi. Ketiga permintaan.

  - tipe: emoji
    judul: Perjalanan cabai
    item:
      - emoji: 👨‍🌾
        label: Petani
      - emoji: 🚚
        label: Pengepul
      - emoji: 🏪
        label: Pasar
    narasi: Dari petani, ke pengepul, baru sampai ke pasar.

  - tipe: grafik
    judul: "Harga cabai (ribu/kg)"
    satuan: rb
    data:
      - label: Jan
        nilai: 40
        emoji: 🙂        # opsional: ikon di atas batang
      - label: Jun
        nilai: 25
      - label: Des
        nilai: 120
    narasi: Lihat grafiknya, Desember paling mahal.

  - tipe: kutipan
    teks: Harga naik kalau *barang sedikit* tapi yang mau beli banyak.
    sumber: Hukum Permintaan & Penawaran
    emoji: 🎓            # opsional: ikon kecil di pojok
    narasi: Ini namanya hukum permintaan dan penawaran.

  - tipe: sorot
    ikon: 🌶️
    teks: Kenapa cabai *cepat busuk*?
    label:            # maksimal 4 label
      - Kena hujan
      - Gudang lembap
      - Jalan jauh
    narasi: Cabai cepat busuk karena kena hujan, disimpan di gudang lembap, dan perjalanannya jauh.

  - tipe: penutup
    teks: Kalau bermanfaat, *subscribe* ya!
    tanya: Di kotamu sekarang harga cabai berapa?
    detik: 5            # adegan tanpa narasi di akhir: tampil 5 detik setelah suara selesai
```

### Pengaturan tambahan (opsional, taruh di bagian atas)

```yaml
dekor: [🛒, 💰, 🏪, 🛍️]  # ikon 3D kecil melayang di pinggir layar (maks 6), pilih yang sesuai topik
efek_suara: true        # efek suara whoosh/pop/ding otomatis (false = matikan)
subtitle: true          # false = tanpa subtitle
volume_musik: 0.1       # 0.0 – 1.0 (pelan sampai keras)
whisper_model: small    # small (default, lebih akurat) | base (lebih cepat)
```

---

## Tips agar penonton betah sampai akhir

- **3 detik pertama = hook.** Mulai dengan pertanyaan atau fakta mengejutkan (`judul` atau `tanya`).
- **Ganti adegan setiap 3–8 detik.** Kalau narasi satu adegan terlalu panjang, pecah jadi dua adegan.
- **Pakai `angka` dan `banding`** untuk fakta, karena paling mudah diingat.
- **Akhiri dengan pertanyaan** di `penutup` → memancing komentar (komentar = disukai algoritma).
- **Buat versi Shorts** (`format: keduanya`), lalu potong bagian paling seru di CapCut.

---

## Untuk yang penasaran (teknis)

- Template dibuat dengan **Remotion** (animasi dari kode React), font **Plus Jakarta Sans**.
- `scripts/siapkan.mjs` membaca naskah, merapikan suara dengan ffmpeg, membuat subtitle kata-per-kata dengan **Whisper**, dan menghitung waktu tiap adegan supaya pas dengan suaramu.
- `scripts/render.mjs` merender MP4.
- `.github/workflows/render.yml` menjalankan semuanya di GitHub Actions.
- Mau coba di komputer: `npm install`, lalu `npm run studio` (pratinjau) atau `npm run render -- nama-folder`.
