import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import peta from './peta-indonesia.json';
import {O} from './Latar';

// Peta Indonesia dari Natural Earth 1:50m (domain publik), titik = Kanekes, Lebak, Banten.
export const PetaIndonesia: React.FC = () => {
	const frame = useCurrentFrame();
	const [bx, by] = peta.banten as [number, number];
	// Zoom dari seluruh Indonesia ke Pulau Jawa bagian barat.
	const z = interpolate(frame, [8, 34], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
	const skala = 1 + z * 1.6;
	// titik Banten bergerak dari posisinya di peta penuh ke tengah layar
	const px = 40 + bx + (540 - 40 - bx) * z;
	const py = 560 + by + (780 - 560 - by) * z;
	const denyut = (frame % 30) / 30;
	return (
		<svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
			<rect width={1080} height={1920} fill="#9FD3E3" />
			{Array.from({length: 12}).map((_, i) => (
				<path key={i} d={`M${(i % 4) * 300 + 40} ${300 + Math.floor(i / 4) * 520} q20 -14 40 0 t40 0`} stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={5} fill="none" strokeLinecap="round" />
			))}
			<g transform={`translate(${px} ${py}) scale(${skala}) translate(${-bx} ${-by})`}>
				<path d={peta.tetangga} fill="#E6DCC4" stroke={O} strokeWidth={2.2 / skala} strokeLinejoin="round" />
				<path d={peta.indonesia} fill="#F2C46B" stroke={O} strokeWidth={2.6 / skala} strokeLinejoin="round" />
				<circle cx={bx} cy={by} r={(10 + denyut * 26) / skala} fill="#E03A2F" opacity={1 - denyut} />
				<circle cx={bx} cy={by} r={9 / skala} fill="#E03A2F" stroke={O} strokeWidth={3 / skala} />
			</g>
		</svg>
	);
};
