// Bentuk dasar 3D untuk set Bulat Lidi: hanya kotak, silinder, bidang, kerucut, bola. Material lembut tanpa tekstur foto.
import React, {useLayoutEffect, useMemo} from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';

type V3 = [number, number, number];

export const Mat: React.FC<{warna: string; kasar?: number; emisi?: string; emisiKuat?: number; logam?: number}> = ({warna, kasar = 0.85, emisi, emisiKuat = 0, logam = 0}) => (
	<meshStandardMaterial color={warna} roughness={kasar} metalness={logam} emissive={emisi ?? '#000000'} emissiveIntensity={emisiKuat} />
);

export const Kotak: React.FC<{p: V3; s: V3; warna: string; r?: V3; bayangan?: boolean; kasar?: number; logam?: number}> = ({p, s, warna, r, bayangan = true, kasar, logam}) => (
	<mesh position={p} rotation={r} castShadow={bayangan} receiveShadow>
		<boxGeometry args={s} />
		<Mat warna={warna} kasar={kasar} logam={logam} />
	</mesh>
);

export const Silinder: React.FC<{p: V3; rAtas: number; rBawah?: number; t: number; warna: string; r?: V3; seg?: number; kasar?: number; logam?: number; emisi?: string; emisiKuat?: number}> = ({
	p, rAtas, rBawah, t, warna, r, seg = 24, kasar, logam, emisi, emisiKuat,
}) => (
	<mesh position={p} rotation={r} castShadow receiveShadow>
		<cylinderGeometry args={[rAtas, rBawah ?? rAtas, t, seg]} />
		<Mat warna={warna} kasar={kasar} logam={logam} emisi={emisi} emisiKuat={emisiKuat} />
	</mesh>
);

export const Kerucut: React.FC<{p: V3; r0: number; t: number; warna: string; seg?: number; rot?: V3}> = ({p, r0, t, warna, seg = 24, rot}) => (
	<mesh position={p} rotation={rot} castShadow receiveShadow>
		<coneGeometry args={[r0, t, seg]} />
		<Mat warna={warna} />
	</mesh>
);

export const Bola: React.FC<{p: V3; r: number; warna: string; s?: V3; detail?: number; kasar?: number; emisi?: string; emisiKuat?: number}> = ({p, r, warna, s, detail = 1, kasar, emisi, emisiKuat}) => (
	<mesh position={p} scale={s} castShadow receiveShadow>
		<icosahedronGeometry args={[r, detail]} />
		<Mat warna={warna} kasar={kasar} emisi={emisi} emisiKuat={emisiKuat} />
	</mesh>
);

export const Bidang: React.FC<{p: V3; s: [number, number]; warna: string; r?: V3; kasar?: number}> = ({p, s, warna, r = [-Math.PI / 2, 0, 0], kasar}) => (
	<mesh position={p} rotation={r} receiveShadow>
		<planeGeometry args={s} />
		<Mat warna={warna} kasar={kasar} />
	</mesh>
);

/** Atap pelana (prisma segitiga). */
export const AtapPelana: React.FC<{p: V3; lebar: number; panjang: number; tinggi: number; warna: string; r?: V3}> = ({p, lebar, panjang, tinggi, warna, r}) => {
	const geo = useMemo(() => {
		const sh = new THREE.Shape();
		sh.moveTo(-lebar / 2, 0);
		sh.lineTo(lebar / 2, 0);
		sh.lineTo(0, tinggi);
		sh.lineTo(-lebar / 2, 0);
		const g = new THREE.ExtrudeGeometry(sh, {depth: panjang, bevelEnabled: false});
		g.translate(0, 0, -panjang / 2);
		return g;
	}, [lebar, panjang, tinggi]);
	return (
		<mesh position={p} rotation={r} geometry={geo} castShadow receiveShadow>
			<Mat warna={warna} />
		</mesh>
	);
};

