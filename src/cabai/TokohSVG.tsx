// Tokoh dari paket karakter/ (Bang Kumis, Ibu Sri, Mas Dimas, Neng Rara) sebagai billboard 2D di dunia 3D.
// Gambar pose = file SVG di public/karakter/ (dibuat oleh karakter/generator/video.py dari generator asli).
import React, {Suspense, useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {useLoader, useThree} from '@react-three/fiber';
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
// Setelah gambar siap, gambar ulang kanvas 3D dulu (advance) baru lepaskan render, supaya tokoh tidak hilang di frame itu.
const Tunggu: React.FC = () => {
  const advance = useThree((st) => st.advance);
  useLayoutEffect(() => {
    const h = delayRender('pose tokoh');
    return () => {
      requestAnimationFrame(() => {
        advance(performance.now());
        requestAnimationFrame(() => continueRender(h));
      });
    };
  }, [advance]);
  return null;
};

// Bahan tokoh: warna asli gambar + tint hangat tipis (±8%) + rim light tipis dari arah matahari (kiri atas).
// Rim hanya di piksel terang dekat tepi yang menghadap matahari, jadi garis tepi hitam & warna asli tetap jelas.
const VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
const FRAG = /* glsl */ `
uniform sampler2D map;
uniform vec3 warna;
uniform vec3 hangat;
uniform float opacity;
uniform float alphaTest;
uniform vec2 arahRim; // offset uv ke arah matahari
uniform float kuatRim;
varying vec2 vUv;
void main() {
  vec4 c = texture2D(map, vUv);
  if (c.a * opacity < alphaTest) discard;
  vec3 col = c.rgb * warna;
  col = mix(col, col * hangat, 0.08);
  // rim: piksel di dalam, tetangga ke arah matahari di luar gambar
  float luar = 0.0;
  for (int i = 1; i <= 3; i++) {
    luar = max(luar, 1.0 - texture2D(map, vUv + arahRim * float(i) / 3.0).a);
  }
  float lum = dot(c.rgb, vec3(0.299, 0.587, 0.114));
  float rim = luar * smoothstep(0.12, 0.3, lum) * c.a * kuatRim;
  col += vec3(1.0, 0.86, 0.62) * rim;
  gl_FragColor = vec4(col, c.a * opacity);
  #include <colorspace_fragment>
}`;

type Bingkai = {vx: number; vy: number; vw: number; vh: number; kaki: number; skala: number};
const BINGKAI_TOKOH: Bingkai = {vx: VX, vy: VY, vw: VW, vh: VH, kaki: KAKI, skala: SKALA};
export const BINGKAI_KUCING: Bingkai = {vx: 0, vy: 0, vw: 220, vh: 200, kaki: 193, skala: 0.0019};

const Bidang: React.FC<{pose: string; warna: string; opacity: number; bayangan: boolean; urutan: number; bingkai: Bingkai}> = ({pose, warna, opacity, bayangan, urutan, bingkai}) => {
  const tex = useLoader(THREE.TextureLoader, staticFile(`karakter/${pose}.svg`));
  const {depth, mat} = useMemo(() => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    const w = (tex.image as HTMLImageElement)?.width || 900;
    const h = (tex.image as HTMLImageElement)?.height || 1230;
    const px = 7; // lebar rim dalam piksel tekstur
    const m = new THREE.ShaderMaterial({
      uniforms: {
        map: {value: tex},
        warna: {value: new THREE.Color('#ffffff')},
        hangat: {value: new THREE.Color(1.0, 0.93, 0.8)},
        opacity: {value: 1},
        alphaTest: {value: 0.35},
        arahRim: {value: new THREE.Vector2((-px * 0.8) / w, (px * 0.6) / h)},
        kuatRim: {value: 0.32},
      },
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      side: THREE.DoubleSide,
      toneMapped: false,
    });
    return {depth: new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5}), mat: m};
  }, [tex]);
  mat.uniforms.warna.value.set(warna);
  mat.uniforms.opacity.value = opacity;
  mat.uniforms.alphaTest.value = opacity < 1 ? 0.02 : 0.35;
  mat.depthWrite = opacity >= 1;
  const pw = bingkai.vw * bingkai.skala;
  const ph = bingkai.vh * bingkai.skala;
  return (
    <mesh position={[0, ph / 2 - (bingkai.vy + bingkai.vh - bingkai.kaki) * bingkai.skala, 0]} castShadow={bayangan} customDepthMaterial={depth} renderOrder={urutan} material={mat}>
      <planeGeometry args={[pw, ph]} />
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
  bingkai?: Bingkai;
  cermin?: boolean; // balik kiri-kanan
}> = ({pose, posisi, kamera, t, skala = 1, warna = '#ffffff', opacity = 1, bayangan = true, urutan = 0, napas = 1, miring = 0, bingkai = BINGKAI_TOKOH, cermin = false}) => {
  const sudut = Math.atan2(kamera[0] - posisi[0], kamera[2] - posisi[2]);
  const n = 1 + Math.sin(t * 2.3 + posisi[0] * 3) * 0.009 * napas;
  return (
    <group position={posisi} rotation={[0, sudut, 0]}>
      <group scale={[skala * (2 - n) * (cermin ? -1 : 1), skala * n, skala]} rotation={[0, 0, miring]}>
        <Suspense fallback={<Tunggu />}>
          <Bidang pose={pose} warna={warna} opacity={opacity} bayangan={bayangan} urutan={urutan} bingkai={bingkai} />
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

// matahari di [-8, 10, 9]: bayangan jatuh sedikit ke kanan-belakang
const ARAH_BAYANG: [number, number] = [0.8 / Math.hypot(0.8, 0.9), -0.9 / Math.hypot(0.8, 0.9)];
export const BayanganKaki: React.FC<{posisi: V3; lebar?: number; dalam?: number; geser?: number}> = ({posisi, lebar = 0.6, dalam = 0.35, geser = 0}) => (
  <mesh position={[posisi[0] + ARAH_BAYANG[0] * geser, posisi[1] + 0.004, posisi[2] + ARAH_BAYANG[1] * geser]} rotation={[-Math.PI / 2, 0, Math.atan2(-ARAH_BAYANG[1], ARAH_BAYANG[0])]}>
    <planeGeometry args={[lebar, dalam]} />
    <meshBasicMaterial map={teksturBlob()} transparent depthWrite={false} toneMapped={false} />
  </mesh>
);
