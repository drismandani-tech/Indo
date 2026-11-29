// Dunia di dalam bawang: sel-sel kartun transparan, zat KUNING & UNGU di ruangan terpisah,
// pisau raksasa memotong, zat bercampur lalu berubah jadi gas hijau muda.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Edges, Outlines} from '@react-three/drei';
import {Bentuk, GARIS, Model, Toon} from './toon';
import {Kilau, PartikelGas, acak, teksturBulat} from './Efek';
import {clamp, fase, halus, halusSekali, lerp} from './waktu';

export const POS_SEL: [number, number, number] = [300, 0, 0]; // letak dunia ini (jauh dari dapur)

const KOLOM = 5;
const BARIS = 4;
const W = 1.25;
const H = 0.85;
const D = 0.8;
const CELAH = 0.08;

// waktu kejadian (detik)
export const T_PISAU_MULAI = 13.0;
export const T_PECAH = 14.6;
export const T_CAMPUR = 15.2;
export const T_GAS = 17.6;

type Sel = {x: number; y: number; pecah: boolean; i: number};

const daftarSel = (): Sel[] => {
  const s: Sel[] = [];
  let i = 0;
  for (let r = 0; r < BARIS; r++)
    for (let c = 0; c < KOLOM; c++) {
      const x = (c - (KOLOM - 1) / 2) * (W + CELAH) + (r % 2) * 0.3;
      const y = (r - (BARIS - 1) / 2) * (H + CELAH);
      s.push({x, y, pecah: Math.abs(x) < 1.0 && Math.abs(y) < 1.0, i: i++});
    }
  return s;
};

