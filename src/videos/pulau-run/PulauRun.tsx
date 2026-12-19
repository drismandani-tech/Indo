// Shorts "Pulau Run, bukan ditukar Manhattan" — gaya Bulat Lidi (karakter-v4 + set 3D diam).
import React from 'react';
import {AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Audio} from '@remotion/media';
import {Tokoh, KataBicara, NamaTokoh, NamaFiguran} from '../../bulat-lidi/Tokoh';
import {Caption} from '../../bulat-lidi/Caption';
import {GambarSet, Gerak, Lapis, useKamera} from '../../bulat-lidi/Kamera2D';
import waktuJson from './waktu.json';
import storyboard from './storyboard.json';
import shotWaktu from './shot-waktu.json';

const FPS = 30;
type Kata = {teks: string; startMs: number; endMs: number; baris: number; tokoh: string};
const KATA = (waktuJson as {kata: Kata[]}).kata;
export const DURASI_DETIK = (waktuJson as {durasi: number}).durasi;

// ---------- Waktu shot (dihitung scripts/bulat-lidi/frame_shot.py dari waktu kata) ----------
type ShotSB = {id: string; baris: number; narasi: string};
const SHOTS = (storyboard.shots as ShotSB[]).filter((s) => shotWaktu.some((w) => w.id === s.id));
const MULAI: Record<string, number> = Object.fromEntries(shotWaktu.map((w) => [w.id, w.mulai]));
const DURASI: Record<string, number> = Object.fromEntries(shotWaktu.map((w) => [w.id, w.durasi]));
const durasiShot = (i: number) => DURASI[SHOTS[i].id];

const bicaraTokoh = (nama: string): KataBicara[] => KATA.filter((k) => k.tokoh === nama).map((k) => ({teks: k.teks, startMs: k.startMs, endMs: k.endMs}));
const BICARA: Record<string, KataBicara[]> = {
	'kang-ulik': bicaraTokoh('kang-ulik'),
	'si-oyen': bicaraTokoh('si-oyen'),
	'mbak-tika': bicaraTokoh('mbak-tika'),
};

// ---------- Konfigurasi tokoh per shot ----------
type Kunci<T> = [T, number][]; // [nilai, fraksi durasi shot]
type Benda = 'biji' | 'pala-emas';
type TokohShot = {
	nama: NamaTokoh | NamaFiguran;
	figuran?: boolean;
	x: number;
	y: number;
	tinggi: number;
	eks?: Kunci<string>;
	/** sudut lengan (derajat, + = ke luar/atas). Hindari 65-115 (lurus horizontal). */
	kiri?: Kunci<number>;
	kanan?: Kunci<number>;
	kepala?: Kunci<number>;
	balik?: boolean;
	jalan?: [number, number]; // x awal → akhir
	masuk?: 'pop' | 'kiri' | 'kanan';
	blur?: number;
	k?: number; // parallax
	seed?: string;
	/** benda dipegang di tangan lengan-kanan (sisi layar kanan, atau kiri bila balik) */
	pegang?: Benda;
	/** ayunan lengan otomatis di awal tiap kalimat (bawaan: ya untuk tokoh bicara) */
	ayun?: boolean;
};
type Ekstra = 'ikan' | 'koin-jatuh' | 'kilau' | 'kilau-koin' | 'gembok-klik';
type Shot = {
	bg: string;
	/** lapisan set di depan tokoh (PNG transparan), mis. meja + timbangan */
	bgDepan?: string;
	blur?: number;
	gerak: Gerak;
	tokoh?: TokohShot[];
	depan?: 'daun' | 'daun-kanan' | 'bingkai';
	ekstra?: Ekstra[];
	cermin?: boolean;
	/** posisi caption (0,56-0,60 tinggi layar) */
	captionY?: number;
	/** kata yang sudah tertulis di benda pada shot ini: caption-nya tidak ditampilkan supaya tidak dobel */
	tulisanBenda?: string[];
};

