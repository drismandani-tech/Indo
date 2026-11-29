// Dunia "Kampung 3D": halaman kampung + rumah kayu + dapur di dalamnya.
// Hampir semua benda memakai aset GLB Kenney (CC0). Satuan: 1 = 1 meter.
import React from 'react';
import * as THREE from 'three';
import {Bentuk, Model, Toon} from './toon';
import {Rumah} from './Rumah';
import {Asap, Debu, SinarMatahari, acak, teksturBulat} from './Efek';

export const S_RUMAH = 2.6; // skala Fantasy Town Kit (1 petak = 2,6 m)
export const S_PERABOT = 2; // skala Furniture Kit
export const S_MAKANAN = 0.45; // skala Food Kit

// Batas dalam dapur
export const DAPUR = {xMin: -3.77, xMax: 3.77, zBelakang: -3.14, zDepan: 1.8};
export const MEJA = {x: 0, z: -0.8, tinggi: 0.66}; // pusat meja talenan
export const KULKAS = {x: -3.3, z: -2.6};

const WARNA_ATAP = '#c45a3c';

// ---------- Rak bambu ----------
const Bambu: React.FC<{panjang: number; r?: number} & Omit<React.ComponentProps<'group'>, 'children'>> = ({panjang, r = 0.03, ...rest}) => {
  const ruas = Math.max(1, Math.round(panjang / 0.35));
  return (
    <group {...rest}>
      <Bentuk geo={<cylinderGeometry args={[r, r, panjang, 10]} />} color="#d8b56a" garis={2} />
      {Array.from({length: ruas - 1}).map((_, i) => (
        <mesh key={i} position={[0, -panjang / 2 + ((i + 1) * panjang) / ruas, 0]}>
          <cylinderGeometry args={[r * 1.15, r * 1.15, 0.02, 10]} />
          <Toon color="#a9863f" />
        </mesh>
      ))}
    </group>
  );
};

const RakBambu: React.FC<Omit<React.ComponentProps<'group'>, 'children'>> = (props) => (
  <group {...props}>
    {/* tiang */}
    {[-0.9, 0.9].map((x) => (
      <Bambu key={x} panjang={1.1} position={[x, 0.55, 0]} r={0.035} />
    ))}
    {/* dua tingkat rak, masing-masing 3 batang bambu */}
    {[0.25, 0.85].map((y) =>
      [-0.12, 0, 0.12].map((z) => <Bambu key={`${y}${z}`} panjang={2} position={[0, y, z]} rotation={[0, 0, Math.PI / 2]} r={0.025} />),
    )}
    {/* isi rak */}
    <Model src="food/pot" scale={0.8} position={[-0.55, 0.28, 0]} />
    <Model src="food/bowl" scale={0.6} position={[0.05, 0.28, 0]} />
    <Model src="food/bowl" scale={0.6} position={[0.38, 0.28, 0.02]} rotation={[0, 0.6, 0]} />
    <Model src="food/pepper-mill" scale={0.45} position={[0.7, 0.28, 0]} />
    <Model src="food/plate" scale={0.45} position={[-0.6, 0.88, -0.04]} rotation={[1.25, 0, 0]} />
    <Model src="food/plate" scale={0.45} position={[-0.3, 0.88, -0.04]} rotation={[1.25, 0, 0]} />
    <Model src="food/pan" scale={0.55} position={[0.25, 0.88, 0]} />
    <Model src="food/shaker-pepper" scale={0.8} position={[0.62, 0.88, 0]} />
    <Model src="food/shaker-pepper" scale={0.8} position={[0.72, 0.88, 0.04]} />
    {/* bawang digantung */}
    {[-0.75, -0.62, -0.5, 0.52, 0.66, 0.8].map((x, i) => (
      <group key={x} position={[x, 0.2 - (i % 2) * 0.06, 0.13]}>
        <mesh position={[0, 0.07, 0]}>
          <cylinderGeometry args={[0.004, 0.004, 0.14, 4]} />
          <Toon color="#7a5a2a" />
        </mesh>
        <Model src="food/onion" scale={0.42} rotation={[Math.PI, i, 0]} position={[0, 0, 0]} />
      </group>
    ))}
  </group>
);

