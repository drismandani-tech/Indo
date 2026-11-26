// Menyiapkan satu video: baca naskah.yaml, rapikan suara, buat subtitle (Whisper),
// lalu hitung kapan setiap adegan muncul. Hasilnya: public/_build/<nama>/data.json
//
// Pakai:  node scripts/siapkan.mjs <nama-folder-video> [--tanpa-whisper]

import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import yaml from 'js-yaml';

const AKAR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const FPS = 30;
const KATA_PER_DETIK = 2.6; // kecepatan bicara rata-rata (dipakai kalau belum ada suara)
const EKSTENSI_AUDIO = ['.m4a', '.mp3', '.wav', '.aac', '.ogg', '.opus', '.amr', '.flac', '.3gp', '.webm'];

const TIPE = {
  judul: ['teks'],
  angka: ['angka'],
  poin: ['poin'],
  banding: ['kiri', 'kanan'],
  tanya: ['teks'],
  emoji: ['item'],
  grafik: ['data'],
  kutipan: ['teks'],
  penutup: [],
  sorot: ['ikon'],
};

// Ikon yang selalu dipakai template (tombol like, subscribe, dll.)
const IKON_BAWAAN = ['👍', '🔔', '💬', '🤔', '❓', '✅', '👆'];

// ---------- Ikon 3D ----------
const FOLDER_IKON = path.join(AKAR, 'node_modules', '@lobehub', 'fluent-emoji-3d', 'assets');

// Kumpulkan semua emoji dari naskah (di field emoji, ikon, dekor).
const kumpulkanEmoji = (nilai, hasil = new Set()) => {
  if (Array.isArray(nilai)) nilai.forEach((v) => kumpulkanEmoji(v, hasil));
  else if (nilai && typeof nilai === 'object') {
    for (const [k, v] of Object.entries(nilai)) {
      if ((k === 'emoji' || k === 'ikon') && typeof v === 'string') hasil.add(v.trim());
      else if (k === 'dekor' && Array.isArray(v)) v.forEach((e) => hasil.add(String(e).trim()));
      else kumpulkanEmoji(v, hasil);
    }
  }
  return hasil;
};

const cariFileIkon = (emoji) => {
  const kode = [...emoji].map((c) => c.codePointAt(0).toString(16));
  const tanpaFe0f = kode.filter((k) => k !== 'fe0f');
  const calon = [kode.join('-'), tanpaFe0f.join('-'), [...tanpaFe0f.slice(0, 1), 'fe0f', ...tanpaFe0f.slice(1)].join('-')];
  for (const c of calon) {
    const f = path.join(FOLDER_IKON, `${c}.webp`);
    if (fs.existsSync(f)) return f;
  }
  return null;
};

const siapkanIkon = (naskah, keluar, nama) => {
  const folder = path.join(keluar, 'ikon');
  fs.mkdirSync(folder, {recursive: true});
  const peta = {};
  const tidakAda = [];
  for (const e of new Set([...kumpulkanEmoji(naskah), ...IKON_BAWAAN])) {
    if (!e) continue;
    const f = cariFileIkon(e);
    if (!f) {
      tidakAda.push(e);
      continue;
    }
    fs.copyFileSync(f, path.join(folder, path.basename(f)));
    peta[e] = `_build/${nama}/ikon/${path.basename(f)}`;
  }
  console.log(`🎨 Ikon 3D: ${Object.keys(peta).length} siap${tidakAda.length ? `, tanpa versi 3D (pakai emoji biasa): ${tidakAda.join(' ')}` : ''}`);
  return peta;
};