// Ukuran: sedang = kepala di atas caption, badan sampai lutut; close-up = wajah + topi memenuhi layar (lebar ~97%).
const SEDANG = {y: 1700, tinggi: 1500};
const CU = {x: 540, y: 2386, tinggi: 2800};
const CU_OYEN = {x: 540, y: 1480, tinggi: 2050};
const KIRI = 360; // sepertiga kiri
const KANAN = 720; // sepertiga kanan

const SHOT: Record<string, Shot> = {
	// HOOK: close-up pala terbelah, push-in
	s01: {bg: 'pala-terbelah', gerak: {zoom: [1.0, 1.14]}, ekstra: ['kilau']},
	// potong ke close-up wajah kaget → semangat
	s02: {
		bg: 'pantai-sedang', blur: 8, gerak: {zoom: [1.0, 1.05], shakeDi: [2]},
		tokoh: [{nama: 'kang-ulik', ...CU, eks: [['kaget', 0], ['ketawa', 0.55]], kiri: [[25, 0], [45, 0.5]], kanan: [[25, 0], [45, 0.5]], kepala: [[0, 0], [4, 0.6]]}],
	},
	s03: {bg: 'pantai-rendah', blur: 7, gerak: {zoom: [1.0, 1.06]}, tokoh: [{nama: 'si-oyen', ...CU_OYEN, eks: [['sok-tahu', 0]], kepala: [[0, 0], [8, 0.3]]}]},
	// sedang, sepertiga kiri, memegang biji ke arah Oyen
	s04: {
		bg: 'pantai-sedang', blur: 5, gerak: {geser: [-1, 2]}, cermin: true,
		tokoh: [
			{nama: 'kang-ulik', x: KIRI, ...SEDANG, eks: [['ketawa', 0], ['senyum', 0.4]], kanan: [[30, 0], [50, 0.3]], kiri: [[15, 0]], pegang: 'biji'},
			{nama: 'si-oyen', x: 860, y: 1730, tinggi: 640, eks: [['curiga', 0], ['senang', 0.6]], balik: true},
		],
	},
	s05: {bg: 'pulau-lebar', gerak: {zoom: [1.0, 1.07], naik: [1, -1]}},
	// jalan di pantai dari kanan ke kiri (dicerminkan), kaget di "kecil banget"
	s06: {
		bg: 'pantai-jalan', blur: 4, gerak: {geser: [-4, 4]},
		tokoh: [{nama: 'kang-ulik', x: KANAN, ...SEDANG, balik: true, jalan: [780, 380], eks: [['senyum', 0], ['kaget', 0.55]], kiri: [[20, 0]], kanan: [[20, 0], [45, 0.55]]}],
	},
	// papan: Kang Ulik di kiri menunjuk ke papan
	s07: {
		bg: 'pantai-papan', blur: 2, gerak: {zoom: [1.0, 1.05]},
		tokoh: [{nama: 'kang-ulik', x: 210, y: 2330, tinggi: 1300, eks: [['heran', 0], ['senyum', 0.5]], kanan: [[40, 0], [135, 0.15]], kiri: [[15, 0]], ayun: false}],
		tulisanBenda: ['tiga', 'kilometer'],
	},
	// kebun pala: Kang Ulik berjalan, warga memetik pala
	s08: {
		bg: 'kebun-sedang', blur: 4, gerak: {geser: [-3, 3]}, depan: 'daun-kanan',
		tokoh: [
			{nama: 'petani', figuran: true, x: 180, y: 1380, tinggi: 640, kanan: [[130, 0], [145, 0.5], [130, 1]], seed: 'p1', k: 1.05},
			{nama: 'ibu-warung', figuran: true, x: 900, y: 1400, tinggi: 660, kiri: [[125, 0], [140, 0.6]], balik: true, seed: 'p2', k: 1.05},
			{nama: 'kang-ulik', x: 300, ...SEDANG, jalan: [260, 620], eks: [['senyum', 0]], kiri: [[20, 0]], kanan: [[20, 0], [40, 0.5]]},
		],
	},
	// timbangan + pedagang di balik meja
	s09: {
		bg: 'gudang-timbangan-belakang', bgDepan: 'gudang-timbangan-depan', gerak: {zoom: [1.0, 1.06]}, ekstra: ['kilau-koin'],
		tokoh: [{nama: 'pekerja', figuran: true, x: 560, y: 1450, tinggi: 900, eks: [['senyum', 0], ['ketawa', 0.5]], kiri: [[20, 0], [45, 0.4]], kanan: [[30, 0]], k: 1}],
	},
	// close-up reaksi, dicerminkan
	s10: {bg: 'gudang-sedang', blur: 8, gerak: {zoom: [1.02, 1.06], shakeDi: [6]}, tokoh: [{nama: 'kang-ulik', ...CU, balik: true, eks: [['heran', 0], ['kaget', 0.2]], kiri: [[15, 0], [50, 0.22]], kanan: [[15, 0], [50, 0.22]]}]},
	s11: {bg: 'gudang-peti', gerak: {naik: [-2, 2], zoom: [1.02, 1.06]}, ekstra: ['koin-jatuh', 'kilau-koin']},
	s12: {bg: 'pantai-kapal-merah', gerak: {geser: [2, -2], zoom: [1.0, 1.04]}},
	s13: {bg: 'pantai-kapal-oranye', gerak: {whip: 'kanan', zoom: [1.02, 1.06]}},
	// sedang kanan, dicerminkan, tangan menyapu "semua"
	s14: {
		bg: 'kebun-sedang', blur: 5, gerak: {zoom: [1.0, 1.05]}, depan: 'daun',
		tokoh: [{nama: 'kang-ulik', x: KANAN, ...SEDANG, balik: true, eks: [['serius', 0], ['kesal', 0.45]], kiri: [[15, 0], [50, 0.35]], kanan: [[15, 0], [50, 0.35]]}],
	},
	s15: {bg: 'kebun-bendera', gerak: {geser: [-3, 3], zoom: [1.0, 1.04]}},
	// setengah badan kiri, telunjuk ke atas
	s16: {
		bg: 'pantai-sedang-sore', blur: 6, gerak: {zoom: [1.0, 1.06]},
		tokoh: [{nama: 'kang-ulik', x: KIRI, y: 2050, tinggi: 2000, eks: [['skeptis', 0]], kanan: [[30, 0], [140, 0.25]], kepala: [[0, 0], [6, 0.4]], ayun: false}],
	},
	s17: {bg: 'ruang-dokumen', gerak: {zoom: [1.0, 1.06]}, tulisanBenda: ['1667']},
	s18: {bg: 'kota-lebar', gerak: {geser: [-2, 2], zoom: [1.0, 1.04]}},
	s19: {
		bg: 'pantai-sedang-sore', blur: 5, gerak: {zoom: [1.02, 1.04]},
		tokoh: [
			{nama: 'mbak-tika', x: KANAN, ...SEDANG, masuk: 'pop', eks: [['skeptis', 0]], kanan: [[10, 0], [140, 0.25], [40, 0.7]]},
			{nama: 'kang-ulik', x: 180, y: 2350, tinggi: 1900, eks: [['kaget', 0], ['senyum', 0.7]], blur: 6, k: 1.6},
		],
	},
	s21: {bg: 'kota-bendera-merah', gerak: {geser: [3, -3], zoom: [1.0, 1.05]}},
	// di samping meja perundingan, menunjuk dokumen
	s22: {
		bg: 'ruang-sedang', blur: 4, gerak: {geser: [-2, 2]}, depan: 'bingkai',
		tokoh: [{nama: 'kang-ulik', x: KIRI, ...SEDANG, eks: [['senyum', 0], ['ketawa', 0.6]], kanan: [[20, 0], [40, 0.15]], kiri: [[15, 0]]}],
	},
	s23: {bg: 'ruang-meja', blur: 6, gerak: {zoom: [1.0, 1.07]}, tokoh: [{nama: 'si-oyen', ...CU_OYEN, eks: [['curiga', 0], ['kesal', 0.6]]}], ekstra: ['ikan']},
	s24: {bg: 'pantai-kapal-oranye', gerak: {geser: [-2, 1], zoom: [1.04, 1.08]}},
	s25: {bg: 'kota-kapal-merah', gerak: {geser: [2, -1], zoom: [1.0, 1.05]}},
	s26: {bg: 'ruang-meja', blur: 6, gerak: {zoom: [1.02, 1.07]}, tokoh: [{nama: 'si-oyen', ...CU_OYEN, eks: [['sok-tahu', 0]], kepala: [[0, 0], [-8, 0.4]]}]},
	// pendapat: berjalan di kebun sore
	s27: {
		bg: 'kebun-sedang-sore', blur: 5, gerak: {geser: [3, -3]}, depan: 'daun',
		tokoh: [{nama: 'kang-ulik', x: KANAN, ...SEDANG, balik: true, jalan: [760, 420], eks: [['mikir', 0], ['senyum', 0.6]], kiri: [[20, 0]], kanan: [[20, 0]]}],
	},
	s28: {bg: 'kota-atas', gerak: {zoom: [1.0, 1.06]}},
	// "pala itu emasnya": memegang pala berkilau
	s29: {
		bg: 'kebun-pala-dekat', blur: 7, gerak: {zoom: [1.0, 1.05]},
		tokoh: [{nama: 'kang-ulik', x: 600, y: 2150, tinggi: 2100, eks: [['ketawa', 0]], kanan: [[40, 0], [135, 0.15]], pegang: 'pala-emas', ayun: false}],
		ekstra: ['kilau'],
	},
	// monopoli: warga Banda kesal, dekat, kebun penuh
	s30: {
		bg: 'kebun-penuh-senja', blur: 3, gerak: {zoom: [1.0, 1.04]},
		tokoh: [
			{nama: 'pemuda', figuran: true, x: 150, y: 1500, tinggi: 880, eks: [['kesal', 0]], kanan: [[25, 0], [50, 0.4]], seed: 'q1', k: 1.1},
			{nama: 'ibu-warung', figuran: true, x: 930, y: 1500, tinggi: 880, eks: [['sedih', 0], ['kesal', 0.5]], balik: true, kiri: [[20, 0], [45, 0.3]], seed: 'q2', k: 1.1},
			{nama: 'bapak-sarung', figuran: true, x: 380, y: 1560, tinggi: 960, eks: [['kesal', 0]], kiri: [[20, 0], [140, 0.3]], seed: 'q3'},
			{nama: 'pekerja', figuran: true, x: 700, y: 1560, tinggi: 960, eks: [['kesal', 0]], balik: true, kanan: [[30, 0], [55, 0.5]], seed: 'q4'},
			{nama: 'petani', figuran: true, x: 540, y: 1680, tinggi: 1000, eks: [['sedih', 0], ['kesal', 0.4]], kiri: [[20, 0], [50, 0.45]], kanan: [[20, 0], [50, 0.45]], seed: 'q5', k: 1.35},
			{nama: 'pemuda', figuran: true, x: 120, y: 1800, tinggi: 1050, eks: [['kesal', 0]], kanan: [[40, 0]], seed: 'q6', k: 1.5, blur: 3},
		],
	},
	// close-up sedih → serius, di tengah
	s31: {bg: 'kebun-sedang-sore', blur: 8, gerak: {zoom: [1.0, 1.04]}, tokoh: [{nama: 'kang-ulik', ...CU, eks: [['sedih', 0], ['serius', 0.55]], kiri: [[10, 0]], kanan: [[10, 0]], ayun: false}]},
	// kembali ke pantai: menyimpan pala di kotak (kotak di kiri bawah)
	s32: {
		bg: 'pantai-sedang-sore', blur: 4, gerak: {geser: [2, -1]}, depan: 'daun-kanan',
		tokoh: [
			{nama: 'kang-ulik', x: KANAN, ...SEDANG, balik: true, eks: [['senyum', 0]], kanan: [[50, 0], [25, 0.7]], pegang: 'biji'},
			{nama: 'si-oyen', x: 300, y: 1730, tinggi: 640, eks: [['senang', 0]]},
		],
	},
	s33: {bg: 'pantai-kotak-tutup', gerak: {zoom: [1.0, 1.07]}, ekstra: ['gembok-klik']},
	s34: {
		bg: 'pantai-rendah', blur: 7, gerak: {whip: 'kiri', zoom: [1.0, 1.05]},
		tokoh: [
			{nama: 'kang-ulik', x: 860, y: 1500, tinggi: 900, eks: [['ketawa', 0]], blur: 5, k: 0.9, kanan: [[30, 0], [50, 0.5]]},
			{nama: 'si-oyen', x: 470, y: 1540, tinggi: 1900, eks: [['sok-tahu', 0]], kepala: [[0, 0], [10, 0.5]]},
		],
	},
};