const LatarSel: React.FC = () => {
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 4;
    c.height = 256;
    const g = c.getContext('2d')!;
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#1d2a5c');
    gr.addColorStop(0.5, '#3a2a6e');
    gr.addColorStop(1, '#123f55');
    g.fillStyle = gr;
    g.fillRect(0, 0, 4, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  return (
    <mesh>
      <sphereGeometry args={[40, 32, 20]} />
      <meshBasicMaterial map={tex} side={THREE.BackSide} fog={false} depthWrite={false} />
    </mesh>
  );
};

// Bola zat kimia
const Zat: React.FC<{p: [number, number, number]; warna: string; r?: number; glow?: number}> = ({p, warna, r = 0.07, glow = 0.25}) => (
  <mesh position={p} castShadow={false}>
    <sphereGeometry args={[r, 14, 12]} />
    <Toon color={warna} emissive={warna} emissiveIntensity={glow + 0.15} />
    <Outlines thickness={3.6} color={GARIS} />
  </mesh>
);

const KUNING = '#ffd21f';
const UNGU = '#9b5cf0';
const HIJAU = '#b6f27a';

export const DuniaBawang: React.FC<{t: number}> = ({t}) => {
  const sel = useMemo(daftarSel, []);
  const pecah = t >= T_PECAH;
  const pPecah = fase(t, T_PECAH, T_PECAH + 1.6);
  const pCampur = halusSekali(fase(t, T_CAMPUR, T_CAMPUR + 2.0));
  const pGas = fase(t, T_GAS, T_GAS + 0.8);
  // pisau turun pelan (slow motion)
  const pPisau = halus(fase(t, T_PISAU_MULAI, T_PECAH + 0.9));
  const yPisau = lerp(5.2, -0.9, pPisau);
  const getar = t > T_PECAH && t < T_PECAH + 0.35 ? Math.sin(t * 90) * 0.03 : 0;
  const pusat: [number, number, number] = [0, 0.1, 0.5];

  const zatBebas: React.ReactNode[] = [];
  const gas: [number, number, number][] = [];

  const isiSel = sel.map((s) => {
    const dinding: React.ReactNode[] = [];
    if (!(pecah && s.pecah)) {
      dinding.push(
        <mesh key="w" position={[s.x, s.y, 0]}>
          <boxGeometry args={[W, H, D]} />
          <Toon color="#bfe8ff" transparent opacity={0.16} />
          <Edges color="#d8f1ff" threshold={20} lineWidth={2.5} />
        </mesh>,
        // sekat ruang ungu (vakuola)
        <mesh key="v" position={[s.x + W * 0.2, s.y, 0]}>
          <boxGeometry args={[W * 0.48, H * 0.78, D * 0.75]} />
          <Toon color="#d2a8ff" transparent opacity={0.2} />
          <Edges color="#e7cdff" threshold={20} lineWidth={2.5} />
        </mesh>,
        // inti sel kecil
        <Bentuk key="n" geo={<sphereGeometry args={[0.07, 12, 10]} />} color="#f4a259" position={[s.x - W * 0.38, s.y + H * 0.28, 0.1]} garis={2} castShadow={false} />,
      );
    } else {
      // pecahan dinding beterbangan
      for (let k = 0; k < 9; k++) {
        const a = acak(s.i * 13 + k, 3) * Math.PI * 2;
        const v = 0.8 + acak(s.i * 13 + k, 4) * 1.6;
        const dt = pPecah;
        const px = s.x + Math.cos(a) * v * dt * 1.2;
        const py = s.y + Math.sin(a) * v * dt * 1.0 - dt * dt * 0.6;
        const pz = (acak(s.i * 13 + k, 5) - 0.3) * dt * 2;
        if (dt >= 1) continue;
        dinding.push(
          <mesh key={'s' + k} position={[px, py, pz]} rotation={[dt * 6 + k, dt * 4, k]} scale={1 - dt * 0.6}>
            <boxGeometry args={[0.28, 0.2, 0.02]} />
            <Toon color={k % 3 === 0 ? '#e6d4ff' : '#fff3c9'} transparent opacity={0.75 * (1 - dt)} />
            <Edges color="#d8f1ff" threshold={20} lineWidth={1.5} />
          </mesh>,
        );
      }
    }
    // bola zat
    const bola: React.ReactNode[] = [];
    for (let k = 0; k < 6; k++) {
      for (const jenis of [0, 1]) {
        const seed = s.i * 31 + k * 2 + jenis;
        const ox = jenis === 0 ? s.x - W * 0.25 + (acak(seed, 1) - 0.5) * W * 0.32 : s.x + W * 0.2 + (acak(seed, 1) - 0.5) * W * 0.3;
        const oy = s.y + (acak(seed, 2) - 0.5) * H * 0.55 + Math.sin(t * 2 + seed) * 0.025;
        const oz = (acak(seed, 3) - 0.5) * D * 0.5 + Math.cos(t * 1.7 + seed) * 0.02;
        const warna = jenis === 0 ? KUNING : UNGU;
        if (s.pecah && t >= T_CAMPUR) {
          // berputar menuju pusat lalu bercampur
          const sudut = acak(seed, 6) * Math.PI * 2 + t * 2.2 * (0.6 + acak(seed, 7));
          const rad = 0.25 + acak(seed, 8) * 0.75;
          const tx = pusat[0] + Math.cos(sudut) * rad;
          const ty = pusat[1] + Math.sin(sudut) * rad * 0.7;
          const tz = pusat[2] + (acak(seed, 9) - 0.5) * 0.6;
          const p: [number, number, number] = [lerp(ox, tx, pCampur), lerp(oy, ty, pCampur), lerp(oz, tz, pCampur)];
          if (t >= T_GAS) {
            // berubah jadi gas yang naik
            const naik = Math.max(0, t - T_GAS - acak(seed, 10) * 0.6);
            gas.push([p[0] + Math.sin(naik * 2 + seed) * 0.25 * naik, p[1] + naik * (0.9 + acak(seed, 11) * 0.8), p[2] + naik * 0.15]);
            if (pGas < 1) zatBebas.push(<Zat key={'z' + seed} p={p} warna={new THREE.Color(warna).lerp(new THREE.Color(HIJAU), pGas).getStyle()} r={0.07 * (1 - pGas * 0.5)} />);
          } else {
            zatBebas.push(<Zat key={'z' + seed} p={p} warna={warna} glow={0.25 + pCampur * 0.35} />);
          }
        } else {
          bola.push(<Zat key={'z' + seed} p={[ox, oy, oz]} warna={warna} />);
        }
      }
    }
    return (
      <group key={s.i}>
        {dinding}
        {bola}
      </group>
    );
  });

  // cahaya campuran (kilatan kecil)
  const kilat = t >= T_CAMPUR + 0.6 && t < T_GAS + 0.6 ? 0.5 + 0.5 * Math.sin(t * 22) : 0;

  return (
    <group position={POS_SEL}>
      <LatarSel />
      <ambientLight intensity={0.9} />
      <group>{isiSel}</group>
      {zatBebas}
      {gas.length > 0 && <PartikelGas n={gas.length} posisi={(i) => gas[i]} ukuran={0.075} />}
      {kilat > 0 && (
        <sprite position={pusat} scale={[1.6 + kilat, 1.6 + kilat, 1]}>
          <spriteMaterial map={teksturBulat()} color="#fff6b0" transparent opacity={0.55 * kilat} blending={THREE.AdditiveBlending} depthWrite={false} />
        </sprite>
      )}
      <Kilau t={t} mulai={T_CAMPUR + 0.5} n={14} sebar={1.1} position={pusat} durasi={0.9} />
      <Kilau t={t} mulai={T_CAMPUR + 1.4} n={12} sebar={0.9} position={pusat} durasi={0.9} warna="#ffffff" />
      {/* pisau raksasa */}
      {t >= T_PISAU_MULAI - 0.1 && t < T_GAS + 1 && (
        <group position={[getar, yPisau, 0.15]} rotation={[0, 0, 0]}>
          <Model src="food/cooking-knife" scale={9} rotation={[Math.PI / 2, 0, 0]} position={[1.6, 0, 0]} garis={4} warna={{colormap: "#dfe5ec"}} />
        </group>
      )}
      {/* kilatan saat dinding pecah */}
      {t >= T_PECAH && t < T_PECAH + 0.5 && (
        <sprite position={[0, 0, 0.6]} scale={[3 * (1 - clamp((t - T_PECAH) / 0.5)), 3 * (1 - clamp((t - T_PECAH) / 0.5)), 1]}>
          <spriteMaterial map={teksturBulat()} color="#ffffff" transparent opacity={0.9} blending={THREE.AdditiveBlending} depthWrite={false} />
        </sprite>
      )}
    </group>
  );
};
