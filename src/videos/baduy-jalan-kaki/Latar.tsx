import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';

// Latar vektor buatan sendiri: garis tebal coklat tua, warna rata (selaras karakter-v2).
export const O = '#2A211B';
const SW = 7;

const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
	<svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
		{children}
	</svg>
);

/** Kamera pelan (zoom/geser) supaya latar tidak diam. */
export const Kamera: React.FC<{children: React.ReactNode; zoom?: [number, number]; geserX?: [number, number]; durasi: number; asal?: string}> = ({
	children,
	zoom = [1, 1.06],
	geserX = [0, 0],
	durasi,
	asal = '50% 60%',
}) => {
	const frame = useCurrentFrame();
	const p = Math.min(1, frame / Math.max(1, durasi));
	return (
		<AbsoluteFill style={{scale: String(zoom[0] + (zoom[1] - zoom[0]) * p), translate: `${geserX[0] + (geserX[1] - geserX[0]) * p}px 0px`, transformOrigin: asal}}>
			{children}
		</AbsoluteFill>
	);
};

const Langit: React.FC<{warna?: string; matahari?: boolean; sore?: boolean}> = ({warna = '#BFE3E8', matahari = true, sore = false}) => (
	<>
		<rect width={1080} height={1920} fill={sore ? '#F6C98B' : warna} />
		<rect y={0} width={1080} height={260} fill={sore ? '#F2B57A' : '#A9D8E0'} />
		{matahari ? <circle cx={830} cy={330} r={90} fill={sore ? '#F28C3A' : '#FFE08A'} stroke={O} strokeWidth={SW} /> : null}
		<Awan x={150} y={260} s={1} />
		<Awan x={640} y={170} s={0.8} />
	</>
);

const Awan: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => {
	const frame = useCurrentFrame();
	return (
		<g transform={`translate(${x + frame * 0.3} ${y}) scale(${s})`}>
			<path d="M0 60 Q0 20 40 22 Q56 -10 100 6 Q140 -8 160 30 Q200 30 198 60 Z" fill="#FFFFFF" stroke={O} strokeWidth={6} strokeLinejoin="round" />
		</g>
	);
};

const Bukit: React.FC<{y: number; warna: string; amp?: number; geser?: number}> = ({y, warna, amp = 80, geser = 0}) => (
	<path
		d={`M-20 ${y} Q${180 + geser} ${y - amp} ${380 + geser} ${y - 10} Q${560 + geser} ${y + 30} ${720 + geser} ${y - amp * 0.8} Q${900 + geser} ${y - amp * 1.2} 1100 ${y - 20} L1100 1920 L-20 1920 Z`}
		fill={warna}
		stroke={O}
		strokeWidth={SW}
		strokeLinejoin="round"
	/>
);

/** Pohon bulat bergaya kartun. */
export const Pohon: React.FC<{x: number; y: number; s?: number; warna?: string; jenis?: 'bulat' | 'pisang' | 'tinggi'}> = ({x, y, s = 1, warna = '#4E9B5A', jenis = 'bulat'}) => {
	const frame = useCurrentFrame();
	const goyang = Math.sin(frame / 25 + x) * 1.5;
	if (jenis === 'pisang') {
		return (
			<g transform={`translate(${x} ${y}) scale(${s})`}>
				<path d="M-10 0 L-8 -200 L8 -200 L10 0 Z" fill="#7FA24A" stroke={O} strokeWidth={SW} />
				<g transform={`rotate(${goyang} 0 -200)`}>
					{[-60, -20, 25, 65].map((a) => (
						<path key={a} transform={`rotate(${a} 0 -200)`} d="M0 -200 Q40 -330 10 -380 Q-30 -300 0 -200 Z" fill="#6DB05A" stroke={O} strokeWidth={6} strokeLinejoin="round" />
					))}
				</g>
			</g>
		);
	}
	const h = jenis === 'tinggi' ? 360 : 180;
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<path d={`M-16 0 L-12 ${-h} L12 ${-h} L16 0 Z`} fill="#7A5232" stroke={O} strokeWidth={SW} />
			<g transform={`rotate(${goyang} 0 ${-h})`}>
				<path
					d={`M0 ${-h - 230} Q90 ${-h - 230} 110 ${-h - 140} Q170 ${-h - 100} 140 ${-h - 30} Q120 ${-h + 20} 50 ${-h + 10} Q0 ${-h + 40} -50 ${-h + 10} Q-120 ${-h + 20} -140 ${-h - 30} Q-170 ${-h - 100} -110 ${-h - 140} Q-90 ${-h - 230} 0 ${-h - 230} Z`}
					fill={warna}
					stroke={O}
					strokeWidth={SW}
					strokeLinejoin="round"
				/>
				<path d={`M-60 ${-h - 150} Q-30 ${-h - 190} 10 ${-h - 185}`} stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={10} fill="none" strokeLinecap="round" />
			</g>
		</g>
	);
};

