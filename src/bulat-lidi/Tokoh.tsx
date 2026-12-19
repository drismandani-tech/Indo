// Rig tokoh karakter-v4 (gaya Bulat Lidi). Desain tidak diubah: lapisan disusun sesuai rig.json,
// wajah DIGANTI di tempatnya (bukan ditempel di atas), lengan & kepala diputar di titik putar rig.
import React from 'react';
import {random, useCurrentFrame, useVideoConfig} from 'remotion';
import {DATA_KARAKTER} from './data-karakter';

export type NamaTokoh = keyof typeof DATA_KARAKTER.tokoh;
export type NamaFiguran = keyof typeof DATA_KARAKTER.figuran;

/** Rentang waktu bicara (ms) dan jumlah suku kata per kata, dari timestamp whisper. */
export type KataBicara = {startMs: number; endMs: number; teks: string};

type Data = {
	defs: string;
	grup: Record<string, string>;
	attr: Record<string, Record<string, string>>;
	lapisan: readonly string[];
	titik_putar?: Record<string, readonly number[]>;
	wajah?: Record<string, {defs: string; grup: Record<string, string>; attr: Record<string, Record<string, string>>}>;
};

const sukuKata = (teks: string) => Math.max(1, (teks.toLowerCase().match(/[aiueo]+/g) ?? []).length);

/** Apakah mulut terbuka pada waktu t (ms): tiap suku kata dibagi dua, separuh awal = 'bicara'. */
export const mulutTerbuka = (kata: readonly KataBicara[], tMs: number) => {
	for (const k of kata) {
		if (tMs < k.startMs || tMs >= k.endMs) continue;
		const n = sukuKata(k.teks);
		const p = ((tMs - k.startMs) / (k.endMs - k.startMs)) * n;
		return p - Math.floor(p) < 0.55;
	}
	return false;
};

/** Kedip 3 frame setiap 3-5 detik (acak tapi tetap sama tiap render). */
export const sedangKedip = (frame: number, fps: number, seed: string) => {
	let t = Math.round(random(seed) * 2 * fps);
	let i = 0;
	while (t <= frame) {
		if (frame < t + 3) return true;
		t += Math.round((3 + random(`${seed}-${i++}`) * 2) * fps);
	}
	return false;
};

const G: React.FC<{html: string; transform?: string}> = ({html, transform}) => (
	<g transform={transform} dangerouslySetInnerHTML={{__html: html}} />
);

export type TokohProps = {
	nama: NamaTokoh | NamaFiguran;
	figuran?: boolean;
	/** Ekspresi dasar saat ini (sudah termasuk perubahan di kata kunci). */
	ekspresi?: string;
	/** Kata yang diucapkan tokoh ini (waktu absolut video, ms). */
	bicara?: readonly KataBicara[];
	/** Sudut lengan dalam derajat (positif = ke luar/atas). */
	lenganKiri?: number;
	lenganKanan?: number;
	/** Kepala miring (derajat). */
	kepala?: number;
	/** Posisi kaki (tengah bawah), px di kanvas 1080x1920. */
	x: number;
	y: number;
	/** Tinggi tokoh di layar (px) — ukuran viewBox 640. */
	tinggi: number;
	balik?: boolean;
	/** Jalan: badan memantul 6 px per langkah dan miring ±2°. */
	jalan?: boolean;
	seed?: string;
	opacity?: number;
	skala?: number;
	style?: React.CSSProperties;
};

