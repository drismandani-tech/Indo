import React from 'react';
import {AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Audio} from '@remotion/media';
import {loadFont} from '@remotion/fonts';
import {waktu, mulaiKata} from './waktu';
import {AwalShot, FiguranJalan, Tokoh} from './Tokoh';
import {Kamera, LatarHutan, LatarJalanAspal, LatarKampung, LatarKeKota, LatarMeja, LatarPinggirDesa, LatarPolos, LatarTeras, O} from './Latar';
import {Angkutan, Daun, GelembungKomentar, Gunting, Hati, HpCentang, JejakKaki, Kereta, Mobil, Motor, Plus, Pop, Silang, SvgPenuh, Tali} from './Ikon';
import {PetaIndonesia} from './Peta';
import {Caption} from './Caption';
import jangkar from './shot.json';
import {NamaSfx, Sfx} from './Sfx';

// Baloo 2 (SIL OFL 1.1), disimpan lokal di public/fonts.
loadFont({family: 'Baloo2', url: staticFile('fonts/Baloo2-ExtraBold.woff2'), weight: '800'});

export type BaduyProps = {
	voiceover: boolean;
	musik: boolean;
};

// Garis aman teks: x 8%-82% (86-886 px), y <= 76% (1459 px). Tokoh: kaki di sekitar 65% (1250 px).
const KAKI = 1250;

/** Teks label besar (bukan caption), selalu di area aman atas. */
const Label: React.FC<{teks: string; y?: number; mulai?: number; warna?: string; ukuran?: number; latar?: string}> = ({
	teks,
	y = 250,
	mulai = 0,
	warna = '#FFFFFF',
	ukuran = 96,
	latar,
}) => {
	const frame = useCurrentFrame();
	// Perkecil huruf supaya teks muat di lebar aman 800 px (perkiraan lebar huruf 0,56 em).
	const ruang = latar ? 720 : 790;
	ukuran = Math.min(ukuran, ruang / (Array.from(teks).length * 0.56));
	const k = interpolate(frame - mulai, [0, 7, 11], [0.4, 1.12, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.quad)});
	if (frame < mulai) return null;
	return (
		<div style={{position: 'absolute', left: 86, width: 800, top: y, display: 'flex', justifyContent: 'center', scale: String(k)}}>
			<span
				style={{
					fontFamily: 'Baloo2',
					fontWeight: 800,
					fontSize: ukuran,
					color: warna,
					WebkitTextStroke: `${Math.round(ukuran / 7)}px ${O}`,
					paintOrder: 'stroke fill',
					background: latar,
					padding: latar ? '4px 34px' : undefined,
					borderRadius: 26,
					border: latar ? `7px solid ${O}` : undefined,
					textAlign: 'center',
					lineHeight: 1.05,
					whiteSpace: 'nowrap',
				}}
			>
				{teks}
			</span>
		</div>
	);
};

/** Kartu sumber (teks saja, tanpa logo). */
const KartuSumber: React.FC<{teks: string; sub: string; y: number; mulai: number}> = ({teks, sub, y, mulai}) => {
	const frame = useCurrentFrame();
	const geser = interpolate(frame - mulai, [0, 9], [900, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
	if (frame < mulai) return null;
	return (
		<div
			style={{
				position: 'absolute',
				left: 120,
				width: 700,
				top: y,
				translate: `${geser}px 0px`,
				background: '#FFFFFF',
				border: `7px solid ${O}`,
				borderRadius: 24,
				padding: '14px 28px',
				boxShadow: '0 10px 0 rgba(0,0,0,0.18)',
				fontFamily: 'Baloo2',
			}}
		>
			<div style={{fontSize: 54, fontWeight: 800, color: O, lineHeight: 1.1}}>✓ {teks}</div>
			<div style={{fontSize: 34, fontWeight: 600, color: '#5A5048'}}>{sub}</div>
		</div>
	);
};

/** Penghitung angka naik (contoh 0 → 135 km). */
const Hitung: React.FC<{sampai: number; satuan: string; y: number; durasi: number}> = ({sampai, satuan, y, durasi}) => {
	const frame = useCurrentFrame();
	const n = Math.round(interpolate(frame, [4, durasi * 0.6], [0, sampai], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)}));
	return <Label teks={`${n} ${satuan}`} y={y} ukuran={150} warna="#FFD23F" />;
};

