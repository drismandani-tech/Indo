import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {O} from './Latar';

// Ikon vektor buatan sendiri, tanpa merek/logo.

const SW = 7;

/** Muncul dengan efek "pop" mulai frame `mulai`. */
export const Pop: React.FC<{mulai?: number; x: number; y: number; children: React.ReactNode; s?: number}> = ({mulai = 0, x, y, children, s = 1}) => {
	const frame = useCurrentFrame();
	const k = interpolate(frame - mulai, [0, 8, 12], [0, 1.15, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.quad)});
	return (
		<g transform={`translate(${x} ${y}) scale(${k * s})`} opacity={frame >= mulai ? 1 : 0}>
			{children}
		</g>
	);
};

export const SvgPenuh: React.FC<{children: React.ReactNode}> = ({children}) => (
	<svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
		{children}
	</svg>
);

export const Motor: React.FC<{warna?: string}> = ({warna = '#D9573B'}) => (
	<g>
		<circle cx={-90} cy={50} r={48} fill="#3A3A3A" stroke={O} strokeWidth={SW} />
		<circle cx={90} cy={50} r={48} fill="#3A3A3A" stroke={O} strokeWidth={SW} />
		<circle cx={-90} cy={50} r={18} fill="#C0C4CA" />
		<circle cx={90} cy={50} r={18} fill="#C0C4CA" />
		<path d="M-120 10 Q-60 -40 20 -20 L80 -60 L110 -60 L100 0 L60 30 L-60 30 Z" fill={warna} stroke={O} strokeWidth={SW} strokeLinejoin="round" />
		<path d="M-70 -30 L20 -30 Q10 -55 -60 -50 Z" fill="#2A2A2A" stroke={O} strokeWidth={6} />
		<path d="M80 -60 L70 -100 L110 -104" stroke={O} strokeWidth={9} fill="none" strokeLinecap="round" />
	</g>
);

export const Mobil: React.FC = () => (
	<g>
		<path d="M-170 40 L-170 -20 Q-160 -40 -120 -45 L-80 -100 L80 -100 L130 -45 Q170 -40 175 -10 L175 40 Z" fill="#4F8FCF" stroke={O} strokeWidth={SW} strokeLinejoin="round" />
		<path d="M-65 -88 L-10 -88 L-10 -48 L-100 -48 Z M10 -88 L70 -88 L105 -48 L10 -48 Z" fill="#CFEAF5" stroke={O} strokeWidth={5} strokeLinejoin="round" />
		<circle cx={-100} cy={45} r={36} fill="#3A3A3A" stroke={O} strokeWidth={SW} />
		<circle cx={105} cy={45} r={36} fill="#3A3A3A" stroke={O} strokeWidth={SW} />
		<circle cx={-100} cy={45} r={13} fill="#C0C4CA" />
		<circle cx={105} cy={45} r={13} fill="#C0C4CA" />
	</g>
);

export const Kereta: React.FC = () => (
	<g>
		<rect x={-170} y={-110} width={340} height={160} rx={30} fill="#E8A33D" stroke={O} strokeWidth={SW} />
		{[-120, -40, 40, 120].map((wx) => (
			<rect key={wx} x={wx - 30} y={-80} width={60} height={55} rx={8} fill="#CFEAF5" stroke={O} strokeWidth={5} />
		))}
		<rect x={-170} y={0} width={340} height={20} fill="#C9473B" />
		<circle cx={-100} cy={60} r={22} fill="#3A3A3A" stroke={O} strokeWidth={6} />
		<circle cx={100} cy={60} r={22} fill="#3A3A3A" stroke={O} strokeWidth={6} />
		<path d="M-200 85 L200 85" stroke={O} strokeWidth={8} />
	</g>
);

/** Tanda silang merah yang tergambar. */
export const Silang: React.FC<{mulai: number; r?: number}> = ({mulai, r = 120}) => {
	const frame = useCurrentFrame();
	const p1 = interpolate(frame - mulai, [0, 6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const p2 = interpolate(frame - mulai, [5, 11], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const L = r * 2.83;
	return (
		<g>
			<path d={`M${-r} ${-r} L${r} ${r}`} stroke="#E03A2F" strokeWidth={26} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - p1)} />
			<path d={`M${r} ${-r} L${-r} ${r}`} stroke="#E03A2F" strokeWidth={26} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - p2)} />
		</g>
	);
};

export const Daun: React.FC = () => (
	<g>
		<path d="M0 80 Q-90 0 -10 -90 Q90 -40 0 80 Z" fill="#5DA45F" stroke={O} strokeWidth={SW} strokeLinejoin="round" />
		<path d="M0 80 Q-10 0 -10 -90" stroke={O} strokeWidth={5} fill="none" />
	</g>
);

export const Hati: React.FC = () => (
	<path d="M0 60 Q-90 0 -60 -50 Q-30 -80 0 -40 Q30 -80 60 -50 Q90 0 0 60 Z" fill="#E8836B" stroke={O} strokeWidth={SW} strokeLinejoin="round" />
);