export const Tokoh: React.FC<TokohProps> = ({
	nama,
	figuran,
	ekspresi,
	bicara = [],
	lenganKiri = 0,
	lenganKanan = 0,
	kepala = 0,
	x,
	y,
	tinggi,
	balik,
	jalan,
	seed,
	opacity = 1,
	skala = 1,
	style,
}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const d = (figuran ? DATA_KARAKTER.figuran[nama as NamaFiguran] : DATA_KARAKTER.tokoh[nama as NamaTokoh]) as unknown as Data;
	const oyen = nama === 'si-oyen';
	const s = seed ?? String(nama);
	const tMs = (frame / fps) * 1000;

	// Wajah: kedip > bicara > ekspresi dasar.
	let wajah = ekspresi ?? (oyen ? 'senang' : 'senyum');
	if (d.wajah) {
		// Wajah 'bicara' bermulut senyum; untuk ekspresi sedih/serius mulut tetap ekspresi dasar supaya nadanya pas.
		const mulutTetap = ['sedih', 'serius'].includes(wajah);
		if (!mulutTetap && mulutTerbuka(bicara, tMs)) wajah = 'bicara';
		else if (sedangKedip(frame, fps, s)) wajah = 'kedip';
		if (!d.wajah[wajah]) wajah = oyen ? 'senang' : 'senyum';
	}
	const fw = d.wajah?.[wajah];

	// Napas: naik-turun ±1,5% tinggi badan, siklus 2 detik. Jalan: pantul 6 px per langkah + miring ±2°.
	const napas = Math.sin((frame / fps) * Math.PI + random(s) * 6) * 0.0075;
	const langkah = (frame / fps) * 2.4 * Math.PI; // ±2,4 langkah per detik
	const pantul = jalan ? -Math.abs(Math.sin(langkah)) * 6 : 0;
	const miring = jalan ? Math.sin(langkah) * 2 : 0;

	// Figuran tidak punya titik_putar di rig.json: pakai bahu yang sama (viewBox semua tokoh sama).
	const tp = d.titik_putar ?? {'lengan-kiri': [146, 372], 'lengan-kanan': [254, 372], kepala: [200, 326]};
	const putar = (bagian: string, sudut: number) => {
		const p = tp[bagian];
		if (!p || !sudut) return undefined;
		return `rotate(${sudut} ${p[0]} ${p[1]})`;
	};
	const ambil = (id: string) => {
		const dariWajah = fw && fw.grup[id] !== undefined;
		const html = dariWajah ? fw.grup[id] : d.grup[id];
		const attr = (dariWajah ? fw.attr[id] : d.attr[id]) ?? {};
		return {html: html ?? '', wadah: attr.wadah, transform: attr.transform};
	};
	const lapisan = (id: string) => {
		const g = ambil(id);
		const isi = (
			<g transform={g.wadah}>
				<G html={g.html} transform={g.transform} />
			</g>
		);
		return isi;
	};

	const urutan = d.lapisan;
	const kepalaIds = urutan.filter((l) => ['kepala', 'wajah', 'topi', 'aksesori'].includes(l) && !(oyen && l === 'aksesori'));
	const lebar = (tinggi * 400) / 640;
	// Lengan kiri layar (x 146) berputar searah jarum jam = ke luar; lengan kanan layar sebaliknya.
	const sudutKiri = lenganKiri;
	return (
		<div
			style={{
				position: 'absolute',
				left: x - lebar / 2,
				top: y - tinggi + pantul,
				width: lebar,
				height: tinggi,
				opacity,
				transformOrigin: '50% 100%',
				transform: `scale(${(balik ? -1 : 1) * skala}, ${skala * (1 + napas)}) rotate(${miring}deg)`,
				...style,
			}}
		>
			<svg viewBox="0 0 400 640" width="100%" height="100%" style={{overflow: 'visible'}}>
				<defs dangerouslySetInnerHTML={{__html: d.defs + (fw?.defs ?? '')}} />
				<ellipse cx={200} cy={628} rx={88} ry={11} fill="#2A211B" opacity={0.18} />
				{urutan.map((l) => {
					if (kepalaIds.includes(l)) {
						if (l !== kepalaIds[0]) return null;
						return (
							<g key="kepala" transform={putar('kepala', kepala)}>
								{kepalaIds.map((k) => (
									<React.Fragment key={k}>{lapisan(k)}</React.Fragment>
								))}
							</g>
						);
					}
					if (l === 'lengan-kiri') return <g key={l} transform={putar(l, sudutKiri)}>{lapisan(l)}</g>;
					if (l === 'lengan-kanan') return <g key={l} transform={putar(l, -lenganKanan)}>{lapisan(l)}</g>;
					if (oyen && l === 'ekor') {
						const goyang = Math.sin((frame / fps) * Math.PI * 1.5 + random(s) * 3) * 8;
						return <g key={l} transform={putar('ekor', goyang)}>{lapisan(l)}</g>;
					}
					return <React.Fragment key={l}>{lapisan(l)}</React.Fragment>;
				})}
			</svg>
		</div>
	);
};
