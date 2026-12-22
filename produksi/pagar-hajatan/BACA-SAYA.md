# Paket tokoh Kang Ulik dan warga

Isi: 103 berkas SVG di `public/karakter-lidi-putih/`, `shots.json` (56 sudut kamera), dan `naskah.md`.

**Status: usulan.** Tokoh ini belum menggantikan `karakter-v5` di `public/karakter/`. Pakai hanya kalau pemilik channel memintanya. Kalau pemilik memilih `karakter-v5`, naskahnya tetap bisa dipakai.

## Cara membaca nama berkas

`public/karakter-lidi-putih/<folder>/<id>_<ekspresi>.svg`, contoh `kang_ulik/kang_ulik_senyum_licik.svg`.

| Folder | id |
| --- | --- |
| kang_ulik, pak_broto, pak_broto_beskap, pak_rt, ceu_edah | sama dengan nama folder, 11 ekspresi |
| si_oyen | si_oyen, 6 ekspresi |
| kambing | kambing_1 sampai kambing_7, ditambah kambing_1_melati |
| pendukung | pengantin_wanita, pengantin_pria, penyanyi, tukang |

## Lapisan di dalam SVG

- `kepala`, `alis`, `mata`, `mulut`, `badan`, `lengan_kiri`, `lengan_kanan`, `kaki`, `efek`
- Tokoh manusia punya `mulut_bicara` yang tersembunyi. Saat tokoh bicara, tampilkan bergantian dengan `mulut` tiap 3 sampai 5 bingkai.
- Untuk berkedip, sembunyikan `mata` selama 3 bingkai dan ganti dengan garis pendek.
- Ukuran semua berkas 600 x 1000, telapak kaki di sekitar y = 940.
- id di dalam SVG sama di setiap berkas. Jika SVG disisipkan langsung ke halaman, beri awalan unik pada semua id dan rujukan url(#...).
