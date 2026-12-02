// Buat file subtitle .srt dari naskah (waktu sama persis dengan subtitle di video).
// Pakai: node --experimental-strip-types scripts/minimarket-srt.mjs  -> out/minimarket-short.srt
import fs from 'node:fs';
import {buatSubtitle} from '../src/minimarket/waktu.ts';

const jam = (d) => {
  const ms = Math.round(d * 1000);
  const p = (n, w = 2) => String(n).padStart(w, '0');
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};
const isi = buatSubtitle()
  .map((s, i) => `${i + 1}\n${jam(s.mulai)} --> ${jam(s.akhir)}\n${s.kata.map((k) => k.teks).join(' ')}\n`)
  .join('\n');
fs.mkdirSync('out', {recursive: true});
fs.writeFileSync('out/minimarket-short.srt', isi);
console.log('📝 out/minimarket-short.srt');
