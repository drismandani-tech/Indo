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
type TokohShot = {
	nama: NamaTokoh | NamaFiguran;
	figuran?: boolean;
	x: number;
	y: number;
	tinggi: number;
	eks?: Kunci<string>;
	kiri?: Kunci<number>;
	kanan?: Kunci<number>;
	kepala?: Kunci<number>;
	balik?: boolean;
	jalan?: [number, number]; // x awal → akhir
	masuk?: 'pop' | 'kiri' | 'kanan';
	blur?: number;
	k?: number; // parallax
	seed?: string;
};
type Ekstra = 'biji-tangan' | 'ikan' | 'koin-jatuh' | 'kilau' | 'kilau-tangan' | 'gembok-klik';
type Shot = {bg: string; blur?: number; gerak: Gerak; tokoh?: TokohShot[]; depan?: 'daun' | 'daun-kanan' | 'bingkai'; ekstra?: Ekstra[]; cermin?: boolean};

// Ukuran: sedang = tinggi 1350 (lutut ke atas terlihat jelas), close-up manusia = 2200, close-up Oyen = 2050.
const SEDANG = {y: 1700, tinggi: 1500};
const CU = {x: 540, y: 1890, tinggi: 2200};
const CU_OYEN = {x: 540, y: 1480, tinggi: 2050};

