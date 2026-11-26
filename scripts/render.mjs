// Render video jadi MP4.
// Pakai:  node scripts/render.mjs <nama-folder-video> [--draft] [--tanpa-whisper]
//   --draft  = 720p, lebih cepat (untuk cek-cek dulu)

import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {siapkan} from './siapkan.mjs';

const AKAR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const nama = process.argv[2];
if (!nama) {
  console.error('Tulis nama folder video. Contoh: node scripts/render.mjs contoh-indomaret-alfamart');
  process.exit(1);
}
const draft = process.argv.includes('--draft');
const {fileData, naskah} = await siapkan(nama, {whisper: !process.argv.includes('--tanpa-whisper')});

const pilihan = String(naskah.format ?? 'horizontal').toLowerCase();
const format =
  pilihan === 'keduanya' ? ['Horizontal', 'Vertikal'] : pilihan.startsWith('vert') || pilihan === 'shorts' ? ['Vertikal'] : ['Horizontal'];
const kualitas = draft || String(naskah.kualitas ?? '').toLowerCase() === 'draft';

fs.mkdirSync(path.join(AKAR, 'out'), {recursive: true});
for (const komposisi of format) {
  const hasil = path.join('out', `${nama}-${komposisi.toLowerCase()}${kualitas ? '-draft' : ''}.mp4`);
  console.log(`\n🎬 Render ${komposisi}${kualitas ? ' (draft 720p)' : ''} → ${hasil}`);
  const args = ['remotion', 'render', 'src/index.ts', komposisi, hasil, `--props=${fileData}`, '--log=info'];
  if (kualitas) args.push('--scale=0.6667');
  if (process.env.CHROME_PATH) args.push(`--browser-executable=${process.env.CHROME_PATH}`);
  execFileSync('npx', args, {stdio: 'inherit', cwd: AKAR});
}
console.log('\n✅ Selesai! File ada di folder out/');
