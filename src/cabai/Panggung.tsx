// Isi kanvas 3D: kamera, cahaya, HDRI, dunia, tokoh, efek, post-processing.
import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {useFrame, useThree} from '@react-three/fiber';
import {Environment} from '@react-three/drei';
import {makePost} from '../sinema/post';
import {staticFile} from 'remotion';
import {Dunia, MEJA} from './Dunia';
import {Model} from './Model';
import {Cabai3D} from './Cabai3D';
import {BayanganKaki, GAYA_BUDI, GAYA_IBU, Tokoh2D, type Gaya, type PoseBudi} from './Tokoh';
import {Api, ApiKartun, CahayaApi, Gelombang, Keringat, Kilau, Uap} from './Efek';
import {BUDI, IBU, KEPALA_BUDI, PUKUL, bidikan} from './Kamera';
import {LEVEL, acak, clamp, fase, halus, keluarBack, lerp, levelPada} from './waktu';

type V3 = [number, number, number];

const Kamera: React.FC<{t: number}> = ({t}) => {
  const {camera} = useThree();
  const b = bidikan(t);
  const g = b.guncang;
  const ox = Math.sin(t * 0.9) * 0.012 + (Math.sin(t * 31) * 0.02 + Math.sin(t * 47) * 0.012) * g;
  const oy = Math.cos(t * 0.7) * 0.01 + (Math.cos(t * 37) * 0.018 + Math.sin(t * 53) * 0.01) * g;
  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.position.set(b.pos[0] + ox, b.pos[1] + oy, b.pos[2]);
    cam.lookAt(b.lihat[0] + ox * 0.6, b.lihat[1] + oy * 0.6, b.lihat[2]);
    cam.rotateZ(Math.sin(t * 0.45) * 0.006 + Math.sin(t * 27) * 0.012 * g);
    cam.fov = b.fov;
    cam.near = 0.05;
    cam.far = 300;
    cam.updateProjectionMatrix();
  });
  return null;
};

// ---------- pose Budi tiap detik ----------
const MEJA_Y = MEJA.tinggi;
const TANGAN_MEJA_KA: [number, number] = [0.24, MEJA_Y + 0.04];
const TANGAN_MEJA_KI: [number, number] = [-0.24, MEJA_Y + 0.04];
const MULUT: [number, number] = [0.07, 1.04];
const PIRING: [number, number] = [0.12, MEJA_Y + 0.06];

const L2 = (a: [number, number], b: [number, number], p: number): [number, number] => [lerp(a[0], b[0], p), lerp(a[1], b[1], p)];

// fase makan (detik sejak level mulai): cabai muncul di piring -> diambil -> DITUNJUKKAN ke kamera -> ke mulut -> dikunyah -> tangan turun
const MAKAN = {ambil: 0.35, tunjuk: 0.7, mulut: 1.35, kunyah: 1.6, turun: 2.0, selesai: 2.35};
const TUNJUK: [number, number] = [0.4, 1.2];
type Status = {
  budi: PoseBudi;
  ibu: PoseBudi;
  api: number; // 0..1
  keringat: number;
  uap: number;
  roh: number; // 0..1 tinggi roh
  cabaiDiPiring: boolean;
  susu: boolean; // gelas susu 3D di meja
};

