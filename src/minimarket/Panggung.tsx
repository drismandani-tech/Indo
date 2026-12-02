// Isi kanvas 3D: lampu, langit, kamera, tokoh, dunia. Diatur per adegan dari detik.
import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {Budi, Nenek} from '../bawang/Karakter';
import {Bentuk, Model} from '../bawang/toon';
import {Langit, Kilau, acak} from '../bawang/Efek';
import {clamp, fase, halus, keluarBack, lerp} from '../bawang/waktu';
import {bidikan} from './Kamera';
import {DuniaJalan, WARUNG, X_BIRU, X_MERAH} from './Dunia';
import {DuniaPantai, POS_PANTAI} from './Pantai';
import {Warga} from './Warga';
import {Label3D} from './Toko';

type V3 = [number, number, number];

const diPantai = (t: number) => t >= 35 && t < 44;
// 1 = malam penuh, 0 = siang/sore
const malamPada = (t: number) => (t < 7 ? 1 : 0);
// redup senja di adegan akhir
const senjaPada = (t: number) => halus(fase(t, 56.3, 59.5));

const Kamera: React.FC<{t: number}> = ({t}) => {
  const {camera, scene} = useThree();
  const b = bidikan(t);
  const g = b.guncang ?? 0;
  const ox = Math.sin(t * 0.9) * 0.015 + Math.sin(t * 23) * 0.012 * g + Math.sin(t * 37) * 0.006 * g;
  const oy = Math.cos(t * 0.7) * 0.012 + Math.cos(t * 29) * 0.01 * g;
  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.position.set(b.pos[0] + ox, b.pos[1] + oy, b.pos[2]);
    cam.lookAt(b.lihat[0] + ox * 0.5, b.lihat[1] + oy * 0.5, b.lihat[2]);
    cam.rotateZ((b.roll ?? 0) + Math.sin(t * 0.5) * 0.004 + Math.sin(t * 19) * 0.01 * g);
    cam.fov = b.fov;
    cam.near = 0.1;
    cam.far = 500;
    cam.updateProjectionMatrix();
    const m = malamPada(t);
    const s = senjaPada(t);
    const warna = m ? '#1c2747' : s > 0 ? new THREE.Color('#cfe2f2').lerp(new THREE.Color('#e0a27a'), s) : '#cfe2f2';
    scene.fog = new THREE.Fog(warna, t >= 44 && t < 46.4 ? 60 : 30, t >= 44 && t < 46.4 ? 160 : 120);
  });
  return null;
};

// Struk belanja kecil
const Struk: React.FC = () => (
  <group rotation={[0.2, 0, 0]}>
    <Bentuk geo={<boxGeometry args={[0.16, 0.26, 0.01]} />} color="#ffffff" position={[0, -0.08, 0.05]} garis={3} />
    {[0, 1, 2, 3].map((i) => (
      <Bentuk key={i} geo={<boxGeometry args={[0.1, 0.012, 0.012]} />} color="#555" position={[0, -0.0 - i * 0.045, 0.058]} tanpaGaris />
    ))}
  </group>
);

// Kantong belanja
const Kantong: React.FC<{warna?: string}> = ({warna = '#ffffff'}) => (
  <group>
    <Bentuk geo={<boxGeometry args={[0.26, 0.3, 0.14]} />} color={warna} position={[0, -0.2, 0]} garis={3.5} />
    <Bentuk geo={<torusGeometry args={[0.07, 0.012, 6, 14, Math.PI]} />} color={warna} position={[0, -0.05, 0]} garis={2} />
  </group>
);

// Es lilin
const EsLilin: React.FC = () => (
  <group rotation={[Math.PI, 0, 0]} position={[0, -0.02, 0.03]}>
    <Bentuk geo={<boxGeometry args={[0.016, 0.1, 0.01]} />} color="#e0b07a" position={[0, -0.02, 0]} garis={2} />
    <Bentuk geo={<boxGeometry args={[0.07, 0.17, 0.04]} />} color="#ff8fb8" position={[0, 0.1, 0]} garis={3} />
  </group>
);

// Konfeti 3D
const Konfeti: React.FC<{t: number; mulai: number; n?: number} & Omit<React.ComponentProps<'group'>, 'children'>> = ({t, mulai, n = 40, ...rest}) => {
  if (t < mulai) return null;
  const d = t - mulai;
  return (
    <group {...rest}>
      {Array.from({length: n}).map((_, i) => {
        const a = acak(i, 1) * Math.PI * 2;
        const v = 2 + acak(i, 2) * 3;
        const x = Math.cos(a) * v * d * 0.6;
        const z = Math.sin(a) * v * d * 0.3;
        const y = v * d * 1.2 - 2.2 * d * d;
        if (y < -3) return null;
        return (
          <mesh key={i} position={[x, y, z]} rotation={[d * 6 + i, d * 4, i]}>
            <planeGeometry args={[0.14, 0.08]} />
            <meshBasicMaterial color={['#ff3b30', '#ffd21f', '#1d5fc4', '#3ccf6e', '#ff7ac8'][i % 5]} side={THREE.DoubleSide} />
          </mesh>
        );
      })}
    </group>
  );
};

