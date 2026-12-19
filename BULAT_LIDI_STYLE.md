# Panduan gaya video "Bulat Lidi"

File ini adalah aturan tetap untuk semua video cerita kartun di channel ini. Ikuti aturan ini kecuali pemilik channel memberi instruksi lain.

## 1. Format

- Ukuran 1080×1920, 30 fps, durasi 45–70 detik.
- Narasi dibawakan Kang Ulik. Bahasanya Indonesia santai, seperti orang bercerita ke teman, bukan seperti membaca berita.
- Panjang naskah 140–170 kata.

## 2. Cara bercerita (ini yang paling penting)

Penonton harus **melihat** ceritanya, bukan membacanya.

- **Setiap kalimat punya gambar.** Kalau narasi bilang "warga jalan kaki 3 hari", tampilkan tokoh berjalan dengan latar yang berganti, bukan angka di layar.
- **Ganti shot setiap 1,5–2,5 detik.** Tidak boleh ada shot yang diam lebih dari 3 detik.
- **Variasi shot dalam satu video:**
  - Shot lebar: memperkenalkan tempat, maksimal 20% durasi.
  - Shot sedang: tokoh terlihat dari lutut ke atas.
  - Close-up wajah: untuk reaksi seperti kaget, ketawa, atau kesal.
  - Sorotan benda: close-up barang penting seperti kalender, dokumen, dompet, atau papan nama. Ini pengganti kartu teks.
  - Shot kerumunan: figuran ramai, dengan variasi warna kulit dan pakaian.
  - Sudut miring atau dari belakang bahu: untuk percakapan dua tokoh.
- **Tidak boleh ada kartu teks, infografis, ikon, atau peta grafis.** Informasi angka disampaikan lewat narasi dan benda di dalam adegan. Contohnya tanggal di kalender dinding, atau harga di papan warung.
- **Sumber fakta hanya ditulis di deskripsi video,** tidak muncul di layar.
- **Struktur cerita:**
  1. Hook (0–3 detik): kalimat pertanyaan atau gambar yang aneh.
  2. Latar belakang singkat.
  3. Dua atau tiga belokan cerita.
  4. Kejutan atau punchline.
  5. Penutup berupa pertanyaan ke penonton.
- **Si Oyen** muncul 2–3 kali sebagai komedi, lewat reaksi atau celetukan singkat. Oyen tidak menyampaikan fakta.

## 3. Tokoh

- Pakai **hanya** paket `karakter-v5` (gaya Bulat Lidi) dengan komponen `Tokoh.tsx`. Jangan menggambar ulang tokoh, jangan memakai paket v2–v4, dan jangan memakai gambar dari internet.
- Tokoh mengisi minimal 40% tinggi layar di shot sedang, dan 70% di close-up.
- **Animasi wajib:**
  - Bernapas: badan naik-turun sekitar 1,5%, siklus 2 detik.
  - Berkedip: setiap 3–5 detik secara acak, selama 3 frame.
  - Bicara: **hanya lapisan mulut** yang bergerak per suku kata (`levelMulut()`). Mata tidak pernah ikut berganti saat bicara.
  - Ekspresi mata berubah hanya di kata kunci dan ditahan minimal 0,8 detik, minimal satu kali per shot.
  - Tokoh yang tidak bicara memakai mulut `diam-<ekspresi>`.
  - Lengan bergerak saat menjelaskan.
- **Jalan:** tokoh bergeser, badan memantul naik-turun 6 px setiap langkah, dengan sedikit miring ±2°. Kaki tidak perlu dianimasikan terpisah.
- **Masuk dan keluar frame:** muncul dengan pop atau geser cepat, 6–8 frame, dengan easing.

## 4. Dunia 3D

Dunia harus terasa seperti adegan game: tempatnya bisa dikenali, permukaannya bertekstur, dan setiap sudut penuh isi. Tokoh tetap 2D, tapi berdiri **di dalam** dunia itu.

- **Tekstur PBR di semua permukaan,** dari sumber CC0: Poly Haven dan ambientCG.
- **Model 3D sungguhan, bukan kotak polos,** dari sumber CC0: Poly Haven, Kenney, dan Quaternius. Model CC-BY boleh dipakai asal kreditnya dicatat. Semua sumber dicatat di `credits.md`.
- **Cahaya siang alami:** HDRI langit cerah, matahari dengan bayangan cukup tegas, dan tone mapping ACES. Kabut hanya tipis di kejauhan. **Tidak boleh ada latar krem atau polos.** Adegan malam atau senja boleh, asal tetap bertekstur dan penuh isi.
- **Tempatnya Indonesia yang bisa dikenali,** misalnya rumah genteng, pagar bambu, tiang listrik dan kabelnya, warung, motor, jalan tanah atau aspal, dan daun berserakan.
- **Kepadatan:** setiap shot punya 3 lapis isi, yaitu depan (di-blur), tengah, dan belakang. Langit maksimal 30% frame, dan tidak boleh ada area kosong lebih dari 25% frame.
- **Tokoh menyatu dengan dunia:**
  - ukuran mengikuti perspektif dan kaki menempel di tanah;
  - ada bayangan kontak searah matahari;
  - tokoh boleh tertutup sebagian oleh benda di depannya;
  - warna tokoh diberi tint 5–8% sesuai cahaya set.
- **Hemat render:**
  - Kalau Blender terpasang: set dibangun dengan skrip Python Blender dan di-render diam dengan EEVEE.
  - Kalau tidak: pakai `@remotion/three` dengan glTF, PBR, dan HDRI.
  - Setiap sudut kamera di-render **sekali** jadi gambar diam ke `public/sets/`. Setelah itu disusun di 2D dengan parallax.
  - Satu set dipakai ulang di beberapa shot. Targetnya 3–5 set per video.
