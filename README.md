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

- 9 jenis adegan siap pakai: judul, tanya, angka, banding, poin, emoji, grafik, kutipan, penutup
- Subtitle kata-per-kata otomatis (Whisper, bahasa Indonesia)
- Adegan otomatis pas dengan suaramu
- Suara HP dirapikan otomatis (kurangi noise, samakan volume)
- Format YouTube (16:9) dan Shorts (9:16) dari satu naskah
- Hasil render muncul di **Releases** — download langsung dari HP
