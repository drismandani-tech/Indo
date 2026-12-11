# CREDITS — Shorts "Kenapa Bawang Bikin Nangis?"

Semua aset di video ini boleh dipakai untuk channel yang dimonetisasi (komersial).

## Model 3D (GLB) — Kenney (www.kenney.nl), lisensi CC0 1.0 (domain publik)

Lisensi: https://creativecommons.org/publicdomain/zero/1.0/ — bebas dipakai komersial, kredit tidak wajib (tapi kami cantumkan sebagai terima kasih).

| Paket | Sumber | File yang dipakai (public/aset/) |
|---|---|---|
| Furniture Kit (2.0) | https://kenney.nl/assets/furniture-kit | bench, bookcaseOpen, bookcaseOpenLow, books, chair, chairCushion, floorFull, kitchenBlender, kitchenCabinet, kitchenCabinetDrawer, kitchenCabinetUpper, kitchenCabinetUpperDouble, kitchenFridge, kitchenFridgeSmall, kitchenSink, kitchenStove, lampWall, plantSmall1, plantSmall2, pottedPlant, rugRectangle, rugRound, sideTable, table, wall, wallDoorway, wallWindow |
| Food Kit | https://kenney.nl/assets/food-kit | bowl, bowl-soup, carrot, cooking-knife, cooking-knife-chopping, cutting-board, cutting-board-round, frying-pan, knife-block, onion, onion-half, pan, pepper, pepper-mill, plate, pot, pot-lid, pot-stew, shaker-pepper, tomato |
| Fantasy Town Kit | https://kenney.nl/assets/fantasy-town-kit | cart, chimney, chimney-base, fence, fence-gate, hedge, lantern, overhang, pillar-wood, planks, poles, road, rock-large, rock-small, roof, roof-flat, roof-gable, roof-gable-end, roof-gable-top, stall, stall-bench, stall-green, stall-red, stall-stool, tree, tree-crooked, tree-high-round, wall, wall-door, wall-window-shutters, wall-wood, wall-wood-door, wall-wood-doorway-square, wall-wood-window-shutters, wall-wood-window-small |
| Nature Kit | https://kenney.nl/assets/nature-kit | fence_planks, fence_simple, flower_purpleA, flower_redA, flower_yellowA, grass, grass_large, ground_grass, plant_bush, plant_bushDetailed, plant_bushLarge, rock_smallA, stone_tallA, tree_default, tree_fat, tree_oak, tree_palmBend, tree_palmDetailedTall, tree_palmTall |
| Survival Kit | https://kenney.nl/assets/survival-kit | barrel, box, bucket, campfire-pit, campfire-stand, resource-wood, tree-log-small, workbench |

Teks lisensi asli tiap paket disimpan di `public/aset/<paket>/License*.txt`.

## Ikon 3D (pop-up teks & thumbnail)

- Microsoft Fluent Emoji 3D lewat paket npm `@lobehub/fluent-emoji-3d` — lisensi MIT (© Microsoft Corporation). File: `public/ikon/*.webp` (❄️ ⏰ 🔪 ✨ 🧅 😭 dll).

## Font

- Montserrat (ExtraBold/Black) — SIL Open Font License 1.1, lewat `@fontsource/montserrat`.

## Dibuat sendiri (tanpa lisensi pihak ketiga)

- Tokoh Budi & Nenek, tungku tanah liat, rak bambu, sel bawang, partikel gas, saraf & alarm: dibuat dari bentuk dasar three.js (`src/bawang/`).
- Tekstur batik kawung sarung Nenek: digambar dengan kode (canvas).
- Efek suara (whoosh, pop, potong, kilau, alarm): dibuat dengan ffmpeg (`scripts/bawang.mjs`).
- Tekstur kertas, grain, vignette: filter SVG/CSS.

## Perangkat lunak

- Remotion (lisensi Remotion; gratis untuk perorangan & tim kecil), three.js (MIT), React Three Fiber & drei (MIT).

## Shorts "Perang Minimarket" (src/minimarket/)
- City Kit Commercial, Car Kit, City Kit Suburban oleh Kenney (kenney.nl), lisensi CC0. File di public/aset/kota, public/aset/mobil, public/aset/perumahan.
- Emoji 3D: Microsoft Fluent Emoji (MIT) via @lobehub/fluent-emoji-3d.
- Papan nama toko memakai tulisan biasa, bukan logo asli merek.

## Shorts "Level Kepedasan Cabai" (src/cabai/)
- Kenney (kenney.nl), lisensi CC0: City Kit Commercial (public/aset/kota), Car Kit (public/aset/mobil), Food Kit (public/aset/food: mortar, mortar-pestle, paprika, plate, glass, bottle-ketchup, bottle-oil, bowl-broth, dll), Furniture Kit (public/aset/furniture: tableCrossCloth, stoolBar, trashcan, cardboardBoxClosed), Nature Kit, City Kit Suburban, Fantasy Town Kit (cart), Survival Kit (bucket).
- Poly Haven (polyhaven.com), lisensi CC0: tekstur asphalt_02, brick_pavement_02, wood_table_001; HDRI kloofendal_48d_partly_cloudy_puresky (public/aset/polyhaven/).
- Emoji 3D 🌶️ 🧠 🔥: Microsoft Fluent Emoji (MIT) via @lobehub/fluent-emoji-3d.
- Post-processing (AO, depth of field, bloom, grading): src/sinema/post.ts, diadaptasi dari Lemo-Opuscar (MIT).
- Tokoh Bang Kumis, Ibu Sri, Mas Dimas, Neng Rara: paket karakter milik channel (`karakter/`), pose video dibuat dengan generator di `karakter/generator/video.py`.
- Dibuat sendiri: cabai 3D tiap level, kucing oren & kursi plastik, tenda belang, etalase, motor, gas melon, umbul-umbul, api kartun, efek suara & musik (ffmpeg).
