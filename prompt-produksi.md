# Prompt produksi video cerita kartun (gaya Bulat Lidi)

**Topik:** [ISI TOPIK DI SINI]
**Sudut cerita yang aku mau (boleh kosong):** [ISI ATAU HAPUS]

---

Kamu adalah tim produksi untuk channel cerita kartun berbahasa Indonesia. Buat satu video Shorts untuk topik di atas.

Sebelum mulai, baca dulu file-file ini dan ikuti aturannya:

- `BULAT_LIDI_STYLE.md`: aturan tetap gaya visual, cerita, audio, dan monetisasi.
- `karakter-v5/README.md`, `public/karakter/rig.json`, dan `src/Tokoh.tsx`: cara memakai tokoh.
- `riwayat-video.md`: daftar video yang sudah dibuat. Kalau belum ada, buat file ini.

Gunakan semua alat dan skill yang tersedia. Jalankan `npx remotion skills add` kalau skill Remotion belum terpasang, lalu pakai `/remotion-best-practices`. Pastikan `@remotion/three`, `@remotion/install-whisper-cpp`, dan `ffmpeg` sudah siap. Jangan pakai paket karakter lama (v2–v4) atau gambar dari internet.

## Langkah 1: Riset dan uji topik

1. Cari fakta lewat web search dari **minimal 2 sumber kredibel**. Tulis di `facts.md`: setiap fakta, URL sumbernya, dan tanggal akses.
2. Cek apakah topik dengan sudut yang sama sudah banyak dibuat channel lain, terutama channel cerita kartun Indonesia. Kalau iya, cari sudut yang berbeda dan tulis alasannya.
3. Isi bagian **Nilai plus** di `facts.md` sesuai aturan 8a:
   - Jawaban "kenapa/bagaimana".
   - Hal yang dibawa pulang penonton.
   - Pendapat Kang Ulik.
4. **Berhenti dan lapor ke aku** kalau fakta inti tidak bisa dipastikan dari 2 sumber, atau kalau nilai plusnya tidak bisa diisi.

## Langkah 2: Naskah

1. Tulis `naskah.md` dengan ketentuan:
   - Panjang 140–170 kata.
   - Bahasa Indonesia santai, ditulis dengan kata-katamu sendiri. Jangan memparafrase dekat sumber mana pun.
   - Narasi oleh Kang Ulik, dengan 2–3 celetukan Si Oyen.
   - Tokoh lain hanya dipakai kalau cerita butuh.
2. Pilih jenis hook dan penutup yang **berbeda** dari 3 video terakhir di `riwayat-video.md`. Tulis pilihanmu di bagian atas naskah.
3. **Berhenti dan tunjukkan naskah ke aku.** Lanjut hanya setelah aku setuju atau selesai mengedit.

## Langkah 3: Storyboard

1. Buat `storyboard.json` dan `storyboard.md`. Setiap shot berisi:
   - Waktu mulai dan selesai.
   - Kata-kata narasi di shot itu.
   - Jenis shot (lebar, sedang, close-up, sorotan benda, kerumunan, atau dari belakang bahu).
   - Set dan sudut kamera.
   - Gerak kamera.
   - Tokoh, beserta posisi, ekspresi, dan gerakan lengannya.
   - Benda yang tampil.
   - Efek suara.
2. Cek dulu sebelum lanjut:
   - Setiap shot berdurasi 1,5–2,5 detik.
   - Shot lebar maksimal 20% durasi.
   - Ada minimal 2 close-up reaksi dan 2 sorotan benda.
   - Tidak ada kartu teks atau infografis.
   - Ada minimal 2 perbedaan dari 3 video terakhir.

## Langkah 4: Set 3D

1. Bangun 3–5 set dengan `@remotion/three` sesuai bagian 4 di panduan gaya: bentuk dasar, cahaya hangat, bayangan lembut, dan kabut.
2. Render setiap sudut kamera sekali saja dengan `npx remotion still` ke `public/sets/`.
3. Buat satu gambar kontak berisi semua set dan periksa sendiri. Set harus terlihat 3D, warnanya hangat, dan tidak kosong.

## Langkah 5: Suara

1. Kalau ada file `narasi.wav` di proyek (rekaman suaraku), pakai file itu.
2. Kalau tidak ada, pakai ElevenLabs dengan voice ID di `.env`, dan selalu pakai voice ID yang sama.
3. Ambil timestamp per kata dengan whisper.cpp memakai model multilingual (minimal `small`, jangan yang `.en`). Cocokkan hasilnya dengan naskah dan perbaiki kata yang salah dengar.

## Langkah 6: Animasi dan komposisi

Ikuti bagian 3, 5, dan 6 di panduan gaya:

- Tokoh bernapas, berkedip, bicara (`senyum`/`bicara` bergantian per suku kata), dan ekspresinya berubah di kata kunci.
- Lengan bergerak, dan saat berjalan badan memantul naik-turun.
- Wajah diganti di tempatnya, bukan ditempel di atas.
- Kamera push-in atau geser dengan parallax antar lapisan. Shake di momen kaget, dan whip pan maksimal 2 kali.
- Latar di-blur di shot sedang dan close-up.
- Caption satu kata per layar dengan animasi pop.

## Langkah 7: Audio

1. Musik bebas royalti yang boleh dimonetisasi, 10–12 dB di bawah suara.
2. Efek suara secukupnya.
3. Loudness akhir −14 LUFS. Catat semua lisensi di `credits.md`.

## Langkah 8: Render dan cek kualitas

1. Render pratinjau ukuran 540×960 dulu.
2. Buat grid frame setiap 2 detik dengan ffmpeg, lalu periksa sendiri:
   - Tokoh cukup besar.
   - Tidak ada shot diam lebih dari 3 detik.
   - Caption tidak menutupi wajah dan pas waktunya.
   - Alis atau wajah tidak menembus topi.
   - Tidak ada teks selain caption dan watermark.
   - Ekspresi berubah sesuai cerita.
3. Perbaiki semua masalah, lalu render final 1080×1920.
4. Ukur loudness-nya.

## Langkah 9: Hasil akhir

1. Siapkan file video final.
2. Tulis `deskripsi.md` berisi:
   - Ringkasan 2–3 kalimat.
   - Daftar sumber dengan URL.
   - Kredit musik.
   - 3 pilihan judul (maksimal 60 karakter, tanpa clickbait palsu).
   - 3–5 tag.
3. Tambahkan baris baru di `riwayat-video.md`: tanggal, topik, jenis hook, set pembuka, susunan cerita, penutup, dan tokoh yang tampil.
4. Laporkan ke aku dengan singkat: hasilnya, hasil cek kualitas, dan hal yang perlu aku putuskan.
