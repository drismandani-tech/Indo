// Shorts "Level Kepedasan Cabai": buat efek suara + musik latar (ffmpeg, bebas hak cipta) lalu render.
// Pakai: node scripts/cabai.mjs [video|uji|audio|sfx] [argumen tambahan remotion]
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {execFileSync} from 'node:child_process';

const AKAR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

const RESEP = {
  pop: ['-f', 'lavfi', '-i', "aevalsrc='0.8*sin(2*PI*(350+2600*t)*t)*exp(-28*t)':d=0.16"],
  ting: ['-f', 'lavfi', '-i', "aevalsrc='0.45*(sin(2*PI*1320*t)+0.6*sin(2*PI*1980*t)+0.3*sin(2*PI*3170*t))*exp(-9*t)':d=0.5"],
  // desis api menyembur
  desis: ['-f', 'lavfi', '-i', 'anoisesrc=d=2.8:c=pink:a=0.9', '-af', 'highpass=f=500,lowpass=f=6000,tremolo=f=11:d=0.35,afade=t=in:d=0.08,afade=t=out:st=2.0:d=0.8,volume=1.5'],
  // pukulan meja
  buk: ['-f', 'lavfi', '-i', "aevalsrc='0.9*(random(0)-0.5)*exp(-45*t)+0.9*sin(2*PI*(110-40*t)*t)*exp(-16*t)':d=0.4"],
  gong: ['-f', 'lavfi', '-i', "aevalsrc='0.6*(sin(2*PI*110*t)+0.5*sin(2*PI*221*t)+0.3*sin(2*PI*332*t))*exp(-1.4*t)*(1+0.2*sin(2*PI*5*t))':d=2.6"],
  whoosh: ['-f', 'lavfi', '-i', 'anoisesrc=d=0.6:c=pink:a=0.7', '-af', 'bandpass=f=1200:width_type=o:w=2.5,afade=t=in:d=0.25,afade=t=out:st=0.3:d=0.3,volume=1.6'],
  teguk: ['-f', 'lavfi', '-i', "aevalsrc='0.7*sin(2*PI*(260-120*mod(t,0.28))*t)*exp(-14*mod(t,0.28))*lt(t,0.84)':d=0.9"],
  kilau: ['-f', 'lavfi', '-i', "aevalsrc='0.35*(sin(2*PI*2093*t)+sin(2*PI*2637*t)*gt(t,0.08)+sin(2*PI*3136*t)*gt(t,0.16))*exp(-6*t)':d=0.7"],
  // musik latar riang: bas + petikan arpeggio + ketukan, 120 bpm, 16 detik (di-loop)
  musik: [
    '-f',
    'lavfi',
    '-i',
    "aevalsrc='0.22*sin(2*PI*(55*(1+0.5*gt(mod(t,4),2)))*t)*exp(-3*mod(t,0.5))" +
      '+0.13*sin(2*PI*(440*pow(2,(floor(mod(t*4,4))*4)/12)*(1+0.335*gt(mod(t,4),2)))*t)*exp(-7*mod(t,0.25))' +
      "+0.18*(random(0)-0.5)*exp(-40*mod(t+0.25,0.5))':d=16",
    '-af',
    'lowpass=f=5000,volume=0.9',
  ],
};

export const siapkanSuara = () => {
  const folder = path.join(AKAR, 'public', '_build', 'cabai-sfx');
  fs.mkdirSync(folder, {recursive: true});
  for (const [nama, args] of Object.entries(RESEP)) {
    const f = path.join(folder, `${nama}.wav`);
    if (!fs.existsSync(f)) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args, '-ar', '48000', '-ac', '2', f]);
  }
  console.log('🔊 Efek suara & musik siap');
};
siapkanSuara();

const mode = process.argv[2] ?? 'video';
const ekstra = process.argv.slice(3);
if (mode !== 'sfx') {
  fs.mkdirSync(path.join(AKAR, 'out'), {recursive: true});
  const umum = ['--gl=swangle', '--log=error'];
  if (process.env.CHROME_PATH) umum.push(`--browser-executable=${process.env.CHROME_PATH}`);
  const conc = `--concurrency=${process.env.CONCURRENCY ?? Math.max(1, Math.min(4, os.cpus().length))}`;
  const jalan = (args) => execFileSync('npx', ['remotion', ...args, ...umum, ...ekstra], {stdio: 'inherit', cwd: AKAR});
  if (mode === 'video') jalan(['render', 'src/index.ts', 'CabaiShort', 'out/cabai-short.mp4', conc, '--crf=17']);
  // klip uji: detik 21-27 (Level 5 KEBAKARAN!), 60 fps
  else if (mode === 'uji') jalan(['render', 'src/index.ts', 'CabaiShort', 'out/cabai-uji-21-27.mp4', conc, '--crf=17', '--frames=1260-1619']);
  else if (mode === 'audio') jalan(['render', 'src/index.ts', 'CabaiShort', 'out/cabai-audio.wav', '--codec=wav']);
  else throw new Error(`Mode tidak dikenal: ${mode}`);
}
