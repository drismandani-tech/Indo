// Isi kanvas 3D: lampu, kabut, kamera, tokoh, dan semua dunia. Diatur per adegan dari detik.
import React, {useLayoutEffect} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {DuniaKampung, KULKAS, MEJA} from './Dapur';
import {DuniaBawang} from './DalamBawang';
import {Budi, Nenek} from './Karakter';
import {Bentuk, Model} from './toon';
import {Langit, Matahari, PartikelGas, UapDingin, Kilau, acak, teksturBulat} from './Efek';
import {Alarm, Saraf} from './Saraf';
import {bidikan, BAWANG_TALENAN, KEPALA_BUDI} from './Kamera';
import {fase, halus, keluarBack, lerp} from './waktu';

type V3 = [number, number, number];


// Pisau di tangan: gagang di genggaman, mata pisau keluar searah lengan (sumbu -y tangan)
const Pisau: React.FC<{skala?: number; putar?: number}> = ({skala = 0.5, putar = Math.PI / 2}) => (
  <group rotation={[0, putar, 0]}>
    <group position={[0, -0.2 * skala, 0]}>
      <Model src="food/cooking-knife" scale={skala} rotation={[0, 0, Math.PI / 2]} position={[0, -0.0, 0]} />
    </group>
  </group>
);

// Dingklik untuk Budi + bawang yang sedang dipotong di talenan (adegan akhir)
const MejaBudi: React.FC<{n: number}> = ({n}) => (
  <group>
    <Bentuk geo={<boxGeometry args={[0.42, 0.05, 0.3]} />} color="#9a6a3e" position={[-0.25, 0.245, -1.32]} />
    {[-1, 1].map((s) => (
      <Bentuk key={s} geo={<boxGeometry args={[0.05, 0.17, 0.26]} />} color="#8a5c34" position={[-0.25 + s * 0.16, 0.135, -1.32]} />
    ))}
    <Model src="food/onion-half" scale={1.0} position={[-0.2, 0.78, -0.94]} rotation={[0, 0.2, -Math.PI / 2]} />
    {Array.from({length: n}).map((_, i) => (
      <Bentuk
        key={i}
        geo={<torusGeometry args={[0.042 - (i % 3) * 0.005, 0.01, 6, 16]} />}
        color="#f1e3ef"
        position={[-0.5 + (i % 3) * 0.06, 0.79 + Math.floor(i / 3) * 0.014, -0.86 + (i % 2) * 0.07]}
        rotation={[Math.PI / 2, 0, 0]}
        garis={3}
      />
    ))}
  </group>
);

const Kamera: React.FC<{t: number}> = ({t}) => {
  const {camera, scene} = useThree();
  const b = bidikan(t);
  // goyangan halus terus-menerus (kamera tidak pernah diam total) + guncangan adegan
  const g = b.guncang ?? 0;
  const ox = Math.sin(t * 0.9) * 0.012 + Math.sin(t * 23) * 0.008 * g + Math.sin(t * 37) * 0.004 * g;
  const oy = Math.cos(t * 0.7) * 0.01 + Math.cos(t * 29) * 0.007 * g;
  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.position.set(b.pos[0] + ox, b.pos[1] + oy, b.pos[2]);
    cam.lookAt(b.lihat[0] + ox * 0.5, b.lihat[1] + oy * 0.5, b.lihat[2]);
    cam.rotateZ((b.roll ?? 0) + Math.sin(t * 0.5) * 0.004 + Math.sin(t * 19) * 0.01 * g);
    cam.fov = b.fov;
    cam.near = 0.05;
    cam.far = 400;
    cam.updateProjectionMatrix();
    // kabut: di dunia sel tidak dipakai
    const diSel = (t >= 9.7 && t < 20.6);
    scene.fog = diSel ? null : new THREE.Fog('#cfe2f2', t < 3 ? 22 : 12, t < 3 ? 95 : 70);
  });
  return null;
};

