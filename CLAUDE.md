# CLAUDE.md — repo Indo (channel BAHASA INDONESIA)

Peta repo (jangan diubah): Duit, Fakta2 = channel bahasa Inggris (penonton AS). Indo = channel bahasa Indonesia.
Repo ini adalah **Indo**.

## Awal setiap sesi

1. Salin voice profile: `mkdir -p ~/.claude/youtube && cp .claude/youtube/voice.md ~/.claude/youtube/voice.md`
2. Pasang Earshot bila perlu: `pip install "earshot @ git+https://github.com/Leonxlnx/earshot"`

## Skill di `.claude/skills/`

- Remotion (`npx skills add remotion-dev/skills`): pakai **/remotion-best-practices** setiap membuat atau mengubah komposisi.
- YouTube (github.com/Jakeschincariol/youtube-agent-skill, MIT, LICENSE ada di tiap folder): yt-script, yt-package, yt-viral, yt-retention, yt-plan. yt-edit dan yt-shorts sengaja TIDAK dipasang.
- Earshot (`npx skills add Leonxlnx/earshot`): earshot, real-sound.
- Versi skill tercatat di `skills-lock.json`.

## ATURAN UMUM

### Footage (urutan sumber)
1. Pixabay
2. Coverr — maks 50 request/jam, simpan cache, HANYA footage asli, tolak yang berlabel AI.
3. NASA Images — tanpa logo NASA.
4. Wikimedia Commons — hanya CC0 / Public Domain / CC-BY.
5. Internet Archive — hanya CC0 / Public Domain / CC-BY.

### Suara (urutan sumber)
Pixabay → `audio/sfx-kit/` (CC0) → Earshot → Openverse (lisensi komersial saja).

### Aset 3D/ilustrasi
- Boleh: Kenney, Quaternius, KayKit, Poly Haven, ambientCG, Open Peeps, Poly Pizza (CC0/CC-BY).
- DILARANG: lisensi NC, CC-BY-SA, Humaaans, materi berhak cipta, karakter milik orang lain.
- Semua aset CC-BY dicatat di `CREDITS.md` + deskripsi video.

### File stok
- File stok (video/audio unduhan) TIDAK di-commit (lihat `.gitignore`).
- Commit manifest-nya saja: sumber, ID, lisensi, URL.

### Secrets
- API key hanya lewat env di workflow: `${{ secrets.PIXABAY_API_KEY }}`, `${{ secrets.COVERR_API_KEY }}`.
- DILARANG menulis atau mencetak key di kode, log, commit, atau chat.
- Kalau secret belum ada: laporkan ke pemilik, jangan diakali.
- Repo ini PUBLIC: jangan commit `.env`, token, atau key apa pun.

### Safe zone Shorts (1080x1920)
- Teks: x antara 8%–82%, y ≤ 76%.
- Tokoh: di atas garis 65% tinggi layar.

### Render
- Render lewat GitHub Actions dengan `--gl=swangle`.
- Render penuh → GitHub Release berisi video + `UPLOAD.txt` (judul, deskripsi, tag, kredit, dan catatan
  "Altered or synthetic content" bila perlu).

### Orisinalitas
- Hindari konten template massal: tiap video harus beda naskah, visual, dan sudut cerita.

### Folder `karakter/`
- Masih DRAF: jangan dipakai di video, jangan diubah, jangan dihapus, kecuali pemilik memintanya.
  (Ini juga berlaku untuk `karakter-paket.zip`.)

## KHUSUS REPO INDO

- Semua teks layar, narasi, judul, deskripsi, dan tag: **bahasa Indonesia**.
- Gaya bahasa: lihat `.claude/youtube/voice.md` (santai, kalimat pendek, hook di 2 detik pertama).
