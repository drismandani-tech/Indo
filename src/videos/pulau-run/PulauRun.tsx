// Shorts "Pulau Run, bukan ditukar Manhattan" — gaya Bulat Lidi revisi 2:
// tokoh karakter-v5 (mata & mulut terpisah) berdiri di set 3D Blender (public/sets/pulau-run-v2/).
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Easing, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Audio} from '@remotion/media';
import {Tokoh, Kata as KataV5} from '../../Tokoh';
import {SetDunia, InfoSet, PosisiTokoh, TokohDiSet, WARNA_HANGAT, namaRig} from '../../bulat-lidi/SetDunia';
import {Caption} from '../../bulat-lidi/Caption';
import {Gerak, Lapis, useKamera} from '../../bulat-lidi/Kamera2D';
import waktuJson from './waktu.json';
import storyboard from './storyboard.json';
import shotWaktu from './shot-waktu.json';

const FPS = 30;
const FOLDER_SET = 'pulau-run-v2';
type Kata = {teks: string; startMs: number; endMs: number; baris: number; tokoh: string};
const KATA = (waktuJson as {kata: Kata[]}).kata;
export const DURASI_DETIK = (waktuJson as {durasi: number}).durasi;

// ---------- Waktu shot (dihitung scripts/bulat-lidi/frame_shot.py dari waktu kata) ----------
type ShotSB = {id: string; baris: number; narasi: string};
const SHOTS = (storyboard.shots as ShotSB[]).filter((s) => shotWaktu.some((w) => w.id === s.id));
const MULAI: Record<string, number> = Object.fromEntries(shotWaktu.map((w) => [w.id, w.mulai]));
const DURASI: Record<string, number> = Object.fromEntries(shotWaktu.map((w) => [w.id, w.durasi]));
const durasiShot = (i: number) => DURASI[SHOTS[i].id];

/** Kata yang diucapkan tokoh, dalam detik relatif terhadap awal shot (untuk levelMulut di Tokoh v5). */
const kataTokoh = (nama: string, mulaiFrame: number): KataV5[] =>
	KATA.filter((k) => k.tokoh === namaRig(nama)).map((k) => ({teks: k.teks, mulai: k.startMs / 1000 - mulaiFrame / FPS, selesai: k.endMs / 1000 - mulaiFrame / FPS}));

// ---------- Konfigurasi tokoh per shot ----------
type Kunci<T> = [T, number][]; // [nilai, fraksi durasi shot]
type Benda = 'biji' | 'pala-emas';
type Anim = {
	nama: string;
	/** ekspresi mata; pergantian ditempel ke awal kata terdekat & ditahan >= 0,8 detik */
	eks?: Kunci<string>;
	/** sudut lengan (derajat, + = ke luar/atas). Hindari 65-115 (lurus horizontal). */
	kiri?: Kunci<number>;
	kanan?: Kunci<number>;
	balik?: boolean;
	masuk?: 'pop';
	pegang?: Benda;
	/** ayunan lengan otomatis di awal tiap kalimat (bawaan: ya) */
	ayun?: boolean;
};
/** Tokoh dekat kamera (close-up / setengah badan): kaki di luar layar, ditaruh manual. x,y = tengah bawah kotak 400x640. */
type Manual = Anim & {x: number; y: number; tinggi: number; blur?: number; k?: number};
type Ekstra = 'ikan' | 'koin-jatuh' | 'kilau' | 'kilau-koin' | 'gembok-klik';
type Shot = {
	set: string;
	cermin?: boolean;
	blur?: number;
	gerak: Gerak;
	/** tokoh yang berdiri di set (posisi dari JSON Blender) */
	diSet?: Anim[];
	manual?: Manual[];
	ekstra?: Ekstra[];
	captionY?: number;
	/** kata yang sudah tertulis di benda pada shot ini: caption-nya tidak ditampilkan supaya tidak dobel */
	tulisanBenda?: string[];
};

/** Set yang punya lapisan depan (<nama>-depan.png). */
const ADA_DEPAN = new Set(['pantai-A', 'pantai-A-sore', 'pantai-tika-sore', 'pantai-B', 'kebun-sedang', 'kebun-sore', 'kebun-penuh-senja', 'gudang-timbangan']);