const SHOT: Record<string, Shot> = {
	s01: {bg: 'pantai-kotak-buka', gerak: {zoom: [1.0, 1.08]}, ekstra: ['kilau']},
	s02: {
		bg: 'pantai-sedang', blur: 5, gerak: {geser: [2, -2], zoom: [1.02, 1.05]}, depan: 'daun',
		tokoh: [
			{nama: 'kang-ulik', x: 420, ...SEDANG, eks: [['serius', 0], ['mikir', 0.55]], kanan: [[20, 0], [95, 0.25]], kepala: [[0, 0], [-5, 0.6]]},
			{nama: 'si-oyen', x: 870, y: 1720, tinggi: 640, eks: [['curiga', 0]]},
		],
		ekstra: ['biji-tangan'],
	},
	s03: {bg: 'pantai-rendah', blur: 7, gerak: {zoom: [1.0, 1.06]}, tokoh: [{nama: 'si-oyen', ...CU_OYEN, eks: [['sok-tahu', 0]], kepala: [[0, 0], [8, 0.3]]}]},
	s04: {
		bg: 'pantai-sedang', blur: 5, gerak: {geser: [-1, 2]}, cermin: true,
		tokoh: [
			{nama: 'kang-ulik', x: 620, ...SEDANG, eks: [['ketawa', 0], ['senyum', 0.35]], kanan: [[60, 0], [70, 1]], kiri: [[10, 0]]},
			{nama: 'si-oyen', x: 170, y: 2150, tinggi: 1100, eks: [['senang', 0]], blur: 6, k: 1.6},
		],
		ekstra: ['biji-tangan'],
	},
	s05: {bg: 'pulau-lebar', gerak: {zoom: [1.0, 1.07], naik: [1, -1]}},
	s06: {
		bg: 'pantai-jalan', blur: 4, gerak: {geser: [4, -4]},
		tokoh: [{nama: 'kang-ulik', x: 300, ...SEDANG, jalan: [330, 700], eks: [['senyum', 0], ['kaget', 0.7]], kiri: [[8, 0]], kanan: [[8, 0], [40, 0.72]]}],
	},
	s07: {bg: 'pantai-papan', gerak: {zoom: [1.0, 1.07]}},
	s08: {
		bg: 'kebun-sedang', blur: 4, gerak: {geser: [-3, 3]}, depan: 'daun-kanan',
		tokoh: [
			{nama: 'petani', figuran: true, x: 250, y: 1500, tinggi: 720, kanan: [[110, 0], [125, 0.5], [110, 1]], seed: 'p1'},
			{nama: 'ibu-warung', figuran: true, x: 560, y: 1580, tinggi: 760, kiri: [[60, 0], [80, 0.6]], seed: 'p2'},
			{nama: 'pemuda', figuran: true, x: 860, y: 1520, tinggi: 720, balik: true, kanan: [[30, 0]], seed: 'p3'},
			{nama: 'pekerja', figuran: true, x: 420, y: 1240, tinggi: 480, blur: 2, seed: 'p4'},
		],
	},
	s09: {bg: 'gudang-timbangan', gerak: {zoom: [1.0, 1.07]}, ekstra: ['kilau']},
	s10: {bg: 'gudang-sedang', blur: 7, gerak: {zoom: [1.02, 1.06], shakeDi: [6]}, tokoh: [{nama: 'kang-ulik', ...CU, eks: [['heran', 0], ['kaget', 0.2]], kiri: [[10, 0], [55, 0.22]], kanan: [[10, 0], [55, 0.22]]}]},
	s11: {bg: 'gudang-peti', gerak: {naik: [-2, 2], zoom: [1.02, 1.06]}, ekstra: ['koin-jatuh']},
	s12: {bg: 'pantai-kapal-merah', gerak: {geser: [2, -2], zoom: [1.0, 1.04]}},
	s13: {bg: 'pantai-kapal-oranye', gerak: {whip: 'kanan', zoom: [1.02, 1.06]}},
	s14: {bg: 'pantai-sedang', blur: 7, gerak: {zoom: [1.0, 1.06]}, tokoh: [{nama: 'kang-ulik', ...CU, eks: [['serius', 0], ['kesal', 0.5]], kanan: [[15, 0], [70, 0.3]]}]},
	s15: {bg: 'kebun-bendera', gerak: {geser: [-3, 3], zoom: [1.0, 1.04]}},
	s16: {
		bg: 'pantai-sedang-sore', blur: 5, gerak: {zoom: [1.0, 1.06]},
		tokoh: [{nama: 'kang-ulik', x: 540, ...SEDANG, eks: [['skeptis', 0]], kiri: [[10, 0], [70, 0.3]], kanan: [[10, 0], [70, 0.3]], kepala: [[0, 0], [6, 0.4]]}],
	},
	s17: {bg: 'ruang-dokumen', gerak: {zoom: [1.0, 1.08]}},
	s18: {bg: 'kota-lebar', gerak: {geser: [-2, 2], zoom: [1.0, 1.04]}},
	s19: {
		bg: 'pantai-sedang-sore', blur: 5, gerak: {zoom: [1.02, 1.04]},
		tokoh: [
			{nama: 'mbak-tika', x: 720, ...SEDANG, masuk: 'pop', eks: [['skeptis', 0]], kanan: [[10, 0], [80, 0.3]]},
			{nama: 'kang-ulik', x: 180, y: 2350, tinggi: 1900, eks: [['kaget', 0], ['senyum', 0.7]], blur: 6, k: 1.6},
		],
	},
	s21: {bg: 'kota-bendera-merah', gerak: {geser: [3, -3], zoom: [1.0, 1.05]}},
	s22: {
		bg: 'ruang-sedang', blur: 4, gerak: {geser: [-2, 2]}, depan: 'bingkai',
		tokoh: [{nama: 'kang-ulik', x: 760, ...SEDANG, eks: [['senyum', 0], ['serius', 0.5]], kanan: [[20, 0], [75, 0.2], [45, 0.6], [75, 0.85]]}],
	},
	s23: {bg: 'ruang-meja', blur: 6, gerak: {zoom: [1.0, 1.07]}, tokoh: [{nama: 'si-oyen', ...CU_OYEN, eks: [['curiga', 0], ['kesal', 0.6]]}], ekstra: ['ikan']},
	s24: {bg: 'pantai-kapal-oranye', gerak: {geser: [-2, 1], zoom: [1.04, 1.08]}},
	s25: {bg: 'kota-kapal-merah', gerak: {geser: [2, -1], zoom: [1.0, 1.05]}},
	s26: {bg: 'ruang-meja', blur: 6, gerak: {zoom: [1.02, 1.07]}, tokoh: [{nama: 'si-oyen', ...CU_OYEN, eks: [['sok-tahu', 0]], kepala: [[0, 0], [-8, 0.4]]}]},
	s27: {
		bg: 'kebun-sedang-sore', blur: 5, gerak: {geser: [2, -2]}, depan: 'daun',
		tokoh: [{nama: 'kang-ulik', x: 540, ...SEDANG, eks: [['mikir', 0], ['senyum', 0.75]], kanan: [[120, 0]], kepala: [[-6, 0]]}],
	},
	s28: {bg: 'kota-atas', gerak: {zoom: [1.0, 1.06]}},
	s29: {bg: 'kebun-pala-dekat', gerak: {zoom: [1.0, 1.08]}, ekstra: ['kilau']},
	s30: {
		bg: 'kebun-senja-laut', blur: 3, gerak: {geser: [1, -1], zoom: [1.0, 1.03]},
		tokoh: [
			{nama: 'petani', figuran: true, x: 420, y: 1700, tinggi: 820, seed: 'q1'},
			{nama: 'bapak-sarung', figuran: true, x: 680, y: 1720, tinggi: 840, seed: 'q2'},
		],
	},
	s31: {bg: 'kebun-sedang-sore', blur: 7, gerak: {zoom: [1.0, 1.04]}, tokoh: [{nama: 'kang-ulik', ...CU, eks: [['sedih', 0], ['serius', 0.55]]}]},
	s32: {
		bg: 'pantai-sedang-sore', blur: 4, gerak: {geser: [2, -1]}, depan: 'daun',
		tokoh: [
			{nama: 'kang-ulik', x: 440, ...SEDANG, eks: [['senyum', 0]], kanan: [[60, 0], [20, 0.7]]},
			{nama: 'si-oyen', x: 880, y: 1720, tinggi: 640, eks: [['senang', 0]]},
		],
	},
	s33: {bg: 'pantai-kotak-tutup', gerak: {zoom: [1.0, 1.07]}, ekstra: ['gembok-klik']},
	s34: {
		bg: 'pantai-rendah', blur: 7, gerak: {whip: 'kiri', zoom: [1.0, 1.05]},
		tokoh: [
			{nama: 'kang-ulik', x: 860, y: 1500, tinggi: 900, eks: [['ketawa', 0]], blur: 5, k: 0.9},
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
const angkaKunci = (kunci: Kunci<number> | undefined, frame: number, durasi: number, bawaan = 0) => {
	if (!kunci?.length) return bawaan;
	// transisi halus 5 frame menuju tiap kunci
	let v = kunci[0][0];
	for (const [n, f] of kunci.slice(1)) {
		const fr = f * durasi;
		v = interpolate(frame, [fr, fr + 5], [v, n], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad)});
	}
	return v;
};

const TokohDiShot: React.FC<{t: TokohShot; durasi: number; mulaiFrame: number}> = ({t, durasi, mulaiFrame}) => {
	const f = useCurrentFrame();
	const frac = f / durasi;
	const bicara = BICARA[t.nama] ?? [];
	const tMs = ((f + mulaiFrame) / FPS) * 1000;
	const sedangBicara = bicara.some((k) => tMs >= k.startMs - 100 && tMs < k.endMs + 150);
	const goyang = sedangBicara ? Math.sin((f / FPS) * Math.PI * 2.2) * 7 : 0;
	let x = t.x;
	if (t.jalan) x = interpolate(f, [0, durasi], t.jalan, {extrapolateRight: 'clamp'});
	let skala = 1;
	let geser = 0;
	if (t.masuk === 'pop') skala = interpolate(f, [0, 5, 8], [0, 1.08, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.quad)});
	if (t.masuk === 'kiri' || t.masuk === 'kanan') geser = interpolate(f, [0, 7], [t.masuk === 'kiri' ? -700 : 700, 0], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
	// Bicara dipakai dengan waktu absolut video: geser frame Sequence.
	const bicaraRelatif = bicara.map((k) => ({...k, startMs: k.startMs - (mulaiFrame / FPS) * 1000, endMs: k.endMs - (mulaiFrame / FPS) * 1000}));
	return (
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
			lenganKiri={angkaKunci(t.kiri, f, durasi) + goyang * 0.4}
			lenganKanan={angkaKunci(t.kanan, f, durasi) + goyang}
			kepala={angkaKunci(t.kepala, f, durasi)}
			skala={skala}
			seed={t.seed ?? `${t.nama}-${mulaiFrame}`}
		/>
	);
};

/** Posisi tangan kanan (layar) di kanvas, untuk benda yang dipegang. */
const tanganKanan = (t: TokohShot, sudut: number) => {
	const a = (-sudut * Math.PI) / 180;
	const vx = 33;
	const vy = 86;
	const hx = 254 + vx * Math.cos(a) - vy * Math.sin(a);
	const hy = 372 + vx * Math.sin(a) + vy * Math.cos(a);
	const sk = t.tinggi / 640;
	return {x: t.x - 200 * sk + hx * sk, y: t.y - t.tinggi + hy * sk, sk};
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
						<circle cx="35" cy="35" r="30" fill="#E3B341" stroke="#7A5A1A" strokeWidth="5" />
						<circle cx="35" cy="35" r="18" fill="none" stroke="#B48A2C" strokeWidth="4" />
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
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#F1E2C4'}}>
			<Lapis kam={kam} k={1} blur={s.blur}>
				<GambarSet folder="pulau-run" sudut={s.bg} cermin={s.cermin} />
			</Lapis>
			{s.tokoh
				?.filter((t) => (t.k ?? 1.25) < 1.5)
				.map((t, i) => (
					<Lapis key={i} kam={kam} k={t.k ?? 1.25} blur={t.blur}>
						<TokohDiShot t={t} durasi={durasi} mulaiFrame={mulaiFrame} />
						{s.ekstra?.includes('biji-tangan') && t.nama === 'kang-ulik'
							? (() => {
									const p = tanganKanan(t, angkaKunci(t.kanan, f, durasi) + 0);
									return <div style={{position: 'absolute', left: p.x - 20 * p.sk, top: p.y - 26 * p.sk, width: 40 * p.sk, height: 34 * p.sk, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #A77548, #5E3A22)', border: `${3 * p.sk}px solid #2A211B`}} />;
								})()
							: null}
					</Lapis>
				))}
			{s.ekstra?.includes('kilau') ? <Kilau x={540} y={880} /> : null}
			{s.ekstra?.includes('gembok-klik') ? <Kilau x={560} y={1150} ukuran={70} mulai={8} /> : null}
			{s.ekstra?.includes('ikan') ? <Ikan /> : null}
			{s.ekstra?.includes('koin-jatuh') ? <KoinJatuh /> : null}
			{s.tokoh
				?.filter((t) => (t.k ?? 1.25) >= 1.5)
				.map((t, i) => (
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
	['s01', 'props-box-open', 0, 0.5],
	['s01', 'shimmer-short-soft', 4, 0.35],
	['s03', 'pop-small-in', 0, 0.4],
	['s05', 'whoosh-slow-soft', 0, 0.35],
	['s07', 'impact-light-firm', 2, 0.5],
	['s09', 'money-coin-stack', 3, 0.35],
	['s10', 'pop-large-in', 6, 0.45],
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
			<Caption kata={KATA} />
			{suara ? <Audio src={staticFile('pulau-run/audio/voiceover.mp3')} /> : null}
		</AbsoluteFill>
	);
};