// ---------- Efek suara (dibuat sendiri dengan ffmpeg, bebas hak cipta) ----------
const RESEP_EFEK = {
  whoosh: ['-f', 'lavfi', '-i', 'anoisesrc=d=0.45:c=pink:a=0.7', '-af', 'bandpass=f=1400:width_type=o:w=2.5,afade=t=in:d=0.18,afade=t=out:st=0.2:d=0.25,volume=1.6'],
  pop: ['-f', 'lavfi', '-i', "aevalsrc='0.8*sin(2*PI*(350+2600*t)*t)*exp(-28*t)':d=0.16"],
  ding: ['-f', 'lavfi', '-i', "aevalsrc='0.45*(sin(2*PI*1318*t)+0.6*sin(2*PI*1976*t))*exp(-5*t)':d=0.9"],
  klik: ['-f', 'lavfi', '-i', "aevalsrc='0.9*sin(2*PI*1800*t)*exp(-90*t)':d=0.06"],
  boom: ['-f', 'lavfi', '-i', "aevalsrc='0.9*sin(2*PI*(110-60*t)*t)*exp(-4*t)+0.3*(random(0)-0.5)*exp(-30*t)':d=0.8"],
  sret: ['-f', 'lavfi', '-i', 'anoisesrc=d=0.25:c=white:a=0.5', '-af', 'highpass=f=2500,afade=t=in:d=0.03,afade=t=out:st=0.08:d=0.17'],
  boing: ['-f', 'lavfi', '-i', "aevalsrc='0.6*sin(2*PI*(220+120*sin(2*PI*14*t))*t)*exp(-5*t)':d=0.5"],
};

export const siapkanEfek = () => {
  const folder = path.join(AKAR, 'public', '_build', 'efek');
  fs.mkdirSync(folder, {recursive: true});
  const hasil = {};
  for (const [nama, args] of Object.entries(RESEP_EFEK)) {
    const f = path.join(folder, `${nama}.wav`);
    if (!fs.existsSync(f)) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args, '-ar', '48000', '-ac', '2', f]);
    hasil[nama] = `_build/efek/${nama}.wav`;
  }
  return hasil;
};

const gagal = (pesan) => {
  console.error(`\n❌ ${pesan}\n`);
  process.exit(1);
};

const hitungKata = (teks) => (teks ? String(teks).replace(/\*/g, '').split(/\s+/).filter(Boolean).length : 0);

const cariFile = (folder, awalan) => {
  const semua = fs.readdirSync(folder);
  return semua
    .filter((f) => awalan.some((a) => f.toLowerCase().startsWith(a)))
    .filter((f) => EKSTENSI_AUDIO.includes(path.extname(f).toLowerCase()))
    .map((f) => path.join(folder, f))[0];
};

const durasiAudio = (file) =>
  Number(
    execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file])
      .toString()
      .trim(),
  );

// Rapikan suara rekaman HP: buang dengung rendah, kurangi noise, samakan volume.
const rapikanSuara = (masuk, keluar, khususWhisper) => {
  const filter = 'highpass=f=80,afftdn=nf=-25,loudnorm=I=-16:TP=-1.5:LRA=11';
  const args = ['-y', '-loglevel', 'error', '-i', masuk, '-af', filter];
  if (khususWhisper) args.push('-ar', '16000', '-ac', '1', '-c:a', 'pcm_s16le');
  else args.push('-ar', '48000', '-ac', '2');
  execFileSync('ffmpeg', [...args, keluar], {stdio: 'inherit'});
};

const transkripsi = async (wav16k, model) => {
  const {installWhisperCpp, downloadWhisperModel, transcribe, toCaptions} = await import(
    '@remotion/install-whisper-cpp'
  );
  const folder = path.join(AKAR, '.whisper');
  const versi = '1.5.5';
  console.log(`🎧 Whisper: memasang & mengunduh model "${model}" (sekali saja, lalu disimpan)...`);
  await installWhisperCpp({to: folder, version: versi, printOutput: false});
  await downloadWhisperModel({model, folder, printOutput: false});
  console.log('🎧 Whisper: mendengarkan suara dan menulis subtitle...');
  const hasil = await transcribe({
    inputPath: wav16k,
    whisperPath: folder,
    whisperCppVersion: versi,
    model,
    language: 'id',
    tokenLevelTimestamps: true,
    splitOnWord: true,
    printOutput: false,
  });
  const {captions} = toCaptions({whisperCppOutput: hasil});
  // Gabungkan potongan kata (token tanpa spasi di depan = sambungan kata sebelumnya)
  const kata = [];
  for (const c of captions) {
    const t = c.text;
    if (!t.trim() || /^\s*\[.*\]\s*$/.test(t) || /^\s*\(.*\)\s*$/.test(t)) continue;
    const sambung = kata.length > 0 && !/^\s/.test(t);
    if (sambung) {
      const akhir = kata[kata.length - 1];
      akhir.teks += t.trim();
      akhir.selesai = c.endMs / 1000;
    } else {
      kata.push({teks: t.trim(), mulai: c.startMs / 1000, selesai: c.endMs / 1000});
    }
  }
  return kata;
};