// ---------- Tungku tanah liat ----------
export const Tungku: React.FC<{t: number} & Omit<React.ComponentProps<'group'>, 'children'>> = ({t, ...rest}) => {
  const api = 0.75 + 0.25 * Math.sin(t * 13) * Math.sin(t * 7.3);
  return (
    <group {...rest}>
      <Bentuk geo={<boxGeometry args={[1.1, 0.6, 0.75]} />} color="#b8683f" position={[0, 0.3, 0]} />
      <Bentuk geo={<boxGeometry args={[1.16, 0.06, 0.8]} />} color="#9c5533" position={[0, 0.61, 0]} />
      {/* lubang api depan */}
      <mesh position={[0, 0.2, 0.376]}>
        <planeGeometry args={[0.36, 0.26]} />
        <meshBasicMaterial color="#2a120a" />
      </mesh>
      <Model src="survival/campfire-pit" scale={1.0} position={[0, 0.08, 0.3]} />
      {[0, 1, 2].map((i) => (
        <Model key={i} src="survival/resource-wood" scale={1.6} position={[-0.05 + i * 0.05, 0.1 + i * 0.03, 0.42]} rotation={[0, 1.3 + i * 0.4, 0.2]} />
      ))}
      <sprite position={[0, 0.22, 0.42]} scale={[0.55 * api, 0.5 * api, 1]}>
        <spriteMaterial map={teksturBulat()} color="#ff9a3c" transparent opacity={0.9} blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>
      <pointLight position={[0, 0.35, 0.6]} color="#ff9a4a" intensity={1.6 * api} distance={2.5} decay={2} />
      {/* panci di atas tungku */}
      <Model src="food/pot-stew" scale={1.15} position={[0, 0.64, 0]} />
      <Asap t={t} position={[0, 1.05, 0]} n={9} tinggi={1.4} />
      {/* tumpukan kayu bakar */}
      {Array.from({length: 6}).map((_, i) => (
        <Model key={'k' + i} src="survival/resource-wood" scale={2.2} position={[0.75 + (i % 3) * 0.08, 0.03 + Math.floor(i / 3) * 0.1, 0.1 - (i % 3) * 0.15]} rotation={[0, 0.2 * i, 0]} />
      ))}
    </group>
  );
};

