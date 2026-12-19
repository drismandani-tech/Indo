# Perpustakaan musik latar

41 lagu dari **YouTube Audio Library**, diunggah Deri ke proyek ini pada 2026-12-19.

- File audionya **tidak di-commit** (repo publik; lagu Audio Library hanya boleh dipakai di dalam video,
  bukan disebarkan ulang). Filenya ada di file proyek: `music-library/<slug>.mp3`.
- `music-library.json`: daftar lagu (durasi, perkiraan tempo, tag kasar dari analisis sinyal, bukan didengar).
  `good_under_voice: true` = cukup tenang untuk di bawah narasi. Metadata diambil dari repo Fakta2.
- Sebelum unggah video, cek baris lisensi tiap lagu di YouTube Studio > Audio Library. Kalau minta atribusi,
  tulis kreditnya di deskripsi dan credits.md video.
- Musik dicampur setelah render Remotion dengan `scripts/campur_musik.sh` (ducking di bawah suara, akhir -14 LUFS).