// ---------- Komponen bantu ----------
const nilaiKunci = <T,>(kunci: Kunci<T> | undefined, frac: number, bawaan: T): T => {
	if (!kunci?.length) return bawaan;
	let v = kunci[0][0];
	for (const [n, f] of kunci) if (frac >= f) v = n;
	return v;
};
/** Nilai kunci dengan transisi halus 9 frame (easing in-out). */
const angkaKunci = (kunci: Kunci<number> | undefined, frame: number, durasi: number, bawaan = 0) => {
	if (!kunci?.length) return bawaan;
	let v = kunci[0][0];
	for (const [n, f] of kunci.slice(1)) {
		const fr = f * durasi;
		v = interpolate(frame, [fr, fr + 9], [v, n], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
	}
	return v;
};
/** Jangan ada lengan lurus horizontal: sudut 65-115° didorong ke tepi terdekat. */
const bukanHorizontal = (a: number) => (a > 65 && a < 115 ? (a < 90 ? 65 : 115) : a);

/** Awal tiap kalimat per tokoh (ms) — untuk ayunan lengan per kalimat. */
const AWAL_KALIMAT: Record<string, number[]> = {};
for (const k of KATA) {
	const arr = (AWAL_KALIMAT[k.tokoh] ??= []);
	const sebelum = KATA[KATA.indexOf(k) - 1];
	if (!sebelum || sebelum.baris !== k.baris || /[.?!]$/.test(sebelum.teks)) arr.push(k.startMs);
}

const TokohDiShot: React.FC<{t: TokohShot; durasi: number; mulaiFrame: number}> = ({t, durasi, mulaiFrame}) => {
	const f = useCurrentFrame();
	const frac = f / durasi;
	const bicara = BICARA[t.nama] ?? [];
	const tMs = ((f + mulaiFrame) / FPS) * 1000;
	// Ayunan halus saat bicara (amplop masuk/keluar), plus ayunan di awal tiap kalimat, bergantian lengan.
	const bicaraAktif = bicara.filter((k) => tMs >= k.startMs - 150 && tMs < k.endMs + 250).length > 0;
	const amp = bicaraAktif ? 1 : 0;
	const goyang = amp * Math.sin((f / FPS) * Math.PI * 1.6) * 6;
	let ayunKiri = 0;
	let ayunKanan = 0;
	if (t.ayun !== false) {
		(AWAL_KALIMAT[t.nama] ?? []).forEach((ms, i) => {
			const fs = Math.round((ms / 1000) * FPS) - mulaiFrame;
			const v = interpolate(f, [fs - 2, fs + 9, fs + 24], [0, 24, 6], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin)});
			if (f >= fs - 2) {
				if (i % 2) ayunKiri = v;
				else ayunKanan = v;
			}
		});
	}
	let x = t.x;
	if (t.jalan) x = interpolate(f, [0, durasi], t.jalan, {extrapolateRight: 'clamp'});
	let skala = 1;
	let geser = 0;
	if (t.masuk === 'pop') skala = interpolate(f, [0, 5, 8], [0, 1.08, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.quad)});
	if (t.masuk === 'kiri' || t.masuk === 'kanan') geser = interpolate(f, [0, 7], [t.masuk === 'kiri' ? -700 : 700, 0], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
	// Ayunan jalan: lengan berayun berlawanan
	const ayunJalan = t.jalan ? Math.sin((f / FPS) * 2.4 * Math.PI) * 12 : 0;
	const kiri = bukanHorizontal(angkaKunci(t.kiri, f, durasi) + ayunKiri + goyang * 0.5 + ayunJalan);
	const kanan = bukanHorizontal(angkaKunci(t.kanan, f, durasi) + ayunKanan + goyang - ayunJalan);
	const bicaraRelatif = bicara.map((k) => ({...k, startMs: k.startMs - (mulaiFrame / FPS) * 1000, endMs: k.endMs - (mulaiFrame / FPS) * 1000}));
	return (
		<>
			<Tokoh
				nama={t.nama}
				figuran={t.figuran}
				ekspresi={nilaiKunci(t.eks, frac, undefined as unknown as string)}
				bicara={bicaraRelatif}
				x={x + geser}
				y={t.y}
				tinggi={t.tinggi}
				balik={t.balik}
				jalan={Boolean(t.jalan)}
				lenganKiri={kiri}
				lenganKanan={kanan}
				kepala={angkaKunci(t.kepala, f, durasi)}
				skala={skala}
				seed={t.seed ?? `${t.nama}-${mulaiFrame}`}
			/>
			{t.pegang ? <BendaDiTangan t={{...t, x: x + geser}} sudut={kanan} benda={t.pegang} /> : null}
		</>
	);
};

