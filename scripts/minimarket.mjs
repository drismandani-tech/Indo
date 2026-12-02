// Shorts "Perang Minimarket di Kampung Budi": buat efek suara lalu render.
// Pakai: node scripts/minimarket.mjs [video|uji|audio|thumbnail] [argumen tambahan remotion]
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {execFileSync} from 'node:child_process';

const AKAR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

// Efek suara dibuat sendiri dengan ffmpeg (bebas hak cipta)
const RESEP = {
  whoosh: ['-f', 'lavfi', '-i', 'anoisesrc=d=0.6:c=pink:a=0.7', '-af', 'bandpass=f=1200:width_type=o:w=2.5,afade=t=in:d=0.25,afade=t=out:st=0.3:d=0.3,volume=1.6'],
  pop: ['-f', 'lavfi', '-i', "aevalsrc='0.8*sin(2*PI*(350+2600*t)*t)*exp(-28*t)':d=0.16"],
  kilau: ['-f', 'lavfi', '-i', "aevalsrc='0.35*(sin(2*PI*2093*t)+sin(2*PI*2637*t)*gt(t,0.08)+sin(2*PI*3136*t)*gt(t,0.16))*exp(-6*t)':d=0.7"],
  ding: ['-f', 'lavfi', '-i', "aevalsrc='0.5*sin(2*PI*1568*t)*exp(-5*t)+0.3*sin(2*PI*2349*t)*exp(-7*t)':d=0.9"],
  // dentuman dramatis (sinematik)
  dung: ['-f', 'lavfi', '-i', "aevalsrc='0.95*sin(2*PI*(70-30*t)*t)*exp(-3.2*t)+0.3*(random(0)-0.5)*exp(-18*t)':d=1.6"],
  // gemuruh truk
  truk: ['-f', 'lavfi', '-i', 'anoisesrc=d=2.6:c=brown:a=0.9', '-af', 'lowpass=f=220,afade=t=in:d=1.2,afade=t=out:st=2.0:d=0.6,volume=2.2'],
  // ketukan bangunan (timelapse)
  bangun: ['-f', 'lavfi', '-i', "aevalsrc='0.6*(random(0)-0.5)*exp(-30*mod(t,0.18))*lt(t,2.1)+0.4*sin(2*PI*180*t)*exp(-25*mod(t,0.18))*lt(t,2.1)':d=2.2"],
  // denting "duel" perang promo
  ting: ['-f', 'lavfi', '-i', "aevalsrc='0.45*(sin(2*PI*1320*t)+0.6*sin(2*PI*1980*t)+0.3*sin(2*PI*3170*t))*exp(-9*t)':d=0.5"],
  // sorak warga
  sorak: ['-f', 'lavfi', '-i', 'anoisesrc=d=1.8:c=pink:a=0.6', '-af', 'bandpass=f=900:width_type=o:w=1.8,tremolo=f=7:d=0.5,afade=t=in:d=0.2,afade=t=out:st=1.2:d=0.6,volume=1.4'],
  // bisik-bisik
  bisik: ['-f', 'lavfi', '-i', 'anoisesrc=d=2.4:c=white:a=0.35', '-af', 'highpass=f=2500,tremolo=f=5:d=0.8,afade=t=in:d=0.3,afade=t=out:st=1.8:d=0.6'],
  // "rekaman berhenti"
  rekam: ['-f', 'lavfi', '-i', "aevalsrc='0.6*sin(2*PI*(900-800*t)*t)*lt(t,0.3)':d=0.32"],
  // cap stempel
  stempel: ['-f', 'lavfi', '-i', "aevalsrc='0.9*(random(0)-0.5)*exp(-40*t)+0.8*sin(2*PI*95*t)*exp(-14*t)':d=0.5"],
};
const folder = path.join(AKAR, 'public', '_build', 'minimarket-sfx');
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

if (mode === 'video') jalan(['render', 'src/index.ts', 'MinimarketShort', 'out/minimarket-short.mp4', conc, '--crf=18']);
else if (mode === 'uji') jalan(['render', 'src/index.ts', 'MinimarketShort', 'out/minimarket-uji-6detik.mp4', conc, '--crf=18', '--frames=0-359']);
else if (mode === 'audio') jalan(['render', 'src/index.ts', 'MinimarketShort', 'out/minimarket-audio.wav', '--codec=wav']);
else if (mode === 'thumbnail') jalan(['still', 'src/index.ts', 'MinimarketThumbnail', 'out/minimarket-thumbnail.png']);
else throw new Error(`Mode tidak dikenal: ${mode}`);