const CU = {x: 540, y: 2386, tinggi: 2800};
const CU_OYEN = {x: 540, y: 2250, tinggi: 2700}; // badan bawah di luar layar (tidak melayang)

const SHOT: Record<string, Shot> = {
	// HOOK: close-up pala terbelah, push-in
	s01: {set: 'kebun-pala-terbelah', gerak: {zoom: [1.0, 1.14]}, ekstra: ['kilau']},
	s02: {set: 'pantai-rendah', blur: 8, gerak: {zoom: [1.0, 1.05], shakeDi: [2]},
		manual: [{nama: 'kang-ulik', ...CU, eks: [['kaget', 0], ['ketawa', 0.55]], kiri: [[25, 0], [45, 0.5]], kanan: [[25, 0], [45, 0.5]]}]},
	s03: {set: 'pantai-rendah', cermin: true, blur: 7, gerak: {zoom: [1.0, 1.06]}, captionY: 0.7, manual: [{nama: 'si-oyen', ...CU_OYEN, eks: [['sok-tahu', 0]]}]},
	// sedang: Kang Ulik memegang biji, Oyen di sampingnya
	s04: {set: 'pantai-A', gerak: {zoom: [1.0, 1.05]},
		diSet: [
			{nama: 'kang-ulik', eks: [['ketawa', 0], ['senyum', 0.4]], kanan: [[30, 0], [50, 0.3]], kiri: [[15, 0]], pegang: 'biji'},
			{nama: 'si-oyen', eks: [['curiga', 0], ['senang', 0.6]], balik: true},
		]},
	s05: {set: 'pantai-pulau-lebar', gerak: {zoom: [1.0, 1.07], naik: [1, -1]}},
	s06: {set: 'pantai-jalan', gerak: {geser: [-4, 4], zoom: [1.0, 1.05]},
		diSet: [{nama: 'kang-ulik', balik: true, eks: [['senyum', 0], ['kaget', 0.55]], kiri: [[20, 0]], kanan: [[20, 0], [45, 0.55]]}]},
	// papan: Kang Ulik menunjuk ke papan
	s07: {set: 'pantai-papan', gerak: {zoom: [1.0, 1.05]},
		diSet: [{nama: 'kang-ulik', eks: [['mikir', 0], ['senyum', 0.5]], kanan: [[40, 0], [135, 0.15]], kiri: [[15, 0]], ayun: false}],
		tulisanBenda: ['tiga', 'kilometer']},
	// kebun pala: warga memetik pala
	s08: {set: 'kebun-sedang', gerak: {geser: [-3, 3]},
		diSet: [
			{nama: 'figuran-petani', eks: [['senyum', 0]], kanan: [[130, 0], [145, 0.5], [130, 1]], ayun: false},
			{nama: 'figuran-ibu-warung', eks: [['senyum', 0]], kiri: [[125, 0], [140, 0.6]], balik: true, ayun: false},
			{nama: 'kang-ulik', eks: [['senyum', 0]], kiri: [[20, 0]], kanan: [[20, 0], [40, 0.5]]},
		]},
	// timbangan + pedagang di balik meja
	s09: {set: 'gudang-timbangan', gerak: {zoom: [1.0, 1.06]}, ekstra: ['kilau-koin'],
		diSet: [{nama: 'figuran-pekerja', eks: [['senyum', 0], ['ketawa', 0.5]], kiri: [[20, 0], [45, 0.4]], kanan: [[30, 0]], ayun: false}]},
	s10: {set: 'gudang-sedang', blur: 8, gerak: {zoom: [1.02, 1.06], shakeDi: [6]},
		diSet: [], manual: [{nama: 'kang-ulik', ...CU, balik: true, eks: [['mikir', 0], ['kaget', 0.2]], kiri: [[15, 0], [50, 0.22]], kanan: [[15, 0], [50, 0.22]]}]},
	s11: {set: 'gudang-peti', gerak: {naik: [-2, 2], zoom: [1.02, 1.06]}, ekstra: ['koin-jatuh', 'kilau-koin']},
	s12: {set: 'pantai-kapal-merah', gerak: {geser: [2, -2], zoom: [1.0, 1.04]}},
	s13: {set: 'pantai-kapal-oranye', gerak: {whip: 'kanan', zoom: [1.02, 1.06]}},
	s14: {set: 'kebun-sedang', cermin: true, gerak: {zoom: [1.0, 1.05]},
		diSet: [
			{nama: 'figuran-petani', eks: [['serius', 0]], kanan: [[130, 0]], ayun: false},
			{nama: 'figuran-ibu-warung', eks: [['senyum', 0]], kiri: [[125, 0]], balik: true, ayun: false},
			{nama: 'kang-ulik', eks: [['serius', 0], ['kesal', 0.45]], kiri: [[15, 0], [50, 0.35]], kanan: [[15, 0], [50, 0.35]]},
		]},
	s15: {set: 'kebun-bendera', gerak: {geser: [-3, 3], zoom: [1.0, 1.04]}},
	s16: {set: 'pantai-rendah-sore', blur: 6, gerak: {zoom: [1.0, 1.06]},
		manual: [{nama: 'kang-ulik', x: 360, y: 2050, tinggi: 2000, eks: [['skeptis', 0]], kanan: [[30, 0], [140, 0.25]], ayun: false}]},
	s17: {set: 'ruang-dokumen', gerak: {zoom: [1.0, 1.06]}, tulisanBenda: ['1667']},
	s18: {set: 'kota-lebar', gerak: {geser: [-2, 2], zoom: [1.0, 1.04]}},
	s19: {set: 'pantai-tika-sore', cermin: true, gerak: {zoom: [1.02, 1.04]},
		diSet: [{nama: 'mbak-tika', masuk: 'pop', eks: [['skeptis', 0]], kanan: [[10, 0], [140, 0.25], [40, 0.7]]}],
		manual: [{nama: 'kang-ulik', x: 60, y: 2400, tinggi: 1900, eks: [['kaget', 0], ['senyum', 0.7]], blur: 8, k: 1.6}]},
	s21: {set: 'kota-bendera-merah', gerak: {geser: [3, -3], zoom: [1.0, 1.05]}},
	// di samping meja perundingan
	s22: {set: 'ruang-sedang', gerak: {geser: [-2, 2]},
		diSet: [{nama: 'kang-ulik', eks: [['senyum', 0], ['ketawa', 0.6]], kanan: [[20, 0], [40, 0.15]], kiri: [[15, 0]]}]},
	s23: {set: 'ruang-meja', blur: 6, gerak: {zoom: [1.0, 1.07]}, captionY: 0.7, manual: [{nama: 'si-oyen', ...CU_OYEN, eks: [['curiga', 0], ['kesal', 0.6]]}], ekstra: ['ikan']},
	s24: {set: 'pantai-kapal-oranye', cermin: true, gerak: {geser: [-2, 1], zoom: [1.04, 1.08]}},
	s25: {set: 'kota-kapal-merah', gerak: {geser: [2, -1], zoom: [1.0, 1.05]}},
	s26: {set: 'ruang-meja', cermin: true, blur: 6, gerak: {zoom: [1.02, 1.07]}, captionY: 0.7, manual: [{nama: 'si-oyen', ...CU_OYEN, eks: [['sok-tahu', 0]]}]},
	// pendapat: kebun sore
	s27: {set: 'kebun-sore', gerak: {geser: [3, -3], zoom: [1.0, 1.04]},
		diSet: [{nama: 'kang-ulik', eks: [['mikir', 0], ['senyum', 0.6]], kiri: [[20, 0]], kanan: [[20, 0]]}]},
	s28: {set: 'kota-lebar', cermin: true, gerak: {zoom: [1.0, 1.06]}},
	// "pala itu emasnya": memegang pala berkilau
	s29: {set: 'kebun-bendera', blur: 7, gerak: {zoom: [1.0, 1.05]},
		manual: [{nama: 'kang-ulik', x: 600, y: 2150, tinggi: 2100, eks: [['ketawa', 0]], kanan: [[40, 0], [135, 0.15]], pegang: 'pala-emas', ayun: false}],
		ekstra: ['kilau']},
	// monopoli: warga Banda kesal, kebun senja
	s30: {set: 'kebun-penuh-senja', gerak: {zoom: [1.0, 1.04]},
		diSet: [
			{nama: 'figuran-pemuda', eks: [['kesal', 0]], kanan: [[25, 0], [50, 0.4]]},
			{nama: 'figuran-ibu-warung', eks: [['sedih', 0], ['kesal', 0.5]], balik: true, kiri: [[20, 0], [45, 0.3]]},
			{nama: 'figuran-bapak-sarung', eks: [['kesal', 0]], kiri: [[20, 0], [140, 0.3]]},
			{nama: 'figuran-pekerja', eks: [['kesal', 0]], balik: true, kanan: [[30, 0], [55, 0.5]]},
			{nama: 'figuran-petani', eks: [['sedih', 0], ['kesal', 0.4]], kiri: [[20, 0], [50, 0.45]], kanan: [[20, 0], [50, 0.45]]},
			{nama: 'figuran-pemuda#2', eks: [['kesal', 0]], kanan: [[40, 0]]},
		]},
	s31: {set: 'kebun-sore', blur: 8, gerak: {zoom: [1.0, 1.04]}, diSet: [],
		manual: [{nama: 'kang-ulik', ...CU, eks: [['sedih', 0], ['serius', 0.55]], kiri: [[10, 0]], kanan: [[10, 0]], ayun: false}]},
	// kembali ke pantai sore: menyimpan pala
	s32: {set: 'pantai-A-sore', gerak: {geser: [2, -1], zoom: [1.0, 1.04]},
		diSet: [
			{nama: 'kang-ulik', eks: [['senyum', 0]], kanan: [[50, 0], [25, 0.7]], pegang: 'biji'},
			{nama: 'si-oyen', eks: [['senang', 0]], balik: true},
		]},
	s33: {set: 'pantai-kotak-sore', gerak: {zoom: [1.0, 1.07]}, ekstra: ['gembok-klik']},
	// penutup: kembali ke sudut pembuka (loop)
	s34: {set: 'pantai-A', gerak: {whip: 'kiri', zoom: [1.04, 1.12]},
		diSet: [
			{nama: 'kang-ulik', eks: [['ketawa', 0]], kanan: [[30, 0], [50, 0.5]]},
			{nama: 'si-oyen', eks: [['sok-tahu', 0]], balik: true},
		]},
};

