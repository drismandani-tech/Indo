// Subtitle .srt dari NARASI di src/tungau/waktu.ts
import fs from 'node:fs';
import {NARASI} from '../src/tungau/waktu.ts';
const jam = (d) => {
  const ms = Math.round(d * 1000);
  const p = (n, l = 2) => String(n).padStart(l, '0');
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};
fs.mkdirSync('out', {recursive: true});
fs.writeFileSync('out/tungau-short.srt', NARASI.map((n, i) => `${i + 1}\n${jam(n.mulai)} --> ${jam(n.akhir)}\n${n.teks}\n`).join('\n'));
console.log('out/tungau-short.srt dibuat');