/** Posisi tangan lengan-kanan di kanvas (memperhitungkan cermin). */
const posisiTangan = (t: TokohShot, sudut: number) => {
	const a = (-sudut * Math.PI) / 180;
	const vx = 33;
	const vy = 86;
	const hx = 254 + vx * Math.cos(a) - vy * Math.sin(a);
	const hy = 372 + vx * Math.sin(a) + vy * Math.cos(a);
	const sk = t.tinggi / 640;
	const dx = (hx - 200) * sk;
	return {x: t.x + (t.balik ? -dx : dx), y: t.y - t.tinggi + hy * sk, sk};
};

const BendaDiTangan: React.FC<{t: TokohShot; sudut: number; benda: Benda}> = ({t, sudut, benda}) => {
	const p = posisiTangan(t, sudut);
	const f = useCurrentFrame();
	if (benda === 'biji')
		return <div style={{position: 'absolute', left: p.x - 22 * p.sk, top: p.y - 30 * p.sk, width: 44 * p.sk, height: 38 * p.sk, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #B07A48, #4E2E18)', border: `${3 * p.sk}px solid #2A211B`}} />;
	const kilau = 0.6 + Math.sin(f / 4) * 0.25;
	return (
		<div style={{position: 'absolute', left: p.x - 34 * p.sk, top: p.y - 46 * p.sk, width: 68 * p.sk, height: 60 * p.sk}}>
			<div style={{position: 'absolute', inset: -30 * p.sk, borderRadius: '50%', background: `radial-gradient(circle, rgba(255,214,90,${kilau}) 0%, rgba(255,214,90,0) 65%)`}} />
			<div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #FFE7A0, #D9A43A 55%, #8A5A1A)', border: `${3 * p.sk}px solid #2A211B`}} />
		</div>
	);
};

const Kilau: React.FC<{x: number; y: number; ukuran?: number; mulai?: number}> = ({x, y, ukuran = 90, mulai = 4}) => {
	const f = useCurrentFrame();
	const s = interpolate(f - mulai, [0, 6, 14], [0, 1, 0.7], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const r = f * 2;
	return (
		<svg style={{position: 'absolute', left: x - ukuran, top: y - ukuran, width: ukuran * 2, height: ukuran * 2, transform: `scale(${s}) rotate(${r}deg)`, opacity: 0.9}} viewBox="-50 -50 100 100">
			<path d="M0 -48 L8 -8 L48 0 L8 8 L0 48 L-8 8 L-48 0 L-8 -8 Z" fill="#FFF4C8" />
		</svg>
	);
};

const Ikan: React.FC = () => {
	const f = useCurrentFrame();
	const s = interpolate(f, [0, 6], [0.6, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2))});
	return (
		<svg style={{position: 'absolute', left: 330, top: 1310, width: 420, height: 220, transform: `scale(${s}) rotate(-8deg)`}} viewBox="0 0 420 220">
			<path d="M40 110 Q140 20 280 90 L380 30 L360 110 L380 190 L280 130 Q140 200 40 110 Z" fill="#C9A26A" stroke="#2A211B" strokeWidth="8" strokeLinejoin="round" />
			<circle cx="95" cy="100" r="10" fill="#2A211B" />
			<path d="M160 80 Q175 110 160 140 M200 78 Q215 110 200 142" stroke="#8A6A3E" strokeWidth="7" fill="none" strokeLinecap="round" />
		</svg>
	);
};

const KoinJatuh: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<>
			{Array.from({length: 9}, (_, i) => {
				const mulai = i * 4;
				const y = interpolate(f - mulai, [0, 16], [-120, 900 + (i % 3) * 120], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.quad)});
				if (f < mulai) return null;
				return (
					<svg key={i} style={{position: 'absolute', left: 260 + ((i * 137) % 560), top: y, width: 70, height: 70, transform: `rotate(${f * 12 + i * 40}deg) scaleX(${0.4 + Math.abs(Math.sin((f + i) / 3)) * 0.6})`}} viewBox="0 0 70 70">
						<circle cx="35" cy="35" r="30" fill="#FFC93C" stroke="#7A5A1A" strokeWidth="5" />
						<circle cx="35" cy="35" r="18" fill="none" stroke="#E8A21C" strokeWidth="4" />
						<ellipse cx="26" cy="24" rx="8" ry="5" fill="#FFF3C0" opacity="0.8" />
					</svg>
				);
			})}
		</>
	);
};

