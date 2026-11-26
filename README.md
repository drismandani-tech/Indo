# 🎬 Indo — Pabrik Video Animasi Otomatis

Template video animasi 2D cerah untuk channel YouTube **Bisnis & Ekonomi Sehari-hari**.
Tulis naskah + rekam suara dari HP → GitHub merender videonya → download MP4.

**👉 Mulai di sini: [PANDUAN.md](PANDUAN.md)**

## Isi repo

| Folder / file | Isinya |
|---|---|
| `videos/` | Satu folder per video: `naskah.yaml` + `suara.m4a` (+ `musik.mp3` opsional) |
| `videos/contoh-indomaret-alfamart/` | Contoh video lengkap |
| `src/` | Desain animasi (Remotion / React) |
| `scripts/` | Penyiap data (suara, subtitle, waktu adegan) & perender |
| `.github/workflows/render.yml` | Render otomatis di GitHub Actions |

## Fitur

- 10 jenis adegan siap pakai: judul, tanya, angka, banding, poin, emoji, grafik, kutipan, sorot, penutup
- Ikon 3D otomatis (emoji di naskah → ikon 3D Fluent Emoji, lisensi MIT), sinar berputar, kilau, confetti
- Efek suara whoosh/pop/ding buatan sendiri (bebas hak cipta)
- Subtitle kata-per-kata otomatis (Whisper, bahasa Indonesia)
- Adegan otomatis pas dengan suaramu
- Suara HP dirapikan otomatis (kurangi noise, samakan volume)
- Format YouTube (16:9) dan Shorts (9:16) dari satu naskah
- Hasil render muncul di **Releases** — download langsung dari HP