/** Tali (untuk pepatah panjang/pendek). */
export const Tali: React.FC<{panjang: number}> = ({panjang}) => (
	<g>
		<path d={`M${-panjang / 2} 0 Q${-panjang / 4} -18 0 0 Q${panjang / 4} 18 ${panjang / 2} 0`} stroke={O} strokeWidth={30} fill="none" strokeLinecap="round" />
		<path d={`M${-panjang / 2} 0 Q${-panjang / 4} -18 0 0 Q${panjang / 4} 18 ${panjang / 2} 0`} stroke="#D9B26A" strokeWidth={18} fill="none" strokeLinecap="round" />
	</g>
);

export const Gunting: React.FC = () => (
	<g>
		<circle cx={-30} cy={50} r={24} fill="none" stroke={O} strokeWidth={14} />
		<circle cx={30} cy={50} r={24} fill="none" stroke={O} strokeWidth={14} />
		<circle cx={-30} cy={50} r={24} fill="none" stroke="#E03A2F" strokeWidth={7} />
		<circle cx={30} cy={50} r={24} fill="none" stroke="#E03A2F" strokeWidth={7} />
		<path d="M-18 30 L30 -70 M18 30 L-30 -70" stroke={O} strokeWidth={14} strokeLinecap="round" />
		<path d="M-18 30 L30 -70 M18 30 L-30 -70" stroke="#C0C4CA" strokeWidth={7} strokeLinecap="round" />
	</g>
);

export const Plus: React.FC = () => (
	<g>
		<path d="M0 -40 L0 40 M-40 0 L40 0" stroke={O} strokeWidth={26} strokeLinecap="round" />
		<path d="M0 -40 L0 40 M-40 0 L40 0" stroke="#3E8E6B" strokeWidth={14} strokeLinecap="round" />
	</g>
);

/** Angkutan pedesaan polos (tanpa logo). */
export const Angkutan: React.FC = () => (
	<g>
		<path d="M-220 60 L-220 -110 Q-220 -140 -190 -140 L150 -140 Q190 -140 205 -100 L230 -20 L230 60 Z" fill="#E9C44A" stroke={O} strokeWidth={SW} strokeLinejoin="round" />
		{[-180, -100, -20, 60].map((wx) => (
			<rect key={wx} x={wx} y={-120} width={65} height={60} rx={8} fill="#CFEAF5" stroke={O} strokeWidth={5} />
		))}
		<path d="M150 -120 L185 -120 L205 -60 L150 -60 Z" fill="#CFEAF5" stroke={O} strokeWidth={5} strokeLinejoin="round" />
		<rect x={-220} y={0} width={450} height={18} fill="#3E8E6B" />
		<circle cx={-140} cy={65} r={38} fill="#3A3A3A" stroke={O} strokeWidth={SW} />
		<circle cx={140} cy={65} r={38} fill="#3A3A3A" stroke={O} strokeWidth={SW} />
	</g>
);

export const GelembungKomentar: React.FC = () => (
	<g>
		<path d="M-150 -90 Q-150 -120 -120 -120 L120 -120 Q150 -120 150 -90 L150 30 Q150 60 120 60 L-40 60 L-90 110 L-80 60 L-120 60 Q-150 60 -150 30 Z" fill="#FFFFFF" stroke={O} strokeWidth={SW} strokeLinejoin="round" />
		{[-60, 0, 60].map((cx) => (
			<circle key={cx} cx={cx} cy={-30} r={14} fill={O} />
		))}
	</g>
);

export const JejakKaki: React.FC<{mulai: number; jumlah?: number}> = ({mulai, jumlah = 6}) => {
	const frame = useCurrentFrame();
	return (
		<g>
			{Array.from({length: jumlah}).map((_, i) => {
				const tampil = frame - mulai >= i * 4;
				const kiri = i % 2 === 0;
				return tampil ? (
					<g key={i} transform={`translate(${kiri ? -40 : 40} ${-i * 120}) scale(${1 - i * 0.08})`}>
						<path d="M0 -40 Q26 -40 24 0 Q22 40 0 40 Q-22 40 -24 0 Q-26 -40 0 -40 Z" fill="#8A5A30" opacity={0.75} />
						{[-16, -6, 4, 13].map((tx, j) => (
							<circle key={tx} cx={tx} cy={-56 + Math.abs(j - 1.5) * 4} r={7 - j * 0.8} fill="#8A5A30" opacity={0.75} />
						))}
					</g>
				) : null;
			})}
		</g>
	);
};

export const HpCentang: React.FC = () => (
	<g>
		<rect x={-70} y={-120} width={140} height={240} rx={22} fill="#2F3640" stroke={O} strokeWidth={SW} />
		<rect x={-55} y={-100} width={110} height={190} rx={10} fill="#BFE8F2" />
		<path d="M-30 0 L-8 24 L34 -30" stroke="#2E9E5B" strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />
	</g>
);