const Daun: React.FC<{kanan?: boolean}> = ({kanan}) => (
	<svg style={{position: 'absolute', left: kanan ? 700 : -120, top: kanan ? -80 : 1380, width: 520, height: 640, transform: kanan ? 'rotate(160deg)' : 'rotate(-10deg)'}} viewBox="0 0 520 640">
		{[0, 1, 2, 3].map((i) => (
			<path key={i} d={`M60 ${600 - i * 40} Q${200 + i * 40} ${360 - i * 60} ${420 - i * 20} ${120 + i * 30} Q${260 + i * 20} ${380 - i * 30} 60 ${600 - i * 40} Z`} fill={i % 2 ? '#5D7A3A' : '#6F8E45'} />
		))}
	</svg>
);

const Bingkai: React.FC = () => (
	<>
		<div style={{position: 'absolute', left: -40, top: -100, width: 150, height: 2200, background: '#6B4730'}} />
		<div style={{position: 'absolute', left: -60, top: -100, width: 1300, height: 130, background: '#5A3B27'}} />
	</>
);

const ShotView: React.FC<{id: string; durasi: number; mulaiFrame: number}> = ({id, durasi, mulaiFrame}) => {
	const s = SHOT[id];
	const kam = useKamera(s.gerak, durasi);
	const tokohBelakang = s.tokoh?.filter((t) => (t.k ?? 1.25) < 1.5) ?? [];
	const tokohDepan = s.tokoh?.filter((t) => (t.k ?? 1.25) >= 1.5) ?? [];
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#F1E2C4'}}>
			<Lapis kam={kam} k={1} blur={s.blur}>
				<GambarSet folder="pulau-run" sudut={s.bg} cermin={s.cermin} />
			</Lapis>
			{tokohBelakang.map((t, i) => (
				<Lapis key={i} kam={kam} k={t.k ?? 1.25} blur={t.blur}>
					<TokohDiShot t={t} durasi={durasi} mulaiFrame={mulaiFrame} />
				</Lapis>
			))}
			{s.bgDepan ? (
				<Lapis kam={kam} k={1} blur={s.blur}>
					<GambarSet folder="pulau-run" sudut={s.bgDepan} cermin={s.cermin} />
				</Lapis>
			) : null}
			{s.ekstra?.includes('kilau') ? <Kilau x={540} y={820} /> : null}
			{s.ekstra?.includes('kilau-koin') ? (
				<>
					<Kilau x={760} y={1020} ukuran={60} mulai={3} />
					<Kilau x={330} y={1250} ukuran={50} mulai={9} />
					<Kilau x={640} y={1380} ukuran={45} mulai={15} />
				</>
			) : null}
			{s.ekstra?.includes('gembok-klik') ? <Kilau x={560} y={1150} ukuran={70} mulai={8} /> : null}
			{s.ekstra?.includes('ikan') ? <Ikan /> : null}
			{s.ekstra?.includes('koin-jatuh') ? <KoinJatuh /> : null}
			{tokohDepan.map((t, i) => (
				<Lapis key={`d${i}`} kam={kam} k={t.k ?? 1.6} blur={t.blur}>
					<TokohDiShot t={t} durasi={durasi} mulaiFrame={mulaiFrame} />
				</Lapis>
			))}
			{s.depan ? (
				<Lapis kam={kam} k={1.7} blur={5}>
					{s.depan === 'bingkai' ? <Bingkai /> : <Daun kanan={s.depan === 'daun-kanan'} />}
				</Lapis>
			) : null}
		</AbsoluteFill>
	);
};