// Truk datang dari kanan, berhenti di depan lahan kosong
const Truk: React.FC<{t: number}> = ({t}) => {
  if (t < 7 || t >= 11) return null;
  const p = 1 - Math.pow(1 - fase(t, 7.2, 9.6), 2.2);
  const x = lerp(34, X_MERAH + 3.5, p);
  return (
    <group>
      <Model src="mobil/truck" scale={2.0} position={[x, 0.62, -1.6]} rotation={[0, -Math.PI / 2, 0]} />
      <Model src="mobil/delivery-flat" scale={1.8} position={[x + 9, 0.9, -1.6]} rotation={[0, -Math.PI / 2, 0]} />
    </group>
  );
};

// Garis merah pemisah (adegan 8)
const GarisPemisah: React.FC<{t: number}> = ({t}) => {
  if (t < 27.3 || t >= 30) return null;
  const p = keluarBack(fase(t, 27.4, 27.9));
  return (
    <mesh position={[0, (7 * p) / 2, -4.3]}>
      <boxGeometry args={[0.35, 7 * p + 0.01, 0.35]} />
      <meshBasicMaterial color="#ff2a2a" toneMapped={false} />
    </mesh>
  );
};

// Pin peta (adegan 12)
const Pin: React.FC<{t: number; mulai: number; teks: string; warna: string} & Omit<React.ComponentProps<'group'>, 'children'>> = ({t, mulai, teks, warna, ...rest}) => {
  const p = keluarBack(fase(t, mulai, mulai + 0.4));
  if (p <= 0.01) return null;
  return (
    <group {...rest}>
      <group scale={p * 2.2} position={[0, 2 + Math.sin(t * 5 + mulai) * 0.2, 0]}>
        <Bentuk geo={<coneGeometry args={[0.45, 1.2, 16]} />} color={warna} rotation={[Math.PI, 0, 0]} position={[0, 0.6, 0]} />
        <Bentuk geo={<sphereGeometry args={[0.5, 16, 12]} />} color={warna} position={[0, 1.3, 0]} />
      </group>
      <Label3D teks={teks} latar="#ffffff" position={[0, 6.6, 0]} lebar={6} skala={p} />
    </group>
  );
};

