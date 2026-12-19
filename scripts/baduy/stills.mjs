// Render still di awal setiap adegan (frame awal shot + 15).
// node scripts/baduy/stills.mjs <folder keluaran> [nama-shot,...]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';

const dir = 'src/videos/baduy-jalan-kaki';
const out = process.argv[2] ?? 'out/baduy-stills';
const pilih = process.argv[3]?.split(',');
fs.mkdirSync(out, {recursive: true});
const waktu = JSON.parse(fs.readFileSync(`${dir}/waktu.json`, 'utf8'));
const shot = JSON.parse(fs.readFileSync(`${dir}/shot.json`, 'utf8'));
const fps = 30;
const mulai = (b, k) => waktu.kata.filter((w) => w.baris === b)[k].startMs / 1000;
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const browserExecutable = process.env.CHROME_PATH || undefined;
const inputProps = {voiceover: false, musik: false};
const comp = await selectComposition({serveUrl, id: 'BaduyJalanKaki', inputProps, browserExecutable});
for (const [i, s] of shot.entries()) {
	if (pilih && !pilih.includes(s.nama)) continue;
	const from = i === 0 ? 0 : Math.round(mulai(s.baris, s.kata) * fps) - 2;
	const frame = Math.min(comp.durationInFrames - 1, from + 15);
	const file = `${out}/${String(i + 1).padStart(2, '0')}-${s.nama}.png`;
	await renderStill({composition: comp, serveUrl, output: file, frame, inputProps, browserExecutable, chromiumOptions: {gl: 'swangle'}});
	console.log(file, 'frame', frame);
}