// ---------- Efek suara (audio/sfx-kit CC0 + earshot) ----------
type Sfx = [shot: string, nama: string, frame: number, volume: number];
const SFX: Sfx[] = [
	['s01', 'shimmer-short-soft', 4, 0.35],
	['s02', 'pop-large-in', 2, 0.45],
	['s03', 'pop-small-in', 0, 0.4],
	['s05', 'whoosh-slow-soft', 0, 0.35],
	['s07', 'impact-light-firm', 2, 0.5],
	['s09', 'money-coin-stack', 3, 0.35],
	['s10', 'pop-medium-in', 6, 0.45],
	['s11', 'money-coins-pour', 0, 0.35],
	['s13', 'whoosh-fast-hard', 0, 0.45],
	['s17', 'props-page-turn', 0, 0.45],
	['s19', 'pop-medium-in', 0, 0.45],
	['s23', 'pop-medium-bubble', 2, 0.45],
	['s26', 'meong', 0, 0.25],
	['s29', 'shimmer-short-sparkle', 4, 0.3],
	['s33', 'click-latch-firm', 8, 0.6],
	['s34', 'whoosh-fast-medium', 0, 0.45],
];
/** Ambient pelan sesuai tempat: ombak di pantai, angin di kebun. */
const AMBIENT: Record<string, string> = {pantai: 'amb-ombak', pulau: 'amb-ombak', kebun: 'amb-angin'};

