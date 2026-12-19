// Set 3D video Pulau Run. Dirender SEKALI per sudut kamera ke public/sets/pulau-run/ (npx remotion still),
// lalu dipakai sebagai gambar diam di komposisi 2D (hemat render).
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {loadFont} from '@remotion/fonts';
import * as THREE from 'three';
import {AtapPelana, Bidang, Bola, Kamera, Kerucut, Kotak, PapanTulisan, Silinder, Suasana, Waktu} from '../../bulat-lidi/Bentuk3D';

type V3 = [number, number, number];

// Palet hangat agak pudar
const W = {
	pasir: '#E6C493',
	pasirBasah: '#CFA877',
	laut: '#6FA6A0',
	lautJauh: '#8DB7AE',
	rumput: '#8C9852',
	rumputTua: '#6E7C43',
	tanah: '#C27A45',
	kayu: '#9A6B43',
	kayuTua: '#6B4730',
	daun: '#6F8A45',
	daunTua: '#56703A',
	batang: '#8A6A4A',
	pala: '#E1B04E',
	fuli: '#C2432F',
	emas: '#E3B341',
	krem: '#F1E3C6',
	batu: '#A79A86',
	merah: '#B9473A',
	oranye: '#E08A3A',
};

// ---------- Benda ----------
const PohonKelapa: React.FC<{p: V3; tinggi?: number; condong?: number; putar?: number}> = ({p, tinggi = 6, condong = 0.18, putar = 0}) => {
	const titik = (t: number) => new THREE.Vector3(Math.sin(putar) * condong * tinggi * t * t, tinggi * t, Math.cos(putar) * condong * tinggi * t * t);
	const batang = React.useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0, 0.25, 0.5, 0.75, 1].map(titik)), 24, 0.17, 10), [tinggi, condong, putar]);
	const puncak = titik(1);
	const pelepah = React.useMemo(() => {
		// pelepah: tabung pipih melengkung ke bawah
		const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(1.0, 0.35, 0), new THREE.Vector3(2.0, 0.05, 0), new THREE.Vector3(2.7, -0.7, 0)]), 16, 0.22, 6);
		g.scale(1, 0.35, 1.6);
		return g;
	}, []);
	return (
		<group position={p}>
			<mesh geometry={batang} castShadow receiveShadow>
				<meshStandardMaterial color={W.batang} roughness={0.9} />
			</mesh>
			{Array.from({length: 8}, (_, i) => {
				const a2 = (i / 8) * Math.PI * 2 + putar;
				return (
					<mesh key={i} geometry={pelepah} position={[puncak.x, puncak.y - 0.1, puncak.z]} rotation={[0, a2, 0]} castShadow receiveShadow>
						<meshStandardMaterial color={i % 2 ? W.daun : W.daunTua} roughness={0.9} />
					</mesh>
				);
			})}
			<Bola p={[puncak.x + 0.2, puncak.y - 0.25, puncak.z + 0.1]} r={0.2} warna="#7A6A3A" />
			<Bola p={[puncak.x - 0.15, puncak.y - 0.3, puncak.z + 0.2]} r={0.2} warna="#6E6035" />
		</group>
	);
};

const PohonPala: React.FC<{p: V3; s?: number; buah?: boolean; bendera?: string}> = ({p, s = 1, buah = true, bendera}) => (
	<group position={p} scale={s}>
		<Silinder p={[0, 0.9, 0]} rAtas={0.16} rBawah={0.24} t={1.8} warna={W.batang} seg={10} />
		<Bola p={[0, 2.6, 0]} r={1.25} warna={W.daun} s={[1, 1.25, 1]} />
		<Bola p={[0.7, 2.1, 0.3]} r={0.85} warna={W.daunTua} />
		<Bola p={[-0.7, 2.2, -0.2]} r={0.85} warna={W.daunTua} />
		<Bola p={[0.1, 3.5, 0.1]} r={0.75} warna={W.daun} />
		{buah
			? ([[0.9, 2.3, 0.7], [-0.8, 2.6, 0.6], [0.3, 1.9, 1.0], [-0.3, 3.1, 0.9], [1.1, 2.9, 0.1]] as V3[]).map((b, i) => <Bola key={i} p={b} r={0.17} warna={W.pala} detail={2} kasar={0.6} />)
			: null}
		{bendera ? (
			<group position={[0.35, 1.1, 0.35]}>
				<Silinder p={[0, 0.55, 0]} rAtas={0.03} t={1.5} warna={W.kayuTua} seg={6} />
				<Kotak p={[0.28, 1.08, 0]} s={[0.55, 0.36, 0.02]} warna={bendera} />
			</group>
		) : null}
	</group>
);

/** Tali tipis antara dua titik. */
const Tali: React.FC<{a: V3; b: V3; tebal?: number; warna?: string}> = ({a, b, tebal = 0.025, warna = '#5A4030'}) => {
	const va = new THREE.Vector3(...a);
	const vb = new THREE.Vector3(...b);
	const pj = va.distanceTo(vb);
	const tengah = va.clone().add(vb).multiplyScalar(0.5);
	const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
	return (
		<mesh position={tengah} quaternion={q}>
			<cylinderGeometry args={[tebal, tebal, pj, 5]} />
			<meshStandardMaterial color={warna} roughness={0.9} />
		</mesh>
	);
};

/** Layar kain menggembung: potongan dinding silinder. */
const Layar: React.FC<{p: V3; lebar: number; tinggi: number; warna: string; gembung?: number}> = ({p, lebar, tinggi, warna, gembung = 0.9}) => {
	const r = lebar / (2 * Math.sin(gembung / 2));
	return (
		<mesh position={[p[0], p[1], p[2] - r * Math.cos(gembung / 2)]} rotation={[0, 0, 0]} castShadow receiveShadow>
			<cylinderGeometry args={[r, r * 0.92, tinggi, 20, 1, true, -gembung / 2, gembung]} />
			<meshStandardMaterial color={warna} roughness={0.95} side={THREE.DoubleSide} />
		</mesh>
	);
};

