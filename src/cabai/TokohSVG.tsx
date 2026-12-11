// Tokoh dari paket karakter/ (Bang Kumis, Ibu Sri, Mas Dimas, Neng Rara) sebagai billboard 2D di dunia 3D.
// Gambar pose = file SVG di public/karakter/ (dibuat oleh karakter/generator/video.py dari generator asli).
import React, {Suspense, useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {useLoader} from '@react-three/fiber';
import {continueRender, delayRender, staticFile} from 'remotion';

type V3 = [number, number, number];

// 1 satuan viewBox = 4,34 mm (tinggi meja 0,75 m = tangan di meja pada pose duduk)
export const SKALA = 0.00434;
const VX = 0;
const VY = 50;
const VW = 300;
const VH = 410;
const KAKI = 443; // telapak kaki pada viewBox
const PW = VW * SKALA;
const PH = VH * SKALA;

// titik pada gambar (satuan viewBox) -> titik lokal (meter) relatif ke kaki tokoh
export const titikLokal = (x: number, y: number, skala = 1): [number, number] => [(x - (VX + VW / 2)) * SKALA * skala, (KAKI - y) * SKALA * skala];

// fallback Suspense: tahan render Remotion sampai gambar pose selesai dimuat
// (handle dibuat di layout effect, bukan saat render, supaya render yang dibuang React tidak meninggalkan handle)
const Tunggu: React.FC = () => {
  useLayoutEffect(() => {
    const h = delayRender('pose tokoh');
    return () => continueRender(h);
  }, []);
  return null;
};

const Bidang: React.FC<{pose: string; warna: string; opacity: number; bayangan: boolean; urutan: number}> = ({pose, warna, opacity, bayangan, urutan}) => {
  const tex = useLoader(THREE.TextureLoader, staticFile(`karakter/${pose}.svg`));
  const depth = useMemo(() => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5});
  }, [tex]);
  return (
    <mesh position={[0, PH / 2 - (VY + VH - KAKI) * SKALA, 0]} castShadow={bayangan} customDepthMaterial={depth} renderOrder={urutan}>
      <planeGeometry args={[PW, PH]} />
      <meshBasicMaterial map={tex} color={warna} transparent alphaTest={opacity < 1 ? 0.02 : 0.35} opacity={opacity} toneMapped={false} side={THREE.DoubleSide} depthWrite={opacity >= 1} />
    </mesh>
  );
};

export const TokohSVG: React.FC<{
  pose: string;
  posisi: V3;
  kamera: V3; // tokoh selalu menghadap kamera (putar di sumbu Y)
  t: number;
  skala?: number;
  warna?: string; // pengali warna (mis. cahaya oranye api)
  opacity?: number;
  bayangan?: boolean;
  urutan?: number;
  napas?: number; // besar gerak bernapas
  miring?: number;
}> = ({pose, posisi, kamera, t, skala = 1, warna = '#ffffff', opacity = 1, bayangan = true, urutan = 0, napas = 1, miring = 0}) => {
  const sudut = Math.atan2(kamera[0] - posisi[0], kamera[2] - posisi[2]);
  const n = 1 + Math.sin(t * 2.3 + posisi[0] * 3) * 0.009 * napas;
  return (
    <group position={posisi} rotation={[0, sudut, 0]}>
      <group scale={[skala * (2 - n), skala * n, skala]} rotation={[0, 0, miring]}>
        <Suspense fallback={<Tunggu />}>
          <Bidang pose={pose} warna={warna} opacity={opacity} bayangan={bayangan} urutan={urutan} />
        </Suspense>
      </group>
    </group>
  );
};

// Bayangan kontak lembut di bawah kaki / benda
let _blob: THREE.Texture | null = null;
const teksturBlob = () => {
  if (_blob) return _blob;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(0,0,0,0.55)');
  r.addColorStop(0.6, 'rgba(0,0,0,0.25)');
  r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  _blob = new THREE.CanvasTexture(c);
  return _blob;
};

export const BayanganKaki: React.FC<{posisi: V3; lebar?: number; dalam?: number}> = ({posisi, lebar = 0.6, dalam = 0.35}) => (
  <mesh position={[posisi[0], posisi[1] + 0.004, posisi[2]]} rotation={[-Math.PI / 2, 0, 0]}>
    <planeGeometry args={[lebar, dalam]} />
    <meshBasicMaterial map={teksturBlob()} transparent depthWrite={false} toneMapped={false} />
  </mesh>
);
