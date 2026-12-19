// Set 3D hasil render Blender (public/sets/<folder>/<nama>.png) + tokoh v5 yang berdiri di dalamnya.
// Posisi & ukuran tokoh diambil dari <nama>.json (proyeksi kamera Blender), jadi ukurannya sesuai perspektif
// dan telapak kakinya tepat di tanah. Bayangan tokoh sudah dirender di set (kartu siluet di Blender).
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Tokoh, Kata} from '../Tokoh';

export type PosisiTokoh = {nama: string; left: number; top: number; lebar: number; tinggi: number; jarak: number};
export type InfoSet = {lebar: number; tinggi: number; tokoh: PosisiTokoh[]};

type TokohDiSet = {
	nama: string;
	ekspresi: string;
	kata?: Kata[];
	lenganKiri?: number;
	lenganKanan?: number;
	cermin?: boolean;
};

// warna hangat 6% supaya tokoh menyatu dengan cahaya matahari set
export const WARNA_HANGAT = 'sepia(0.06) saturate(1.05) brightness(0.99)';

export const SetDunia: React.FC<{
	folder: string;
	nama: string;
	info: InfoSet;
	tokoh: TokohDiSet[];
	adaDepan?: boolean;
}> = ({folder, nama, info, tokoh, adaDepan = true}) => {
	// render set 120% (1296x2304); komposisi menampilkan bagian tengah 1080x1920
	const dx = (info.lebar - 1080) / 2;
	const dy = (info.tinggi - 1920) / 2;
	const urut = [...tokoh].sort((a, b) => {
		const pa = info.tokoh.find((p) => p.nama === a.nama)!;
		const pb = info.tokoh.find((p) => p.nama === b.nama)!;
		return pb.jarak - pa.jarak;
	});
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<AbsoluteFill style={{left: -dx, top: -dy, width: info.lebar, height: info.tinggi}}>
				<Img src={staticFile(`sets/${folder}/${nama}.png`)} style={{width: info.lebar, height: info.tinggi}} />
				{urut.map((t) => {
					const p = info.tokoh.find((q) => q.nama === t.nama)!;
					return (
						<div key={t.nama} style={{position: 'absolute', inset: 0, filter: WARNA_HANGAT}}>
							<Tokoh nama={t.nama as never} ekspresi={t.ekspresi} kata={t.kata} lenganKiri={t.lenganKiri}
								lenganKanan={t.lenganKanan} cermin={t.cermin}
								style={{left: p.left, top: p.top, width: p.lebar}} />
						</div>
					);
				})}
				{adaDepan ? (
					<Img src={staticFile(`sets/${folder}/${nama}-depan.png`)} style={{position: 'absolute', inset: 0, width: info.lebar, height: info.tinggi}} />
				) : null}
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
