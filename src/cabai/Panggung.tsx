// Isi kanvas 3D: kamera, cahaya, HDRI, dunia, tokoh, efek, post-processing.
import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {useFrame, useLoader, useThree} from '@react-three/fiber';
import {Environment} from '@react-three/drei';
import {makePost} from '../sinema/post';
import {staticFile} from 'remotion';
import {Dunia, MEJA} from './Dunia';
import {Model} from './Model';
import {Cabai3D} from './Cabai3D';
import {BINGKAI_KUCING, BayanganKaki, SIMPAN_POSE, TokohSVG, titikLokal} from './TokohSVG';
import {Api, ApiKartun, CahayaApi, Gelombang, Keringat, Kilau, Uap} from './Efek';
import {IBU, KEPALA_KUMIS, KUMIS, PUKUL, bidikan} from './Kamera';
import {DURASI, FPS, LEVEL, acak, clamp, fase, halus, keluarBack, lerp, levelPada} from './waktu';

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

// ---------- pose tokoh tiap detik (nama file SVG di public/karakter/) ----------
const MEJA_Y = MEJA.tinggi;

// fase makan (detik sejak level mulai): cabai diambil dari piring -> DITUNJUKKAN ke kamera -> ke mulut -> dikunyah -> tangan turun
const MAKAN = {tunjuk: 0.7, mulut: 1.35, kunyah: 1.6, turun: 2.0, selesai: 2.35};

type Status = {
  kumis: string;
  miring: number;
  ibu: string | null; // null = sedang pergi mengambil susu
  api: number; // 0..1
  keringat: number;
  uap: number;
  roh: number; // 0..1 tinggi roh
  cabaiDiPiring: boolean;
};

// pilih bingkai dari deret pose menurut kemajuan p (0..1)
const bingkai = (dasar: string, n: number, p: number) => `${dasar}${Math.min(n - 1, Math.max(0, Math.floor(p * n)))}`;
// lap keringat pakai handuk: 0 -> 4 -> 0 dalam 0,8 detik
const LAP = 0.8;
const lap = (gaya: string, d: number) => {
  const u = clamp(d / LAP);
  const k = Math.round((u < 0.5 ? u * 2 : (1 - u) * 2) * 4);
  return `kumis_lap_${gaya}_${k}`;
};
// berkedip tiap ±3,7 detik selama 0,12 detik
const kedip = (t: number, geser = 0) => (t + geser) % 3.7 < 0.12;

// jadwal lap keringat: makin tinggi level, makin sering (lelucon berulang)
const JADWAL_LAP: [number, string][] = [
  [9.7, 'senyum'],
  [14.7, 'sok'],
  [19.4, 'gugup'],
  [20.25, 'gugup'],
  [26.15, 'pedas'],
  [27.6, 'pedas'],
  [28.6, 'pedas'],
  [30.4, 'pedas'],
  [31.3, 'pedas'],
  [32.9, 'pedas'],
  [33.8, 'pedas'],
  [39.55, 'pedas'],
];
const sedangLap = (t: number) => {
  for (const [m, g] of JADWAL_LAP) if (t >= m && t < m + LAP) return lap(g, t - m);
  return null;
};

