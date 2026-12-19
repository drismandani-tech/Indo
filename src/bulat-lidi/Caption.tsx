// Caption Bulat Lidi: satu kata per layar, tepat waktu kata, Plus Jakarta Sans ExtraBold 64 px,
// putih bergaris hitam 10 px, tengah horizontal di 56-60% tinggi layar, pop 1,15 → 1,00 dalam 4 frame.
import React from 'react';
import {interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';

loadFont({family: 'PlusJakarta', url: staticFile('fonts/PlusJakartaSans.ttf'), weight: '800'});

export type KataCaption = {teks: string; startMs: number; endMs: number};

export const Caption: React.FC<{kata: readonly KataCaption[]; y?: number; sembunyi?: (tMs: number) => boolean}> = ({kata, y = 0.58, sembunyi}) => {
	const frame = useCurrentFrame();
	const {fps, height} = useVideoConfig();
	const t = (frame / fps) * 1000;
	let aktif = -1;
	for (let i = 0; i < kata.length; i++) {
		const akhir = i + 1 < kata.length ? Math.min(kata[i + 1].startMs, kata[i].endMs + 350) : kata[i].endMs + 400;
		if (t >= kata[i].startMs && t < akhir) aktif = i;
	}
	if (aktif < 0 || sembunyi?.(t)) return null;
	const k = kata[aktif];
	const f0 = Math.round((k.startMs / 1000) * fps);
	const s = interpolate(frame - f0, [0, 4], [1.15, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: height * y, display: 'flex', justifyContent: 'center', transform: `translateY(-50%) scale(${s})`}}>
			<span
				style={{
					fontFamily: 'PlusJakarta',
					fontWeight: 800,
					fontSize: 64,
					color: '#FFFFFF',
					WebkitTextStroke: '10px #000000',
					paintOrder: 'stroke fill',
					whiteSpace: 'nowrap',
					lineHeight: 1.1,
				}}
			>
				{k.teks}
			</span>
		</div>
	);
};