/** Tulisan di benda (papan, dokumen): tekstur kanvas buatan sendiri. */
export const PapanTulisan: React.FC<{p: V3; s: [number, number]; teks: string[]; latar: string; tinta: string; r?: V3; ukuran?: number; font?: string}> = ({
	p, s, teks, latar, tinta, r, ukuran = 120, font = 'PlusJakarta',
}) => {
	const tex = useMemo(() => {
		const c = document.createElement('canvas');
		c.width = 1024;
		c.height = Math.round((1024 * s[1]) / s[0]);
		const x = c.getContext('2d')!;
		x.fillStyle = latar;
		x.fillRect(0, 0, c.width, c.height);
		x.fillStyle = tinta;
		x.textAlign = 'center';
		x.textBaseline = 'middle';
		x.font = `800 ${ukuran}px ${font}`;
		teks.forEach((t, i) => {
			const y = (c.height * (i + 1)) / (teks.length + 1);
			// '—' = garis tulisan tangan (tanpa huruf)
			if (t === '—') {
				x.fillRect(c.width * 0.15, y - 6, c.width * (0.55 + ((i * 37) % 20) / 100), 12);
			} else x.fillText(t, c.width / 2, y);
		});
		const t = new THREE.CanvasTexture(c);
		t.colorSpace = THREE.SRGBColorSpace;
		t.anisotropy = 8;
		return t;
	}, [s, teks, latar, tinta, ukuran, font]);
	return (
		<mesh position={p} rotation={r} castShadow receiveShadow>
			<planeGeometry args={s} />
			<meshStandardMaterial map={tex} roughness={0.9} />
		</mesh>
	);
};

/** Kamera diam: posisi, arah pandang, fov. */
export const Kamera: React.FC<{pos: V3; lihat: V3; fov?: number}> = ({pos, lihat, fov = 40}) => {
	const {camera} = useThree();
	useLayoutEffect(() => {
		camera.position.set(...pos);
		(camera as THREE.PerspectiveCamera).fov = fov;
		camera.lookAt(...lihat);
		camera.updateProjectionMatrix();
	}, [camera, pos, lihat, fov]);
	return null;
};

export type Waktu = 'siang' | 'sore' | 'senja' | 'dalam';

export const SUASANA: Record<Waktu, {langit: string; kabut: string; matahari: string; kuat: number; hLangit: string; hTanah: string; hKuat: number; arah: V3}> = {
	siang: {langit: '#F3E4C6', kabut: '#F1E2C4', matahari: '#FFE2B0', kuat: 2.4, hLangit: '#FFF3DC', hTanah: '#B58C5C', hKuat: 1.1, arah: [6, 10, 5]},
	sore: {langit: '#F2CF9E', kabut: '#EFC795', matahari: '#FFC27A', kuat: 2.3, hLangit: '#FFE3BC', hTanah: '#A9724A', hKuat: 0.95, arah: [-8, 6, 4]},
	senja: {langit: '#E9A98A', kabut: '#DE9F86', matahari: '#FF9E6B', kuat: 1.7, hLangit: '#F7C7A6', hTanah: '#7E5248', hKuat: 0.8, arah: [-9, 3, -2]},
	dalam: {langit: '#5B3E2C', kabut: '#4A3226', matahari: '#FFD7A0', kuat: 2.0, hLangit: '#FFE6C4', hTanah: '#8B6A4F', hKuat: 1.3, arah: [5, 8, 6]},
};

/** Cahaya hangat + langit + kabut tipis. */
export const Suasana: React.FC<{waktu: Waktu; kabutDekat?: number; kabutJauh?: number; luasBayangan?: number}> = ({waktu, kabutDekat = 14, kabutJauh = 60, luasBayangan = 20}) => {
	const s = SUASANA[waktu];
	return (
		<>
			<color attach="background" args={[s.langit]} />
			<fog attach="fog" args={[s.kabut, kabutDekat, kabutJauh]} />
			<hemisphereLight args={[s.hLangit, s.hTanah, s.hKuat]} />
			<directionalLight
				position={s.arah}
				intensity={s.kuat}
				color={s.matahari}
				castShadow
				shadow-mapSize-width={2048}
				shadow-mapSize-height={2048}
				shadow-camera-left={-luasBayangan}
				shadow-camera-right={luasBayangan}
				shadow-camera-top={luasBayangan}
				shadow-camera-bottom={-luasBayangan}
				shadow-camera-far={80}
				shadow-bias={-0.0004}
				shadow-radius={6}
			/>
		</>
	);
};