// ---------- Ekspresi mata: hanya berganti di awal kata, ditahan minimal 0,8 detik ----------
const TAHAN = Math.round(0.8 * FPS);
const AWAL_KATA_FRAME = KATA.map((k) => Math.round((k.startMs / 1000) * FPS));
/** Ubah kunci fraksi menjadi daftar [ekspresi, frame lokal] yang sudah ditempel ke awal kata & ditahan. */
export const jadwalMata = (eks: Kunci<string>, mulaiFrame: number, durasi: number): [string, number][] => {
	const out: [string, number][] = [[eks[0][0], 0]];
	for (const [nilai, frac] of eks.slice(1)) {
		const target = mulaiFrame + frac * durasi;
		let terdekat = target;
		let jarak = Infinity;
		for (const f of AWAL_KATA_FRAME) {
			if (f < mulaiFrame || f >= mulaiFrame + durasi) continue;
			if (Math.abs(f - target) < jarak) {
				jarak = Math.abs(f - target);
				terdekat = f;
			}
		}
		let lokal = Math.round(terdekat - mulaiFrame);
		const sebelum = out[out.length - 1][1];
		if (lokal - sebelum < TAHAN) lokal = sebelum + TAHAN;
		if (durasi - lokal < TAHAN) continue; // tidak cukup waktu untuk ditahan 0,8 detik
		out.push([nilai, lokal]);
	}
	return out;
};
const mataDi = (jadwal: [string, number][], f: number) => {
	let v = jadwal[0][0];
	for (const [n, fr] of jadwal) if (f >= fr) v = n;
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
KATA.forEach((k, i) => {
	const arr = (AWAL_KALIMAT[k.tokoh] ??= []);
	const sebelum = KATA[i - 1];
	if (!sebelum || sebelum.baris !== k.baris || /[.?!]$/.test(sebelum.teks)) arr.push(k.startMs);
});

/** Hitung ekspresi, mulut, lengan dan skala tokoh pada frame lokal shot. */
const useAnim = (t: Anim, durasi: number, mulaiFrame: number) => {
	const f = useCurrentFrame();
	const nama = namaRig(t.nama);
	const kata = kataTokoh(nama, mulaiFrame);
	const tDet = f / FPS;
	const bicaraAktif = kata.some((k) => tDet >= k.mulai - 0.15 && tDet < k.selesai + 0.25);
	const goyang = bicaraAktif ? Math.sin(tDet * Math.PI * 1.6) * 6 : 0;
	let ayunKiri = 0;
	let ayunKanan = 0;
	if (t.ayun !== false) {
		(AWAL_KALIMAT[nama] ?? []).forEach((ms, i) => {
			const fs = Math.round((ms / 1000) * FPS) - mulaiFrame;
			const v = interpolate(f, [fs - 2, fs + 9, fs + 24], [0, 24, 6], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin)});
			if (f >= fs - 2) {
				if (i % 2) ayunKiri = v;
				else ayunKanan = v;
			}
		});
	}
	const skala = t.masuk === 'pop' ? interpolate(f, [0, 5, 8], [0, 1.08, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.quad)}) : 1;
	const kiri = bukanHorizontal(angkaKunci(t.kiri, f, durasi) + ayunKiri + goyang * 0.5);
	const kanan = bukanHorizontal(angkaKunci(t.kanan, f, durasi) + ayunKanan + goyang);
	const ekspresi = t.eks?.length ? mataDi(jadwalMata(t.eks, mulaiFrame, durasi), f) : nama === 'si-oyen' ? 'senang' : 'senyum';
	return {nama, kata, ekspresi, kiri, kanan, skala};
};