type Shot = {
	nama: string;
	baris: number;
	kata?: number;
	isi: (d: number) => React.ReactNode;
	/** SFX tambahan: [nama, frame sejak awal shot] */
	sfx?: (d: number) => [NamaSfx, number][];
};

// Jangkar waktu tiap shot ada di shot.json (baris naskah + indeks kata). Isi visualnya di sini.
const ISI: Shot[] = [
	{
		nama: '1a-80km',
		sfx: () => [['pop-medium-in', 4]],
		baris: 1,
		isi: (d) => (
			<>
				<Kamera durasi={d} zoom={[1.15, 1.0]}>
					<LatarJalanAspal />
				</Kamera>
				<Hitung sampai={80} satuan="KM" y={330} durasi={d} />
			</>
		),
	},
	{
		nama: '1b-tanpa-sandal',
		baris: 1,
		kata: 3,
		isi: (d) => (
			<>
				<Kamera durasi={d}>
					<LatarJalanAspal />
				</Kamera>
				<SvgPenuh>
					<g transform="translate(330 1420) rotate(-8)">
						<JejakKaki mulai={2} jumlah={5} />
					</g>
				</SvgPenuh>
				<Tokoh nama="kang-ulik" wajah="kaget" lengan="tunjuk" lenganKanan={18} x={700} y={KAKI} tinggi={860} masuk />
			</>
		),
	},
	{
		nama: '1c-tiap-tahun',
		baris: 2,
		isi: (d) => (
			<>
				<Kamera durasi={d} zoom={[1.05, 1.1]}>
					<LatarHutan />
				</Kamera>
				<Tokoh nama="kang-ulik" wajah="senyum" x={450} y={KAKI} tinggi={860} angguk />
				<Tokoh nama="si-oyen" wajah="sok-tahu" x={830} y={KAKI + 10} tinggi={380} />
			</>
		),
	},
	{
		nama: '2a-peta-banten',
		sfx: () => [['pop-medium-in', 30]],
		baris: 2,
		kata: 3,
		isi: () => (
			<>
				<PetaIndonesia />
				<Label teks="BANTEN" y={330} mulai={30} warna="#FFD23F" ukuran={120} />
				<Label teks="Kab. Lebak" y={480} mulai={38} ukuran={64} />
			</>
		),
	},
	{
		nama: '2b-pantang',
		sfx: () => [['pop-medium-in', 6]],
		baris: 3,
		isi: (d) => (
			<>
				<Kamera durasi={d} zoom={[1.0, 1.08]} geserX={[0, -30]}>
					<LatarHutan />
				</Kamera>
				<Tokoh nama="kang-ulik" wajah="serius" x={540} y={KAKI} tinggi={900} />
				<Label teks="BADUY DALAM" y={230} mulai={6} ukuran={100} latar="#F4F1EA" warna={O} />
			</>
		),
	},
	{
		nama: '2c-motor-mobil-kereta',
		sfx: () => [['notification-error-soft', 6], ['notification-error-soft', 14], ['notification-error-soft', 22]],
		baris: 4,
		isi: () => (
			<>
				<LatarPolos />
				<SvgPenuh>
					<Pop x={540} y={360} mulai={0} s={1.2}>
						<Motor />
						<Silang mulai={6} r={130} />
					</Pop>
					<Pop x={540} y={700} mulai={8} s={1.2}>
						<Mobil />
						<Silang mulai={14} r={140} />
					</Pop>
					<Pop x={540} y={1020} mulai={16} s={1.1}>
						<Kereta />
						<Silang mulai={22} r={140} />
					</Pop>
				</SvgPenuh>
			</>
		),
	},
	{
		nama: '2d-oyen-kaget',
		baris: 4,
		kata: 4,
		isi: (d) => (
			<>
				<LatarPolos warna="#FCE3B0" />
				<Kamera durasi={d} zoom={[1.0, 1.12]} asal="50% 50%">
					<Tokoh nama="si-oyen" wajah="kaget" x={540} y={1300} tinggi={980} masuk />
				</Kamera>
			</>
		),
	},
	{
		nama: '3a-seba-rombongan',
		sfx: () => [['pop-medium-in', 4]],
		baris: 5,
		isi: (d) => (
			<>
				<Kamera durasi={d} zoom={[1.0, 1.05]}>
					<LatarJalanAspal tanda="Rangkasbitung" />
				</Kamera>
				{[0, 1, 2, 3, 4].map((i) => (
					<FiguranJalan key={i} jenis={`baduy-dalam-${(i % 3) + 1}`} x={330 + i * 70 + (i % 2) * 20} y={1120 + i * 70} tinggi={300 + i * 60} fase={i * 3} />
				))}
				<Label teks="UPACARA SEBA" y={240} mulai={4} ukuran={100} latar="#F4F1EA" warna={O} />
			</>
		),
	},
	{
		nama: '3b-sampai-serang',
		baris: 5,
		kata: 6,
		isi: (d) => (
			<>
				<Kamera durasi={d} zoom={[1.0, 1.15]} asal="50% 80%">
					<LatarJalanAspal />
					{[0, 1, 2].map((i) => (
						<FiguranJalan key={i} jenis={`baduy-dalam-${i + 1}`} x={300 + i * 240} y={1300 + (i % 2) * 30} tinggi={760} fase={i * 5} />
					))}
				</Kamera>
				<Label teks="± 80 km sekali jalan" y={250} mulai={4} ukuran={84} latar="#FFD23F" warna={O} />
			</>
		),
	},
	{
		nama: '4a-mbah-kenapa',
		baris: 6,
		isi: (d) => (
			<>
				<Kamera durasi={d}>
					<LatarKampung />
				</Kamera>
				<Tokoh nama="kang-ulik" wajah="mikir" lenganKanan={-25} x={430} y={KAKI} tinggi={860} />
				<Tokoh nama="si-oyen" wajah="curiga" x={820} y={KAKI + 10} tinggi={360} />
			</>
		),
	},
	{
		nama: '4b-pikukuh',
		sfx: () => [['pop-medium-in', 4]],
		baris: 7,
		isi: (d) => (
			<>
				<Kamera durasi={d} zoom={[1.0, 1.06]}>
					<LatarTeras />
				</Kamera>
				<Tokoh nama="mbah-ratmi" wajah="senyum" x={540} y={KAKI} tinggi={900} angguk masuk />
				<Label teks="PIKUKUH" y={230} mulai={4} ukuran={130} warna="#FFD23F" />
			</>
		),
	},
	{
		nama: '4c-sederhana-alam',
		sfx: (d) => [['pop-medium-in', 6], ['pop-medium-in', Math.round(d * 0.5)]],
		baris: 8,
		isi: (d) => (
			<>
				<Kamera durasi={d} zoom={[1.06, 1.0]}>
					<LatarKampung />
				</Kamera>
				<Tokoh nama="mbah-ratmi" wajah="serius" x={600} y={KAKI} tinggi={880} />
				<SvgPenuh>
					<Pop x={220} y={420} mulai={6}>
						<Hati />
					</Pop>
					<Pop x={220} y={640} mulai={Math.round(d * 0.5)}>
						<Daun />
					</Pop>
				</SvgPenuh>
			</>
		),
	},
	{
		nama: '4d-pepatah-tali',
		sfx: (d) => [['notification-error-soft', 10], ['notification-error-soft', Math.round(d * 0.45) + 10]],
		baris: 9,
		isi: (d) => (
			<>
				<LatarPolos />
				<SvgPenuh>
					<Pop x={540} y={380} mulai={0}>
						<Tali panjang={720} />
						<g transform="translate(0 -10)">
							<Gunting />
							<Silang mulai={10} r={90} />
						</g>
					</Pop>
					<Pop x={540} y={820} mulai={Math.round(d * 0.45)}>
						<Tali panjang={300} />
						<g transform="translate(220 0)">
							<Plus />
						</g>
						<Silang mulai={Math.round(d * 0.45) + 10} r={90} />
					</Pop>
				</SvgPenuh>
				<Tokoh nama="mbah-ratmi" wajah="mikir" x={880} y={KAKI + 40} tinggi={520} />
			</>
		),
	},
	{
		nama: '4e-jangan-diubah',
		baris: 10,
		isi: (d) => (
			<>
				<Kamera durasi={d}>
					<LatarTeras />
				</Kamera>
				<Tokoh nama="mbah-ratmi" wajah="senyum" x={330} y={KAKI} tinggi={820} angguk />
				<Tokoh nama="kang-ulik" wajah="senyum" x={770} y={KAKI} tinggi={820} angguk />
			</>
		),
	},
	{
		nama: '4f-kalau-dilanggar',
		baris: 11,
		isi: (d) => (
			<>
				<Kamera durasi={d} zoom={[1.1, 1.18]} asal="50% 30%">
					<LatarTeras />
					<Tokoh nama="kang-ulik" wajah="heran" x={540} y={KAKI + 120} tinggi={1000} />
				</Kamera>
			</>
		),
	},
	{
		nama: '4g-dikeluarkan',
		baris: 12,
		isi: (d) => (
			<>
				<Kamera durasi={d} zoom={[1.15, 1.3]} asal="50% 25%">
					<LatarTeras />
					<Tokoh nama="mbah-ratmi" wajah="serius" x={540} y={KAKI + 150} tinggi={1040} />
				</Kamera>
				<Tokoh nama="si-oyen" wajah="kaget" x={880} y={KAKI + 10} tinggi={340} masuk />
			</>
		),
	},
	{
		nama: '5a-jarang-dibahas',
		sfx: () => [['pop-medium-in', 4]],
		baris: 13,
		isi: (d) => (
			<>
				<Kamera durasi={d} zoom={[1.0, 1.08]}>
					<LatarHutan />
				</Kamera>
				<Kamera durasi={d} zoom={[1.0, 1.15]} asal="50% 30%">
					<Tokoh nama="kang-ulik" wajah="mikir" lengan="tunjuk" lenganKanan={-10} x={540} y={KAKI + 80} tinggi={960} />
				</Kamera>
				<Label teks="FAKTA JARANG DIBAHAS" y={230} mulai={4} ukuran={80} latar="#FFD23F" warna={O} />
			</>
		),
	},
	{
		nama: '5b-titip-madu',
		baris: 14,
		isi: (d) => (
			<>
				<Kamera durasi={d}>
					<LatarPinggirDesa />
				</Kamera>
				<FiguranJalan jenis="baduy-dalam-madu-diam" jalan={false} x={330} y={KAKI} tinggi={720} />
				<FiguranJalan jenis="baduy-luar-diam" jalan={false} x={760} y={KAKI} tinggi={720} balik />
				<Label teks="Baduy Dalam" y={230} mulai={4} ukuran={70} latar="#F4F1EA" warna={O} />
				<Label teks="titip ke Baduy Luar →" y={350} mulai={Math.round(d * 0.4)} ukuran={70} latar="#26232A" />
			</>
		),
	},
	{
		nama: '5c-luar-naik-angkutan',
		baris: 15,
		isi: (d) => {
			return (
				<>
					<LatarPinggirDesa />
					<AngkutanJalan durasi={d} />
					<Label teks="Baduy Luar: boleh ✓" y={240} mulai={4} ukuran={84} latar="#F4F1EA" warna={O} />
				</>
			);
		},
	},
	{
		nama: '5d-135km',
		baris: 16,
		isi: (d) => (
			<>
				<Kamera durasi={d} zoom={[1.0, 1.06]}>
					<LatarKeKota />
				</Kamera>
				<FiguranJalan jenis="baduy-dalam-madu" x={560} y={KAKI + 40} tinggi={720} />
				<Hitung sampai={135} satuan="KM" y={260} durasi={d} />
				<Tokoh nama="kang-ulik" wajah="kaget" x={900} y={KAKI + 60} tinggi={420} />
			</>
		),
	},
	{
		nama: '6a-bukan-mitos',
		sfx: () => [['pop-medium-in', 6]],
		baris: 17,
		isi: (d) => (
			<>
				<Kamera durasi={d}>
					<LatarMeja />
				</Kamera>
				<Tokoh nama="mbak-tika" wajah="skeptis" x={540} y={KAKI} tinggi={900} masuk />
				<Label teks="BUKAN MITOS" y={230} mulai={6} ukuran={110} warna="#FFD23F" />
			</>
		),
	},
	{
		nama: '6b-sumber',
		sfx: (d) => [2, 0.25, 0.5, 0.7].map((p) => ['notification-success-soft', p < 1 ? Math.round(d * p) : p] as [NamaSfx, number]),
		baris: 18,
		isi: (d) => (
			<>
				<LatarPolos warna="#CFE6F2" />
				<KartuSumber teks="Jurnal UMBARA, Unpad" sub="Putri dkk., 2025" y={200} mulai={2} />
				<KartuSumber teks="Jurnal HISTORIA, UPI" sub="Sujana, 2020" y={400} mulai={Math.round(d * 0.25)} />
				<KartuSumber teks="ANTARA" sub="Liputan Seba Baduy" y={600} mulai={Math.round(d * 0.5)} />
				<KartuSumber teks="Tirto.id" sub="Tapak Kaki Baduy, 2016" y={800} mulai={Math.round(d * 0.7)} />
				<Tokoh nama="mbak-tika" wajah="serius" x={880} y={KAKI + 60} tinggi={480} />
			</>
		),
	},
	{
		nama: '6c-cek-deskripsi',
		sfx: () => [['pop-medium-in', 6]],
		baris: 19,
		isi: (d) => (
			<>
				<Kamera durasi={d}>
					<LatarMeja />
				</Kamera>
				<Tokoh nama="mbak-tika" wajah="senyum" lenganKanan={30} x={540} y={KAKI} tinggi={900} />
				<SvgPenuh>
					<Pop x={300} y={720} mulai={6}>
						<HpCentang />
					</Pop>
				</SvgPenuh>
				<Label teks="Cek deskripsi ↓" y={240} mulai={4} ukuran={84} latar="#FFFFFF" warna={O} />
			</>
		),
	},
	{
		nama: '7a-pesan-ojek',
		baris: 20,
		isi: (d) => (
			<>
				<Kamera durasi={d}>
					<LatarKampung />
				</Kamera>
				<Tokoh nama="kang-ulik" wajah="ketawa" x={420} y={KAKI} tinggi={860} />
				<Tokoh nama="si-oyen" wajah="ngantuk" x={820} y={KAKI + 10} tinggi={340} />
				<SvgPenuh>
					<Pop x={780} y={520} mulai={8} s={0.9}>
						<Motor warna="#3E8E6B" />
					</Pop>
				</SvgPenuh>
				<Label teks="500 m = ojek 😅" y={230} mulai={4} ukuran={84} latar="#FFFFFF" warna={O} />
			</>
		),
	},
	{
		nama: '7b-tulis-komentar',
		sfx: (d) => [['pop-medium-in', Math.round(d * 0.35)]],
		baris: 21,
		isi: (d) => (
			<>
				<Kamera durasi={d} zoom={[1.0, 1.06]}>
					<LatarHutan sore />
				</Kamera>
				<Tokoh nama="kang-ulik" wajah="senyum" lengan="tunjuk" lenganKanan={-20} x={460} y={KAKI} tinggi={880} />
				<Tokoh nama="si-oyen" wajah="ngakak" x={840} y={KAKI + 10} tinggi={360} />
				<SvgPenuh>
					<Pop x={720} y={420} mulai={Math.round(d * 0.35)}>
						<GelembungKomentar />
					</Pop>
				</SvgPenuh>
				<Label teks="Kamu kuat berapa km?" y={600} mulai={Math.round(d * 0.35)} ukuran={72} warna="#FFD23F" />
			</>
		),
	},
];

