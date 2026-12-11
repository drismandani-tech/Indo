# Paket Tokoh Channel

Tokoh: Mas Dimas, Bang Kumis, Neng Rara, Ibu Sri.

- `lembar-desain.png` adalah referensi utama. Semua tokoh di video harus terlihat sama persis dengan lembar ini.
- `svg/` berisi tiap pose dalam format vektor transparan (viewBox 300x410, kaki di bawah).
- `png/` berisi pose yang sama dalam PNG transparan 1200x1640.
- `generator/` berisi kode Python pembuat semua gambar di atas.
  - `smooth.py`: rig dan gaya gambar (lengan dan kaki menyatu, tangan, wajah, bayangan).
  - `chars3.py` dan `rara.py`: data tiap tokoh (warna, baju, rambut, pose).
  - `final.py`: proporsi ringkas ±3 kepala, lalu membuat lembar desain.
  - `export.py`: mengekspor semua pose ke folder svg/.
  - Pose baru dibuat dengan mengubah titik siku (e), pergelangan (w), lutut, dan kepala di dict pose, lalu jalankan `python3 export.py`.
