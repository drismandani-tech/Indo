// Render 5 contoh gaya video (vertikal, ±17 detik) ke folder out/gaya/
// Pakai: node scripts/render-gaya.mjs [nama-gaya]
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {siapkanEfek} from './siapkan.mjs';

const AKAR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const IKON = ['🏪', '🛒', '🍦', '🏖️', '🤔', '😱', '🤯', '💰', '🤑', '👥', '📍', '🔥', '😂', '💸', '🧠', '✅', '❌', '👀', '🗺️', '📈', '🛍️', '🎯', '🧑‍🤝‍🧑', '🚶', '🙋', '🤝'];
const kode = (e) => [...e].map((c) => c.codePointAt(0).toString(16)).filter((k) => k !== 'fe0f').join('-');

siapkanEfek();
const folderIkon = path.join(AKAR, 'public', '_build', 'gaya', 'ikon');
fs.mkdirSync(folderIkon, {recursive: true});
const sumber = path.join(AKAR, 'node_modules', '@lobehub', 'fluent-emoji-3d', 'assets');
for (const e of IKON) {
  const k = kode(e);
  const calon = [`${k}.webp`, `${k.split('-')[0]}-fe0f${k.includes('-') ? '-' + k.split('-').slice(1).join('-') : ''}.webp`, `${k}-fe0f.webp`];
  const ada = calon.find((c) => fs.existsSync(path.join(sumber, c)));
  if (!ada) {
    console.warn(`Ikon 3D untuk ${e} tidak ada`);
    continue;
  }
  fs.copyFileSync(path.join(sumber, ada), path.join(folderIkon, `${k}.webp`));
}

const semua = ['Gaya1-Maskot', 'Gaya2-Kolase', 'Gaya3-Whiteboard', 'Gaya4-Meme', 'Gaya5-Infografis'];
const pilih = process.argv[2] ? semua.filter((g) => g.toLowerCase().includes(process.argv[2].toLowerCase())) : semua;
fs.mkdirSync(path.join(AKAR, 'out', 'gaya'), {recursive: true});
for (const g of pilih) {
  const args = ['remotion', 'render', 'src/index.ts', g, `out/gaya/${g}.mp4`, '--log=error'];
  if (process.env.CHROME_PATH) args.push(`--browser-executable=${process.env.CHROME_PATH}`);
  console.log(`🎬 ${g}`);
  execFileSync('npx', args, {stdio: 'inherit', cwd: AKAR});
}
