# Revisi video Pulau Run: wajah bicara dan dunia 3D

Naskah, suara, dan urutan cerita **jangan diubah**. Ada dua masalah besar yang harus diperbaiki.

## Bagian A: Wajah saat bicara

**Masalah:** saat tokoh bicara, seluruh wajah ditukar bergantian (`bicara`/`kaget`/`ketawa`), sehingga mata ikut melompat setiap 0,1 detik.

**Langkah perbaikan:**

1. Hapus `karakter-v4` dari proyek. Pasang `karakter-v5` sesuai README-nya: folder `karakter/` ke `public/karakter/`, dan `Tokoh.tsx` ke `src/`.
2. Ganti semua pemanggilan tokoh dengan komponen `<Tokoh>`.
3. Ikuti aturan ini:
   - Mata hanya berganti di kata kunci dan ditahan minimal 0,8 detik.
   - Mulut bergerak per suku kata lewat `levelMulut()` dari timestamp Whisper.
   - Hanya tokoh yang sedang bicara yang mulutnya bergerak. Tokoh lain memakai mulut `diam-<ekspresi>`.

## Bagian B: Dunia 3D

**Masalah:** set sekarang dibuat dari bentuk dasar dengan warna polos dan kabut krem. Hasilnya kosong, abstrak, dan seperti mainan.

Referensi terlihat seperti adegan game: tempatnya bisa dikenali, permukaannya bertekstur, langitnya biru, dan setiap sudut penuh benda. Tokohnya juga benar-benar berdiri di dalam dunia, bukan ditempel di depan latar.

### Aturan dunia baru

1. **Tekstur PBR di semua permukaan,** misalnya pasir, rumput, tanah, kayu, batu, plester, genteng, dan air. Ambil dari sumber CC0: Poly Haven (polyhaven.com) dan ambientCG (ambientcg.com).
2. **Model 3D sungguhan untuk benda,** tidak lagi kotak polos. Contohnya pohon, kapal, rumah, peti, timbangan, keranjang, dan perahu. Ambil dari sumber CC0: Poly Haven, Kenney (kenney.nl), dan Quaternius (quaternius.com). Kalau memakai model CC-BY, catat kreditnya. Semua sumber dicatat di `credits.md`.
3. **Pencahayaan siang yang alami:**
   - Pakai HDRI langit cerah dari Poly Haven sebagai lingkungan dan langit yang terlihat.
   - Tambahkan matahari dengan bayangan cukup tegas.
   - Pakai tone mapping ACES.
   - Kabut hanya tipis di kejauhan, dan **tidak boleh ada latar krem polos**.
4. **Kepadatan:** setiap shot punya 3 lapis isi.
   - Depan: daun, pagar, atau tali yang di-blur.
   - Tengah: tokoh dan benda utama.
   - Belakang: bangunan, pohon, atau laut.
   - Langit maksimal 30% frame. Tidak boleh ada area kosong lebih dari 25% frame.
5. **Isi set Pulau Run dan Banda abad ke-17:**
   - pantai pasir putih dengan laut toska, pohon kelapa, dan perahu kayu;
   - kebun pala di bawah pohon peneduh tinggi;
   - gudang atau pasar rempah dengan karung, keranjang, dan timbangan;
   - benteng batu Eropa dengan meriam dan bendera;
   - kapal layar kayu bertiang tiga.
6. **Tokoh berdiri di dalam dunia:**
   - Ukuran tokoh mengikuti perspektif dan kakinya tepat di tanah.
   - Selalu ada bayangan kontak di bawah kaki, mengikuti arah matahari.
   - Tokoh boleh tertutup sebagian oleh benda di depannya.
   - Warna tokoh disesuaikan sedikit dengan cahaya set (tint hangat 5–8%).
7. **Kamera** setinggi mata tokoh, lensa 28–40 mm, sudut 3/4 (tidak lurus dari depan). Hindari tampak atas.

### Cara kerja (hemat render)

- **Kalau Blender terpasang:** bangun set dengan skrip Python Blender (headless), render gambar diam dengan EEVEE ke `public/sets/`.
- **Kalau tidak ada Blender:** pakai `@remotion/three` dengan model glTF, tekstur PBR, HDRI lewat `Environment`, bayangan lembut, dan ACES. Render gambar diam sekali per sudut kamera.
- **Berhenti dan tunjukkan ke aku dulu:** satu set pantai Pulau Run dari 2 sudut kamera, dengan Kang Ulik dan Oyen sudah berdiri di dalamnya. Lanjutkan ke set lain hanya setelah aku setuju.

## Bagian C: Cek kualitas sebelum render final

1. Buat grid frame setiap 1 detik dan potongan 10 fps dari 3 detik shot close-up.
2. Pastikan:
   - mata tidak berganti saat tokoh bicara;
   - mulut bergerak sesuai suku kata;
   - tidak ada latar krem kosong;
   - kaki tokoh menempel di tanah dan ada bayangannya;
   - semua sumber aset tercatat di `credits.md`.
3. Render pratinjau 540×960. Setelah aku setuju, render final 1080×1920 dan ukur loudness-nya (−14 LUFS).