const status = (t: number): Status => {
  const lv = levelPada(t);
  const no = lv?.no ?? 0;
  const a = lv ? t - lv.mulai : 0;
  const warna = lv?.warna ?? '#e8261c';

  // tangan kanan: siklus makan (Level 7 dua kali lebih cepat, supaya gong tepat di detik 41)
  const cepat = no === 7 ? 2 : 1;
  // Level 3: cabai rawit ditunjukkan lebih lama dengan gaya "sok kuat" sebelum dimakan
  const tahan = no === 3 ? 1.3 : 0;
  const ar = a * cepat;
  const am = ar < MAKAN.mulut ? ar : ar < MAKAN.mulut + tahan ? MAKAN.mulut - 0.001 : ar - tahan;
  let ka: [number, number] = TANGAN_MEJA_KA;
  let pegang: PoseBudi['pegang'] = null;
  let cabaiDiPiring = (t >= 2.7 && !lv) || (lv !== null && am < MAKAN.tunjuk - 0.15);
  const cabaiTangan = {jenis: 'cabai' as const, warna, level: no};
  if (lv && am < MAKAN.selesai) {
    if (am < MAKAN.ambil) ka = L2(TANGAN_MEJA_KA, PIRING, halus(am / MAKAN.ambil));
    else if (am < MAKAN.tunjuk) {
      const p = halus((am - MAKAN.ambil) / (MAKAN.tunjuk - MAKAN.ambil));
      ka = L2(PIRING, TUNJUK, p);
      if (p > 0.15) pegang = cabaiTangan;
    } else if (am < MAKAN.mulut) {
      ka = [TUNJUK[0] + Math.sin(t * 7) * 0.012, TUNJUK[1] + Math.sin(t * 5) * 0.01];
      pegang = cabaiTangan;
    } else if (am < MAKAN.kunyah) {
      ka = L2(TUNJUK, MULUT, halus((am - MAKAN.mulut) / (MAKAN.kunyah - MAKAN.mulut)));
      pegang = cabaiTangan;
    } else if (am < MAKAN.turun) {
      ka = [MULUT[0] + Math.sin(a * 30) * 0.01, MULUT[1]];
      pegang = am < MAKAN.kunyah + 0.12 ? cabaiTangan : null;
    } else ka = L2(MULUT, TANGAN_MEJA_KA, halus((am - MAKAN.turun) / (MAKAN.selesai - MAKAN.turun)));
  }

  let ki: [number, number] = TANGAN_MEJA_KI;
  let ekspresi: PoseBudi['ekspresi'] = 'santai';
  let merah = 0;
  let keringat2D = 0;
  let api = 0;
  let keringat = 0;
  let uap = 0;
  let roh = 0;
  let miring = 0;
  let pegangKiri: PoseBudi['pegang'] = null;
  let susu = false;

  const kunyah = lv && am >= MAKAN.kunyah && am < MAKAN.turun;
  if (t < 3) {
    ekspresi = t > 1.6 ? 'senang' : 'santai';
    ki = [-0.24, MEJA_Y + 0.05 + Math.max(0, Math.sin(t * 7)) * 0.03 * fase(t, 1.5, 2)];
  } else if (no === 1) {
    ekspresi = 'senang';
    if (a > MAKAN.turun) ki = [-0.38, 1.25 + Math.sin(t * 6) * 0.03]; // melambai santai
  } else if (no === 2) {
    ekspresi = 'senang';
    merah = 0.15 * fase(a, 2.0, 3.0);
  } else if (no === 3) {
    // "sok kuat": senyum tipis + satu tetes keringat
    ekspresi = a > 0.8 ? 'sokKuat' : 'senang';
    merah = 0.3 * fase(a, 3.2, 3.9);
    keringat2D = a > 0.9 ? 0.25 : 0;
    keringat = 0;
  } else if (no === 4) {
    ekspresi = 'keringat';
    merah = lerp(0.4, 0.8, fase(a, 1.9, 2.8));
    keringat2D = 1;
    keringat = a > 2.0 ? 1 : 0.3;
    uap = fase(a, 2.0, 2.8) * 0.8;
    // tangan kiri mengipas mulut
    if (a > 2.3) ki = [-0.12 + Math.sin(t * 22) * 0.06, 1.0 + Math.cos(t * 22) * 0.02];
  } else if (no === 5 && t < 27) {
    const mulaiApi = lv!.mulai + 2.1;
    ekspresi = t < mulaiApi ? 'keringat' : 'api';
    merah = 1;
    keringat2D = 1;
    keringat = 1;
    uap = 1;
    api = t >= mulaiApi ? clamp((t - mulaiApi) / 0.25) * (1 - fase(t, 26.4, 27)) : 0;
    if (t >= mulaiApi) {
      ka = [0.4 + Math.sin(t * 16) * 0.08, 1.35 + Math.cos(t * 16) * 0.1];
      ki = [-0.4 + Math.cos(t * 15) * 0.08, 1.38 + Math.sin(t * 15) * 0.1];
    }
  } else if (no === 5) {
    // 27-34 penjelasan: terengah-engah, lidah melet
    ekspresi = 'melet';
    merah = 0.85;
    keringat2D = 0.5;
    uap = 0.6;
    ki = [-0.14 + Math.sin(t * 14) * 0.05, 0.98];
  } else if (no === 6) {
    ekspresi = a < MAKAN.turun ? 'keringat' : 'api';
    merah = 1;
    keringat2D = 1;
    keringat = a > 2.0 ? 0.8 : 0;
    uap = 1;
    api = a > 2.1 ? 0.35 * (0.5 + 0.5 * Math.sin(t * 9)) : 0;
    // memukul meja berulang (kedua tangan)
    if (t >= PUKUL[0] - 0.3) {
      let angkat = 1;
      for (const p of PUKUL) {
        const d = t - p;
        if (d >= -0.3 && d < 0.45) angkat = d < 0 ? 1 - (d + 0.3) / 0.3 : Math.min(1, d / 0.45);
      }
      const atas: [number, number] = [0.4, 1.45];
      const bawah: [number, number] = [0.3, MEJA_Y + 0.05];
      ka = L2(bawah, atas, halus(angkat));
      ki = L2([-0.3, MEJA_Y + 0.05], [-0.4, 1.42], halus(angkat));
    }
  } else if (no === 7) {
    if (t < 41) {
      ekspresi = am > MAKAN.turun ? 'kaget' : 'keringat';
      merah = 1;
      keringat2D = 1;
      uap = 0.6;
    } else if (t < 46) {
      ekspresi = 'roh';
      merah = lerp(1, 0.2, fase(t, 41, 42));
      miring = 0.28 * halus(fase(t, 41, 41.6));
      ka = [0.3, 0.78];
      ki = [-0.32, 0.78];
      roh = fase(t, 41.2, 45.5);
    } else {
      // 46-50 penutup: roh kembali, minum susu, lega
      miring = 0.28 * (1 - halus(fase(t, 46, 46.6)));
      ekspresi = t < 46.8 ? 'kosong' : t < 48.6 ? 'gugup' : 'lega';
      merah = lerp(0.6, 0, fase(t, 47.5, 48.8));
      if (t >= 47.0 && t < 47.4) ka = L2(TANGAN_MEJA_KA, [0.42, 1.0], halus(fase(t, 47.0, 47.4)));
      else if (t >= 47.4 && t < 48.6) ka = L2([0.42, 1.0], [0.1, 1.08], halus(fase(t, 47.4, 47.8)));
      else if (t >= 48.6) ka = L2([0.1, 1.08], [0.32, 0.95], halus(fase(t, 48.6, 49.0)));
      if (t >= 47.2) pegang = {jenis: 'susu'};
      if (t >= 48.6) ki = [-0.38, 1.3 + Math.sin(t * 5) * 0.02];
      susu = false;
    }
  }
  if (kunyah && ekspresi === 'santai') ekspresi = 'senang';

  // ---------- Ibu ----------
  let ibuKa: [number, number] = [0.3, 0.95];
  let ibuKi: [number, number] = [-0.28, 0.98];
  let ibuEksp: PoseBudi['ekspresi'] = 'senang';
  let ibuPegang: PoseBudi['pegang'] = null;
  let ibuPegangKiri: PoseBudi['pegang'] = {jenis: 'ulekan'};
  if (t < 2.7) {
    // menyodorkan piring
    const p = halus(fase(t, 0.4, 1.6));
    ibuKi = L2([-0.28, 0.98], [-0.62, 1.05], p);
    ibuPegangKiri = {jenis: 'piring'};
    ibuKa = [0.3, 0.95];
    ibuPegang = {jenis: 'ulekan'};
  } else if (t < 21) {
    // mengulek pelan
    ibuKa = [0.3 + Math.sin(t * 5) * 0.03, 0.95 + Math.abs(Math.sin(t * 5)) * 0.05];
    ibuPegang = {jenis: 'ulekan'};
    ibuPegangKiri = null;
    ibuKi = [-0.3, 0.98];
    if (no >= 3) ibuEksp = 'santai';
  } else if (t < 34) {
    ibuEksp = t < 27 ? 'kaget' : 'santai';
    ibuKa = t < 27 ? [0.12, 1.42] : [0.3, 0.95];
    ibuKi = t < 27 ? [-0.12, 1.42] : [-0.3, 0.98];
    ibuPegangKiri = null;
  } else if (t < 46) {
    ibuEksp = 'kaget';
    ibuKa = [0.16, 1.25];
    ibuKi = [-0.16, 1.25];
    ibuPegangKiri = null;
  } else {
    // menyerahkan segelas susu
    ibuEksp = 'senang';
    ibuPegangKiri = t < 47.2 ? {jenis: 'susu'} : null;
    ibuKi = t < 47.2 ? L2([-0.3, 0.98], [-0.5, 1.02], halus(fase(t, 46.0, 46.9))) : L2([-0.5, 1.02], [-0.3, 0.98], halus(fase(t, 47.2, 47.7)));
    ibuKa = t > 48.6 ? [0.42, 1.32 + Math.sin(t * 6) * 0.03] : [0.3, 0.95];
  }

  return {
    budi: {t, duduk: true, ekspresi, merah, keringat: keringat2D, tanganKanan: ka, tanganKiri: ki, pegang, pegangKiri, miring},
    ibu: {t: t + 3, ekspresi: ibuEksp, tanganKanan: ibuKa, tanganKiri: ibuKi, pegang: ibuPegang, pegangKiri: ibuPegangKiri},
    api,
    keringat,
    uap,
    roh,
    cabaiDiPiring,
    susu,
  };
};