const shotDi = (tMs: number) => {
	const fr = (tMs / 1000) * FPS;
	let id = SHOTS[0].id;
	for (const s of SHOTS) if (MULAI[s.id] <= fr) id = s.id;
	return id;
};

export type PulauRunProps = {suara: boolean};

export const PulauRun: React.FC<PulauRunProps> = ({suara}) => {
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{SHOTS.map((s, i) => (
				<Sequence key={s.id} name={s.id} from={MULAI[s.id]} durationInFrames={durasiShot(i)}>
					<ShotView id={s.id} durasi={durasiShot(i)} mulaiFrame={MULAI[s.id]} />
				</Sequence>
			))}
			{SHOTS.map((s, i) => {
				const amb = AMBIENT[SHOT[s.id].bg.split('-')[0]];
				return amb ? (
					<Sequence key={`a${s.id}`} from={MULAI[s.id]} durationInFrames={durasiShot(i)} layout="none">
						<Audio src={staticFile(`pulau-run/sfx/${amb}.wav`)} volume={0.12} trimBefore={MULAI[s.id] % 300} />
					</Sequence>
				) : null;
			})}
			{SFX.map(([shot, nama, f, v]) => (
				<Sequence key={`${shot}${nama}`} from={MULAI[shot] + f} durationInFrames={75} layout="none">
					<Audio src={staticFile(`pulau-run/sfx/${nama}.wav`)} volume={v} />
				</Sequence>
			))}
			<Caption
				kata={KATA}
				y={(t) => SHOT[shotDi(t)]?.captionY ?? 0.58}
				sembunyi={(t) => {
					const tb = SHOT[shotDi(t)]?.tulisanBenda;
					if (!tb) return false;
					const k = KATA.filter((w) => t >= w.startMs && t < w.endMs + 350).pop();
					return Boolean(k && tb.includes(k.teks.toLowerCase().replace(/[^a-z0-9]/g, '')));
				}}
			/>
			{suara ? <Audio src={staticFile('pulau-run/audio/voiceover.mp3')} /> : null}
		</AbsoluteFill>
	);
};

