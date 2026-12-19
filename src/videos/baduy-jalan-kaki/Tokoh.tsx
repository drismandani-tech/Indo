import React, {createContext, useContext} from 'react';
import {Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import rig from '../../../public/karakter-v2/rig.json';
import mata from './mata.json';
import {waktu} from './waktu';

// Frame absolut awal shot, supaya tokoh tahu kapan dia sedang bicara.
export const AwalShot = createContext(0);

export type NamaTokoh = 'kang-ulik' | 'mbah-ratmi' | 'mbak-tika' | 'pak-kades-darto' | 'si-oyen';

const NAMA_DI_NASKAH: Record<string, NamaTokoh> = {
	'KANG ULIK': 'kang-ulik',
	'MBAH RATMI': 'mbah-ratmi',
	'MBAK TIKA': 'mbak-tika',
};

const KULIT: Record<string, string> = {
	'kang-ulik': '#C98B5E',
	'mbah-ratmi': '#B57E57',
	'mbak-tika': '#D29A6C',
	'pak-kades-darto': '#A9714B',
};

type Rig = {
	viewBox: string;
	urutan_lapisan: string[];
	titik_putar: Record<string, {x: string; y: string}>;
};

/** Apakah tokoh ini sedang mengucapkan sebuah kata pada detik t? */
export const sedangBicara = (nama: NamaTokoh, t: number) => {
	const ms = t * 1000;
	for (const k of waktu.kata) {
		if (ms >= k.startMs && ms <= k.endMs + 60) {
			const b = waktu.baris[k.baris - 1];
			return NAMA_DI_NASKAH[b.tokoh] === nama;
		}
	}
	return false;
};

const Lapisan: React.FC<{src: string; style?: React.CSSProperties}> = ({src, style}) => (
	<Img src={staticFile(src)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', ...style}} />
);

export type TokohProps = {
	nama: NamaTokoh;
	wajah: string;
	/** posisi kaki (tengah bawah) dalam px kanvas 1080x1920 */
	x: number;
	y: number;
	/** tinggi gambar dalam px */
	tinggi: number;
	lengan?: 'tunjuk' | 'santai';
	/** sudut tambahan lengan kanan (derajat), misalnya untuk menunjuk/menggaruk */
	lenganKanan?: number;
	lenganKiri?: number;
	balik?: boolean;
	/** muncul dengan lompatan kecil di awal shot */
	masuk?: boolean;
	angguk?: boolean;
	diam?: boolean;
};

export const Tokoh: React.FC<TokohProps> = ({
	nama,
	wajah,
	x,
	y,
	tinggi,
	lengan = 'santai',
	lenganKanan = 0,
	lenganKiri = 0,
	balik = false,
	masuk = false,
	angguk = false,
	diam = false,
}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const awal = useContext(AwalShot);
	const t = (awal + frame) / fps;
	const r = (rig as Record<string, Rig>)[nama];
	const [, , vw, vh] = r.viewBox.split(' ').map(Number);
	const lebar = (tinggi * vw) / vh;
	const bicara = !diam && nama !== 'si-oyen' && frame > 6 && sedangBicara(nama, t);

	// Ekspresi: saat bicara, tukar senyum dan ketawa bergantian (mulut bergerak).
	const wajahAktif = bicara ? (Math.floor(frame / 4) % 2 === 0 ? 'ketawa' : 'senyum') : wajah;

	// Kedip tiap ~3,3 detik selama 4 frame (geser per tokoh supaya tidak serempak).
	const geserKedip = nama.length * 7;
	const kedip = !bicara && (frame + geserKedip) % 100 < 4;

	// Gerak dasar: napas, ayunan lengan, anggukan.
	const napas = Math.sin(frame / 14) * 0.6;
	const ayunGestur = bicara ? Math.sin(frame / 5) * 6 : Math.sin(frame / 20) * 2.5;
	const anggukSudut = angguk ? Math.max(0, Math.sin(frame / 7)) * 5 : bicara ? Math.sin(frame / 6) * 1.6 : 0;
	const lompat = masuk ? Math.max(0, 1 - frame / 10) : 0;
	const naik = masuk ? -Math.abs(Math.sin(Math.min(frame, 12) / 12 * Math.PI)) * 40 : 0;

	const asal = (bagian: string) => {
		const tp = r.titik_putar[bagian] ?? r.titik_putar[bagian.replace(/-(tunjuk|santai)$/, '')];
		return tp ? `${tp.x} ${tp.y}` : '50% 50%';
	};

	const lapisan = r.urutan_lapisan.flatMap((l) => {
		if (l.includes('|')) return [`lengan-kanan-${lengan}`];
		return [l];
	});

	const kepalaAsal = asal('kepala');
	const mataTokoh = (mata as Record<string, Record<string, number[][]>>)[nama]?.[wajahAktif] ?? [];

	return (
		<div
			style={{
				position: 'absolute',
				left: x - lebar / 2,
				top: y - tinggi + naik,
				width: lebar,
				height: tinggi,
				scale: `${balik ? -1 : 1} ${1 + napas * 0.004 - lompat * 0.06}`,
				transformOrigin: '50% 100%',
			}}
		>
			{lapisan.map((l) => {
				if (l === 'wajah-*') {
					return (
						<div key={l} style={{position: 'absolute', inset: 0, transformOrigin: kepalaAsal, rotate: `${anggukSudut}deg`}}>
							<Lapisan src={`karakter-v2/${nama}/wajah-${wajahAktif}.svg`} />
							{kedip && mataTokoh.length === 2 ? (
								<svg viewBox={r.viewBox} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
									{mataTokoh.map(([cx, cy, rx, ry]) => (
										<g key={cx}>
											<ellipse cx={cx} cy={cy} rx={rx + 2.5} ry={ry + 2.5} fill={KULIT[nama]} />
											<path d={`M${cx - rx} ${cy + 2} Q${cx} ${cy + ry * 0.5} ${cx + rx} ${cy + 2}`} stroke="#2A211B" strokeWidth={4} fill="none" strokeLinecap="round" />
										</g>
									))}
								</svg>
							) : null}
						</div>
					);
				}
				let sudut = 0;
				if (l === 'kepala') sudut = anggukSudut;
				else if (l.startsWith('lengan-kanan')) sudut = lenganKanan + ayunGestur;
				else if (l === 'lengan-kiri') sudut = lenganKiri - ayunGestur * 0.6;
				else if (l === 'ekor') sudut = Math.sin(frame / 6) * 10;
				return (
					<Lapisan
						key={l}
						src={`karakter-v2/${nama}/${l}.svg`}
						style={{transformOrigin: asal(l), rotate: `${sudut}deg`}}
					/>
				);
			})}
		</div>
	);
};

/** Figuran Baduy (buatan generator, lihat scripts/baduy/figuran_baduy.py) yang berjalan. */
export const FiguranJalan: React.FC<{
	jenis: string; // contoh 'baduy-dalam-1', 'baduy-dalam-madu', 'baduy-luar'
	x: number;
	y: number;
	tinggi: number;
	jalan?: boolean;
	balik?: boolean;
	fase?: number;
}> = ({jenis, x, y, tinggi, jalan = true, balik = false, fase = 0}) => {
	const frame = useCurrentFrame();
	const lebar = (tinggi * 400) / 640;
	const langkah = Math.floor((frame + fase) / 8) % 2 === 0 ? 'a' : 'b';
	// Saat berdiri, jenis = nama file lengkap tanpa .svg (mis. 'baduy-luar-madu').
	const src = jalan ? `baduy/figuran/${jenis}-${langkah}.svg` : `baduy/figuran/${jenis}.svg`;
	const ayun = jalan ? -Math.abs(Math.sin(((frame + fase) / 8) * Math.PI)) * 6 : 0;
	return (
		<Img
			src={staticFile(src)}
			style={{position: 'absolute', left: x - lebar / 2, top: y - tinggi + ayun, width: lebar, height: tinggi, scale: balik ? '-1 1' : undefined}}
		/>
	);
};