const AngkutanJalan: React.FC<{durasi: number}> = ({durasi}) => {
	const frame = useCurrentFrame();
	const x = interpolate(frame, [durasi * 0.45, durasi], [540, 1500], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.quad)});
	const naik = frame > durasi * 0.35;
	return (
		<>
			{!naik ? <FiguranJalan jenis="baduy-luar-madu" jalan={false} x={300} y={1290} tinggi={560} /> : null}
			<SvgPenuh>
				<g transform={`translate(${x} 1220) scale(1.4)`}>
					<Angkutan />
				</g>
			</SvgPenuh>
		</>
	);
};

/** Shot yang lebih dari 2,8 detik diberi "punch-in" (zoom mendadak) di tengah,
 * supaya visual tetap berubah tiap 1,5-2,5 detik. */
const PotongTengah: React.FC<{durasi: number; children: React.ReactNode}> = ({durasi, children}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const panjang = durasi > 2.8 * fps;
	const tengah = Math.round(durasi / 2);
	const z = panjang && frame >= tengah ? 1.1 : 1;
	return <AbsoluteFill style={{overflow: 'hidden', scale: String(z), transformOrigin: '50% 40%'}}>{children}</AbsoluteFill>;
};

/** Kilatan putih singkat + sedikit zoom di awal tiap shot (transisi). */
const Transisi: React.FC = () => {
	const frame = useCurrentFrame();
	const o = interpolate(frame, [0, 5], [0.55, 0], {extrapolateRight: 'clamp'});
	return <AbsoluteFill style={{background: '#FFFFFF', opacity: o, pointerEvents: 'none'}} />;
};