/** Rumah panggung kayu beratap ijuk, dinding anyaman bambu. */
export const RumahPanggung: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<defs>
			<pattern id="anyaman" width="28" height="28" patternUnits="userSpaceOnUse">
				<rect width="28" height="28" fill="#D9B77E" />
				<path d="M0 7 L28 7 M0 21 L28 21" stroke="#B8945A" strokeWidth={6} />
				<path d="M7 0 L7 14 M21 14 L21 28" stroke="#C7A46A" strokeWidth={5} />
			</pattern>
		</defs>
		{/* tiang di atas batu umpak */}
		{[-230, -80, 80, 230].map((tx) => (
			<g key={tx}>
				<rect x={tx - 12} y={-150} width={24} height={140} fill="#8A5A30" stroke={O} strokeWidth={SW} />
				<path d={`M${tx - 30} 0 Q${tx - 30} -26 ${tx} -26 Q${tx + 30} -26 ${tx + 30} 0 Z`} fill="#9AA0A6" stroke={O} strokeWidth={6} />
			</g>
		))}
		{/* lantai */}
		<rect x={-280} y={-170} width={560} height={30} fill="#9C6B3C" stroke={O} strokeWidth={SW} />
		{/* dinding */}
		<rect x={-250} y={-400} width={500} height={232} fill="url(#anyaman)" stroke={O} strokeWidth={SW} />
		{/* pintu */}
		<rect x={-50} y={-360} width={100} height={190} fill="#6B4426" stroke={O} strokeWidth={SW} />
		{/* tangga */}
		<path d="M-40 -140 L-60 0 M40 -140 L60 0" stroke={O} strokeWidth={14} strokeLinecap="round" />
		<path d="M-40 -140 L-60 0 M40 -140 L60 0" stroke="#8A5A30" strokeWidth={8} strokeLinecap="round" />
		{[-105, -70, -35].map((ty) => (
			<path key={ty} d={`M${-52 + ty * 0.06} ${ty} L${52 - ty * 0.06} ${ty}`} stroke="#8A5A30" strokeWidth={10} strokeLinecap="round" />
		))}
		{/* atap ijuk */}
		<path d="M-330 -380 L0 -600 L330 -380 Q0 -360 -330 -380 Z" fill="#3B2E26" stroke={O} strokeWidth={SW} strokeLinejoin="round" />
		{[-250, -170, -90, -10, 70, 150, 230].map((ax) => (
			<path key={ax} d={`M${ax} ${-380 - (250 - Math.abs(ax)) * 0.55} L${ax + 8} -372`} stroke="#5A4638" strokeWidth={4} />
		))}
		<path d="M-40 -600 L40 -600 L30 -620 L-30 -620 Z" fill="#3B2E26" stroke={O} strokeWidth={6} />
	</g>
);

/** Jalan aspal lurus menjauh (perspektif). */
export const LatarJalanAspal: React.FC<{sore?: boolean; tanda?: string}> = ({sore, tanda}) => (
	<Svg>
		<Langit sore={sore} />
		<Bukit y={860} warna="#7DB46A" amp={110} />
		<Bukit y={960} warna="#5E9E58" amp={70} geser={-120} />
		<rect x={0} y={1000} width={1080} height={920} fill="#8CC56E" stroke={O} strokeWidth={SW} />
		<path d="M470 1000 L610 1000 L1000 1920 L80 1920 Z" fill="#5B5F66" stroke={O} strokeWidth={SW} strokeLinejoin="round" />
		{[0, 1, 2, 3, 4].map((i) => {
			const y0 = 1030 + i * i * 38 + i * 60;
			const t = (y0 - 1000) / 920;
			return <rect key={i} x={540 - 6 - t * 10} y={y0} width={12 + t * 20} height={30 + t * 60} fill="#F2E6C4" />;
		})}
		<Pohon x={160} y={1060} s={0.7} />
		<Pohon x={950} y={1080} s={0.8} warna="#3F8A4E" />
		<Pohon x={70} y={1250} s={1.1} jenis="pisang" />
		{tanda ? (
			<g transform="translate(840 1180)">
				<rect x={-8} y={0} width={16} height={190} fill="#9AA0A6" stroke={O} strokeWidth={6} />
				<rect x={-150} y={-90} width={300} height={100} rx={10} fill="#2F7D5B" stroke={O} strokeWidth={SW} />
				<text x={0} y={-25} textAnchor="middle" fontSize={40} fontWeight={800} fill="#FFFFFF" fontFamily="Baloo2">
					{tanda}
				</text>
			</g>
		) : null}
	</Svg>
);