// ---------- Halaman kampung ----------
const Halaman: React.FC<{t: number}> = ({t}) => (
  <group>
    {/* tanah rumput */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
      <circleGeometry args={[60, 48]} />
      <Toon color="#8fbf5a" />
    </mesh>
    {/* jalan tanah di depan rumah */}
    {Array.from({length: 14}).map((_, i) => (
      <Model key={'j' + i} src="town/road" scale={2.6} position={[-17 + i * 2.6, 0, 7.6]} warna={{colormap: '#cfa774'}} bayangan={false} />
    ))}
    {/* pagar bambu depan */}
    {Array.from({length: 9}).map((_, i) =>
      i === 4 ? null : <Model key={'p' + i} src="nature/fence_simple" scale={2.2} position={[-8.8 + i * 2.2, 0, 6.2]} warna={{wood: '#c9a15e'}} />,
    )}
    {/* pohon kelapa & pohon rindang */}
    <Model src="nature/tree_palmTall" scale={4.2} position={[-4.9, 0, 3.8]} rotation={[0, 0.5, 0]} />
    <Model src="nature/tree_palmBend" scale={4.4} position={[5.4, 0, 3.4]} rotation={[0, 2.4, 0]} />
    <Model src="nature/tree_palmDetailedTall" scale={4} position={[-9, 0, -2]} />
    <Model src="nature/tree_oak" scale={4} position={[8.5, 0, -1.5]} />
    <Model src="nature/tree_default" scale={3.6} position={[-11, 0, 4]} />
    <Model src="nature/tree_fat" scale={3.4} position={[11, 0, 3]} />
    <Model src="town/tree" scale={1.8} position={[14, 0, -8]} />
    <Model src="town/tree-high-round" scale={1.8} position={[-15, 0, -7]} />
    {/* semak & bunga */}
    {[-3.2, -2.2, 2.4, 3.4].map((x, i) => (
      <Model key={'s' + x} src={i % 2 ? 'nature/plant_bushDetailed' : 'nature/plant_bushLarge'} scale={2.2} position={[x, 0, 2.6]} />
    ))}
    {Array.from({length: 12}).map((_, i) => (
      <Model
        key={'b' + i}
        src={['nature/flower_redA', 'nature/flower_yellowA', 'nature/flower_purpleA'][i % 3]}
        scale={2}
        position={[-4.5 + i * 0.8 + acak(i, 2) * 0.3, 0, 3.3 + acak(i, 3) * 0.6]}
      />
    ))}
    {Array.from({length: 16}).map((_, i) => (
      <Model key={'r' + i} src="nature/grass_large" scale={2} position={[(acak(i, 4) - 0.5) * 18, 0, 4 + acak(i, 5) * 3]} />
    ))}
    {/* benda halaman */}
    <Model src="survival/barrel" scale={2.5} position={[3.0, 0, 2.3]} />
    <Model src="survival/bucket" scale={2.4} position={[3.6, 0, 2.5]} />
    <Model src="town/lantern" scale={1.3} position={[-2.6, 0, 5.4]} />
    <Model src="town/cart" scale={1.5} position={[-7.2, 0, 1.2]} rotation={[0, 0.9, 0]} />
    <Model src="survival/tree-log-small" scale={2.4} position={[6.8, 0, 1.4]} rotation={[0, 0.4, 0]} />
    {/* rumah tetangga */}
    <Rumah w={2} d={2} jendela={['pz:0']} pintu="pz:1" scale={S_RUMAH} position={[-14, 0, -6]} warnaAtap="#b8503a" />
    <Rumah w={2} d={2} jendela={['pz:1']} pintu="pz:0" scale={S_RUMAH} position={[10, 0, -7]} warnaAtap="#a9472f" />
    <Rumah w={3} d={2} jendela={['pz:0', 'pz:2']} pintu="pz:1" scale={S_RUMAH} position={[-3, 0, -16]} warnaAtap="#c0603e" />
    <Model src="town/stall-red" scale={2.4} position={[-12, 0, 2]} rotation={[0, 0.4, 0]} />
    <Asap t={t} position={[-0.9, 5.4, -2.8]} n={8} tinggi={3} skala={2.2} opasitas={0.25} />
  </group>
);

// ---------- Isi dapur ----------
const IsiDapur: React.FC<{t: number; pintuKulkas: number}> = ({t, pintuKulkas}) => {
  const zb = DAPUR.zBelakang;
  return (
    <group>
      {/* lantai papan kayu */}
      {Array.from({length: 6}).map((_, i) => (
        <Model key={'l' + i} src="town/planks" scale={[S_RUMAH, 1, S_RUMAH]} position={[-2.6 + (i % 3) * 2.6, 0.0, zb + 1.3 + Math.floor(i / 3) * 2.6]} bayangan={false} />
      ))}
      {/* tikar */}
      <Model src="furniture/rugRectangle" scale={1.4} position={[-1.6, 0.075, 0.9]} warna={{carpet: '#d6b06a', carpetWhite: '#c8553d'}} />
      {/* meja dapur belakang */}
      <group position={[-2.3, 0.07, zb + 0.9]}>
        <Model src="furniture/kitchenCabinetDrawer" scale={S_PERABOT} position={[0, 0, 0]} warna={{wood: '#f0e4cc'}} />
        <Model src="furniture/kitchenSink" scale={S_PERABOT} position={[0.86, 0, 0]} warna={{wood: '#f0e4cc'}} />
        <Model src="furniture/kitchenCabinet" scale={S_PERABOT} position={[1.72, 0, 0]} warna={{wood: '#f0e4cc'}} />
        <Model src="furniture/kitchenCabinetDrawer" scale={S_PERABOT} position={[2.58, 0, 0]} warna={{wood: '#f0e4cc'}} />
        {/* barang di atas meja */}
        <Model src="food/knife-block" scale={0.7} position={[2.1, 0.92, -0.35]} />
        <Model src="food/cutting-board-round" scale={0.55} position={[2.95, 0.92, -0.4]} rotation={[1.3, 0, 0]} />
        <Model src="food/tomato" scale={0.9} position={[3.15, 0.92, -0.3]} />
        <Model src="food/tomato" scale={0.9} position={[3.25, 0.92, -0.38]} />
        <Model src="food/carrot" scale={0.4} position={[3.05, 0.92, -0.22]} rotation={[0, 0, 1.4]} />
        <Model src="furniture/kitchenBlender" scale={1.6} position={[0.25, 0.92, -0.35]} />
        <Model src="food/pepper" scale={1} position={[1.85, 0.92, -0.2]} />
      </group>
      {/* rak bambu di dinding belakang */}
      <RakBambu position={[-0.6, 1.35, zb + 0.18]} />
      {/* rak piring di kanan atas */}
      <Model src="furniture/bookcaseOpenLow" scale={S_PERABOT} position={[1.3, 1.45, zb + 0.5]} warna={{wood: '#a87b4f'}} />
      <Model src="food/bowl-soup" scale={0.6} position={[1.55, 1.82, zb + 0.25]} />
      <Model src="food/plate" scale={0.4} position={[2.1, 1.82, zb + 0.25]} rotation={[1.3, 0, 0]} />
      {/* tungku di kanan */}
      <Tungku t={t} position={[2.75, 0.07, zb + 0.75]} />
      {/* kulkas tua di pojok kiri (warna mint pudar) */}
      <Model
        src="furniture/kitchenFridge"
        scale={S_PERABOT}
        position={[KULKAS.x - 0.43, 0.07, zb + 0.6]}
        warna={{metalLight: '#c9e8d6', metalDark: '#7fae98', metal: '#e8efe8'}}
        node={{doorFridge: {rotation: [0, -pintuKulkas * 1.9, 0]}}}
      />
      <Model src="food/bowl" scale={0.55} position={[KULKAS.x, 1.92, zb + 0.35]} />
      {/* gentong air & ember dekat pintu */}
      <Model src="survival/barrel" scale={2.6} position={[-3.3, 0.07, 0.9]} />
      <Model src="survival/bucket" scale={2.4} position={[-2.8, 0.07, 1.25]} />
      <Model src="survival/box" scale={2.2} position={[3.2, 0.07, 0.6]} />
      <Model src="food/onion" scale={1} position={[3.1, 0.63, 0.55]} />
      <Model src="food/onion" scale={1} position={[3.25, 0.63, 0.66]} />
      <Model src="furniture/pottedPlant" scale={1.8} position={[3.3, 0.07, 1.3]} />
      {/* tanaman hijau supaya warna tidak cuma oranye-cokelat */}
      <Model src="furniture/pottedPlant" scale={2.2} position={[-3.3, 0.07, -0.2]} />
      <Model src="furniture/pottedPlant" scale={1.6} position={[1.2, 0.07, 1.4]} />
      <Model src="furniture/plantSmall1" scale={2.4} position={[-1.4, 1.6, DAPUR.zBelakang + 0.2]} />
      <Model src="furniture/plantSmall2" scale={2.4} position={[0.25, 1.6, DAPUR.zBelakang + 0.2]} />
      <Model src="furniture/plantSmall1" scale={2.4} position={[1.55, 1.84, DAPUR.zBelakang + 0.3]} />
      <Model src="nature/plant_bushDetailed" scale={2.4} position={[-0.8, 0, 2.6]} />
      <Model src="nature/plant_bushLarge" scale={2.6} position={[0.9, 0, 2.5]} />
      <Model src="nature/plant_bushDetailed" scale={2.6} position={[-4.4, 0, -1.6]} />
      <Model src="nature/plant_bushDetailed" scale={2.6} position={[4.5, 0, -0.6]} />
      <Model src="furniture/chair" scale={S_PERABOT} position={[-1.9, 0.07, -0.2]} rotation={[0, 0.4, 0]} warna={{wood: '#a87b4f'}} />
      <Model src="furniture/lampWall" scale={1.6} position={[0.9, 2.35, zb + 0.06]} />
      {/* meja talenan di tengah */}
      <group position={[MEJA.x - 0.84, 0.07, MEJA.z + 0.45]}>
        <Model src="furniture/table" scale={S_PERABOT} warna={{wood: '#b07d4e'}} />
      </group>
      <group position={[MEJA.x, 0.07 + MEJA.tinggi, MEJA.z]}>
        <Model src="food/cutting-board" scale={0.8} rotation={[0, Math.PI / 2, 0]} position={[-0.2, 0, 0.05]} />
        <Model src="food/bowl" scale={0.7} position={[0.45, 0, -0.05]} />
        <Model src="food/onion" scale={0.6} position={[0.38, 0.05, -0.08]} />
        <Model src="food/onion" scale={0.6} position={[0.52, 0.05, -0.02]} />
        <Model src="food/tomato" scale={1} position={[0.62, 0, 0.18]} />
        <Model src="food/carrot" scale={0.4} position={[-0.62, 0.02, 0.2]} rotation={[0, 0.4, Math.PI / 2]} />
      </group>
      {/* sinar matahari masuk lewat jendela depan */}
      {/* sinar disembunyikan di adegan 9 supaya tidak melintang di wajah Budi */}
      {!(t >= 32 && t < 36) && <SinarMatahari t={t} position={[0.15, 2.0, 1.5]} rotation={[0.85, 0.15, 0]} panjang={3.6} lebar={1.2} />}
      <SinarMatahari t={t + 2} position={[-3.6, 2.0, -1.2]} rotation={[0, Math.PI / 2, -0.75]} panjang={3} lebar={1.0} kuat={0.22} />
      <Debu t={t} position={[0, 0.6, -0.5]} ukuran={[5, 2.2, 3]} n={36} />
    </group>
  );
};

export const DuniaKampung: React.FC<{t: number; pintuKulkas?: number; tanpaHalaman?: boolean}> = ({t, pintuKulkas = 0, tanpaHalaman}) => (
  <group>
    {!tanpaHalaman && <Halaman t={t} />}
    {/* rumah utama: 3 x 2 petak, dapur di dalamnya */}
    <Rumah w={3} d={2} scale={S_RUMAH} position={[-2.6, 0.06, -1.97]} jendela={['pz:1', 'nx:0', 'px:1']} pintu="pz:0" warnaAtap={WARNA_ATAP} warnaDinding="#8fcdbf" />
    <IsiDapur t={t} pintuKulkas={pintuKulkas} />
  </group>
);
