// Render 4 contoh gaya premium 3D (voxel, miniatur, neon, isometrik) ke out/premium/
// Pakai: node scripts/render-premium.mjs [nama-gaya]
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {execFileSync} from 'node:child_process';
import {siapkanEfek} from './siapkan.mjs';

const AKAR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
siapkanEfek();

const semua = ['Premium1-Voxel', 'Premium2-Miniatur', 'Premium3-Neon', 'Premium4-Isometrik', 'Premium5-Stickman', 'Baru1-Papercraft', 'Baru2-Studio3D', 'Baru3-Dokumenter', 'Baru4-Vektor', 'Baru5-Imut'];
const pilih = process.argv[2] ? semua.filter((g) => g.toLowerCase().includes(process.argv[2].toLowerCase())) : semua;
fs.mkdirSync(path.join(AKAR, 'out', 'premium'), {recursive: true});
for (const g of pilih) {
  // --gl=swangle: WebGL lewat CPU, supaya Three.js jalan di server tanpa GPU
  const args = ['remotion', 'render', 'src/index.ts', g, `out/premium/${g}.mp4`, '--log=error', '--gl=swangle', `--concurrency=${Math.min(4, os.cpus().length)}`, '--crf=18'];
  if (process.env.CHROME_PATH) args.push(`--browser-executable=${process.env.CHROME_PATH}`);
  console.log(`🎬 ${g}`);
  execFileSync('npx', args, {stdio: 'inherit', cwd: AKAR});
}