// Kata buatan (dibagi rata) kalau tidak ada Whisper: subtitle tetap muncul dari teks narasi.
const kataBuatan = (adegan) => {
  const hasil = [];
  for (const a of adegan) {
    const daftar = String(a.narasi ?? '').replace(/\*/g, '').split(/\s+/).filter(Boolean);
    if (daftar.length === 0) continue;
    const awal = a.mulai + 0.25;
    const ruang = Math.max(0.5, a.durasi - 0.5);
    const tiap = Math.min(ruang / daftar.length, 1 / KATA_PER_DETIK * 1.3);
    daftar.forEach((teks, i) => hasil.push({teks, mulai: awal + i * tiap, selesai: awal + (i + 1) * tiap}));
  }
  return hasil;
};

const periksaNaskah = (naskah, fileNaskah) => {
  if (!naskah || typeof naskah !== 'object') gagal(`${fileNaskah} kosong atau formatnya salah.`);
  if (!Array.isArray(naskah.adegan) || naskah.adegan.length === 0)
    gagal(`${fileNaskah}: bagian "adegan:" belum ada atau kosong.`);
  naskah.adegan.forEach((a, i) => {
    const no = `Adegan ke-${i + 1}`;
    if (!a || !a.tipe) gagal(`${no}: "tipe:" belum diisi.`);
    if (!(a.tipe in TIPE))
      gagal(`${no}: tipe "${a.tipe}" tidak dikenal. Pilihan: ${Object.keys(TIPE).join(', ')}`);
    for (const wajib of TIPE[a.tipe]) {
      if (a[wajib] === undefined || a[wajib] === null || a[wajib] === '')
        gagal(`${no} (tipe ${a.tipe}): "${wajib}:" wajib diisi.`);
    }
  });
};