// lompatan benda di meja saat dipukul
const lompat = (t: number, i: number) => {
  let y = 0;
  for (const p of PUKUL) {
    const d = t - p - i * 0.02;
    if (d >= 0 && d < 0.32) y = Math.max(y, Math.sin((d / 0.32) * Math.PI) * (0.06 + acak(i, 7) * 0.05));
  }
  return y;
};

// ---------- isi meja ----------
const IsiMeja: React.FC<{t: number; s: Status}> = ({t, s}) => {
  const lv = levelPada(t);
  const piring: V3 = [BUDI[0] + 0.12, MEJA_Y + 0.005, MEJA.z - 0.05];
  const muncul = lv ? keluarBack(fase(t, lv.mulai, lv.mulai + 0.3)) : keluarBack(fase(t, 2.6, 2.9));
  const cabai = lv ?? LEVEL[0];
  return (
    <group>
      <group position={[piring[0], piring[1] + lompat(t, 0), piring[2]]}>
        {t >= 2.6 && <Model src="food/plate" scale={0.3 * keluarBack(fase(t, 2.6, 2.85))} />}
        {s.cabaiDiPiring && (
          <group position={[0, 0.03, 0]} scale={3.0 * muncul} rotation={[0, 0.5, 0]}>
            <Cabai3D level={cabai.no} warna={cabai.warna} />
          </group>
        )}
      </group>
      {/* bayangan kontak benda di meja */}
      {[
        [piring[0], piring[2], 0.36, 0.3],
        [0.42, MEJA.z - 0.12, 0.26, 0.22],
        [-0.62, MEJA.z + 0.05, 0.12, 0.1],
        [0.62, MEJA.z - 0.28, 0.1, 0.09],
        [-0.3, MEJA.z - 0.3, 0.22, 0.2],
      ].map(([x, z, w, d], i) => (
        <BayanganKaki key={i} posisi={[x, MEJA_Y + 0.002, z]} lebar={w} dalam={d} />
      ))}
      {/* cobek berisi sambal */}
      <group position={[0.42, MEJA_Y + 0.005 + lompat(t, 1), MEJA.z - 0.12]}>
        <Model src="food/mortar" scale={0.5} tint="#6e655d" />
        <mesh position={[0, 0.085, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.08, 24]} />
          <meshStandardMaterial color="#c3200e" roughness={0.45} />
        </mesh>
        <Model src="food/mortar-pestle" scale={0.42} position={[0.03, 0.05, 0.02]} rotation={[0.9, 0.3, 0.2]} tint="#7d7369" />
      </group>
      {/* es teh */}
      <group position={[-0.62, MEJA_Y + 0.005 + lompat(t, 2), MEJA.z + 0.05]}>
        <Model src="food/glass" scale={0.45} />
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.032, 0.028, 0.1, 16]} />
          <meshStandardMaterial color="#b0561c" transparent opacity={0.85} roughness={0.1} />
        </mesh>
      </group>
      {/* botol kecap & kerupuk */}
      <Model src="food/bottle-ketchup" scale={0.4} position={[0.62, MEJA_Y + lompat(t, 3), MEJA.z - 0.28]} />
      <Model src="food/bowl-broth" scale={0.3} position={[-0.3, MEJA_Y + lompat(t, 4), MEJA.z - 0.3]} />
      {/* gelas susu 3D di tangan Ibu dibuat 2D; susu kosong di meja setelah diminum */}
      {t >= 49.2 && (
        <group position={[BUDI[0] + 0.32, MEJA_Y + 0.005, MEJA.z - 0.1]}>
          <Model src="food/glass" scale={0.45} />
        </group>
      )}
    </group>
  );
};

