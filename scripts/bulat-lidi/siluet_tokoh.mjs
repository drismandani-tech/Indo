// Render tokoh v5 (pose diam) ke PNG transparan: dipakai sebagai kartu bayangan di Blender.
// Siluet untuk bayangan di Blender: node scripts/bulat-lidi/siluet_tokoh.mjs kang-ulik senyum aset-3d/siluet/kang-ulik.png
// Pakai: node siluet_tokoh.mjs <nama> <ekspresi> <out.png>
import {createRequire} from 'module'; const {chromium} = createRequire(import.meta.url)('playwright');
import fs from 'fs'; import path from 'path';
const [nama, eks, out] = process.argv.slice(2);
const akar = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../public/karakter');
const rig = JSON.parse(fs.readFileSync(`${akar}/rig.json`, 'utf8'))[nama];
const src = (l) => l === 'mata' ? `mata/${eks}.svg` : l === 'mulut' ? `mulut/diam-${eks}.svg` : `${l}.svg`;
const html = `<html><body style="margin:0;background:transparent">${rig.lapisan.map((l) =>
  `<img src="file://${akar}/${nama}/${src(l)}" style="position:absolute;left:0;top:0;width:800px;height:1280px">`).join('')}</body></html>`;
const b = await chromium.launch(); const p = await b.newPage({viewport: {width: 800, height: 1280}});
fs.writeFileSync('/tmp/_siluet.html', html);
await p.goto('file:///tmp/_siluet.html'); await p.waitForTimeout(300);
await p.screenshot({path: out, omitBackground: true}); await b.close();
