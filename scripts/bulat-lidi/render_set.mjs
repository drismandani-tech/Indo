// Render setiap sudut set 3D SEKALI menjadi gambar diam.
// node scripts/bulat-lidi/render_set.mjs <id komposisi> <file daftar sudut .tsx> <folder keluaran> [sudut,...]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';

const [id, fileSudut, out, pilih] = process.argv.slice(2);
const teks = fs.readFileSync(fileSudut, 'utf8');
const semua = [...teks.slice(teks.indexOf('export const SUDUT')).matchAll(/^\t'([a-z0-9-]+)':/gm)].map((m) => m[1]);
const daftar = pilih ? pilih.split(',') : semua;
fs.mkdirSync(out, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const browserExecutable = process.env.CHROME_PATH || undefined;
for (const sudut of daftar) {
	const inputProps = {sudut};
	const composition = await selectComposition({serveUrl, id, inputProps, browserExecutable});
	const t = Date.now();
	await renderStill({composition, serveUrl, output: `${out}/${sudut}.png`, frame: 0, inputProps, browserExecutable, imageFormat: 'png', chromiumOptions: {gl: 'swangle'}, timeoutInMilliseconds: 120000});
	console.log(sudut, ((Date.now() - t) / 1000).toFixed(1) + ' s');
}