const Pejalan: React.FC<{t: number; kamera: V3}> = ({t, kamera}) => {
  const daftar: {gaya: Gaya; z: number; v: number; off: number}[] = [
    {gaya: {kaos: '#ff6b5a', celana: '#333'}, z: 0.6, v: 0.7, off: 13.5},
    {gaya: {kaos: '#ffd23f', celana: '#2d3b55', hijab: '#f7a1c4', rok: '#ffd23f'}, z: 0.7, v: -0.6, off: 17.2},
    {gaya: {kaos: '#4fc3f7', celana: '#444', topi: '#e8261c'}, z: 11.6, v: 1.0, off: 8},
    {gaya: {kaos: '#ff6b5a', celana: '#333'}, z: 15.2, v: 1.1, off: 0},
    {gaya: {kaos: '#c38dff', celana: '#222', topi: '#222'}, z: 13.5, v: 1.0, off: 2},
    {gaya: {kaos: '#ff9f1c', celana: '#333'}, z: 14.2, v: -1.2, off: 11},
  ];
  return (
    <group>
      {daftar.map((d, i) => {
        const L = 30;
        const x = ((((d.off + t * d.v) % L) + L) % L) - L / 2;
        // jangan lewat di dalam tenda/meja (z 0.45 lewat depan tenda saja)
        const pos: V3 = [x, 0, d.z];
        return (
          <group key={i}>
            <Tokoh2D gaya={d.gaya} pose={{t: t + i, ekspresi: 'santai', langkah: t * 6 * Math.abs(d.v) + i, tanganKanan: [0.25 + Math.sin(t * 6 + i) * 0.08, 0.78], tanganKiri: [-0.25 - Math.sin(t * 6 + i) * 0.08, 0.78]}} posisi={pos} kamera={kamera} skala={0.98} />
            <BayanganKaki posisi={pos} />
          </group>
        );
      })}
    </group>
  );
};

