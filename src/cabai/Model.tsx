// Model GLB asli (Kenney, CC0) dengan bahan PBR + bayangan. Bisa diberi warna (tint).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useGLTF, useTexture} from '@react-three/drei';
import {staticFile} from 'remotion';

type Props = {
  src: string; // 'kota/building-a'
  tint?: string; // dikalikan dengan warna asli
  warna?: Record<string, string>; // ganti warna per nama bahan
  kasar?: number; // roughness
  bayangan?: boolean;
} & Omit<React.ComponentProps<'group'>, 'children'>;

export const Model: React.FC<Props> = ({src, tint, warna, kasar, bayangan = true, ...rest}) => {
  const gltf = useGLTF(staticFile(`aset/${src}.glb`));
  const obj = useMemo(() => {
    const o = gltf.scene.clone(true);
    o.traverse((c) => {
      const m = c as THREE.Mesh;
      if (!m.isMesh) return;
      m.castShadow = bayangan;
      m.receiveShadow = true;
      const ganti = (mat: THREE.Material) => {
        const s = (mat as THREE.MeshStandardMaterial).clone();
        if (warna?.[s.name]) {
          s.color = new THREE.Color(warna[s.name]);
          s.map = null;
        }
        if (tint) s.color = s.color.clone().multiply(new THREE.Color(tint));
        if (kasar !== undefined) s.roughness = kasar;
        s.metalness = Math.min(s.metalness, 0.2);
        s.envMapIntensity = 0.9;
        return s;
      };
      m.material = Array.isArray(m.material) ? m.material.map(ganti) : ganti(m.material);
    });
    return o;
  }, [gltf, tint, warna, kasar, bayangan]);
  return (
    <group {...rest}>
      <primitive object={obj} />
    </group>
  );
};

// Tekstur Poly Haven (diffuse + normal) yang diulang
export const useTeksturPH = (nama: string, ulang: [number, number]) => {
  const [diff, nor] = useTexture([staticFile(`aset/polyhaven/${nama}_Diffuse.jpg`), staticFile(`aset/polyhaven/${nama}_nor_gl.jpg`)]);
  return useMemo(() => {
    const a = diff.clone();
    const b = nor.clone();
    for (const x of [a, b]) {
      x.wrapS = x.wrapT = THREE.RepeatWrapping;
      x.repeat.set(ulang[0], ulang[1]);
      x.anisotropy = 8;
      x.needsUpdate = true;
    }
    a.colorSpace = THREE.SRGBColorSpace;
    return {map: a, normalMap: b};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [diff, nor, ulang[0], ulang[1]]);
};