const SHOT: Shot[] = jangkar.map((j) => {
	const isi = ISI.find((x) => x.nama === j.nama);
	if (!isi) throw new Error(`Shot ${j.nama} belum punya isi`);
	return {...isi, baris: j.baris, kata: j.kata};
});

export const hitungShot = (fps: number, totalFrame: number) => {
	const awal = SHOT.map((s, i) => (i === 0 ? 0 : Math.round(mulaiKata(s.baris, s.kata ?? 0) * fps) - 2));
	return SHOT.map((s, i) => ({...s, from: awal[i], durasi: (i + 1 < SHOT.length ? awal[i + 1] : totalFrame) - awal[i]}));
};

export const BaduyShort: React.FC<BaduyProps> = ({voiceover, musik}) => {
	const {fps, durationInFrames} = useVideoConfig();
	const daftar = hitungShot(fps, durationInFrames);
	return (
		<AbsoluteFill style={{background: '#F3E9D2'}}>
			{daftar.map((s) => (
				<Sequence key={s.nama} name={s.nama} from={s.from} durationInFrames={s.durasi}>
					<AwalShot.Provider value={s.from}>
						<PotongTengah durasi={s.durasi}>{s.isi(s.durasi)}</PotongTengah>
						<Transisi />
						{s.from > 0 ? <Sfx nama="whoosh-fast-soft" volume={0.22} /> : null}
						{(s.sfx?.(s.durasi) ?? []).map(([n, f], i) => (
							<Sfx key={i} nama={n} mulai={f} volume={0.3} />
						))}
					</AwalShot.Provider>
				</Sequence>
			))}
			<Caption />
			{voiceover ? <Audio src={staticFile('baduy/audio/voiceover.mp3')} /> : null}
			{musik ? <Audio src={staticFile('baduy/audio/musik.mp3')} volume={0.08} /> : null}
		</AbsoluteFill>
	);
};

export const DURASI_DETIK = waktu.durasi;
