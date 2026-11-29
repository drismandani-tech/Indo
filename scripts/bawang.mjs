// Shorts "Kenapa Bawang Bikin Nangis?": buat efek suara lalu render.
// Pakai: node scripts/bawang.mjs [video|uji|still|thumbnail] [argumen tambahan remotion]
//   video     -> out/bawang-short.mp4 (2700 frame)
//   uji       -> out/bawang-uji-6detik.mp4 (frame 0-359)
//   audio     -> out/bawang-audio.wav (efek suara + voice/music kalau ada)
//   thumbnail -> out/bawang-thumbnail.png
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {execFileSync} from 'node:child_process';

const AKAR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

// Efek suara dibuat sendiri dengan ffmpeg (bebas hak cipta)
const RESEP = {
  whoosh: ['-f', 'lavfi', '-i', 'anoisesrc=d=0.6:c=pink:a=0.7', '-af', 'bandpass=f=1200:width_type=o:w=2.5,afade=t=in:d=0.25,afade=t=out:st=0.3:d=0.3,volume=1.6'],
  pop: ['-f', 'lavfi', '-i', "aevalsrc='0.8*sin(2*PI*(350+2600*t)*t)*exp(-28*t)':d=0.16"],
  potong: ['-f', 'lavfi', '-i', "aevalsrc='0.9*(random(0)-0.5)*exp(-35*t)+0.7*sin(2*PI*(180-90*t)*t)*exp(-9*t)':d=0.5"],
  kilau: ['-f', 'lavfi', '-i', "aevalsrc='0.35*(sin(2*PI*2093*t)+sin(2*PI*2637*t)*gt(t,0.08)+sin(2*PI*3136*t)*gt(t,0.16))*exp(-6*t)':d=0.7"],
  alarm: ['-f', 'lavfi', '-i', "aevalsrc='0.4*sin(2*PI*(gt(mod(t,0.5),0.25)*300+700)*t)*lt(t,2.4)':d=2.5", '-af', 'afade=t=out:st=2.1:d=0.4'],
};
const folder = path.join(AKAR, 'public', '_build', 'bawang-sfx');
fs.mkdirSync(folder, {recursive: true});
for (const [nama, args] of Object.entries(RESEP)) {
  const f = path.join(folder, `${nama}.wav`);
  if (!fs.existsSync(f)) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args, '-ar', '48000', '-ac', '2', f]);
}
console.log('🔊 Efek suara siap');

const mode = process.argv[2] ?? 'video';
const ekstra = process.argv.slice(3);
fs.mkdirSync(path.join(AKAR, 'out'), {recursive: true});
const umum = ['--gl=swangle', '--log=error'];
if (process.env.CHROME_PATH) umum.push(`--browser-executable=${process.env.CHROME_PATH}`);
const conc = `--concurrency=${process.env.CONCURRENCY ?? Math.max(1, Math.min(4, os.cpus().length))}`;
const jalan = (args) => execFileSync('npx', ['remotion', ...args, ...umum, ...ekstra], {stdio: 'inherit', cwd: AKAR});

if (mode === 'video') jalan(['render', 'src/index.ts', 'BawangShort', 'out/bawang-short.mp4', conc, '--crf=18']);
else if (mode === 'uji') jalan(['render', 'src/index.ts', 'BawangShort', 'out/bawang-uji-6detik.mp4', conc, '--crf=18', '--frames=0-359']);
else if (mode === 'audio') jalan(['render', 'src/index.ts', 'BawangShort', 'out/bawang-audio.wav', '--codec=wav']);
else if (mode === 'thumbnail') jalan(['still', 'src/index.ts', 'BawangThumbnail', 'out/bawang-thumbnail.png']);
else throw new Error(`Mode tidak dikenal: ${mode}`);
