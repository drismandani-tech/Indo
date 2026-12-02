// Jalan kampung: dua minimarket di utara jalan, rumah + warung Nenek di selatan.
import React from 'react';
import * as THREE from 'three';
import {Bentuk, Model, Toon} from '../bawang/toon';
import {Rumah} from '../bawang/Rumah';
import {acak, Debu} from '../bawang/Efek';
import {S_RUMAH} from '../bawang/Dapur';
import {LampuJalan, Toko, Label3D, teksturTeks} from './Toko';

export const X_BIRU = -3.9;
export const X_MERAH = 3.9;
export const Z_TOKO = -4.6; // muka kaca toko
export const WARUNG: [number, number, number] = [1.2, 0, 7.2];
export const LAHAN_KOSONG: [number, number, number] = [17, 0, -8];


const Tanah: React.FC = () => {
  const tex = teksturTeks('aspal', 512, 64, (g, w, h) => {
    g.fillStyle = '#5b5f66';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#f4f1e6';
    for (let x = 10; x < w; x += 64) g.fillRect(x, h / 2 - 3, 34, 6);
  });
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(8, 1);
  return (
    <group>
      {/* rumput */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <circleGeometry args={[110, 48]} />
        <Toon color="#8fbf5a" />
      </mesh>
      {/* jalan aspal */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <planeGeometry args={[160, 6]} />
        <Toon color="#ffffff" map={tex} />
      </mesh>
      {/* trotoar */}
      {[-3.4, 3.4].map((z) => (
        <Bentuk key={z} geo={<boxGeometry args={[160, 0.14, 0.8]} />} color="#cfc8b8" position={[0, 0.07, z]} garis={3} />
      ))}
      {/* tanah di depan toko (parkiran) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, -4.2]} receiveShadow>
        <planeGeometry args={[18, 1.4]} />
        <Toon color="#bdb6a6" />
      </mesh>
    </group>
  );
};

// Warung kecil Nenek di depan rumah
export const WarungNenek: React.FC<{t: number; redup: number}> = ({t, redup}) => {
  const kedip = redup > 0.3 ? (Math.sin(t * 31) > 0.2 || Math.sin(t * 7.3) > 0.6 ? 1 : 0.15) : 1;
  const papan = teksturTeks('warung-nenek', 512, 140, (g, w, h) => {
    g.fillStyle = '#f6e2b3';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#6b4a2f';
    g.lineWidth = 12;
    g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = '#7a3e1d';
    g.font = "900 70px 'Montserrat', sans-serif";
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('WARUNG NENEK', w / 2, h / 2 + 4);
  });
  return (
    <group position={WARUNG}>
      <Model src="town/stall-red" scale={2.6} rotation={[0, Math.PI, 0]} />
      {/* papan nama */}
      <mesh position={[0, 3.35, -1.35]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[2.4, 0.66]} />
        <meshBasicMaterial map={papan} toneMapped={false} />
      </mesh>
      {/* toples & barang dagangan */}
      {Array.from({length: 5}).map((_, i) => (
        <Bentuk key={i} geo={<cylinderGeometry args={[0.13, 0.13, 0.3, 14]} />} color={['#ffd23f', '#ff6b5a', '#7bd389', '#4fc3f7', '#ff9f1c'][i]} position={[-0.8 + i * 0.4, 1.2, -1.0]} garis={3} bahan={{transparent: true, opacity: 0.9}} />
      ))}
      {/* bohlam */}
      <mesh position={[0, 2.55, -0.6]}>
        <sphereGeometry args={[0.12, 12, 10]} />
        <Toon color="#fff3c4" emissive="#ffcf6a" emissiveIntensity={kedip * 1.6} />
      </mesh>
      <pointLight position={[0, 2.4, -0.9]} intensity={kedip * 1.5} color="#ffcf8a" distance={5} decay={1.6} />
      {/* bangku kayu kosong */}
      <Model src="furniture/bench" scale={2.2} position={[-0.1, 0, -2.4]} rotation={[0, Math.PI, 0]} warna={{wood: '#a87b4f'}} />
    </group>
  );
};

export const DuniaJalan: React.FC<{
  t: number;
  malam: number;
  tumbuhMerah: number;
  adaMerah: boolean;
  spandukBiru?: React.ComponentProps<typeof Toko>['spanduk'];
  spandukMerah?: React.ComponentProps<typeof Toko>['spanduk'];
  kedipBiru?: number;
  kedipMerah?: number;
  kacamata?: number;
  panahLahan?: number;
  redupWarung?: number;
  debu?: number;
}> = ({t, malam, tumbuhMerah, adaMerah, spandukBiru, spandukMerah, kedipBiru = 0, kedipMerah = 0, kacamata = 0, panahLahan = 0, redupWarung = 0, debu = 0}) => (
  <group>
    <Tanah />
    {/* dua minimarket */}
    <Toko t={t} tema="biru" position={[X_BIRU, 0, Z_TOKO]} nyala={Math.max(malam, 0.25)} spanduk={spandukBiru} kedip={kedipBiru} />
    {adaMerah ? (
      <Toko t={t} tema="merah" position={[X_MERAH, 0, Z_TOKO]} tumbuh={tumbuhMerah} nyala={Math.max(malam, 0.25)} spanduk={spandukMerah} kacamata={kacamata} kedip={kedipMerah} />
    ) : (
      // tanah kosong di sebelah toko biru
      <group position={[X_MERAH, 0, Z_TOKO - 3.5]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
          <planeGeometry args={[7.6, 8.4]} />
          <Toon color="#b79a6b" />
        </mesh>
        <Model src="nature/grass_large" scale={2.2} position={[-2, 0, 1]} />
        <Model src="nature/grass_large" scale={2.2} position={[1.8, 0, -2]} />
        <Model src="nature/rock_smallA" scale={2.4} position={[0.8, 0, 2]} />
      </group>
    )}
    {debu > 0 && <Debu t={t} position={[X_MERAH, 1, Z_TOKO - 1]} ukuran={[8, 3, 6]} n={Math.round(60 * debu)} />}
    {/* bangunan lain di utara jalan */}
    <Model src="perumahan/building-type-c" scale={6.5} position={[-14.5, 0, -9]} />
    <Model src="perumahan/building-type-k" scale={6.5} position={[-25, 0, -9]} />
    <Model src="perumahan/building-type-f" scale={6.5} position={[29, 0, -9]} />
    {/* lahan kosong yang jauh (adegan 6) */}
    <group position={LAHAN_KOSONG}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
        <planeGeometry args={[11, 9]} />
        <Toon color="#c2a56f" />
      </mesh>
      <Bentuk geo={<cylinderGeometry args={[0.06, 0.06, 2, 6]} />} color="#6b4a2f" position={[0, 1, 3.6]} garis={3} />
      <Label3D teks="TANAH KOSONG" latar="#fff6d6" position={[0, 2.3, 3.6]} lebar={3.2} />
      {panahLahan > 0 && (
        <group position={[0, 4.4 + Math.sin(t * 6) * 0.25, 3.6]} scale={panahLahan}>
          <Bentuk geo={<coneGeometry args={[0.6, 1.0, 4]} />} color="#ff3b30" rotation={[Math.PI, 0, 0]} />
          <Bentuk geo={<boxGeometry args={[0.4, 1.0, 0.4]} />} color="#ff3b30" position={[0, 0.9, 0]} />
        </group>
      )}
    </group>
    {/* selatan jalan: rumah Budi & Nenek + warung */}
    <group position={[0, 0, 13.5]} rotation={[0, Math.PI, 0]}>
      <Rumah w={3} d={2} scale={S_RUMAH} position={[-2.6, 0.06, -1.97]} jendela={['pz:1', 'nx:0', 'px:1']} pintu="pz:0" warnaAtap="#d9683f" warnaDinding="#8fcdbf" />
    </group>
    <WarungNenek t={t} redup={redupWarung} />
    <Model src="perumahan/building-type-a" scale={6.5} position={[-12, 0, 11]} rotation={[0, Math.PI, 0]} />
    <Model src="perumahan/building-type-h" scale={6.5} position={[13, 0, 11]} rotation={[0, Math.PI, 0]} />
    {/* pagar & pohon */}
    {Array.from({length: 7}).map((_, i) => (
      <Model key={'pg' + i} src="nature/fence_simple" scale={2.2} position={[-12.5 + i * 2.2, 0, 4.6]} warna={{wood: '#c9a15e'}} />
    ))}
    <Model src="nature/tree_palmTall" scale={4.2} position={[-4.5, 0, 6.5]} />
    <Model src="nature/tree_oak" scale={4} position={[7.5, 0, 6]} />
    <Model src="nature/tree_palmBend" scale={4.4} position={[-10, 0, -6]} rotation={[0, 2.2, 0]} />
    <Model src="nature/tree_default" scale={3.6} position={[10.5, 0, -6.5]} />
    <Model src="nature/tree_fat" scale={3.4} position={[-19, 0, 5.5]} />
    <Model src="nature/tree_oak" scale={3.8} position={[22, 0, 5]} />
    {[-6, 2.5, 5.5].map((x, i) => (
      <Model key={'s' + i} src={i % 2 ? 'nature/plant_bushDetailed' : 'nature/plant_bushLarge'} scale={2.2} position={[x, 0, 5.2]} />
    ))}
    {Array.from({length: 18}).map((_, i) => (
      <Model key={'r' + i} src="nature/grass_large" scale={2} position={[(acak(i, 4) - 0.5) * 40, 0, 5 + acak(i, 5) * 3 * (i % 2 ? 1 : -1) * 0]} />
    ))}
    {/* lampu jalan */}
    {[-9, 9].map((x) => (
      <LampuJalan key={x} nyala={malam} position={[x, 0, -3.9]} rotation={[0, Math.PI, 0]} />
    ))}
    <LampuJalan nyala={malam} position={[-1.5, 0, 4.0]} />
    {/* motor/mobil parkir */}
    <Model src="mobil/sedan" scale={1.35} position={[-12, 0.4, 1.4]} rotation={[0, Math.PI / 2, 0]} />
  </group>
);