- **Depth of field:** latar di-blur 4–8 px di shot sedang dan close-up.

## 5. Kamera

- Kamera setinggi mata tokoh, lensa 28–40 mm, sudut 3/4 (tidak lurus dari depan). Hindari tampak atas.
- Setiap shot punya gerak pelan, misalnya push-in 1,00 → 1,06 atau geser 3–5%.
- **Shake kecil** (2–4 px, 6 frame) di momen kaget atau benturan.
- **Whip pan** (geser cepat dengan motion blur, 5 frame) maksimal 2 kali per video.
- Close-up wajah selalu di momen reaksi.

## 6. Caption

- Tampil satu kata per layar, tepat waktu sesuai timestamp kata.
- Font Plus Jakarta Sans ExtraBold, 64 px (pada 1080 px), warna putih, garis hitam 10 px, posisi tengah horizontal di 56–60% tinggi layar.
- Animasi pop: skala 1,15 → 1,00 dalam 4 frame.
- Huruf kecil normal, kecuali kata seruan pendek boleh kapital (maksimal 3 per video). Tanda baca ikut ditampilkan.
- Jangan ada teks lain di layar, kecuali tulisan pada benda di adegan dan watermark kecil channel di pojok kanan atas (opasitas 60%).

## 7. Audio

- **Narasi:** suara Kang Ulik dengan voice ID yang sama di semua video, loudness akhir −14 LUFS.
- **Musik:** latar instrumental bebas royalti yang ringan, 10–12 dB di bawah suara. Catat lisensinya di `credits.md`.
- **Efek suara** di momen penting: pop untuk ganti ekspresi, whoosh untuk whip pan, dan suara khas benda (gemerisik daun, motor, dan sebagainya). Suara ambient sesuai tempat diputar pelan. Maksimal 1 efek per 2 detik.

## 8. Nilai plus dan aman monetisasi (wajib, dicek setiap video)

YouTube menilai dua hal yang berbeda:

- **Inauthentic content:** video produksi massal atau berulang yang terlihat dari template dengan sedikit variasi.
- **Reused content:** memakai konten orang lain tanpa tambahan berarti.

Reused content **tidak** dinilai dari fair use atau izin. Jadi yang melindungi channel ini adalah keaslian dan nilai tambah, bukan klaim fair use.

### 8a. Nilai plus: setiap video harus punya ketiganya

1. **Jawaban "kenapa" atau "bagaimana",** bukan sekadar "apa". Contohnya: kenapa aturan itu muncul, bagaimana dampaknya ke warga, dan apa yang sering disalahpahami orang.
2. **Satu hal yang penonton bawa pulang.** Bisa berupa pelajaran, fakta yang meluruskan anggapan umum, atau perbandingan yang memudahkan pemahaman.
3. **Sudut pandang Kang Ulik.** Komentar atau pendapat singkat yang jujur, dan ditandai jelas sebagai pendapat, bukan fakta.

Tulis ketiganya di `facts.md` sebelum menulis naskah. Kalau salah satunya tidak bisa diisi, topiknya diganti.

### 8b. Anti inauthentic content

- **Tidak ada template tetap.** Setiap video harus berbeda dari 3 video terakhir di `riwayat-video.md` minimal di **dua** dari empat hal berikut: jenis hook, set pembuka, susunan cerita, dan cara penutup.
- **Jenis hook yang bisa dipakai bergantian:** pertanyaan, adegan aneh tanpa penjelasan, mulai dari akhir cerita, dialog tokoh, atau angka mengejutkan yang disampaikan lewat benda di adegan.
- **Jenis penutup yang bisa dipakai bergantian:** pertanyaan ke penonton, twist, celetukan Oyen, kembali ke adegan pembuka, atau ajakan mencoba atau mengamati sesuatu.
- **Adegan dan gerakan dibuat khusus** untuk cerita itu. Jangan memakai ulang storyboard video lain dengan teks yang diganti.
- **Naskah ditulis dengan kata-kata sendiri.** Dilarang membacakan atau memparafrase dekat artikel, berita, atau naskah video lain.
- **Ada keputusan kreatif manusia:** pemilik channel menyetujui atau mengedit naskah sebelum produksi. Lebih baik lagi kalau narasinya memakai suara pemilik channel, rekaman sendiri atau klon suaranya sendiri.
- **Kualitas di atas jumlah.** Jangan memproduksi banyak video sekaligus dengan pola yang sama.

### 8c. Hak cipta dan keaslian

- Semua visual dibuat sendiri: tokoh dari `karakter-v4` dan set 3D buatan sendiri. Tidak ada potongan video, foto, atau gambar dari internet.
- Fakta tidak dilindungi hak cipta, tapi **tulisan** orang lain dilindungi. Jadi ambil faktanya, lalu ceritakan dengan cara sendiri.
- **Jangan meniru** topik, alur, adegan, atau desain tokoh dari channel referensi.
- Musik dan efek suara harus berlisensi jelas untuk dipakai di YouTube dan dimonetisasi. Simpan buktinya di `credits.md`.

### 8d. Aman untuk iklan

- Hindari kekerasan grafis, ejekan terhadap suku, agama, atau ras, kata kasar, dan tuduhan kepada orang sungguhan.
- Orang sungguhan yang masih hidup tidak digambarkan sebagai tokoh. Cukup disebut lewat narasi, dan hanya dengan fakta yang bersumber.
- Fakta minimal dari 2 sumber kredibel, misalnya jurnal, media nasional, atau situs pemerintah atau lembaga. Sumbernya ditulis di `facts.md` dan di deskripsi video.
- Atur "made for kids" ke **tidak**, karena target penontonnya umum.