/** Jalan setapak tanah di hutan. */
export const LatarHutan: React.FC<{sore?: boolean}> = ({sore}) => (
	<Svg>
		<Langit sore={sore} matahari={false} />
		<Bukit y={700} warna="#6FA765" amp={120} />
		<Pohon x={120} y={900} s={0.9} warna="#3F8A4E" jenis="tinggi" />
		<Pohon x={980} y={880} s={0.9} warna="#3F8A4E" jenis="tinggi" />
		<Pohon x={560} y={820} s={0.7} warna="#5DA45F" />
		<rect x={0} y={900} width={1080} height={1020} fill="#79B862" stroke={O} strokeWidth={SW} />
		<path d="M480 900 Q420 1000 520 1100 Q660 1230 420 1400 Q260 1520 300 1920 L860 1920 Q760 1560 880 1400 Q1000 1240 700 1100 Q600 1020 600 900 Z" fill="#C79A63" stroke={O} strokeWidth={SW} strokeLinejoin="round" />
		{[
			[560, 1180],
			[460, 1460],
			[640, 1700],
		].map(([bx, by]) => (
			<ellipse key={bx} cx={bx} cy={by} rx={26} ry={12} fill="#A47A48" />
		))}
		<Pohon x={90} y={1500} s={1.4} jenis="pisang" />
		<Pohon x={1010} y={1560} s={1.3} warna="#4E9B5A" />
		{[150, 330, 760, 920].map((sx) => (
			<path key={sx} d={`M${sx - 40} 1060 Q${sx - 20} 1010 ${sx} 1060 Q${sx + 20} 1000 ${sx + 40} 1060 Z`} fill="#4E9B5A" stroke={O} strokeWidth={5} />
		))}
	</Svg>
);

/** Kampung: rumah panggung di tepi hutan. */
export const LatarKampung: React.FC<{dekat?: boolean}> = ({dekat}) => (
	<Svg>
		<Langit matahari={!dekat} />
		<Bukit y={760} warna="#6FA765" amp={120} />
		<Pohon x={150} y={950} s={0.9} warna="#3F8A4E" jenis="tinggi" />
		<Pohon x={950} y={930} s={0.8} warna="#4E9B5A" jenis="tinggi" />
		<rect x={0} y={980} width={1080} height={940} fill="#C9A26C" stroke={O} strokeWidth={SW} />
		{dekat ? <RumahPanggung x={540} y={1260} s={1.6} /> : <RumahPanggung x={600} y={1120} s={0.95} />}
		{dekat ? null : <RumahPanggung x={170} y={1060} s={0.5} />}
		<Pohon x={60} y={1600} s={1.3} jenis="pisang" />
	</Svg>
);

/** Pinggir kampung luar (tempat titip madu & angkutan desa). */
export const LatarPinggirDesa: React.FC = () => (
	<Svg>
		<Langit />
		<Bukit y={820} warna="#6FA765" amp={100} />
		<rect x={0} y={1000} width={1080} height={920} fill="#8CC56E" stroke={O} strokeWidth={SW} />
		<path d="M0 1180 L1080 1120 L1080 1330 L0 1400 Z" fill="#6B6F76" stroke={O} strokeWidth={SW} />
		<path d="M0 1290 L1080 1225" stroke="#F2E6C4" strokeWidth={8} strokeDasharray="50 40" />
		<RumahPanggung x={830} y={1010} s={0.45} />
		<Pohon x={120} y={1010} s={0.8} warna="#3F8A4E" />
		<Pohon x={560} y={1000} s={0.6} />
	</Svg>
);

