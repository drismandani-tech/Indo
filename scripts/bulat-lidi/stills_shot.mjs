// Still di awal setiap shot (frame mulai + 15).
// SHOT_WAKTU=src/videos/<video>/shot-waktu.json node scripts/bulat-lidi/stills_shot.mjs <id komposisi> <folder> [skala] [shot,...]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';

const [id, out, skala = '1', pilih] = process.argv.slice(2);
fs.mkdirSync(out, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const browserExecutable = process.env.CHROME_PATH || undefined;
const inputProps = {suara: false};
const composition = await selectComposition({serveUrl, id, inputProps, browserExecutable});
const daftar = JSON.parse(fs.readFileSync(process.env.SHOT_WAKTU, 'utf8'));
for (const s of daftar) {
	if (pilih && !pilih.split(',').includes(s.id)) continue;
	await renderStill({composition, serveUrl, output: `${out}/${s.id}.png`, frame: Math.min(s.frame, composition.durationInFrames - 1), inputProps, browserExecutable, scale: Number(skala), chromiumOptions: {gl: 'swangle'}});
	process.stdout.write(s.id + ' ');
}
console.log();
