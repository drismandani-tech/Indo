import React, {useMemo} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {waktu, Kata} from './waktu';

// Caption 2-4 kata per potongan, tinggi 62-70% layar, kata kunci kuning.

const KUNCI = new Set(
	[
		'80', 'km', 'kilometer', 'sandal', 'banten', 'baduy', 'dalam', 'luar', 'kendaraan', 'seba', 'serang', 'rangkasbitung',
		'pikukuh', 'leluhur', 'sederhana', 'alam', 'dipotong', 'disambung', 'diubah-ubah', 'dilanggar', 'dikeluarkan', 'jarang',
		'madu', '135', 'mitos', 'unpad', 'upi', 'antara', 'tirto', 'deskripsi', 'ojek', 'komentar', 'nggak', '500',
	],
);

// Angka yang diucapkan dengan huruf ditampilkan sebagai angka.
const ANGKA: [string[], string][] = [
	[['seratus', 'tiga', 'puluh', 'lima'], '135'],
	[['delapan', 'puluh'], '80'],
	[['lima', 'ratus'], '500'],
];

const bersih = (s: string) => s.toLowerCase().replace(/[^a-z0-9-]/g, '');

type Potongan = {kata: {teks: string; kunci: boolean}[]; mulai: number; selesai: number};

const susunPotongan = (kata: Kata[]): Potongan[] => {
	// 1) gabungkan angka
	const k2: Kata[] = [];
	for (let i = 0; i < kata.length; i++) {
		let cocok = false;
		for (const [pola, angka] of ANGKA) {
			const seg = kata.slice(i, i + pola.length);
			if (seg.length === pola.length && seg.every((w, j) => bersih(w.text) === pola[j]) && seg.every((w) => w.baris === kata[i].baris)) {
				const akhir = seg[seg.length - 1].text.match(/[.,!?]$/)?.[0] ?? '';
				k2.push({...kata[i], text: ' ' + angka + akhir, endMs: seg[seg.length - 1].endMs});
				i += pola.length - 1;
				cocok = true;
				break;
			}
		}
		if (!cocok) k2.push(kata[i]);
	}
	// 2) potong 2-4 kata, putus di tanda baca / ganti baris
	const hasil: Potongan[] = [];
	let cur: Kata[] = [];
	const tutup = () => {
		if (!cur.length) return;
		hasil.push({
			kata: cur.map((w) => ({teks: w.text.trim().replace(/[.,]$/, ''), kunci: KUNCI.has(bersih(w.text))})),
			mulai: cur[0].startMs,
			selesai: cur[cur.length - 1].endMs,
		});
		cur = [];
	};
	k2.forEach((w, i) => {
		const next = k2[i + 1];
		cur.push(w);
		const tandaBaca = /[.,!?]$/.test(w.text.trim());
		const gantiBaris = !next || next.baris !== w.baris;
		const sisaBaris = k2.slice(i + 1).filter((x) => x.baris === w.baris).length;
		if (gantiBaris) return tutup();
		if (sisaBaris === 1 && cur.length < 4) return; // jangan sisakan 1 kata sendirian
		if (cur.length >= 4 || (tandaBaca && cur.length >= 2) || (cur.length >= 3 && sisaBaris <= 2)) tutup();
	});
	tutup();
	// tahan tiap potongan sampai potongan berikut mulai (maks 0,4 dtk setelah selesai)
	return hasil.map((p, i) => ({...p, selesai: Math.min(hasil[i + 1]?.mulai ?? p.selesai + 400, p.selesai + 400)}));
};

export const Caption: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const potongan = useMemo(() => susunPotongan(waktu.kata), []);
	const ms = (frame / fps) * 1000;
	const p = potongan.find((x) => ms >= x.mulai && ms < x.selesai);
	if (!p) return null;
	const umur = (ms - p.mulai) / 1000;
	const pop = Math.min(1, 0.85 + umur * 1.5);
	return (
		<div
			style={{
				position: 'absolute',
				left: 86,
				width: 800, // x 8%-82% (86..886 px)
				top: 1190, // 62%
				height: 154, // sampai 70%
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
				flexWrap: 'wrap',
				gap: '0 22px',
				scale: String(pop),
			}}
		>
			{p.kata.map((k, i) => (
				<span
					key={i}
					style={{
						fontFamily: 'Baloo2',
						fontWeight: 800,
						fontSize: 92,
						lineHeight: 1.05,
						color: k.kunci ? '#FFD23F' : '#FFFFFF',
						WebkitTextStroke: '14px #2A211B',
						paintOrder: 'stroke fill',
						textShadow: '0 8px 0 rgba(0,0,0,0.35)',
						textTransform: 'uppercase',
					}}
				>
					{k.teks}
				</span>
			))}
		</div>
	);
};