const Kapal: React.FC<{p: V3; layar: string; s?: number; putar?: number}> = ({p, layar, s = 1, putar = 0}) => (
	<group position={p} scale={s} rotation={[0, putar, 0]}>
		{/* lambung melengkung: setengah bola bawah, dipanjangkan */}
		<mesh position={[0, 1.15, 0]} scale={[3.0, 1.15, 0.95]} castShadow receiveShadow>
			<sphereGeometry args={[1, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
			<meshStandardMaterial color={W.kayuTua} roughness={0.8} side={THREE.DoubleSide} />
		</mesh>
		<mesh position={[0, 1.15, 0]} scale={[3.0, 1, 0.95]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
			<circleGeometry args={[1, 32]} />
			<meshStandardMaterial color="#B08A5E" roughness={0.9} />
		</mesh>
		{/* garis lambung */}
		<mesh position={[0, 0.85, 0]} scale={[2.85, 1, 0.9]} rotation={[Math.PI / 2, 0, 0]}>
			<torusGeometry args={[1, 0.05, 6, 40]} />
			<meshStandardMaterial color="#C9A26A" roughness={0.7} />
		</mesh>
		{/* buritan tinggi */}
		<Kotak p={[-2.2, 1.55, 0]} s={[1.1, 0.8, 1.3]} warna={W.kayu} />
		<Kotak p={[-2.2, 1.98, 0]} s={[1.2, 0.08, 1.4]} warna={W.kayuTua} />
		{/* cucur haluan */}
		<Silinder p={[3.4, 1.55, 0]} rAtas={0.05} t={1.6} warna={W.kayuTua} r={[0, 0, 1.15]} seg={6} />
		{/* tiang */}
		<Silinder p={[0.5, 3.7, 0]} rAtas={0.07} rBawah={0.1} t={5.2} warna={W.kayuTua} seg={8} />
		<Silinder p={[-1.3, 3.1, 0]} rAtas={0.06} rBawah={0.08} t={4} warna={W.kayuTua} seg={8} />
		{/* palang layar */}
		<Silinder p={[0.5, 5.45, 0.05]} rAtas={0.04} t={2.6} warna={W.kayuTua} r={[0, 0, Math.PI / 2]} seg={6} />
		<Silinder p={[0.5, 3.2, 0.05]} rAtas={0.04} t={2.8} warna={W.kayuTua} r={[0, 0, Math.PI / 2]} seg={6} />
		<Silinder p={[-1.3, 4.6, 0.05]} rAtas={0.035} t={1.9} warna={W.kayuTua} r={[0, 0, Math.PI / 2]} seg={6} />
		<Layar p={[0.5, 4.35, 0.45]} lebar={2.5} tinggi={2.1} warna={layar} />
		<Layar p={[-1.3, 3.85, 0.4]} lebar={1.8} tinggi={1.4} warna={layar} />
		<Kotak p={[0.5, 6.5, 0]} s={[0.8, 0.45, 0.02]} warna={layar} />
		{/* tali-temali */}
		<Tali a={[0.5, 6.2, 0]} b={[3.95, 1.9, 0]} />
		<Tali a={[0.5, 6.2, 0]} b={[-2.7, 2.0, 0.5]} />
		<Tali a={[0.5, 6.2, 0]} b={[-2.7, 2.0, -0.5]} />
		<Tali a={[-1.3, 5.0, 0]} b={[-2.7, 2.0, 0]} />
		<Tali a={[0.5, 5.4, 0]} b={[0.6, 1.2, 0.9]} />
		<Tali a={[0.5, 5.4, 0]} b={[0.6, 1.2, -0.9]} />
	</group>
);

const Rumah: React.FC<{p: V3; w?: number; d?: number; h?: number; dinding: string; atap: string; putar?: number; atapTinggi?: number}> = ({p, w = 2, d = 2.4, h = 2.6, dinding, atap, putar = 0, atapTinggi = 1.8}) => (
	<group position={p} rotation={[0, putar, 0]}>
		<Kotak p={[0, h / 2, 0]} s={[w, h, d]} warna={dinding} />
		<AtapPelana p={[0, h, 0]} lebar={w + 0.3} panjang={d + 0.3} tinggi={atapTinggi} warna={atap} r={[0, Math.PI / 2, 0]} />
		<Kotak p={[0, 0.7, d / 2 + 0.01]} s={[0.6, 1.3, 0.05]} warna={W.kayuTua} />
		<Kotak p={[-w / 4, h * 0.7, d / 2 + 0.01]} s={[0.45, 0.5, 0.05]} warna="#F3D9A2" />
		<Kotak p={[w / 4, h * 0.7, d / 2 + 0.01]} s={[0.45, 0.5, 0.05]} warna="#F3D9A2" />
	</group>
);

/** Rumah tepi sungai bergaya kota kecil abad 17: sempit, tinggi, atap runcing menghadap depan. */
const RumahRuncing: React.FC<{p: V3; dinding: string; atap?: string; h?: number}> = ({p, dinding, atap = '#8C4B36', h = 3.4}) => (
	<group position={p}>
		<Kotak p={[0, h / 2, 0]} s={[1.6, h, 2]} warna={dinding} />
		<AtapPelana p={[0, h, 0]} lebar={1.75} panjang={2.1} tinggi={1.6} warna={atap} />
		<Kotak p={[0, 0.6, 1.01]} s={[0.5, 1.1, 0.04]} warna={W.kayuTua} />
		<Kotak p={[0, h * 0.72, 1.01]} s={[0.5, 0.55, 0.04]} warna="#F5DDA8" />
		<Kotak p={[0, h + 0.55, 1.06]} s={[0.35, 0.4, 0.04]} warna="#F5DDA8" />
	</group>
);

/** Benteng batu: dinding berbalok, puncak bergerigi, meriam, tiang bendera. */
const Benteng: React.FC<{p: V3; bendera: string}> = ({p, bendera}) => {
	const batu = ['#A99B84', '#B5A78F', '#9C8F79', '#B0A28A'];
	return (
		<group position={p}>
			{Array.from({length: 5}, (_, baris) =>
				Array.from({length: 6}, (_, k) => (
					<Kotak key={`${baris}-${k}`} p={[-2.5 + k * 1 + (baris % 2) * 0.5 - 0.25, 0.22 + baris * 0.44, 1.5]} s={[0.96, 0.4, 0.5]} warna={batu[(baris * 3 + k) % 4]} />
				)),
			)}
			<Kotak p={[0, 1.1, 0]} s={[5.6, 2.2, 3]} warna="#A3957E" />
			{[-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((x) => (
				<Kotak key={x} p={[x, 2.45, 1.5]} s={[0.55, 0.5, 0.5]} warna="#B5A78F" />
			))}
			{/* menara sudut */}
			<Silinder p={[-2.9, 1.6, 1.4]} rAtas={0.75} t={3.2} warna="#9C8F79" seg={12} />
			<Silinder p={[2.9, 1.6, 1.4]} rAtas={0.75} t={3.2} warna="#9C8F79" seg={12} />
			<Kerucut p={[-2.9, 3.6, 1.4]} r0={0.9} t={0.9} warna="#7D4E3A" seg={12} />
			<Kerucut p={[2.9, 3.6, 1.4]} r0={0.9} t={0.9} warna="#7D4E3A" seg={12} />
			{/* meriam */}
			{[-1, 1].map((x) => (
				<group key={x} position={[x, 2.25, 1.9]}>
					<Silinder p={[0, 0.15, 0.35]} rAtas={0.09} rBawah={0.13} t={1.0} warna="#2E2B2A" r={[Math.PI / 2 - 0.15, 0, 0]} logam={0.4} kasar={0.5} />
					<Silinder p={[-0.17, 0, 0]} rAtas={0.16} t={0.06} warna={W.kayuTua} r={[0, 0, Math.PI / 2]} />
					<Silinder p={[0.17, 0, 0]} rAtas={0.16} t={0.06} warna={W.kayuTua} r={[0, 0, Math.PI / 2]} />
				</group>
			))}
			<Silinder p={[0, 4.4, 0]} rAtas={0.06} t={4.4} warna={W.kayuTua} seg={6} />
			<Tali a={[0, 6.5, 0]} b={[0.9, 2.2, 0.8]} tebal={0.015} />
			<Layar p={[0.65, 6.15, 0.15]} lebar={1.2} tinggi={0.75} warna={bendera} gembung={0.6} />
		</group>
	);
};

/** Buah pala terbelah: kulit kuning, biji cokelat mengilap, fuli merah seperti jaring. */
const PalaTerbelah: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => (
	<group position={p} scale={s}>
		{/* belahan kiri & kanan (setengah bola kuning, sisi dalam krem) */}
		{[-1, 1].map((sisi) => (
			<group key={sisi} position={[sisi * 0.62, 0, 0]} rotation={[0, 0, sisi * 0.35]}>
				<mesh castShadow receiveShadow rotation={[0, 0, (sisi * Math.PI) / 2]}>
					<sphereGeometry args={[0.55, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
					<meshStandardMaterial color="#E7C25A" roughness={0.55} side={THREE.DoubleSide} />
				</mesh>
				<mesh rotation={[0, (sisi * Math.PI) / 2, 0]} position={[sisi * 0.001, 0, 0]}>
					<circleGeometry args={[0.53, 40]} />
					<meshStandardMaterial color="#F2E2B6" roughness={0.8} side={THREE.DoubleSide} />
				</mesh>
			</group>
		))}
		{/* biji cokelat mengilap */}
		<mesh position={[0, 0.05, 0]} scale={[0.36, 0.42, 0.34]} castShadow>
			<sphereGeometry args={[1, 40, 30]} />
			<meshStandardMaterial color="#5A3218" roughness={0.18} metalness={0.15} />
		</mesh>
		{/* fuli: pita merah berliku membungkus biji */}
		{Array.from({length: 11}, (_, i) => {
			const a = (i / 11) * Math.PI * 2;
			return (
				<mesh key={i} position={[0, 0.05, 0]} rotation={[0.5 * Math.sin(a * 3), a, 0.35 * Math.cos(a * 2)]} scale={[0.37, 0.43, 0.35]}>
					<torusGeometry args={[1, 0.028, 6, 48, Math.PI * (0.7 + (i % 3) * 0.25)]} />
					<meshStandardMaterial color="#C8261E" roughness={0.35} />
				</mesh>
			);
		})}
	</group>
);

const KotakBesi: React.FC<{p: V3; buka: boolean; s?: number}> = ({p, buka, s = 1}) => (
	<group position={p} scale={s}>
		<Kotak p={[0, 0.22, 0]} s={[0.9, 0.44, 0.62]} warna="#4F8A8B" kasar={0.6} />
		<Kotak p={[0, 0.44, 0]} s={[0.94, 0.05, 0.66]} warna="#B48A3C" logam={0.4} kasar={0.4} />
		<Kotak p={[0, 0.02, 0]} s={[0.94, 0.05, 0.66]} warna="#B48A3C" logam={0.4} kasar={0.4} />
		<group position={[0, 0.46, -0.31]} rotation={[buka ? -1.9 : 0, 0, 0]}>
			<Kotak p={[0, 0.06, 0.31]} s={[0.92, 0.12, 0.64]} warna="#5B9A9A" kasar={0.55} />
		</group>
		<Kotak p={[0, 0.3, 0.32]} s={[0.16, 0.2, 0.03]} warna={W.emas} logam={0.6} kasar={0.35} />
		{buka ? (
			<>
				<Kotak p={[0, 0.47, 0]} s={[0.8, 0.03, 0.56]} warna="#8E3B2E" />
				<Bola p={[0, 0.6, 0]} r={0.14} warna="#6E4228" s={[1, 0.85, 0.85]} detail={3} kasar={0.45} emisi="#FFB65C" emisiKuat={0.08} />
			</>
		) : (
			<Silinder p={[0, 0.2, 0.36]} rAtas={0.07} t={0.04} warna="#C9A33A" r={[Math.PI / 2, 0, 0]} logam={0.6} />
		)}
	</group>
);

const Koin: React.FC<{p: V3; r?: V3}> = ({p, r}) => <Silinder p={p} rAtas={0.11} t={0.03} warna="#FFC93C" r={r} logam={0.55} kasar={0.22} seg={24} emisi="#8A5A00" emisiKuat={0.35} />;

const TumpukKoin: React.FC<{p: V3; n: number}> = ({p, n}) => (
	<group position={p}>
		{Array.from({length: n}, (_, i) => (
			<Koin key={i} p={[((i * 7) % 3) * 0.006, 0.015 + i * 0.032, ((i * 5) % 3) * 0.006]} />
		))}
	</group>
);

const Timbangan: React.FC<{p: V3; miring: number}> = ({p, miring}) => (
	<group position={p}>
		<Silinder p={[0, 0.04, 0]} rAtas={0.35} rBawah={0.45} t={0.08} warna={W.kayuTua} />
		<Silinder p={[0, 0.8, 0]} rAtas={0.05} t={1.5} warna="#B48A3C" logam={0.5} kasar={0.4} />
		<group position={[0, 1.55, 0]} rotation={[0, 0, miring]}>
			<Kotak p={[0, 0, 0]} s={[2.2, 0.06, 0.06]} warna="#B48A3C" logam={0.5} kasar={0.4} />
			{[-1, 1].map((sisi) => (
				<group key={sisi} position={[sisi * 1.05, 0, 0]} rotation={[0, 0, -miring]}>
					<Silinder p={[0, -0.35, 0]} rAtas={0.01} t={0.7} warna="#7A5A2A" seg={4} />
					<Silinder p={[0, -0.72, 0]} rAtas={0.42} rBawah={0.3} t={0.08} warna="#C49A48" logam={0.5} kasar={0.4} />
					{sisi < 0
						? ([[0, -0.6, 0], [0.12, -0.6, 0.08], [-0.12, -0.6, 0.05], [0.04, -0.52, -0.08], [-0.05, -0.6, -0.12]] as V3[]).map((b, i) => (
								<Bola key={i} p={b} r={0.075} warna="#8A5A35" detail={2} kasar={0.6} />
							))
						: Array.from({length: 7}, (_, i) => <Koin key={i} p={[((i % 3) - 1) * 0.12, -0.66 + Math.floor(i / 3) * 0.03, ((i % 2) - 0.5) * 0.15]} />)}
				</group>
			))}
		</group>
	</group>
);

const Karung: React.FC<{p: V3; s?: number; warna?: string}> = ({p, s = 1, warna = '#CDB389'}) => (
	<group position={p} scale={s}>
		<Bola p={[0, 0.45, 0]} r={0.5} warna={warna} s={[1, 0.95, 0.85]} detail={2} />
		<Silinder p={[0, 0.95, 0]} rAtas={0.12} rBawah={0.2} t={0.25} warna={warna} />
	</group>
);

const Meja: React.FC<{p: V3; w: number; d: number; warna?: string}> = ({p, w, d, warna = W.kayuTua}) => (
	<group position={p}>
		<Kotak p={[0, 0.95, 0]} s={[w, 0.1, d]} warna={warna} />
		{[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => (
			<Kotak key={i} p={[(a * (w - 0.2)) / 2, 0.45, (b * (d - 0.2)) / 2]} s={[0.1, 0.9, 0.1]} warna={warna} />
		))}
	</group>
);

const Kursi: React.FC<{p: V3; putar?: number}> = ({p, putar = 0}) => (
	<group position={p} rotation={[0, putar, 0]}>
		<Kotak p={[0, 0.55, 0]} s={[0.6, 0.08, 0.6]} warna={W.kayu} />
		<Kotak p={[0, 1.05, -0.27]} s={[0.6, 1.0, 0.07]} warna={W.kayu} />
		{[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => (
			<Kotak key={i} p={[a * 0.25, 0.27, b * 0.25]} s={[0.06, 0.55, 0.06]} warna={W.kayuTua} />
		))}
	</group>
);

const Lilin: React.FC<{p: V3}> = ({p}) => (
	<group position={p}>
		<Silinder p={[0, 0.03, 0]} rAtas={0.12} t={0.05} warna="#B48A3C" logam={0.5} />
		<Silinder p={[0, 0.22, 0]} rAtas={0.045} t={0.35} warna="#F4EBD5" />
		<Bola p={[0, 0.45, 0]} r={0.05} warna="#FFD37A" s={[1, 1.7, 1]} emisi="#FFB347" emisiKuat={3} />
		<pointLight position={[0, 0.6, 0]} intensity={1.6} distance={5} color="#FFB868" />
	</group>
);

const Dokumen: React.FC<{p: V3; r?: V3; s?: number}> = ({p, r = [-Math.PI / 2, 0, 0.06], s = 1}) => (
	<group position={p} rotation={r} scale={s}>
		<PapanTulisan p={[0, 0, 0]} s={[0.9, 1.2]} teks={['—', '—', 'Breda', '1667', '—', '—']} latar="#EFDDB4" tinta="#5A3A22" ukuran={170} font="PlusJakarta" />
		<Silinder p={[0.25, -0.42, 0.012]} rAtas={0.09} t={0.02} warna="#A3322A" r={[Math.PI / 2, 0, 0]} kasar={0.5} />
	</group>
);

const Kincir: React.FC<{p: V3}> = ({p}) => (
	<group position={p}>
		<Silinder p={[0, 2, 0]} rAtas={0.7} rBawah={1.1} t={4} warna="#B9A386" seg={8} />
		<Kerucut p={[0, 4.5, 0]} r0={0.85} t={1.1} warna="#7D4E3A" seg={8} />
		<group position={[0, 3.8, 0.95]} rotation={[0, 0, 0.5]}>
			{[0, 1, 2, 3].map((i) => (
				<Kotak key={i} p={[Math.cos((i * Math.PI) / 2) * 1.3, Math.sin((i * Math.PI) / 2) * 1.3, 0]} r={[0, 0, (i * Math.PI) / 2]} s={[2.4, 0.45, 0.05]} warna="#E9DCC2" />
			))}
		</group>
	</group>
);

/** Awan lembut di langit jauh. */
const Awan: React.FC<{y?: number; z?: number}> = ({y = 16, z = -70}) => (
	<>
		{([[-14, 0, 0, 1.2], [-8, 1.5, -6, 0.9], [6, 0.5, -3, 1.3], [14, 2, -8, 1], [0, 4, -12, 0.8]] as const).map(([x, dy, dz, k], i) => (
			<group key={i} position={[x, y + dy, z + dz]} scale={k}>
				<Bola p={[0, 0, 0]} r={2.6} warna="#FFF6E6" s={[1.6, 0.7, 1]} detail={2} kasar={1} />
				<Bola p={[2.2, -0.3, 0.3]} r={1.9} warna="#FFF6E6" s={[1.4, 0.7, 1]} detail={2} kasar={1} />
				<Bola p={[-2.3, -0.4, 0.2]} r={1.7} warna="#FFF6E6" s={[1.4, 0.7, 1]} detail={2} kasar={1} />
			</group>
		))}
	</>
);

// ---------- Set ----------
type Varian = {kotak?: 'buka' | 'tutup'; kapal?: 'merah' | 'oranye' | 'keduanya'; bendera?: boolean; benderaKota?: 'merah' | 'oranye'; papan?: boolean};

const SetPantai: React.FC<Varian & {waktu: Waktu}> = ({kotak, kapal, papan, waktu}) => (
	<>
		<Bidang p={[0, 0, 0]} s={[120, 120]} warna={W.pasir} />
		<Bidang p={[0, 0.01, -9]} s={[120, 3]} warna={W.pasirBasah} />
		<Bidang p={[0, 0.03, -40]} s={[200, 60]} warna={waktu === 'senja' ? '#7F9C9A' : W.laut} kasar={0.35} />
		{/* pulau lain di kejauhan */}
		<Bola p={[-26, -2, -60]} r={9} warna="#7E9468" s={[1.6, 0.6, 1]} />
		<Bola p={[30, -3, -70]} r={11} warna="#86996F" s={[1.4, 0.7, 1]} />
		<Kerucut p={[18, 3, -75]} r0={9} t={12} warna="#8DA078" seg={10} />
		{/* bukit pulau di belakang tokoh, kiri */}
		<Bola p={[-14, -1, -2]} r={6} warna={W.rumputTua} s={[1.3, 0.7, 1]} />
		<PohonKelapa p={[-3.4, 0, -1]} tinggi={7} putar={0.9} />
		<PohonKelapa p={[-5.4, 0, -5]} tinggi={6.2} putar={1.3} />
		<PohonKelapa p={[3.8, 0, -2.5]} tinggi={6.8} putar={-0.9} />
		<PohonKelapa p={[6, 0, -7]} tinggi={5.5} putar={-0.5} />
		<PohonPala p={[-5.5, 0, 1.5]} s={1.1} />
		<Awan y={9} z={-55} />
		{/* perahu kayu di pasir */}
		<group position={[2.6, 0, 1.6]} rotation={[0, 0.5, 0.06]}>
			<Kotak p={[0, 0.25, 0]} s={[2.8, 0.45, 0.8]} warna="#3F7A86" />
			<Kotak p={[0, 0.5, 0]} s={[3, 0.08, 0.86]} warna={W.krem} />
			<Kotak p={[0, 0.3, 0.9]} s={[2.4, 0.06, 0.06]} warna={W.kayu} r={[0, 0, 0.02]} />
		</group>
		{/* batu datar tempat kotak besi */}
		<Bola p={[-1.6, 0.05, 4.2]} r={0.9} warna={W.batu} s={[1.4, 0.45, 1]} detail={1} />
		{kotak ? <KotakBesi p={[-1.6, 0.42, 4.2]} buka={kotak === 'buka'} s={0.9} /> : null}
		<Bola p={[2.3, 0.1, 5.5]} r={0.35} warna={W.batu} s={[1.2, 0.6, 1]} />
		<Bola p={[-4, 0.05, 6]} r={0.25} warna="#B9A98F" />
		{papan ? (
			<group position={[2.2, 0, 3.6]} rotation={[0, -0.25, 0]}>
				<Kotak p={[0, 0.9, 0]} s={[0.12, 1.8, 0.12]} warna={W.kayuTua} />
				<PapanTulisan p={[0, 1.65, 0.08]} s={[1.6, 0.8]} teks={['PULAU RUN', '± 3 km']} latar="#C99A62" tinta="#3E2A1A" ukuran={150} />
			</group>
		) : null}
		{kapal === 'merah' || kapal === 'keduanya' ? <Kapal p={[-6, 0, -24]} layar={W.merah} s={1.1} putar={0.2} /> : null}
		{kapal === 'oranye' || kapal === 'keduanya' ? <Kapal p={[7, 0, -20]} layar={W.oranye} s={1.1} putar={-0.3} /> : null}
	</>
);

const SetPulau: React.FC = () => (
	<>
		<Bidang p={[0, 0, 0]} s={[400, 400]} warna={W.laut} kasar={0.35} />
		<Bola p={[0, -3.2, 0]} r={10} warna={W.pasir} s={[1.6, 0.4, 0.75]} detail={3} />
		<Bola p={[-2, -1.5, -1]} r={8.5} warna={W.rumput} s={[1.5, 0.55, 0.65]} detail={3} />
		<Bola p={[-4, 1.2, -1.5]} r={3.5} warna={W.rumputTua} s={[1.4, 0.8, 1]} />
		{([[-9, 1.5, 1], [-6, 2.6, -2], [-2, 3.4, -2.2], [2, 2.6, -1], [5, 1.8, 0.5], [8, 0.9, 0.8], [-4, 3.6, 0.5], [0, 2.8, 1.5], [3.5, 2.2, 2.4], [-7, 1.6, 2.6]] as V3[]).map((t, i) => (
			<PohonPala key={i} p={t} s={0.8} buah={false} />
		))}
		{([[11, 0.2, 2.5], [12.5, 0.1, 0.5], [-12, 0.3, 2.6], [9.6, 0.4, 3.6]] as V3[]).map((t, i) => (
			<PohonKelapa key={i} p={t} tinggi={3.6} putar={i * 1.3} />
		))}
		<group position={[4, 0.1, 9]} rotation={[0, 0.4, 0]}>
			<Kotak p={[0, 0.2, 0]} s={[2, 0.4, 0.6]} warna="#3F7A86" />
			<Kotak p={[0, 0.42, 0]} s={[2.2, 0.06, 0.66]} warna={W.krem} />
		</group>
		<Bola p={[-40, -6, -60]} r={14} warna="#8FA27A" s={[1.6, 0.6, 1]} />
		<Kerucut p={[35, 4, -80]} r0={14} t={20} warna="#97A884" seg={10} />
	</>
);

const SetKebun: React.FC<Varian & {waktu: Waktu; lihatLaut?: boolean; penuh?: boolean}> = ({bendera, waktu, lihatLaut, penuh}) => (
	<>
		<Bidang p={[0, 0, lihatLaut ? 0 : 0]} s={[140, lihatLaut ? 34 : 140]} warna={W.rumput} />
		<Bidang p={[0, 0.01, lihatLaut ? 0 : 0]} s={[2.4, lihatLaut ? 34 : 60]} warna={W.tanah} />
		{lihatLaut ? <Bidang p={[0, -0.3, -60]} s={[300, 90]} warna={waktu === 'senja' ? '#8C9FA0' : W.laut} kasar={0.35} /> : null}
		{lihatLaut ? <Bidang p={[0, -0.1, -18.5]} s={[200, 3]} warna={W.pasir} /> : null}
		{lihatLaut ? <Awan y={12} z={-80} /> : null}
		{Array.from({length: lihatLaut ? 2 : 6}, (_, baris) =>
			[-1, 1].flatMap((sisi) =>
				[0, 1].map((k) => (
					<PohonPala key={`${baris}-${sisi}-${k}`} p={[sisi * (3.2 + k * 4.2), 0, 2 - baris * 5.5 - k * 1.5]} s={1.15 - k * 0.1} bendera={bendera ? W.oranye : undefined} />
				)),
			),
		)}
		{penuh
			? Array.from({length: 5}, (_, baris) =>
					Array.from({length: 7}, (_, k) => (
						<PohonPala key={`pn${baris}-${k}`} p={[-9 + k * 3 + (baris % 2) * 1.5, 0, -3 - baris * 3.2]} s={1.05 + ((k + baris) % 3) * 0.08} />
					)),
				)
			: null}
		<Rumah p={[-7, 0, -18]} dinding="#C9A272" atap="#7D5A3A" putar={0.4} />
		{!lihatLaut ? <Bola p={[10, -2, -32]} r={9} warna={W.rumputTua} s={[1.5, 0.8, 1]} /> : null}
		{!lihatLaut ? <Kerucut p={[-6, 6, -55]} r0={14} t={18} warna="#90A07A" seg={10} /> : null}
		{/* keranjang buah pala */}
		<group position={[1.6, 0, 3.2]}>
			<Silinder p={[0, 0.25, 0]} rAtas={0.45} rBawah={0.32} t={0.5} warna="#B98B52" seg={14} />
			{([[0, 0.5, 0], [0.18, 0.5, 0.1], [-0.15, 0.52, 0.12], [0.05, 0.55, -0.16], [-0.2, 0.48, -0.08]] as V3[]).map((b, i) => (
				<group key={i}>
					<Bola p={b} r={0.13} warna={i === 2 ? '#7A4A2A' : W.pala} detail={2} kasar={0.6} />
					{i === 2 ? <Bola p={[b[0], b[1] + 0.03, b[2] + 0.05]} r={0.07} warna={W.fuli} s={[1, 1, 0.6]} detail={1} /> : null}
				</group>
			))}
		</group>
	</>
);

type Bagian = 'semua' | 'belakang' | 'depan';

const SetGudang: React.FC<Varian & {bagian?: Bagian}> = ({bagian = 'semua'}) => (
	<>
		{bagian !== 'depan' ? (
		<>
		<Bidang p={[0, 0, 0]} s={[30, 30]} warna="#B88E62" />
		<pointLight position={[0, 4, 4]} intensity={10} distance={16} color="#FFE2B8" />
		{Array.from({length: 14}, (_, i) => (
			<Kotak key={i} p={[-9 + i * 1.4, 3, -5]} s={[1.35, 6, 0.2]} warna={i % 2 ? '#C49A6C' : '#B98E62'} bayangan={false} />
		))}
		<Kotak p={[-3, 3.2, -4.85]} s={[1.8, 1.4, 0.1]} warna="#FFE3B0" bayangan={false} />
		<Kotak p={[3.5, 3.2, -4.85]} s={[1.8, 1.4, 0.1]} warna="#FFE3B0" bayangan={false} />
		<pointLight position={[-3, 3.2, -3.5]} intensity={6} distance={12} color="#FFD49A" />
		<pointLight position={[3.5, 3.2, -3.5]} intensity={6} distance={12} color="#FFD49A" />
		{/* peti koin */}
		<group position={[-3.4, 0, 1.2]}>
			<Kotak p={[0, 0.4, 0]} s={[1.4, 0.8, 0.9]} warna={W.kayuTua} />
			<Kotak p={[0, 0.82, 0]} s={[1.3, 0.06, 0.8]} warna={W.emas} logam={0.6} kasar={0.35} />
			{Array.from({length: 22}, (_, i) => (
				<Koin key={i} p={[((i % 5) - 2) * 0.24, 0.88 + (i % 3) * 0.03, (Math.floor(i / 5) - 2) * 0.17]} r={[0.25 * (i % 3), 0, 0.2 * (i % 4)]} />
			))}
			{([[-0.4, 0.86, 0.1, 7], [0.3, 0.86, -0.15, 10], [0.05, 0.86, 0.25, 5]] as const).map(([x, y, z, n], i) => (
				<TumpukKoin key={`t${i}`} p={[x, y, z]} n={n} />
			))}
		</group>
		{Array.from({length: 9}, (_, i) => (
			<Koin key={i} p={[-2.2 + (i % 4) * 0.28, 0.02, 1.9 + Math.floor(i / 4) * 0.2]} />
		))}
		<Karung p={[3.2, 0, -1]} />
		<Karung p={[4.2, 0, -0.6]} s={0.9} warna="#C4A67A" />
		<Karung p={[3.6, 0, 0.6]} s={1.05} />
		<Karung p={[-5, 0, -2]} s={1.1} warna="#C4A67A" />
		<Kotak p={[5.2, 0.45, -2.6]} s={[1, 0.9, 1]} warna={W.kayu} />
		<Kotak p={[5.2, 1.3, -2.6]} s={[0.8, 0.8, 0.8]} warna="#8A6040" />
		</>
		) : null}
		{bagian !== 'belakang' ? (
			<>
				<Meja p={[0, 0, 0]} w={3.6} d={1.6} warna={W.kayu} />
				<Timbangan p={[0, 1.0, 0]} miring={-0.2} />
				<TumpukKoin p={[1.35, 1.0, 0.45]} n={9} />
				<TumpukKoin p={[1.6, 1.0, 0.2]} n={6} />
				<TumpukKoin p={[-1.45, 1.0, 0.5]} n={5} />
				{bagian === 'depan' ? <pointLight position={[0, 3, 4]} intensity={10} distance={14} color="#FFE2B8" /> : null}
			</>
		) : null}
	</>
);

const SetRuang: React.FC<Varian> = () => (
	<>
		<Bidang p={[0, 0, 0]} s={[30, 30]} warna="#7A5236" />
		<Kotak p={[0, 3.5, -5]} s={[20, 7, 0.2]} warna="#E6D3AE" bayangan={false} />
		<pointLight position={[0, 3.5, 3]} intensity={12} distance={16} color="#FFE2B8" />
		<Kotak p={[0, 0.5, -4.85]} s={[20, 1, 0.1]} warna="#8A6040" bayangan={false} />
		<Kotak p={[-7, 3.5, 0]} s={[0.2, 7, 14]} warna="#CDB590" bayangan={false} />
		{/* jendela tinggi */}
		<Kotak p={[2.6, 3.4, -4.85]} s={[1.6, 2.6, 0.08]} warna="#FFF0CC" bayangan={false} />
		<Kotak p={[2.6, 3.4, -4.8]} s={[0.08, 2.6, 0.06]} warna={W.kayuTua} />
		<Kotak p={[2.6, 3.4, -4.8]} s={[1.6, 0.08, 0.06]} warna={W.kayuTua} />
		<Kotak p={[-2.6, 3.4, -4.85]} s={[1.6, 2.6, 0.08]} warna="#FFF0CC" bayangan={false} />
		<Kotak p={[-2.6, 3.4, -4.8]} s={[0.08, 2.6, 0.06]} warna={W.kayuTua} />
		<Kotak p={[-2.6, 3.4, -4.8]} s={[1.6, 0.08, 0.06]} warna={W.kayuTua} />
		{/* tirai merah */}
		<Kotak p={[4.1, 3.6, -4.7]} s={[0.6, 3.2, 0.1]} warna="#9A3B30" />
		<Kotak p={[-4.1, 3.6, -4.7]} s={[0.6, 3.2, 0.1]} warna="#9A3B30" />
		<Meja p={[0, 0, -0.5]} w={4.2} d={1.8} />
		<Kotak p={[0, 1.01, -0.5]} s={[3.6, 0.02, 1.3]} warna="#55703F" />
		<Kursi p={[-2.6, 0, -0.5]} putar={Math.PI / 2} />
		<Kursi p={[2.6, 0, -0.5]} putar={-Math.PI / 2} />
		<Lilin p={[-1.2, 1.02, -0.9]} />
		<Lilin p={[1.3, 1.02, -0.9]} />
		<Dokumen p={[0.1, 1.035, -0.3]} />
		<Dokumen p={[-0.9, 1.03, -0.2]} r={[-Math.PI / 2, 0, -0.3]} s={0.8} />
		{/* pena bulu */}
		<Silinder p={[0.75, 1.06, -0.1]} rAtas={0.01} rBawah={0.02} t={0.7} warna="#F1E8D8" r={[0, 0, 1.3]} />
	</>
);

const SetKota: React.FC<Varian & {waktu: Waktu}> = ({kapal, benderaKota = 'oranye'}) => (
	<>
		<Bidang p={[0, 0, 0]} s={[200, 200]} warna="#6C9A98" kasar={0.35} />
		<Kotak p={[0, 0.3, -8]} s={[80, 0.6, 14]} warna="#9AA25E" />
		<Kotak p={[0, 0.35, -1.4]} s={[80, 0.5, 0.8]} warna="#B79868" />
		{/* dermaga */}
		<Kotak p={[3, 0.5, 1.5]} s={[1.6, 0.12, 5]} warna={W.kayu} />
		{[-1, 1].flatMap((a) => [0, 1, 2].map((b) => <Silinder key={`${a}-${b}`} p={[3 + a * 0.7, 0.2, -0.2 + b * 1.6]} rAtas={0.08} t={0.9} warna={W.kayuTua} seg={6} />))}
		{(['#C98E5C', '#B7604A', '#D8B57E', '#9C6B4E', '#C9A06A', '#A65A44', '#D3A36E', '#B9805A'] as const).map((w, i) => (
			<RumahRuncing key={i} p={[-9 + i * 1.75, 0.6, -4 - (i % 2) * 0.4]} dinding={w} h={3 + (i % 3) * 0.5} atap={i % 2 ? '#7E4636' : '#8F5A3E'} />
		))}
		{([-3, 4] as const).map((x, i) => (
			<RumahRuncing key={`b${i}`} p={[x, 0.6, -9]} dinding="#C4A27A" h={3.2} />
		))}
		<Kincir p={[9.5, 0.6, -6]} />
		<Benteng p={[-13, 0.6, -5]} bendera={benderaKota === 'merah' ? W.merah : W.oranye} />
		{Array.from({length: 6}, (_, i) => (
			<PohonPala key={i} p={[-16 + i * 6.5, 0.6, -12 - (i % 2) * 2]} s={0.9} buah={false} />
		))}
		{kapal === 'merah' || kapal === 'keduanya' ? <Kapal p={[-4, 0, 6]} layar={W.merah} s={0.9} putar={-0.15} /> : null}
		{kapal === 'oranye' ? <Kapal p={[-4, 0, 6]} layar={W.oranye} s={0.9} putar={-0.15} /> : null}
		{/* kambing kecil */}
		<group position={[6.5, 0.6, -1.8]} rotation={[0, -0.6, 0]}>
			<Bola p={[0, 0.45, 0]} r={0.3} warna="#EFE6D6" s={[1.4, 0.9, 0.9]} />
			<Bola p={[0.42, 0.65, 0]} r={0.17} warna="#EFE6D6" />
			{[[-0.25, -0.12], [-0.25, 0.12], [0.25, -0.12], [0.25, 0.12]].map(([a, b], i) => (
				<Silinder key={i} p={[a, 0.15, b]} rAtas={0.04} t={0.3} warna="#6B5A48" seg={6} />
			))}
		</group>
	</>
);

const SetPala: React.FC = () => (
	<>
		<Bidang p={[0, 0, 0]} s={[40, 40]} warna={W.rumput} />
		{/* alas daun pisang */}
		<mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0.3]} scale={[1, 0.45, 1]} receiveShadow>
			<circleGeometry args={[1.8, 32]} />
			<meshStandardMaterial color="#5E8A3A" roughness={0.6} />
		</mesh>
		<PalaTerbelah p={[0, 0.58, 0]} />
		<Bola p={[1.5, 0.3, -0.6]} r={0.3} warna="#E7C25A" detail={3} kasar={0.55} />
		<PohonPala p={[-3, 0, -5]} s={1.3} />
		<PohonPala p={[3.2, 0, -7]} s={1.3} />
		<PohonPala p={[0, 0, -10]} s={1.3} />
		<pointLight position={[1.5, 2.2, 2.5]} intensity={6} distance={8} color="#FFF0D0" />
	</>
);

// ---------- Daftar sudut kamera ----------
export type SudutSet = {set: 'pantai' | 'pulau' | 'kebun' | 'gudang' | 'ruang' | 'kota' | 'pala'; waktu: Waktu; pos: V3; lihat: V3; fov?: number; varian?: Varian; lihatLaut?: boolean; penuh?: boolean; bagian?: Bagian};

export const SUDUT: Record<string, SudutSet> = {
	'pala-terbelah': {set: 'pala', waktu: 'siang', pos: [0.5, 2.3, 3.6], lihat: [0, 0.45, 0], fov: 38},
	'gudang-timbangan-belakang': {set: 'gudang', waktu: 'dalam', pos: [-0.1, 2.3, 7.8], lihat: [-0.1, 1.5, 0], fov: 44, bagian: 'belakang'},
	'gudang-timbangan-depan': {set: 'gudang', waktu: 'dalam', pos: [-0.1, 2.3, 7.8], lihat: [-0.1, 1.5, 0], fov: 44, bagian: 'depan'},
	'kebun-penuh-senja': {set: 'kebun', waktu: 'sore', pos: [0, 1.6, 8], lihat: [0, 1.7, -4], fov: 48, penuh: true},
	'pantai-kotak-buka': {set: 'pantai', waktu: 'siang', pos: [-1.4, 1.9, 6.0], lihat: [-1.6, 0.7, 4.2], fov: 38, varian: {kotak: 'buka'}},
	'pantai-kotak-tutup': {set: 'pantai', waktu: 'sore', pos: [-1.1, 1.5, 6.6], lihat: [-1.6, 0.6, 4.2], fov: 46, varian: {kotak: 'tutup'}},
	'pantai-sedang': {set: 'pantai', waktu: 'siang', pos: [0, 2.6, 14], lihat: [0, 1.1, 0], fov: 50},
	'pantai-sedang-sore': {set: 'pantai', waktu: 'sore', pos: [0.3, 2.6, 14], lihat: [0.3, 1.1, 0], fov: 50, varian: {kotak: 'buka'}},
	'pantai-rendah': {set: 'pantai', waktu: 'siang', pos: [1.2, 0.8, 11], lihat: [0.8, 2.0, 0], fov: 52},
	'pantai-jalan': {set: 'pantai', waktu: 'siang', pos: [-1, 2.6, 15], lihat: [-1, 1.2, 0], fov: 52},
	'pantai-papan': {set: 'pantai', waktu: 'siang', pos: [2.5, 1.9, 8.2], lihat: [2.2, 1.45, 3.6], fov: 38, varian: {papan: true}},
	'pantai-kapal-merah': {set: 'pantai', waktu: 'siang', pos: [-0.5, 2.0, 7], lihat: [-4.5, 2.6, -24], fov: 36, varian: {kapal: 'merah'}},
	'pantai-kapal-oranye': {set: 'pantai', waktu: 'siang', pos: [0.8, 2.0, 7], lihat: [6.5, 2.6, -20], fov: 36, varian: {kapal: 'oranye'}},
	'pulau-lebar': {set: 'pulau', waktu: 'siang', pos: [4, 13, 30], lihat: [0, 0.5, 0], fov: 40},
	'kebun-sedang': {set: 'kebun', waktu: 'siang', pos: [0, 1.7, 10], lihat: [0, 2.2, -4], fov: 44},
	'kebun-sedang-sore': {set: 'kebun', waktu: 'sore', pos: [0.8, 1.7, 10], lihat: [0.4, 2.2, -4], fov: 44},
	'kebun-bendera': {set: 'kebun', waktu: 'siang', pos: [0, 9, 14], lihat: [0, 1.5, -8], fov: 46, varian: {bendera: true}},
	'kebun-pala-dekat': {set: 'kebun', waktu: 'siang', pos: [1.6, 1.6, 5.0], lihat: [1.6, 0.4, 3.2], fov: 34},
	'kebun-senja-laut': {set: 'kebun', waktu: 'senja', pos: [0, 2.4, 10], lihat: [0, 0.6, -20], fov: 50, lihatLaut: true},
	'gudang-timbangan': {set: 'gudang', waktu: 'dalam', pos: [-0.1, 2.3, 7.8], lihat: [-0.1, 1.5, 0], fov: 44},
	'gudang-peti': {set: 'gudang', waktu: 'dalam', pos: [-2.6, 2.7, 3.2], lihat: [-3.3, 0.7, 1.2], fov: 40},
	'gudang-sedang': {set: 'gudang', waktu: 'dalam', pos: [1, 1.8, 7], lihat: [0.5, 2.0, -2], fov: 46},
	'ruang-dokumen': {set: 'ruang', waktu: 'dalam', pos: [0.15, 2.5, 0.95], lihat: [0.1, 1.03, 0.0], fov: 40},
	'ruang-sedang': {set: 'ruang', waktu: 'dalam', pos: [2.2, 1.8, 6.5], lihat: [-0.2, 1.8, -2], fov: 46},
	'ruang-meja': {set: 'ruang', waktu: 'dalam', pos: [0, 1.9, 2.6], lihat: [0, 1.15, -0.6], fov: 46},
	'kota-lebar': {set: 'kota', waktu: 'siang', pos: [2, 6, 22], lihat: [0, 1.5, -4], fov: 46},
	'kota-kapal-merah': {set: 'kota', waktu: 'siang', pos: [4, 2.4, 16], lihat: [-3.5, 2.2, 4], fov: 44, varian: {kapal: 'merah', benderaKota: 'merah'}},
	'kota-kapal-oranye-bendera': {set: 'kota', waktu: 'siang', pos: [-11, 2.6, 9], lihat: [-13, 3.8, -5], fov: 40, varian: {benderaKota: 'oranye'}},
	'kota-bendera-merah': {set: 'kota', waktu: 'siang', pos: [-11, 2.6, 9], lihat: [-13, 3.8, -5], fov: 40, varian: {benderaKota: 'merah', kapal: 'merah'}},
	'kota-atas': {set: 'kota', waktu: 'sore', pos: [8, 12, 12], lihat: [2, 1, -4], fov: 42},
};

loadFont({family: 'PlusJakarta', url: staticFile('fonts/PlusJakartaSans.ttf'), weight: '800'});

export const Set3D: React.FC<{sudut: string}> = ({sudut}) => {
	const {width, height} = useVideoConfig();
	const s = SUDUT[sudut];
	const [siap, setSiap] = useState(false);
	const [h] = useState(() => delayRender('font'));
	useEffect(() => {
		document.fonts.load('800 120px PlusJakarta').then(() => {
			setSiap(true);
			continueRender(h);
		});
	}, [h]);
	if (!s) throw new Error(`Sudut tidak dikenal: ${sudut}`);
	const v = s.varian ?? {};
	return (
		<AbsoluteFill>
			{siap ? (
				<ThreeCanvas
					width={width}
					height={height}
					shadows={{type: THREE.PCFShadowMap}}
					gl={{toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05, alpha: true, premultipliedAlpha: false}}
				>
					<Kamera pos={s.pos} lihat={s.lihat} fov={s.fov} />
					{s.bagian === 'depan' ? null : <Suasana waktu={s.waktu} kabutDekat={s.set === 'pulau' ? 40 : s.set === 'ruang' || s.set === 'gudang' ? 10 : 14} kabutJauh={s.set === 'pulau' ? 140 : s.set === 'ruang' || s.set === 'gudang' ? 30 : 70} luasBayangan={s.set === 'pulau' ? 30 : 18} />}
					{s.bagian === 'depan' ? <><hemisphereLight args={['#FFE6C4', '#8B6A4F', 1.3]} /><directionalLight position={[5, 8, 6]} intensity={2} color="#FFD7A0" /></> : null}
					{s.set === 'pantai' ? <SetPantai {...v} waktu={s.waktu} /> : null}
					{s.set === 'pulau' ? <SetPulau /> : null}
					{s.set === 'kebun' ? <SetKebun {...v} waktu={s.waktu} lihatLaut={s.lihatLaut} penuh={s.penuh} /> : null}
					{s.set === 'pala' ? <SetPala /> : null}
					{s.set === 'gudang' ? <SetGudang {...v} bagian={s.bagian} /> : null}
					{s.set === 'ruang' ? <SetRuang {...v} /> : null}
					{s.set === 'kota' ? <SetKota {...v} waktu={s.waktu} /> : null}
				</ThreeCanvas>
			) : null}
		</AbsoluteFill>
	);
};