export const Panggung: React.FC<{t: number}> = ({t}) => {
  const m = malamPada(t);
  const s = senjaPada(t);
  const pantai = diPantai(t);
  const fokus: V3 = pantai ? POS_PANTAI : [0, 0, 0];
  const target = useMemo(() => new THREE.Object3D(), []);

  // ---------- toko merah ----------
  const adaMerah = t >= 11;
  const tumbuhMerah = clamp((t - 11.2) / 2.1);

  // ---------- tokoh per adegan ----------
  let budi: React.ComponentProps<typeof Budi> | null = null;
  let benda: React.ReactNode = null;
  let nenek: React.ComponentProps<typeof Nenek> | null = null;
  const warga: React.ReactNode[] = [];

  const kerumunan = (n: number, mulai: number, sorak: boolean, zMaju = 2.2) => {
    for (let i = 0; i < n; i++) {
      const sisi = i % 2 ? 1 : -1;
      const x = X_BIRU + sisi * (1.4 + acak(i, 1) * 3.2) + (i > 5 ? 6 : 0);
      warga.push(
        <Warga
          key={'k' + i}
          t={t}
          fase={acak(i, 2) * 4}
          position={[x, 0.07, -2.4 + acak(i, 3) * zMaju]}
          rotation={[0, Math.PI + (acak(i, 4) - 0.5) * 0.8, 0]}
          baju={['#ff6b5a', '#ffd23f', '#4fc3f7', '#7bd389', '#c38dff', '#ff9f1c'][i % 6]}
          kerudung={i % 3 === 0 ? ['#f7a1c4', '#9ad0f5', '#ffe08a'][i % 3] : null}
          lambai={sorak && t > mulai ? 1 : 0}
          tinggi={0.95 + acak(i, 5) * 0.15}
        />,
      );
    }
  };

  if (t < 3) {
    // warga keluar rumah, berjalan ke toko
    for (let i = 0; i < 8; i++) {
      const p = fase(t, 0.2 + acak(i, 1), 3);
      warga.push(
        <Warga key={'w' + i} t={t} fase={i} jalan={1} position={[lerp(-14 + i * 3.5, X_BIRU + (acak(i, 2) - 0.5) * 6, p * 0.5), 0.07, lerp(6, -1, p)]} rotation={[0, Math.PI, 0]} baju={['#ff6b5a', '#ffd23f', '#4fc3f7', '#7bd389'][i % 4]} />,
      );
    }
  } else if (t < 7) {
    budi = {t, position: [X_BIRU + 0.5, 0.07, -1.6], rotation: [0, 0.25, 0], ekspresi: 'senyum', lenganKanan: [-2.7 + Math.sin(t * 12) * 0.2, 0, -0.3], lenganKiri: [-2.7 + Math.cos(t * 12) * 0.2, 0, 0.3]};
    benda = <Kantong warna="#ffffff" />;
    kerumunan(7, 3.3, true);
  } else if (t < 19) {
    if (t >= 15) kerumunan(5, 15, false);
  } else if (t < 23) {
    const tengok = t < 20.8 ? Math.sin((t - 19) * 4) * 0.7 : -0.9;
    budi = {t, position: [0, 0.07, 0.5], rotation: [0, tengok, 0], ekspresi: 'melongo', tanya: keluarBack(fase(t, 19.5, 20.0))};
  } else if (t < 27) {
    const bisik = halus(fase(t, 23.3, 24));
    warga.push(<Warga key="ibu1" t={t} position={[-8.55, 0.07, 5.9]} rotation={[0, Math.PI - 0.8, -0.12 * bisik]} kerudung="#f7a1c4" baju="#c38dff" senyum={false} />);
    warga.push(<Warga key="ibu2" t={t} position={[-7.75, 0.07, 5.95]} rotation={[0, Math.PI + 0.8, 0.12 * bisik]} kerudung="#9ad0f5" baju="#7bd389" senyum={false} fase={1} />);
  } else if (t < 30) {
    kerumunan(4, 0, false);
  } else if (t < 35) {
    nenek = {
      t,
      position: [WARUNG[0], 0.07, WARUNG[2] - 1.9],
      rotation: [0, Math.PI, 0],
      kepalaRot: [0.05, 0, Math.sin(t * 1.3) * 0.04],
      lenganKanan: [-1.6, 0, -0.25],
      lenganKiri: [-0.2, 0, 0.12],
      pegangKanan: <EsLilin />,
    };
    budi = {t, position: [WARUNG[0] - 1.2, 0.07, WARUNG[2] - 3.0], rotation: [0, 2.3, 0], ekspresi: 'biasa'};
  } else if (t < 44) {
    // di pantai
  } else if (t < 48) {
    kerumunan(6, 0, false);
  } else if (t < 52) {
    budi = {t, position: [0, 0.07, -1.2], rotation: [0, 0, 0], ekspresi: 'senyum', lenganKanan: [-1.5, 0, -0.35 + Math.sin(t * 2) * 0.05], lenganKiri: [-1.5, 0, 0.35]};
    benda = <Struk />;
    // warga keluar-masuk dua toko
    for (let i = 0; i < 8; i++) {
      const toko = i % 2 ? X_MERAH : X_BIRU;
      const siklus = ((t - 48) * 0.35 + acak(i, 1)) % 1;
      const masuk = i % 4 < 2;
      const z = masuk ? lerp(1.5, -4.2, siklus) : lerp(-4.2, 1.5, siklus);
      warga.push(
        <Warga key={'p' + i} t={t} fase={i} jalan={1} tas={!masuk} position={[toko + (acak(i, 2) - 0.5) * 2.4, 0.07, z]} rotation={[0, masuk ? Math.PI : 0, 0]} baju={['#ff6b5a', '#ffd23f', '#4fc3f7', '#7bd389', '#c38dff'][i % 5]} kerudung={i % 3 === 0 ? '#f7a1c4' : null} />,
      );
    }
  } else if (t < 56) {
    budi = {t, position: [0, 0.07, -1.6], rotation: [0, 0, 0], ekspresi: 'senyum', lenganKanan: [-2.95, 0, -0.15], lenganKiri: [-2.6 + Math.sin(t * 10) * 0.15, 0, 0.35]};
    benda = <Kantong warna="#ffd21f" />;
    kerumunan(6, 52.4, true, 0.2);
  } else {
    nenek = {t, position: [WARUNG[0] + 0.2, 0.07, WARUNG[2] - 1.6], rotation: [0, Math.PI + 0.15, 0], kepalaRot: [-0.05, 0, 0], lenganKanan: [-0.15, 0, -0.1], lenganKiri: [-0.15, 0, 0.1]};
    kerumunan(5, 0, false);
  }

  const terang = 1 - m;
  return (
    <>
      <Kamera t={t} />
      <hemisphereLight args={[m ? '#7d8fc9' : '#dfeaff', m ? '#232a3d' : '#6e5a48', lerp(1.0, 0.45, m) * lerp(1, 0.75, s)]} />
      <ambientLight intensity={0.35 * terang + 0.15} color={m ? '#9fb0ff' : '#ffffff'} />
      <primitive object={target} position={fokus} />
      <directionalLight
        target={target}
        position={[fokus[0] - 14, 13, fokus[2] + 18]}
        intensity={m ? 0.55 : lerp(3.0, 1.6, s)}
        color={m ? '#a9bbff' : s > 0 ? new THREE.Color('#ffc27a').lerp(new THREE.Color('#ff8a50'), s) : '#ffc27a'}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-26}
        shadow-camera-right={26}
        shadow-camera-top={26}
        shadow-camera-bottom={-26}
        shadow-camera-near={1}
        shadow-camera-far={90}
        shadow-bias={-0.0006}
        shadow-normalBias={0.04}
        shadow-radius={4}
      />
      {m ? (
        <Langit
          key="malam"
          warna={[
            [0, '#0b1230'],
            [0.35, '#1a2a5c'],
            [0.48, '#3a3f7a'],
            [0.52, '#5a4d7e'],
            [0.6, '#24304a'],
            [1, '#1a2236'],
          ]}
          position={fokus}
        />
      ) : (
        <Langit key="siang" position={fokus} />
      )}
      {/* bintang malam */}
      {m > 0 &&
        Array.from({length: 60}).map((_, i) => {
          const a = acak(i, 1) * Math.PI * 2;
          const e = 0.25 + acak(i, 2) * 0.9;
          return (
            <mesh key={'b' + i} position={[Math.cos(a) * Math.cos(e) * 110, Math.sin(e) * 110, Math.sin(a) * Math.cos(e) * 110]}>
              <sphereGeometry args={[0.25 + acak(i, 3) * 0.3, 6, 4]} />
              <meshBasicMaterial color="#fff6d8" fog={false} />
            </mesh>
          );
        })}

      {!pantai && (
        <group>
          <DuniaJalan
            t={t}
            malam={m}
            adaMerah={adaMerah}
            tumbuhMerah={tumbuhMerah}
            spandukBiru={t >= 15 ? {teks: 'BELI 2\nGRATIS 1', muncul: 15.15} : null}
            spandukMerah={t >= 15 ? {teks: 'DISKON\n50%', muncul: 16.1} : null}
            kedipBiru={t >= 17 && t < 19 ? (Math.sin(t * Math.PI * 4) > 0 ? 1 : 0) : 0}
            kedipMerah={t >= 17 && t < 19 ? (Math.sin(t * Math.PI * 4) > 0 ? 0 : 1) : 0}
            kacamata={t >= 45.6 ? fase(t, 45.6, 46.1) : 0}
            panahLahan={t >= 20.8 && t < 23 ? keluarBack(fase(t, 21.0, 21.4)) : 0}
            redupWarung={t >= 56 ? fase(t, 56.5, 57.5) : 0}
            debu={t >= 8.6 && t < 13.5 ? 1 : 0}
          />
          <Truk t={t} />
          <GarisPemisah t={t} />
          {t >= 3 && t < 7 && (
            <>
              <Konfeti t={t} mulai={3.25} n={70} position={[X_BIRU, 4.6, -3.6]} />
              <Konfeti t={t} mulai={4.1} n={50} position={[X_BIRU - 2, 4.2, -3.6]} />
            </>
          )}
          {t >= 13.2 && t < 15 && <Kilau t={t} mulai={13.25} n={20} sebar={2.4} position={[X_MERAH, 4.6, -4.2]} durasi={1} />}
          {t >= 44 && t < 46.4 && (
            <>
              <Pin t={t} mulai={44.3} teks="SEKOLAH" warna="#ff3b30" position={[-14.5, 0, -9]} />
              <Pin t={t} mulai={44.8} teks="PERUMAHAN" warna="#ff9f1c" position={[-12, 0, 11]} />
              <Pin t={t} mulai={45.3} teks="JALAN RAYA" warna="#1d5fc4" position={[13, 0, 0]} />
            </>
          )}
          {t >= 52 && t < 56 && <Konfeti t={t} mulai={52.5} n={60} position={[0, 2.6, -1.6]} />}
          {budi && <Budi {...budi} pegangKananBenda={benda} />}
          {nenek && <Nenek {...nenek} />}
          {warga}
        </group>
      )}
      {pantai && <DuniaPantai t={t} />}
      {/* label jarak tembok (adegan 4) */}
    </>
  );
};