export const Panggung: React.FC<{t: number}> = ({t}) => {
  const diSel = t >= 9.7 && t < 20.6;
  const diLuar = t < 3;

  // ---------- pengaturan tokoh per adegan ----------
  let budi: React.ComponentProps<typeof Budi> = {t, position: [-0.3, 0.07, -1.5]};
  let nenek: React.ComponentProps<typeof Nenek> = {t, position: [0.55, 0.07, -1.6], rotation: [0, -0.3, 0]};
  let bawangDiTalenan = true;
  let gasDapur: ((i: number) => V3 | null) | null = null;
  let saraf = 0;
  let alarm = 0;
  let pintuKulkas = 0;
  let potonganBudi = 0;
  let pisauBudi: React.ReactNode = null;
  let uapMangkuk = 0;
  let kilauPisau = -1;

  if (t < 3) {
    budi = {...budi, ekspresi: 'biasa', lenganKanan: [-0.9, 0, -0.2]};
    nenek = {...nenek, lenganKiri: [-1.0 + Math.sin(t * 5) * 0.1, 0, 0.1]};
  } else if (t < 6) {
    const nangis = fase(t, 4.3, 5.4);
    budi = {
      ...budi,
      ekspresi: t < 4.3 ? 'biasa' : 'nangis',
      airMata: nangis,
      pegang: 'bawang',
      lenganKanan: [lerp(-0.6, -1.45, halus(fase(t, 3, 3.8))), 0, lerp(-0.2, 0.42, halus(fase(t, 3, 3.8)))],
      lenganKiri: [-0.3, 0, 0.25],
    };
    bawangDiTalenan = false;
  } else if (t < 9) {
    budi = {...budi, ekspresi: 'lebay', airMata: 1.3, pegang: null};
    bawangDiTalenan = false;
    nenek = {t, position: [0.22, 0.07, -2.55], rotation: [0, -0.1, 0], lenganKiri: [-1.1 + Math.sin(t * 4) * 0.15, 0, 0.2]};
  } else if (t < 20.6) {
    budi = {...budi, ekspresi: 'nangis', airMata: 0.6};
  } else if (t < 23) {
    budi = {...budi, ekspresi: 'biasa'};
    const p0 = fase(t, 20.6, 23);
    gasDapur = (i) => {
      const d = ((t - 20.6) * 0.45 + acak(i, 1) * 0.7) % 1.1;
      if (d > 1) return null;
      const a = BAWANG_TALENAN;
      const b: V3 = [KEPALA_BUDI[0] + (acak(i, 2) - 0.5) * 0.2, KEPALA_BUDI[1] + (acak(i, 3) - 0.5) * 0.12, KEPALA_BUDI[2] + 0.28];
      const s = Math.sin(d * Math.PI);
      return [lerp(a[0], b[0], d) + Math.sin(d * 7 + i) * 0.06 * s, lerp(a[1], b[1], d) + s * 0.1, lerp(a[2], b[2], d) + Math.cos(d * 5 + i) * 0.04 * s + p0 * 0];
    };
    if (t > 22.2) budi = {...budi, ekspresi: 'nangis', airMata: 0.3};
  } else if (t < 28) {
    budi = {...budi, ekspresi: t < 24 ? 'melongo' : 'nangis', airMata: t < 25 ? 0.4 : 0.9};
    saraf = halus(fase(t, 23.4, 25.0));
    alarm = keluarBack(fase(t, 25.3, 25.9));
    gasDapur = (i) => {
      if (i > 14) return null;
      const a = acak(i, 4) * Math.PI * 2;
      const r = 0.08 + acak(i, 5) * 0.14 + Math.sin(t * 2 + i) * 0.015;
      return [KEPALA_BUDI[0] - 0.085 + Math.cos(a) * r, KEPALA_BUDI[1] + Math.sin(a) * r * 0.7, KEPALA_BUDI[2] + 0.3 + acak(i, 6) * 0.06];
    };
  } else if (t < 32) {
    budi = {...budi, ekspresi: 'lebay', airMata: 2 + fase(t, 28, 29)};
    const sapu = fase(t, 28.4, 31);
    gasDapur = (i) => {
      if (i > 14) return null;
      const a = acak(i, 4) * Math.PI * 2;
      const r = 0.15 + acak(i, 5) * 0.12 + sapu * (1.2 + acak(i, 7));
      if (sapu > 0.95) return null;
      return [KEPALA_BUDI[0] + Math.cos(a) * r, KEPALA_BUDI[1] + Math.sin(a) * r * 0.6 - sapu * 0.3, KEPALA_BUDI[2] + 0.25 + sapu * 0.2];
    };
  } else if (t < 36) {
    const potong = Math.max(0, Math.sin(t * Math.PI * 2 * 1.3));
    nenek = {
      t,
      position: [0.15, 0.07, -1.55],
      rotation: [0, -0.05, 0],
      lenganKanan: [-1.15 + potong * 0.35, 0, -0.1],
      lenganKiri: [-0.95, 0, 0.35],
      pegangKanan: <Pisau skala={0.42} putar={0} />,
    };
    budi = {t, position: [-0.62, 0.07, -1.25], rotation: [0, 0.35, 0], ekspresi: 'melongo', tanya: keluarBack(fase(t, 32.9, 33.5))};
  } else if (t < 41) {
    pintuKulkas = halus(fase(t, 36.1, 37.2));
    const balik = halus(fase(t, 37.3, 38.2));
    uapMangkuk = fase(t, 37.2, 37.8);
    kilauPisau = 38.9;
    nenek = {
      t,
      position: [lerp(-2.95, -2.75, balik), 0.07, lerp(-1.95, -1.75, balik)],
      rotation: [0, lerp(Math.PI + 0.25, 0.75, balik), 0],
      kepalaRot: [0.05, 0, Math.sin(t * 1.3) * 0.03],
      lenganKanan: t < 38.6 ? [lerp(-1.4, -0.4, balik), 0, -0.2] : [lerp(-0.4, -2.2, halus(fase(t, 38.6, 39.1))), 0, -0.25],
      lenganKiri: [lerp(-1.3, -1.25, balik), 0, 0.15],
      pegangKiri:
        t > 37.3 ? (
          <group position={[0, -0.02, 0.02]}>
            <Model src="food/bowl" scale={0.38} warna={{colormap: '#f2efe6'}} />
            <Model src="food/onion" scale={0.45} position={[-0.05, 0.03, 0]} />
            <Model src="food/onion" scale={0.45} position={[0.06, 0.03, 0.03]} />
            <UapDingin t={t} kuat={uapMangkuk} position={[0, 0.1, 0]} n={8} />
          </group>
        ) : null,
      pegangKanan:
        t > 38.6 ? (
          <group>
            <Pisau skala={0.5} />
            <Kilau t={t} mulai={kilauPisau} n={10} sebar={0.18} position={[0, 0.15, 0.08]} durasi={0.7} warna="#ffffff" />
            <Kilau t={t} mulai={kilauPisau + 0.8} n={8} sebar={0.16} position={[0, 0.15, 0.08]} durasi={0.7} />
          </group>
        ) : null,
    };
    budi = {t, position: [0.9, 0.07, -2.0], rotation: [0, -0.8, 0], ekspresi: 'melongo'};
  } else {
    // Adegan akhir: Budi berdiri di dingklik dan memotong bawang sambil tersenyum (tanpa air mata),
    // Nenek di sebelahnya bertepuk tangan bangga.
    const ketuk = Math.max(0, Math.sin((t - 41) * Math.PI * 2 * 1.6));
    const aKanan = -1.45 - ketuk * 0.4;
    bawangDiTalenan = false;
    potonganBudi = Math.min(6, Math.floor((t - 41) * 1.6 + 1));
    nenek = {
      t,
      position: [-1.0, 0.07, -1.5],
      rotation: [0, 0.6, 0],
      kepalaRot: [0.08, 0.15, Math.sin(t * 1.3) * 0.04],
      lenganKanan: [-0.95, 0, -0.42 + Math.abs(Math.sin(t * Math.PI * 2.2)) * 0.2],
      lenganKiri: [-0.95, 0, 0.42 - Math.abs(Math.sin(t * Math.PI * 2.2)) * 0.2],
    };
    budi = {
      t,
      position: [-0.25, 0.27, -1.3],
      rotation: [0, 0.12, 0],
      ekspresi: 'senyum',
      lenganKanan: [aKanan, 0, -0.05],
      lenganKiri: [-1.2, 0, 0.05],
    };
    pisauBudi = (
      <group rotation={[-aKanan - 0.6, 0, 0]}>
        <Pisau skala={0.38} putar={0} />
        <Kilau t={t} mulai={41.4} n={8} sebar={0.12} position={[0, -0.08, 0.04]} durasi={0.7} warna="#ffffff" />
      </group>
    );
  }

  return (
    <>
      <Kamera t={t} />
      {/* cahaya matahari sore + isian lembut */}
      <hemisphereLight args={['#dfeaff', '#6e5a48', diSel ? 1.3 : 1.0]} />
      <ambientLight intensity={diSel ? 0.7 : 0.38} color="#ffffff" />
      <directionalLight
        position={[-7, 6.5, 11]}
        intensity={3.1}
        color="#ffc27a"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-camera-near={1}
        shadow-camera-far={40}
        shadow-bias={-0.0006}
        shadow-normalBias={0.03}
        shadow-radius={4}
      />
      {/* lampu hangat di dalam dapur */}
      <pointLight position={[0.2, 2.3, -0.6]} intensity={diLuar ? 2.2 : 1.4} color="#ffcf94" distance={7} decay={1.6} />
      <pointLight position={[0.0, 1.5, 1.2]} intensity={0.9} color="#ffd9a8" distance={5} decay={1.6} />

      <group visible={!diSel}>
        <Langit />
        <Matahari position={[-55, 14, 95]} rotation={[0, Math.PI - 0.5, 0]} />
        <DuniaKampung t={t} pintuKulkas={pintuKulkas} tanpaHalaman={!diLuar && !(t >= 41)} />
        <Budi {...budi} pegangKananBenda={pisauBudi} />
        {t >= 41 && <MejaBudi n={potonganBudi} />}
        <Nenek {...nenek} />
        {/* bawang di talenan */}
        {bawangDiTalenan && !(t >= 23 && t < 32) && (
          <group position={[BAWANG_TALENAN[0], MEJA.tinggi + 0.13, BAWANG_TALENAN[2]]}>
            <Model src="food/onion" scale={t >= 32 && t < 36 ? 0.6 : 0.9} />
            {t >= 32 && t < 36 && <Model src="food/onion-half" scale={0.7} position={[0.14, -0.02, 0.05]} rotation={[0, 0, -Math.PI / 2]} />}
          </group>
        )}
        {gasDapur && <PartikelGas n={26} posisi={gasDapur} ukuran={0.018} />}
        <group position={[KEPALA_BUDI[0], KEPALA_BUDI[1], KEPALA_BUDI[2]]}>
          <Saraf t={t} muncul={saraf} />
          <Alarm t={t} skala={alarm * 0.8} position={[0, 0.42, 0]} />
        </group>
        <UapDingin t={t} kuat={pintuKulkas * (t < 41 ? 1 : 0)} position={[KULKAS.x + 0.2, 0.9, KULKAS.z + 0.45]} n={14} />
      </group>
      <group visible={diSel}>{diSel && <DuniaBawang t={t} />}</group>
      {/* kabut tipis di antara Budi dan Nenek: latar terasa jauh & tidak fokus */}
      {t >= 6 && t < 9 && (
        <sprite position={[0.22, 1.3, -2.3]} scale={[1.4, 1.6, 1]}>
          <spriteMaterial map={teksturBulat()} color="#fbefdc" transparent opacity={0.6} depthWrite={false} fog={false} />
        </sprite>
      )}
    </>
  );
};

