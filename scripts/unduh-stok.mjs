// Unduh klip stok dari stock-manifest.json ke public/stock/<id>.mp4 (tidak di-commit).
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
const m = JSON.parse(fs.readFileSync('stock-manifest.json', 'utf8'));
fs.mkdirSync('public/stock', {recursive: true});
for (const k of m.klip) {
  const tujuan = `public/stock/${k.id}.mp4`;
  if (fs.existsSync(tujuan) && fs.statSync(tujuan).size > 10000) continue;
  console.log(`Unduh ${k.kode} (id ${k.id})`);
  execFileSync('curl', ['-fsSL', '--retry', '4', '-A', 'Mozilla/5.0 (X11; Linux x86_64)', '-o', tujuan, k.unduh], {stdio: 'inherit'});
}
console.log('Semua klip stok siap.');
