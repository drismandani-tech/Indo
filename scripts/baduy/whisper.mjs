// Timestamp per kata (bahasa Indonesia) dengan @remotion/install-whisper-cpp.
// node scripts/baduy/whisper.mjs <audio masuk> <json keluar>
import {downloadWhisperModel, installWhisperCpp, toCaptions, transcribe} from '@remotion/install-whisper-cpp';
import {execSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const [masuk = 'public/baduy/audio/voiceover.mp3', keluar = 'src/videos/baduy-jalan-kaki/whisper-mentah.json'] = process.argv.slice(2);
const VERSI = '1.5.5';
const MODEL = process.env.WHISPER_MODEL ?? 'medium';
const folder = path.resolve('whisper.cpp');
await installWhisperCpp({to: folder, version: VERSI});
await downloadWhisperModel({folder, model: MODEL});
execSync(`ffmpeg -y -loglevel error -i "${masuk}" -ar 16000 -ac 1 /tmp/whisper16k.wav`);
const out = await transcribe({
	inputPath: '/tmp/whisper16k.wav',
	whisperPath: folder,
	whisperCppVersion: VERSI,
	model: MODEL,
	tokenLevelTimestamps: true,
	language: 'id',
	splitOnWord: true,
});
const {captions} = toCaptions({whisperCppOutput: out});
fs.writeFileSync(keluar, JSON.stringify(captions, null, 1));
console.log('kata:', captions.length);