/** Latar polos krem dengan pola titik halus. */
export const LatarPolos: React.FC<{warna?: string}> = ({warna = '#F3E9D2'}) => (
	<Svg>
		<defs>
			<pattern id="titik" width="60" height="60" patternUnits="userSpaceOnUse">
				<circle cx="30" cy="30" r="4" fill="#000" opacity={0.06} />
			</pattern>
		</defs>
		<rect width={1080} height={1920} fill={warna} />
		<rect width={1080} height={1920} fill="url(#titik)" />
	</Svg>
);

/** Teras rumah panggung (dekat) untuk adegan Mbah Ratmi. */
export const LatarTeras: React.FC = () => (
	<Svg>
		<defs>
			<pattern id="anyaman2" width="40" height="40" patternUnits="userSpaceOnUse">
				<rect width="40" height="40" fill="#D9B77E" />
				<path d="M0 10 L40 10 M0 30 L40 30" stroke="#B8945A" strokeWidth={8} />
				<path d="M10 0 L10 20 M30 20 L30 40" stroke="#C7A46A" strokeWidth={7} />
			</pattern>
		</defs>
		<rect width={1080} height={1920} fill="url(#anyaman2)" />
		<rect x={380} y={220} width={320} height={560} fill="#6B4426" stroke={O} strokeWidth={SW} />
		<path d="M0 0 L1080 0 L1080 200 Q540 260 0 200 Z" fill="#3B2E26" stroke={O} strokeWidth={SW} />
		<rect x={60} y={180} width={34} height={1100} fill="#8A5A30" stroke={O} strokeWidth={SW} />
		<rect x={986} y={180} width={34} height={1100} fill="#8A5A30" stroke={O} strokeWidth={SW} />
		<rect x={0} y={1150} width={1080} height={770} fill="#9C6B3C" stroke={O} strokeWidth={SW} />
		{[1230, 1330, 1450, 1600, 1780].map((ly) => (
			<path key={ly} d={`M0 ${ly} L1080 ${ly}`} stroke="#7E5530" strokeWidth={6} />
		))}
	</Svg>
);

/** Meja kerja sederhana untuk Mbak Tika. */
export const LatarMeja: React.FC = () => (
	<Svg>
		<rect width={1080} height={1920} fill="#CFE6F2" />
		<rect x={120} y={260} width={380} height={300} rx={12} fill="#FFFFFF" stroke={O} strokeWidth={SW} />
		{[320, 370, 420, 470].map((ly) => (
			<rect key={ly} x={160} y={ly} width={ly === 470 ? 180 : 300} height={18} rx={9} fill="#B9D3E0" />
		))}
		<rect x={600} y={300} width={360} height={240} rx={12} fill="#F7F1E1" stroke={O} strokeWidth={SW} />
		<path d="M640 480 L720 400 L780 450 L860 360 L920 420" stroke="#3E8E6B" strokeWidth={10} fill="none" strokeLinejoin="round" />
		<rect x={0} y={1180} width={1080} height={740} fill="#B98B5B" stroke={O} strokeWidth={SW} />
	</Svg>
);

/** Jalan panjang menuju kota (untuk 135 km). */
export const LatarKeKota: React.FC = () => (
	<Svg>
		<Langit sore />
		{[
			[620, 620, 90, 230],
			[720, 560, 70, 290],
			[800, 640, 110, 210],
			[930, 590, 80, 260],
		].map(([gx, gy, gw, gh]) => (
			<g key={gx}>
				<rect x={gx} y={gy} width={gw} height={gh} fill="#8E9AAF" stroke={O} strokeWidth={6} />
				{Array.from({length: Math.floor(gh / 50)}).map((_, i) => (
					<rect key={i} x={gx + 16} y={gy + 20 + i * 50} width={gw - 32} height={18} fill="#F6E7C8" />
				))}
			</g>
		))}
		<rect x={0} y={850} width={1080} height={1070} fill="#A7C77A" stroke={O} strokeWidth={SW} />
		<path d="M760 850 L820 850 L1080 1500 L1080 1920 L260 1920 Z" fill="#5B5F66" stroke={O} strokeWidth={SW} strokeLinejoin="round" />
		<Pohon x={160} y={1000} s={0.8} />
		<Pohon x={420} y={920} s={0.5} warna="#3F8A4E" />
	</Svg>
);