// ---------- post-processing ----------
// Pipeline three.js (EffectComposer bawaan): MSAA + GTAO (ambient occlusion) -> depth of field fisik -> bloom -> grading/vignette -> tone mapping.
// Diadaptasi dari src/sinema/post.ts (Lemo-Opuscar, MIT). Terbukti jalan di --gl=swangle.
const Pasca: React.FC<{t: number}> = ({t}) => {
  const {gl, scene, camera, size} = useThree();
  const post = useMemo(() => {
    const p: any = makePost(gl, scene, camera, size.width, size.height, {ssaa: 1, ao: true, aoRadius: 0.5, aoThickness: 1, aoScale: 1.4, aoAmt: 0.75});
    p.bloom.strength = 0.18;
    p.bloom.radius = 0.5;
    p.bloom.threshold = 1.0;
    return p;
  }, [gl, scene, camera, size.width, size.height]);
  const b = bidikan(t);
  useFrame(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const v = new THREE.Vector3(...b.fokus);
    post.dof.focus = Math.max(0.3, v.distanceTo(cam.position));
    post.dof.aper = b.blur * 2.2;
    post.dof.maxCoc = 14 * b.blur;
    post.vig.uniforms.amt.value = 0.38;
    post.vig.uniforms.warm.value = 0.55;
    post.vig.uniforms.contrast.value = 0.12;
    post.vig.uniforms.sat.value = 1.12;
    post.composer.render();
  }, 1);
  return null;
};

