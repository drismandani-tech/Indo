// Timestamp per kata (bahasa Indonesia) dari voiceover.mp3 dengan @remotion/install-whisper-cpp.
// Dijalankan di GitHub Actions (butuh unduh model). Hasil: src/videos/baduy-jalan-kaki/whisper-mentah.json
import {downloadWhisperModel, installWhisperCpp, toCaptions, transcribe} from '@remotion/install-whisper-cpp';
import {execSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const VERSI = '1.5.5';
const MODEL = 'medium';
const folder = path.resolve('whisper.cpp');
await installWhisperCpp({to: folder, version: VERSI});
await downloadWhisperModel({folder, model: MODEL});
execSync('ffmpeg -y -loglevel error -i public/baduy/audio/voiceover.mp3 -ar 16000 -ac 1 /tmp/vo16k.wav');
const out = await transcribe({
	inputPath: '/tmp/vo16k.wav',
	whisperPath: folder,
	whisperCppVersion: VERSI,
	model: MODEL,
	tokenLevelTimestamps: true,
	language: 'id',
	splitOnWord: true,
});
const {captions} = toCaptions({whisperCppOutput: out});
fs.writeFileSync('src/videos/baduy-jalan-kaki/whisper-mentah.json', JSON.stringify(captions, null, 1));
console.log('kata:', captions.length);