/** Benda di tangan lengan-kanan, digambar dalam ruang kotak tokoh 400x640. */
const BendaDiTangan: React.FC<{sudut: number; benda: Benda; cermin?: boolean}> = ({sudut, benda, cermin}) => {
	const f = useCurrentFrame();
	const a = (-sudut * Math.PI) / 180;
	const vx = 32;
	const vy = 88;
	let hx = 254 + vx * Math.cos(a) - vy * Math.sin(a);
	const hy = 372 + vx * Math.sin(a) + vy * Math.cos(a);
	if (cermin) hx = 400 - hx;
	const kilau = 0.6 + Math.sin(f / 4) * 0.25;
	return (
		<svg viewBox="0 0 400 640" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible'}}>
			<defs>
				<radialGradient id="biji" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#B07A48" /><stop offset="1" stopColor="#4E2E18" /></radialGradient>
				<radialGradient id="emas" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#FFE7A0" /><stop offset="0.55" stopColor="#D9A43A" /><stop offset="1" stopColor="#8A5A1A" /></radialGradient>
				<radialGradient id="pendar"><stop offset="0" stopColor="#FFD65A" stopOpacity={kilau} /><stop offset="1" stopColor="#FFD65A" stopOpacity="0" /></radialGradient>
			</defs>
			{benda === 'biji' ? (
				<ellipse cx={hx} cy={hy - 12} rx={22} ry={19} fill="url(#biji)" stroke="#2A211B" strokeWidth={3} />
			) : (
				<>
					<circle cx={hx} cy={hy - 18} r={70} fill="url(#pendar)" />
					<ellipse cx={hx} cy={hy - 18} rx={34} ry={30} fill="url(#emas)" stroke="#2A211B" strokeWidth={3} />
				</>
			)}
		</svg>
	);
};


