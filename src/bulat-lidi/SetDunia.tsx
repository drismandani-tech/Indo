// Set 3D hasil render Blender (public/sets/<folder>/<nama>.png) + tokoh v5 yang berdiri di dalamnya.
// Posisi & ukuran tokoh diambil dari <nama>.json (proyeksi kamera Blender), jadi ukurannya sesuai perspektif
// dan telapak kakinya tepat di tanah. Bayangan tokoh sudah dirender di set (kartu siluet di Blender).
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Tokoh, Kata} from '../Tokoh';

export type PosisiTokoh = {nama: string; left: number; top: number; lebar: number; tinggi: number; jarak: number};
export type InfoSet = {lebar: number; tinggi: number; tokoh: PosisiTokoh[]};

export type TokohDiSet = {
	/** nama di JSON set; figuran ganda memakai akhiran #n (mis. figuran-pemuda#2) */
	nama: string;
	ekspresi: string;
	kata?: Kata[];
	lenganKiri?: number;
	lenganKanan?: number;
	cermin?: boolean;
	skala?: number;
	/** benda tambahan (mis. di tangan); koordinat dalam kotak tokoh 400x640 */
	tambahan?: (p: PosisiTokoh) => React.ReactNode;
};

// warna hangat 6% supaya tokoh menyatu dengan cahaya matahari set
export const WARNA_HANGAT = 'sepia(0.06) saturate(1.05) brightness(0.99)';

export const namaRig = (nama: string) => nama.split('#')[0];

export const SetDunia: React.FC<{
	folder: string;
	nama: string;
	info: InfoSet;
	tokoh: TokohDiSet[];
	adaDepan?: boolean;
	/** cerminkan set + tokoh (variasi sudut) */
	cermin?: boolean;
}> = ({folder, nama, info, tokoh, adaDepan = true, cermin = false}) => {
	// render set 120% (1296x2304); komposisi menampilkan bagian tengah 1080x1920
	const dx = (info.lebar - 1080) / 2;
	const dy = (info.tinggi - 1920) / 2;
	const cari = (n: string) => {
		const p = info.tokoh.find((q) => q.nama === n);
		if (!p) throw new Error(`Tokoh ${n} tidak ada di set ${nama}`);
		return p;
	};
	const urut = [...tokoh].sort((a, b) => cari(b.nama).jarak - cari(a.nama).jarak);
	return (
		<AbsoluteFill style={{overflow: 'hidden', transform: cermin ? 'scaleX(-1)' : undefined}}>
			<AbsoluteFill style={{left: -dx, top: -dy, width: info.lebar, height: info.tinggi}}>
				<Img src={staticFile(`sets/${folder}/${nama}.png`)} style={{width: info.lebar, height: info.tinggi}} />
				{urut.map((t) => {
					const p = cari(t.nama);
					const sk = t.skala ?? 1;
					return (
						<div key={t.nama} style={{position: 'absolute', inset: 0, filter: WARNA_HANGAT,
							transform: sk !== 1 ? `scale(${sk})` : undefined,
							transformOrigin: `${p.left + p.lebar / 2}px ${p.top + p.tinggi * 0.95}px`}}>
							<Tokoh nama={namaRig(t.nama) as never} ekspresi={t.ekspresi} kata={t.kata} lenganKiri={t.lenganKiri}
								lenganKanan={t.lenganKanan} cermin={t.cermin}
								style={{left: p.left, top: p.top, width: p.lebar}} />
							{t.tambahan ? (
								<div style={{position: 'absolute', left: p.left, top: p.top, width: p.lebar, height: p.lebar * 1.6}}>{t.tambahan(p)}</div>
							) : null}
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