export const siapkan = async (nama, {whisper = true} = {}) => {
  const folder = path.join(AKAR, 'videos', nama);
  const fileNaskah = path.join(folder, 'naskah.yaml');
  if (!fs.existsSync(fileNaskah)) gagal(`File ${path.relative(AKAR, fileNaskah)} tidak ditemukan.`);

  let naskah;
  try {
    naskah = yaml.load(fs.readFileSync(fileNaskah, 'utf8'));
  } catch (e) {
    gagal(`Ada salah ketik di naskah.yaml (baris ${(e.mark?.line ?? 0) + 1}). Cek tanda titik dua ":" dan spasi di depan.\n${e.reason ?? e.message}`);
  }
  periksaNaskah(naskah, 'naskah.yaml');

  const keluar = path.join(AKAR, 'public', '_build', nama);
  fs.mkdirSync(keluar, {recursive: true});

  const adegan = naskah.adegan.map((a) => ({...a}));
  const fileSuara = cariFile(folder, ['suara', 'voice', 'rekaman']);
  const fileMusik = cariFile(folder, ['musik', 'music', 'bgm']);
  let suara = null;
  let kata = null;
  let total;

  if (fileSuara) {
    console.log(`🎙️  Suara ditemukan: ${path.basename(fileSuara)} — merapikan suara...`);
    rapikanSuara(fileSuara, path.join(keluar, 'suara.wav'), false);
    suara = `_build/${nama}/suara.wav`;
    const panjangSuara = durasiAudio(path.join(keluar, 'suara.wav'));
    console.log(`   Panjang suara: ${panjangSuara.toFixed(1)} detik`);

    if (whisper && naskah.subtitle !== false) {
      try {
        const wav16 = path.join(keluar, 'suara-16k.wav');
        rapikanSuara(fileSuara, wav16, true);
        kata = await transkripsi(wav16, naskah.whisper_model ?? 'small');
        console.log(`   Whisper menangkap ${kata.length} kata.`);
      } catch (e) {
        console.warn(`⚠️  Whisper gagal (${e.message}). Lanjut tanpa sinkron kata.`);
        kata = null;
      }
    }

    // Adegan tanpa narasi di bagian akhir (misal penutup) diletakkan setelah suara selesai.
    let ekor = adegan.length;
    while (ekor > 0 && hitungKata(adegan[ekor - 1].narasi) === 0) ekor--;
    const bobot = adegan.slice(0, ekor).map((a) => Math.max(1, hitungKata(a.narasi)));
    const totalBobot = bobot.reduce((x, y) => x + y, 0);

    const titikMulai = [];
    let kumulatif = 0;
    for (let i = 0; i < ekor; i++) {
      let t;
      if (i === 0) t = 0;
      else if (kata && kata.length > 0) {
        const idx = Math.min(kata.length - 1, Math.round((kumulatif / totalBobot) * kata.length));
        t = Math.max(0, kata[idx].mulai - 0.15); // visual muncul sedikit sebelum kata diucapkan
      } else t = (kumulatif / totalBobot) * panjangSuara;
      titikMulai.push(t);
      kumulatif += bobot[i];
    }
    const akhirSuara = panjangSuara + 0.4;
    for (let i = 0; i < ekor; i++) {
      const mulai = Math.max(titikMulai[i], i > 0 ? adegan[i - 1].mulai + 1 : 0);
      adegan[i].mulai = mulai;
      const berikut = i + 1 < ekor ? titikMulai[i + 1] : akhirSuara;
      adegan[i].durasi = Math.max(1, berikut - mulai);
    }
    let t = ekor > 0 ? adegan[ekor - 1].mulai + adegan[ekor - 1].durasi : 0;
    for (let i = ekor; i < adegan.length; i++) {
      adegan[i].mulai = t;
      adegan[i].durasi = Number(adegan[i].detik ?? 4);
      t += adegan[i].durasi;
    }
    total = t;
  } else {
    console.log('ℹ️  Belum ada file suara (suara.m4a / suara.mp3). Video dibuat tanpa suara dengan durasi perkiraan.');
    let t = 0;
    for (const a of adegan) {
      const perkiraan = hitungKata(a.narasi) / KATA_PER_DETIK + 0.8;
      a.mulai = t;
      a.durasi = Number(a.detik ?? Math.max(2.5, perkiraan));
      t += a.durasi;
    }
    total = t;
  }

  if (!kata) kata = kataBuatan(adegan);

  let musik = null;
  if (fileMusik) {
    console.log(`🎵 Musik latar ditemukan: ${path.basename(fileMusik)}`);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', fileMusik, '-ar', '48000', '-ac', '2', path.join(keluar, 'musik.wav')]);
    musik = `_build/${nama}/musik.wav`;
  }

  const data = {
    judul: naskah.judul ?? nama,
    fps: FPS,
    totalDetik: Math.round(total * 100) / 100,
    suara,
    musik,
    volumeMusik: Number(naskah.volume_musik ?? 0.1),
    subtitle: naskah.subtitle !== false,
    ikon: siapkanIkon(naskah, keluar, nama),
    dekor: Array.isArray(naskah.dekor) ? naskah.dekor.map(String) : [],
    efek: naskah.efek_suara === false ? null : siapkanEfek(),
    adegan: adegan.map((a) => ({...a, mulai: Math.round(a.mulai * 1000) / 1000, durasi: Math.round(a.durasi * 1000) / 1000})),
    kata,
  };
  const fileData = path.join(keluar, 'data.json');
  fs.writeFileSync(fileData, JSON.stringify(data, null, 2));
  console.log(`✅ Siap: ${adegan.length} adegan, ${data.totalDetik.toFixed(1)} detik → ${path.relative(AKAR, fileData)}`);
  return {data, fileData, naskah};
};

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const nama = process.argv[2];
  if (!nama) gagal('Tulis nama folder video. Contoh: node scripts/siapkan.mjs contoh-indomaret-alfamart');
  await siapkan(nama, {whisper: !process.argv.includes('--tanpa-whisper')});
}