/** Satu set + tokohnya; tiap tokoh dihitung animasinya lewat useAnim (hook harus dipanggil per tokoh). */
const SetHidup: React.FC<{s: Shot; info: InfoSet; durasi: number; mulaiFrame: number}> = ({s, info, durasi, mulaiFrame}) => {
	const daftar = s.diSet ?? [];
	// jumlah tokoh per shot tetap, jadi urutan hook stabil
	const anim = daftar.map((t) => useAnim(t, durasi, mulaiFrame)); // eslint-disable-line react-hooks/rules-of-hooks
	const tokoh: TokohDiSet[] = daftar.map((t, i) => ({
		nama: t.nama,
		ekspresi: anim[i].ekspresi,
		kata: anim[i].kata,
		lenganKiri: anim[i].kiri,
		lenganKanan: anim[i].kanan,
		cermin: t.balik,
		skala: anim[i].skala,
		tambahan: t.pegang ? (_p: PosisiTokoh) => <BendaDiTangan sudut={anim[i].kanan} benda={t.pegang!} cermin={t.balik} /> : undefined,
	}));
	return <SetDunia folder={FOLDER_SET} nama={s.set} info={info} tokoh={tokoh} adaDepan={ADA_DEPAN.has(s.set)} cermin={s.cermin} />;
};

