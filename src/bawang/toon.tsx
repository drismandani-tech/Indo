// Bahan kartun: MeshToonMaterial + garis tepi hitam (Outlines dari drei).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useGLTF, Outlines} from '@react-three/drei';
import {staticFile} from 'remotion';

// Gradasi 3 tingkat (gelap - sedang - terang) supaya bayangan terlihat seperti kartun
let _gradasi: THREE.DataTexture | null = null;
export const gradasiToon = () => {
  if (_gradasi) return _gradasi;
  const data = new Uint8Array([62, 62, 62, 255, 160, 160, 160, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  t.minFilter = THREE.NearestFilter;
  t.magFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.needsUpdate = true;
  _gradasi = t;
  return t;
};

export const GARIS = '#1b130e';
// tebal garis tepi dalam piksel layar. Catatan: di drei 10.7 mode piksel justru aktif saat screenspace=false (terbalik).
export const GARIS_PX = 6.4;

type BahanProps = {
  color?: string;
  map?: THREE.Texture | null;
  transparent?: boolean;
  opacity?: number;
  emissive?: string;
  emissiveIntensity?: number;
  side?: THREE.Side;
};

export const Toon: React.FC<BahanProps> = ({color = '#ffffff', map = null, emissive = '#000000', emissiveIntensity = 0, ...rest}) => (
  <meshToonMaterial color={color} map={map} gradientMap={gradasiToon()} emissive={emissive} emissiveIntensity={emissiveIntensity} {...rest} />
);

// Mesh sederhana + garis tepi. Dipakai untuk karakter & efek.
export const Bentuk: React.FC<
  {
    geo: React.ReactNode;
    color: string;
    garis?: number;
    castShadow?: boolean;
    receiveShadow?: boolean;
    bahan?: BahanProps;
    tanpaGaris?: boolean;
  } & Omit<React.ComponentProps<'mesh'>, 'children'>
> = ({geo, color, garis = GARIS_PX, castShadow = true, receiveShadow = true, bahan, tanpaGaris, ...rest}) => (
  <mesh castShadow={castShadow} receiveShadow={receiveShadow} {...rest}>
    {geo}
    <Toon color={color} {...bahan} />
    {!tanpaGaris && <Outlines thickness={garis} color={GARIS} />}
  </mesh>
);

// ---------- Model GLB (Kenney, CC0) ----------
type Ganti = {color?: string; rotation?: [number, number, number]; position?: [number, number, number]; hide?: boolean};

type ModelProps = {
  src: string; // contoh: 'furniture/kitchenFridge'
  garis?: number;
  warna?: Record<string, string>; // ganti warna per nama bahan
  node?: Record<string, Ganti>; // atur per nama node (mis. pintu kulkas)
  bayangan?: boolean;
  tanpaGaris?: boolean;
} & Omit<React.ComponentProps<'group'>, 'children'>;

const url = (src: string) => staticFile(`aset/${src}.glb`);

const Simpul: React.FC<{
  o: THREE.Object3D;
  garis: number;
  warna?: Record<string, string>;
  node?: Record<string, Ganti>;
  bayangan: boolean;
  tanpaGaris?: boolean;
}> = ({o, garis, warna, node, bayangan, tanpaGaris}) => {
  const g = node?.[o.name];
  if (g?.hide) return null;
  const pos = g?.position ?? (o.position.toArray() as [number, number, number]);
  const rot = g?.rotation ?? ([o.rotation.x, o.rotation.y, o.rotation.z] as [number, number, number]);
  const anak = o.children.map((c, i) => <Simpul key={i} o={c} garis={garis} warna={warna} node={node} bayangan={bayangan} tanpaGaris={tanpaGaris} />);
  if ((o as THREE.Mesh).isMesh) {
    const m = o as THREE.Mesh;
    const bahanAsli = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.MeshStandardMaterial;
    const warnaBaru = g?.color ?? warna?.[bahanAsli.name];
    return (
      <mesh geometry={m.geometry} position={pos} rotation={rot} scale={o.scale.toArray() as [number, number, number]} castShadow={bayangan} receiveShadow>
        <Toon
          color={warnaBaru ?? '#' + bahanAsli.color.getHexString()}
          map={warnaBaru ? null : bahanAsli.map}
          transparent={bahanAsli.name === 'glass'}
          opacity={bahanAsli.name === 'glass' ? 0.45 : 1}
        />
        {!tanpaGaris && <Outlines thickness={garis} color={GARIS} />}
        {anak}
      </mesh>
    );
  }
  return (
    <group position={pos} rotation={rot} scale={o.scale.toArray() as [number, number, number]}>
      {anak}
    </group>
  );
};

// Mesh di GLB Kenney kadang punya beberapa "primitive" (beberapa bahan) -> sudah dipisah oleh GLTFLoader jadi group berisi mesh.
export const Model: React.FC<ModelProps> = ({src, garis = GARIS_PX, warna, node, bayangan = true, tanpaGaris, ...rest}) => {
  const gltf = useGLTF(url(src));
  const akar = useMemo(() => gltf.scene, [gltf]);
  return (
    <group {...rest}>
      {akar.children.map((c, i) => (
        <Simpul key={i} o={c} garis={garis} warna={warna} node={node} bayangan={bayangan} tanpaGaris={tanpaGaris} />
      ))}
    </group>
  );
};
