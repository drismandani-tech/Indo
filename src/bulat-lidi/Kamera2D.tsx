// Kamera 2D di atas gambar set diam: push-in/geser pelan, parallax per lapisan, shake, whip pan.
import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

export type Gerak = {
	/** zoom awal → akhir (1 = pas layar) */
	zoom?: [number, number];
	/** geser horizontal awal → akhir, dalam % lebar layar */
	geser?: [number, number];
	/** geser vertikal awal → akhir, % tinggi */
	naik?: [number, number];
	/** shake 2-4 px selama 6 frame, mulai di frame ini (relatif shot) */
	shakeDi?: number[];
	/** whip pan masuk (5 frame) dari arah ini */
	whip?: 'kiri' | 'kanan';
};

export const useKamera = (gerak: Gerak, durasi: number) => {
	const f = useCurrentFrame();
	const {width, height} = useVideoConfig();
	const p = interpolate(f, [0, Math.max(1, durasi - 1)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin)});
	const [z0, z1] = gerak.zoom ?? [1, 1.05];
	const [g0, g1] = gerak.geser ?? [0, 0];
	const [n0, n1] = gerak.naik ?? [0, 0];
	let sx = 0;
	let sy = 0;
	for (const s of gerak.shakeDi ?? []) {
		if (f >= s && f < s + 6) {
			const k = 1 - (f - s) / 6;
			sx += (random(`sx${f}`) * 2 - 1) * 4 * k;
			sy += (random(`sy${f}`) * 2 - 1) * 4 * k;
		}
	}
	let whipX = 0;
	let blur = 0;
	if (gerak.whip && f < 5) {
		const t = interpolate(f, [0, 5], [1, 0], {easing: Easing.out(Easing.cubic)});
		whipX = (gerak.whip === 'kanan' ? 1 : -1) * t * width * 0.9;
		blur = t * 24;
	}
	return {
		zoom: z0 + (z1 - z0) * p,
		geserPx: ((g0 + (g1 - g0) * p) / 100) * width,
		naikPx: ((n0 + (n1 - n0) * p) / 100) * height,
		sx,
		sy,
		whipX,
		blur,
	};
};

export type InfoKamera = ReturnType<typeof useKamera>;

/** Satu lapisan dengan faktor parallax k (latar 1, tokoh ~1.25, latar depan ~1.7). */
export const Lapis: React.FC<{kam: InfoKamera; k: number; children: React.ReactNode; blur?: number; style?: React.CSSProperties}> = ({kam, k, children, blur = 0, style}) => {
	const z = 1 + (kam.zoom - 1) * k;
	const tx = kam.geserPx * k + kam.sx + kam.whipX * k;
	const ty = kam.naikPx * k + kam.sy;
	const b = blur + kam.blur;
	return (
		<AbsoluteFill style={{transform: `translate(${tx}px, ${ty}px) scale(${z})`, transformOrigin: '50% 55%', filter: b > 0.2 ? `blur(${b}px)` : undefined, ...style}}>
			{children}
		</AbsoluteFill>
	);
};

/** Gambar set 3D diam (dirender 1,2× layar), ditaruh di tengah. */
export const GambarSet: React.FC<{folder: string; sudut: string; cermin?: boolean}> = ({folder, sudut, cermin}) => (
	<Img
		src={staticFile(`sets/${folder}/${sudut}.png`)}
		style={{position: 'absolute', width: '120%', height: '120%', left: '-10%', top: '-10%', objectFit: 'cover', transform: cermin ? 'scaleX(-1)' : undefined}}
	/>
);