const TokohManual: React.FC<{t: Manual; durasi: number; mulaiFrame: number}> = ({t, durasi, mulaiFrame}) => {
	const a = useAnim(t, durasi, mulaiFrame);
	const lebar = t.tinggi * 0.625;
	return (
		<div style={{position: 'absolute', left: t.x - lebar / 2, top: t.y - t.tinggi, width: lebar, height: t.tinggi, filter: WARNA_HANGAT,
			transform: a.skala !== 1 ? `scale(${a.skala})` : undefined, transformOrigin: '50% 95%'}}>
			<Tokoh nama={a.nama as never} ekspresi={a.ekspresi} kata={a.kata} lenganKiri={a.kiri} lenganKanan={a.kanan} cermin={t.balik}
				style={{left: 0, top: 0, width: '100%'}} />
			{t.pegang ? <BendaDiTangan sudut={a.kanan} benda={t.pegang} cermin={t.balik} /> : null}
		</div>
	);
};

/** Muat <set>.json dari public (posisi tokoh hasil proyeksi kamera Blender). */
const useInfoSet = (nama: string): InfoSet | null => {
	const [info, setInfo] = useState<InfoSet | null>(null);
	const [handle] = useState(() => delayRender(`set ${nama}`));
	useEffect(() => {
		fetch(staticFile(`sets/${FOLDER_SET}/${nama}.json`))
			.then((r) => r.json())
			.then((d) => {
				setInfo(d);
				continueRender(handle);
			});
	}, [nama, handle]);
	return info;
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


const ShotView: React.FC<{id: string; durasi: number; mulaiFrame: number}> = ({id, durasi, mulaiFrame}) => {
	const s = SHOT[id];
	const kam = useKamera(s.gerak, durasi);
	const info = useInfoSet(s.set);
	const manualBelakang = s.manual?.filter((t) => (t.k ?? 1.25) < 1.5) ?? [];
	const manualDepan = s.manual?.filter((t) => (t.k ?? 1.25) >= 1.5) ?? [];
	if (!info) return null;
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
			<Lapis kam={kam} k={1} blur={s.blur}>
				<SetHidup s={s} info={info} durasi={durasi} mulaiFrame={mulaiFrame} />
			</Lapis>
			{manualBelakang.map((t, i) => (
				<Lapis key={i} kam={kam} k={t.k ?? 1.25} blur={t.blur}>
					<TokohManual t={t} durasi={durasi} mulaiFrame={mulaiFrame} />
				</Lapis>
			))}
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
			{manualDepan.map((t, i) => (
				<Lapis key={`d${i}`} kam={kam} k={t.k ?? 1.6} blur={t.blur}>
					<TokohManual t={t} durasi={durasi} mulaiFrame={mulaiFrame} />
				</Lapis>
			))}
		</AbsoluteFill>
	);
};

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
				const amb = AMBIENT[SHOT[s.id].set.split('-')[0]];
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
