# Paket tokoh Bulat Lidi v5: mata dan mulut dipisah

Paket ini menggantikan `karakter-v4`.

**Kenapa ada v5:** di v4, mata dan mulut ada dalam satu file. Akibatnya saat tokoh bicara, Claude Code bergantian memakai wajah `bicara`, `kaget`, dan `ketawa`, sehingga **mata ikut melompat-lompat** setiap 0,1 detik. Itu yang membuat ekspresi bicaranya terlihat aneh. Di v5, mata dan mulut adalah lapisan terpisah.

## Cara pasang

1. Salin folder `karakter/` ke `public/karakter/`.
2. Salin `Tokoh.tsx` ke `src/`.
3. Hapus paket `karakter-v4` dari proyek.

## Struktur per tokoh

```
karakter/<nama>/
  belakang.svg      bayangan, kaki, ransel, badan
  lengan-kiri.svg   diputar di bahu
  lengan-kanan.svg
  kepala.svg        bentuk kepala, rambut, telinga
  mata/<ekspresi>.svg   mata, alis, pipi, efek (keringat, tanda marah, ?)
  mulut/diam-<ekspresi>.svg   mulut saat tidak bicara
  mulut/<suasana>-0|1|2.svg   mulut bicara: 0 tertutup, 1 sedikit, 2 lebar
  depan.svg         topi/peci/aksesori (di atas wajah)
```

Untuk Si Oyen, file `mata/` sudah berisi kepala dan telinganya, karena telinga ikut berubah per ekspresi.

Suasana mulut (senang, netral, kaget, ketawa, sedih, kesal) dipilih otomatis dari ekspresi mata lewat `rig.json`.

Contohnya: saat mata `kaget`, mulut bicaranya memakai bentuk "o". Saat mata `senyum`, mulut bicaranya tetap tersenyum.

## Aturan animasi wajah (wajib)

1. **Mata hanya berganti di kata kunci,** dan tiap ekspresi ditahan minimal 0,8 detik. Ekspresi mata tidak boleh berganti saat tokoh sedang bicara di tengah kalimat, kecuali di kata kunci.
2. **Mulut berganti per suku kata** memakai `levelMulut()` di `Tokoh.tsx`, berdasarkan timestamp Whisper. Mulut tidak pernah memakai file dari `mata/`.
3. **Tokoh yang tidak bicara memakai mulut `diam-<ekspresi>`.** Hanya tokoh yang sedang bicara yang mulutnya bergerak. Narator di luar layar juga tidak menggerakkan mulut tokoh mana pun.
4. **Kedip dan napas** sudah otomatis di komponen.

## Contoh

```tsx
<Tokoh nama="kang-ulik" ekspresi="senyum" kata={kataUlik}
  lenganKanan={interpolate(frame, [0, 8], [0, 40], {extrapolateRight: 'clamp'})}
  style={{left: 120, top: 700, width: 520}} />
```