const status = (t: number): Status => {
  const lv = levelPada(t);
  const no = lv?.no ?? 0;
  const a = lv ? t - lv.mulai : 0;

  // Level 7 dua kali lebih cepat (supaya gong tepat di detik 41); Level 3: cabai rawit ditahan lebih lama (gaya sok kuat)
  const cepat = no === 7 ? 2 : 1;
  const tahan = no === 3 ? 1.3 : 0;
  const ar = a * cepat;
  const am = ar < MAKAN.mulut ? ar : ar < MAKAN.mulut + tahan ? MAKAN.mulut - 0.001 : ar - tahan;
  const L = `kumis_L${Math.max(1, no)}_`;
  const cabaiDiPiring = (t >= 2.7 && !lv) || (lv !== null && am < MAKAN.tunjuk * 0.25);

  let kumis = kedip(t) ? 'kumis_diam_kedip' : 'kumis_duduk_santai';
  let miring = 0;
  let api = 0;
  let keringat = 0;
  let uap = 0;
  let roh = 0;
  let makan = false;

  const akhirMakan = no === 5 ? MAKAN.turun + 0.1 : MAKAN.selesai;
  if (lv && am < akhirMakan && !(no === 7 && t >= 41)) {
    makan = true;
    if (am < MAKAN.tunjuk) kumis = bingkai(L + 'a', 4, am / MAKAN.tunjuk);
    else if (am < MAKAN.mulut) kumis = no === 3 ? 'kumis_duduk_sokkuat' : L + 's';
    else if (am < MAKAN.kunyah) kumis = `${L}m${1 + Math.min(2, Math.floor(((am - MAKAN.mulut) / (MAKAN.kunyah - MAKAN.mulut)) * 3))}`;
    else if (am < MAKAN.turun) kumis = am < MAKAN.kunyah + 0.12 ? L + 'm3' : L + 't0';
    else kumis = bingkai(L + 't', 3, (am - MAKAN.turun) / (MAKAN.selesai - MAKAN.turun)).replace(/t(\d)$/, (_, d) => `t${+d + 1}`);
  }

  if (!makan) {
    if (t < 3) kumis = t > 1.6 ? 'kumis_jempol_senang' : kedip(t) ? 'kumis_diam_kedip' : 'kumis_duduk_santai';
    else if (no === 1) kumis = a > 2.6 ? (kedip(t) ? 'kumis_jempol_kedip' : 'kumis_jempol_senang') : L + 'a0';
    else if (no === 2) kumis = L + 'a0';
    else if (no === 3) kumis = 'kumis_sok';
    else if (no === 4) kumis = a > 2.4 && a < 3.4 ? bingkai('kumis_kipas_', 4, ((t * 6) % 1)) : 'kumis_duduk_gugup';
    else if (no === 5 && t < 27) {
      const mulaiApi = lv!.mulai + 2.1;
      api = t >= mulaiApi ? clamp((t - mulaiApi) / 0.2) * (1 - fase(t, 25.9, 26.15)) : 0;
      kumis = t >= mulaiApi && t < 26.15 ? bingkai('kumis_api_', 4, (t * 5) % 1) : L + 'a0';
    } else if (no === 5) kumis = Math.floor(t * 1.3) % 3 === 0 ? bingkai('kumis_kipas_', 4, (t * 6) % 1) : L + 'a0';
    else if (no === 6) {
      kumis = L + 'a0';
      if (t >= PUKUL[0] - 0.3 && t < PUKUL[PUKUL.length - 1] + 0.3) {
        // memukul meja: tangan naik (0,3 dtk) lalu BUK
        let k = 3;
        for (const p of PUKUL) {
          const d = t - p;
          if (d >= -0.3 && d < 0) k = Math.min(2, Math.floor(((d + 0.3) / 0.3) * 3));
          else if (d >= 0 && d < 0.45) k = 3;
        }
        kumis = `kumis_pukul_${[0, 1, 2, 3][k]}`;
      }
      api = a > 2.1 && t < 39.6 ? 0.45 * (0.6 + 0.4 * Math.sin(t * 9)) : 0;
    } else if (no === 7) {
      if (t < 46) {
        kumis = 'kumis_lemas';
        miring = 0.22 * halus(fase(t, 41, 41.6));
        roh = fase(t, 41.2, 45.5);
      } else {
        // 46-50 penutup: roh kembali, minum susu, lega
        miring = 0.22 * (1 - halus(fase(t, 46, 46.6)));
        if (t < 46.8) kumis = 'kumis_lemas';
        else if (t < 47.2) kumis = 'kumis_gugup';
        else if (t < 48.6) kumis = bingkai('kumis_susu_', 3, fase(t, 47.2, 47.9));
        else kumis = kedip(t) ? 'kumis_lega_kedip' : 'kumis_lega';
      }
    }
    const l = sedangLap(t);
    if (l) kumis = l;
  }

  if (no === 4) {
    keringat = a > 2.0 ? 1 : 0.3;
    uap = fase(a, 2.0, 2.8) * 0.8;
  } else if (no === 5) {
    // Level 5 dibuat tenang: tetes besar sedikit (gambar tokoh sudah punya 2 tetes + asap di telinga)
    keringat = t < 27 ? 1 : 0.5;
    uap = t < 27 ? 0 : 0.4;
  } else if (no === 6) {
    keringat = a > 2.0 ? 0.8 : 0;
    uap = 1;
  } else if (no === 7 && t < 41) uap = 0.6;

  // ---------- Ibu Sri ----------
  let ibu: string | null;
  if (t < 2.6) ibu = kedip(t, 1.3) ? 'ibu_diam_kedip' : t > 1.2 ? 'ibu_senyum' : 'ibu_diam';
  else if (t < 22.9) {
    // mengulek pelan; sesekali berhenti & senyum
    const siklus = t % 4.5;
    ibu = siklus < 3.2 ? bingkai('ibu_ulek_', 4, (t * 1.6) % 1) : kedip(t, 1.3) ? 'ibu_diam_kedip' : 'ibu_diam';
    if (no === 1 || no === 2) ibu = siklus < 3.2 ? ibu : 'ibu_senyum';
  } else if (t < 27) ibu = bingkai('ibu_kaget_', 2, (t * 3) % 1);
  else if (t < 46) ibu = null; // pergi mengambil susu
  else if (t < 47.2) ibu = bingkai('ibu_beri_', 4, fase(t, 46.0, 46.9));
  else ibu = t > 48.6 ? 'ibu_senyum' : kedip(t, 1.3) ? 'ibu_diam_kedip' : 'ibu_diam';

  return {kumis, miring, ibu, api, keringat, uap, roh, cabaiDiPiring};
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
  const piring: V3 = [KUMIS[0] + 0.56, MEJA_Y + 0.005, KUMIS[2] + 0.12];
  const muncul = lv ? keluarBack(fase(t, lv.mulai, lv.mulai + 0.3)) : keluarBack(fase(t, 2.6, 2.9));
  const cabai = lv ?? LEVEL[0];
  const cobek: V3 = [MEJA.x + 0.35, 0, MEJA.z - 0.15];
  const teh: V3 = [MEJA.x - 0.2, 0, MEJA.z - 0.25];
  const kecap: V3 = [MEJA.x + 0.62, 0, MEJA.z - 0.3];
  const mangkuk: V3 = [MEJA.x + 0.05, 0, MEJA.z - 0.05];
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
        [cobek[0], cobek[2], 0.26, 0.22],
        [teh[0], teh[2], 0.12, 0.1],
        [kecap[0], kecap[2], 0.1, 0.09],
        [mangkuk[0], mangkuk[2], 0.22, 0.2],
      ].map(([x, z, w, d], i) => (
        <BayanganKaki key={i} posisi={[x, MEJA_Y + 0.002, z]} lebar={w} dalam={d} />
      ))}
      {/* cobek berisi sambal */}
      <group position={[cobek[0], MEJA_Y + 0.005 + lompat(t, 1), cobek[2]]}>
        <Model src="food/mortar" scale={0.5} tint="#6e655d" />
        <mesh position={[0, 0.085, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.08, 24]} />
          <meshStandardMaterial color="#c3200e" roughness={0.45} />
        </mesh>
        <Model src="food/mortar-pestle" scale={0.42} position={[0.03, 0.05, 0.02]} rotation={[0.9, 0.3, 0.2]} tint="#7d7369" />
      </group>
      {/* es teh */}
      <group position={[teh[0], MEJA_Y + 0.005 + lompat(t, 2), teh[2]]}>
        <Model src="food/glass" scale={0.45} />
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.032, 0.028, 0.1, 16]} />
          <meshStandardMaterial color="#b0561c" transparent opacity={0.85} roughness={0.1} />
        </mesh>
      </group>
      <Model src="food/bottle-ketchup" scale={0.4} position={[kecap[0], MEJA_Y + lompat(t, 3), kecap[2]]} />
      <Model src="food/bowl-broth" scale={0.3} position={[mangkuk[0], MEJA_Y + lompat(t, 4), mangkuk[2]]} />
      {/* gelas susu kosong di meja setelah diminum */}
      {t >= 49.2 && (
        <group position={[KUMIS[0] + 0.62, MEJA_Y + 0.005, KUMIS[2] - 0.1]}>
          <Model src="food/glass" scale={0.45} />
        </group>
      )}
    </group>
  );
};