export const Panggung: React.FC<{t: number; pasca?: boolean; efek?: string}> = ({t, pasca = true}) => {
  const b = bidikan(t);
  const kamera = b.pos;
  const s = status(t);
  const sudutBudi = Math.atan2(kamera[0] - BUDI[0], kamera[2] - BUDI[2]);
  // titik mulut Budi di dunia (bidang menghadap kamera)
  const lokal = (x: number, y: number, z = 0.03): V3 => [BUDI[0] + Math.cos(sudutBudi) * x + Math.sin(sudutBudi) * z, y, BUDI[2] - Math.sin(sudutBudi) * x + Math.cos(sudutBudi) * z];
  const mulut = lokal(0.04, 1.03, 0.06);
  const pipiKiri = lokal(-0.13, 1.03, 0.08);
  // arah api: ke kanan layar & sedikit ke depan
  const kanan: V3 = [Math.cos(sudutBudi), 0, -Math.sin(sudutBudi)];
  const depan: V3 = [Math.sin(sudutBudi), 0, Math.cos(sudutBudi)];
  const arah: V3 = [-kanan[0] * 0.65 + depan[0] * 0.7, 0.18, -kanan[2] * 0.65 + depan[2] * 0.7];
  const n = Math.hypot(...arah);
  const arahN: V3 = [arah[0] / n, arah[1] / n, arah[2] / n];
  const lv = levelPada(t);
  // Ibu pergi mengambil susu (27-28 dtk) lalu kembali (45,4-46,3 dtk)
  const pergi = halus(fase(t, 27.0, 28.2)) * (1 - halus(fase(t, 45.3, 46.3)));
  const ibuPos: V3 = [IBU[0] + pergi * 3.0, 0, IBU[2] - pergi * 0.4];
  const ibuJalan = (t > 27 && t < 28.2) || (t > 45.3 && t < 46.3);
  if (ibuJalan) {
    s.ibu.langkah = t * 9;
    s.ibu.ekspresi = 'senang';
  }

  return (
    <>
      <Kamera t={t} />
      <Environment files={staticFile('aset/polyhaven/langit_siang_1k.hdr')} background environmentIntensity={0.7} backgroundIntensity={1.0} />
      <fog attach="fog" args={['#cfe3f5', 30, 95]} />
      <hemisphereLight args={['#fff3e0', '#7a6a58', 0.15]} />
      <directionalLight
        position={[-8, 10, 9]}
        intensity={5.2}
        color="#ffd9a8"
        castShadow
        shadow-mapSize={[4096, 4096]}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-camera-near={1}
        shadow-camera-far={40}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-radius={1.5}
      />
      {/* cahaya pantul hangat di bawah tenda */}
      <pointLight position={[0, 2.1, -1.0]} color="#ffb59a" intensity={2.2} distance={5} decay={2} />

      <Dunia t={t} />
      <IsiMeja t={t} s={s} />

      {/* tokoh */}
      <Tokoh2D gaya={GAYA_BUDI} pose={s.budi} posisi={BUDI} kamera={kamera} urutan={2} />
      <BayanganKaki posisi={BUDI} lebar={0.7} dalam={0.45} />
      <Tokoh2D gaya={GAYA_IBU} pose={s.ibu} posisi={ibuPos} kamera={kamera} urutan={1} skala={0.92} />
      <BayanganKaki posisi={ibuPos} />
      {s.roh > 0 && (
        <Tokoh2D
          gaya={GAYA_BUDI}
          pose={{...s.budi, ekspresi: 'roh', pucat: true, miring: Math.sin(t * 2.4) * 0.12, tanganKanan: [0.42, 1.25 + Math.sin(t * 3) * 0.05], tanganKiri: [-0.42, 1.25 + Math.cos(t * 3) * 0.05], pegang: null}}
          posisi={[BUDI[0] + Math.sin(t * 1.7) * 0.12, 0.05 + halus(s.roh) * 1.35, BUDI[2] + 0.08]}
          kamera={kamera}
          opacity={0.55 * clamp(s.roh * 6) * (1 - fase(t, 45.6, 46.0))}
          bayangan={false}
          urutan={3}
        />
      )}
      {kamera[1] > 2.2 && <Pejalan t={t} kamera={kamera} />}

      {/* efek */}
      <Api t={t} mulai={23.1} akhir={26.6} mulut={mulut} arah={arahN} kamera={kamera} kuat={0.8} n={90} />
      {lv?.no === 6 && <Api t={t} mulai={36.1} akhir={39.6} mulut={mulut} arah={[arahN[0], 0.35, arahN[2]]} kamera={kamera} kuat={0.45} n={50} />}
      <ApiKartun t={t} kuat={lv?.no === 5 && t < 27 ? s.api : lv?.no === 6 ? s.api * 1.4 : 0} mulut={pipiKiri} kamera={kamera} panjang={lv?.no === 6 ? 0.9 : 1.5} naik={lv?.no === 6 ? 0.6 : 0.12} />
      <CahayaApi t={t} kuat={s.api} pos={[mulut[0] + arahN[0] * 0.6, mulut[1], mulut[2] + arahN[2] * 0.6]} />
      <Keringat t={t} mulai={12.7} akhir={41} kepala={KEPALA_BUDI} kamera={kamera} deras={s.keringat} />
      <Uap t={t} kuat={s.uap} pos={[KEPALA_BUDI[0], 1.38, KEPALA_BUDI[2]]} kamera={kamera} />
      {lv && <Kilau t={t} mulai={lv.mulai} pos={[BUDI[0] + 0.12, MEJA_Y + 0.15, MEJA.z - 0.05]} kamera={kamera} n={14} sebar={0.3} />}
      {PUKUL.map((p) => (
        <Gelombang key={p} t={t} mulai={p} pos={[BUDI[0] + 0.1, MEJA_Y + 0.01, MEJA.z]} besar={0.6} />
      ))}
      <Gelombang t={t} mulai={41} pos={[BUDI[0], 1.1, BUDI[2] + 0.2]} besar={1.6} datar={false} warna="#ffe28a" />
      <Kilau t={t} mulai={48.6} pos={[BUDI[0], 1.25, BUDI[2] + 0.2]} kamera={kamera} n={22} sebar={0.6} />

      {pasca && <Pasca t={t} />}
    </>
  );
};
