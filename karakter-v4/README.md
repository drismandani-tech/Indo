# Paket tokoh "Bulat Lidi" (v4, final)

Paket ini menggantikan `karakter-v2` dan `karakter-v3`. Hapus paket lama dari proyek supaya Claude Code tidak tertukar.

## Isi

| Folder | Isi |
|---|---|
| `tokoh/` | Kang Ulik, Mbah Ratmi, Pak Darto, Mbak Tika, dan Si Oyen. Setiap bagian tubuh ada di grup `<g id="...">`. |
| `wajah/` | Ekspresi per tokoh. Manusia: senyum, bicara, kedip, kaget, ketawa, mikir, kesal, sedih, serius, skeptis, ngantuk. Oyen: senang, bicara, kedip, sok-tahu, kaget, ngakak, ngantuk, curiga, kesal. |
| `figuran/` | Petani, ibu warung, pekerja, pemuda, dan bapak bersarung. |
| `rig.json` | Daftar lapisan, ekspresi, dan titik putar tiap tokoh. |
| `generator/` | Skrip Python pembuat semua SVG (`heads.py`, `sederhana.py`, `sederhana2.py`). Dipakai untuk membuat figuran atau ekspresi baru. |
| `pratinjau/` | Gambar semua pemeran dan ekspresi Kang Ulik. |

Semua file memakai viewBox `0 0 400 640`, jadi semua lapisan langsung pas di posisi yang sama.

## Aturan penting

1. **Wajah diganti di tempatnya, bukan ditempel di atas.** Isi grup `wajah` diganti dengan isi file `wajah/<tokoh>-<ekspresi>.svg`, dan urutan lapisan tetap sama. Kalau wajah ditempel paling atas, alis akan menembus topi Kang Ulik.
2. **Si Oyen beda sendiri.** Telinganya ikut berubah per ekspresi, jadi untuk Oyen yang diganti adalah grup `kepala` dan `wajah` sekaligus. File `wajah/si-oyen-*.svg` sudah berisi keduanya.
3. **ID unik.** Setiap file punya ID `clipPath` sendiri (diawali nama file), jadi aman dipakai bersamaan dalam satu halaman. Jangan menyalin isi SVG lalu menghapus awalan ID-nya.
4. **Gerakan bicara:** ganti `senyum` dan `bicara` bergantian di setiap suku kata, sesuai waktu kata dari Whisper.
5. **Kedip:** pakai `kedip` selama 3 frame, setiap 3–5 detik secara acak.
6. **Putar lengan** di titik putar bahu dari `rig.json` (kiri `146,372`, kanan `254,372`). Batasnya ±35° untuk gerakan biasa, dan sampai −120° untuk melambai.