// pengunjung warung di latar: Mas Dimas & Neng Rara (lebih kecil, tidak mencuri perhatian)
const Pengunjung: React.FC<{t: number; kamera: V3}> = ({t, kamera}) => {
  const daftar: {nama: string; pos: V3; skala: number; geser: number; cermin?: boolean}[] = [
    {nama: 'dimas', pos: [-3.05, 0, -2.25], skala: 0.9, geser: 0.7},
    {nama: 'rara', pos: [-2.0, 0, -2.0], skala: 0.88, geser: 2.1, cermin: true},
  ];
  return (
    <group>
      {daftar.map((d) => (
        <group key={d.nama}>
          <TokohSVG pose={kedip(t, d.geser) ? `${d.nama}_kedip` : `${d.nama}_santai`} posisi={d.pos} kamera={kamera} t={t} skala={d.skala} cermin={d.cermin} />
          <BayanganKaki posisi={d.pos} lebar={0.6} dalam={0.3} geser={0.08} />
        </group>
      ))}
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

const KUCING: V3 = [-1.65, 0, 3.0];

// Semua pose yang dipakai di video dimuat sekali di awal (satu kali Suspense saat kanvas dibuat).
// Memuat pose baru di tengah render video membuat render macet, jadi jangan lazy.
const daftarPose = (): string[] => {
  const set = new Set<string>(['kumis_roh_0', 'kumis_roh_1', 'kucing_0', 'kucing_1', 'kucing_2', 'kucing_3', 'kucing_kedip', 'dimas_santai', 'dimas_kedip', 'rara_santai', 'rara_kedip']);
  for (let f = 0; f <= DURASI * FPS; f++) {
    const st = status(f / FPS);
    set.add(st.kumis);
    if (st.ibu) set.add(st.ibu);
  }
  return [...set];
};
let _semuaPose: string[] | null = null;
const MuatSemuaPose: React.FC = () => {
  _semuaPose = _semuaPose ?? daftarPose();
  const tex = useLoader(THREE.TextureLoader, _semuaPose.map((p) => staticFile(`karakter/${p}.svg`)));
  _semuaPose.forEach((p, i) => SIMPAN_POSE.set(p, tex[i]));
  return null;
};

// Bangku plastik Bang Kumis: ikut menghadap kamera bersama tokoh, tepat di belakang pinggul.
// Kakinya tegak tepat di belakang betis, jadi tidak pernah terlihat di antara kaki.
const KursiTokoh: React.FC<{posisi: V3; kamera: V3; tampil: boolean}> = ({posisi, kamera, tampil}) => {
  if (!tampil) return null;
  const sudut = Math.atan2(kamera[0] - posisi[0], kamera[2] - posisi[2]);
  const bahan = <meshPhysicalMaterial color="#e0241b" roughness={0.35} clearcoat={0.6} />;
  return (
    <group position={posisi} rotation={[0, sudut, 0]}>
      <mesh position={[0, 0.37, -0.25]} castShadow receiveShadow>
        <cylinderGeometry args={[0.17, 0.15, 0.04, 28]} />
        {bahan}
      </mesh>
      {[-0.2, 0.2].map((x) =>
        [-0.16, -0.32].map((z) => (
          <mesh key={`${x}${z}`} position={[x * 0.92, 0.18, z]} castShadow>
            <cylinderGeometry args={[0.018, 0.022, 0.36, 8]} />
            {bahan}
          </mesh>
        )),
      )}
    </group>
  );
};

export const Panggung: React.FC<{t: number; pasca?: boolean; efek?: string}> = ({t, pasca = true}) => {
  const b = bidikan(t);
  const kamera = b.pos;
  const s = status(t);
  const sudut = Math.atan2(kamera[0] - KUMIS[0], kamera[2] - KUMIS[2]);
  // titik pada bidang tokoh (menghadap kamera) -> dunia
  const lokal = (x: number, y: number, z = 0.03): V3 => [KUMIS[0] + Math.cos(sudut) * x + Math.sin(sudut) * z, y, KUMIS[2] - Math.sin(sudut) * x + Math.cos(sudut) * z];
  const [mx, my] = titikLokal(150, 194);
  const mulut = lokal(mx, my, 0.05);
  const kanan: V3 = [Math.cos(sudut), 0, -Math.sin(sudut)];
  const depan: V3 = [Math.sin(sudut), 0, Math.cos(sudut)];
  // arah api: ke kiri layar, sedikit naik & ke depan
  const arah: V3 = [-kanan[0] * 0.8 + depan[0] * 0.35, 0.45, -kanan[2] * 0.8 + depan[2] * 0.35];
  const n = Math.hypot(...arah);
  const arahN: V3 = [arah[0] / n, arah[1] / n, arah[2] / n];
  const lv = levelPada(t);
  // cahaya oranye api di wajah Bang Kumis
  const nyala = s.api * (0.85 + 0.15 * Math.sin(t * 23));
  const warnaKumis = new THREE.Color(1 + 0.18 * nyala, 1 - 0.04 * nyala, 1 - 0.3 * nyala).getStyle();

  return (
    <>
      <Kamera t={t} />
      <MuatSemuaPose />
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
      <TokohSVG pose={s.kumis} posisi={KUMIS} kamera={kamera} t={t} urutan={2} warna={warnaKumis} miring={s.miring} />
      <BayanganKaki posisi={KUMIS} lebar={0.8} dalam={0.42} geser={0.1} />
      <KursiTokoh posisi={KUMIS} kamera={kamera} tampil={!s.kumis.startsWith('kumis_api')} />
      {s.ibu && (
        <>
          <TokohSVG pose={s.ibu} posisi={IBU} kamera={kamera} t={t + 1} urutan={1} warna={t > 23 && t < 27 ? new THREE.Color(1 + 0.08 * nyala, 1, 1 - 0.12 * nyala).getStyle() : '#ffffff'} />
          <BayanganKaki posisi={IBU} lebar={0.65} dalam={0.32} geser={0.08} />
        </>
      )}
      <Pengunjung t={t} kamera={kamera} />
      {/* kucing oren 2D di latar depan (ekor bergoyang, sesekali berkedip) */}
      <TokohSVG pose={kedip(t, 0.4) ? 'kucing_kedip' : `kucing_${Math.floor(t * 3) % 4}`} posisi={KUCING} kamera={kamera} t={t} bingkai={BINGKAI_KUCING} napas={0.5} />
      <BayanganKaki posisi={KUCING} lebar={0.4} dalam={0.2} geser={0.04} />
      {s.roh > 0 && (
        <TokohSVG
          pose={Math.floor(t * 4) % 2 ? 'kumis_roh_1' : 'kumis_roh_0'}
          posisi={[KUMIS[0] + Math.sin(t * 1.7) * 0.12, 0.05 + halus(s.roh) * 1.1, KUMIS[2] + 0.08]}
          kamera={kamera}
          t={t}
          miring={Math.sin(t * 2.4) * 0.12}
          warna="#d8f2ff"
          opacity={0.55 * clamp(s.roh * 6) * (1 - fase(t, 45.6, 46.0))}
          bayangan={false}
          urutan={3}
        />
      )}

      {/* efek */}
      {/* Level 5: tanpa partikel api tambahan supaya layar tidak ramai */}
      {lv?.no === 6 && <Api t={t} mulai={36.1} akhir={39.6} mulut={mulut} arah={[arahN[0], 0.5, arahN[2]]} kamera={kamera} kuat={0.4} n={45} />}
      {/* api besar langsung dari mulut: rendah di pipi (mata tidak tertutup), melengkung naik ke kiri atas */}
      <ApiKartun t={t} kuat={lv?.no === 5 && t < 27 ? s.api : lv?.no === 6 ? s.api * 1.4 : 0} mulut={mulut} kamera={kamera} panjang={lv?.no === 6 ? 0.5 : 0.64} naik={lv?.no === 6 ? 0.5 : -0.02} lengkung={lv?.no === 6 ? 80 : 330} tebal={lv?.no === 6 ? 1 : 1.9} geser={-0.01} />
      <CahayaApi t={t} kuat={s.api} pos={[mulut[0] + arahN[0] * 0.3 + depan[0] * 0.3, mulut[1] - 0.1, mulut[2] + arahN[2] * 0.3 + depan[2] * 0.3]} />
      {lv?.no === 5 && t < 27 ? (
        <Keringat t={t} mulai={21} akhir={27} kepala={KEPALA_KUMIS} kamera={kamera} jumlah={2} sebar={0.35} ukuran={0.085} />
      ) : (
        <Keringat t={t} mulai={12.7} akhir={41} kepala={KEPALA_KUMIS} kamera={kamera} deras={s.keringat * 0.6} />
      )}
      <Uap t={t} kuat={s.uap} pos={[KEPALA_KUMIS[0], 1.5, KEPALA_KUMIS[2]]} kamera={kamera} />
      {lv && <Kilau t={t} mulai={lv.mulai} pos={[KUMIS[0] + 0.56, MEJA_Y + 0.15, KUMIS[2] + 0.12]} kamera={kamera} n={14} sebar={0.3} />}
      {PUKUL.map((p) => (
        <Gelombang key={p} t={t} mulai={p} pos={[KUMIS[0] + 0.5, MEJA_Y + 0.01, KUMIS[2]]} besar={0.6} />
      ))}
      <Gelombang t={t} mulai={41} pos={[KUMIS[0], 1.1, KUMIS[2] + 0.2]} besar={1.6} datar={false} warna="#ffe28a" />
      <Kilau t={t} mulai={48.6} pos={[KUMIS[0], 1.3, KUMIS[2] + 0.2]} kamera={kamera} n={22} sebar={0.6} />

      {pasca && <Pasca t={t} />}
    </>
  );
};
