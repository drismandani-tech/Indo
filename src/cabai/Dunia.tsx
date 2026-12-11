// Dunia: warung sambal kaki lima di jalan kota Indonesia, siang terik.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {Model, useTeksturPH} from './Model';
import {geoRenceng} from './Cabai3D';
import {acak} from './waktu';

type V3 = [number, number, number];

// ---------- tekstur buatan kode ----------
const kanvas = (w: number, h: number, gambar: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  gambar(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

const teksturTeks = (teks: string, warna: string, latar: string, w: number, h: number) =>
  kanvas(w, h, (g) => {
    g.fillStyle = latar;
    g.fillRect(0, 0, w, h);
    g.lineWidth = h * 0.06;
    g.strokeStyle = '#111';
    g.strokeRect(0, 0, w, h);
    g.font = `900 ${Math.round(h * 0.62)}px 'Montserrat', 'Arial Black', sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = warna;
    g.lineWidth = h * 0.08;
    g.strokeText(teks, w / 2, h * 0.54);
    g.fillText(teks, w / 2, h * 0.54);
  });

const teksturBelang = () =>
  kanvas(512, 64, (g) => {
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 ? '#f6f1ea' : '#d8231b';
      g.fillRect(i * 64, 0, 64, 64);
    }
  });

const teksturKotak = () =>
  kanvas(256, 256, (g) => {
    g.fillStyle = '#f8f4ee';
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = 'rgba(206,32,32,0.55)';
    for (let i = 0; i < 8; i++) {
      g.fillRect(i * 32, 0, 16, 256);
      g.fillRect(0, i * 32, 256, 16);
    }
    g.fillStyle = 'rgba(160,15,15,0.35)';
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) g.fillRect(i * 32, j * 32, 16, 16);
  });

const teksturTrotoar = () =>
  kanvas(256, 64, (g) => {
    for (let i = 0; i < 4; i++) {
      g.fillStyle = i % 2 ? '#f2f2f2' : '#1d1d1d';
      g.fillRect(i * 64, 0, 64, 64);
    }
  });

// ---------- tanah: aspal, trotoar paving, kanstin belang ----------
const Tanah: React.FC = () => {
  const aspal = useTeksturPH('asphalt_02', [14, 3]);
  const paving = useTeksturPH('brick_pavement_02', [22, 4]);
  const belang = useMemo(() => {
    const t = teksturTrotoar();
    t.wrapS = THREE.RepeatWrapping;
    t.repeat.set(40, 1);
    return t;
  }, []);
  return (
    <group>
      {/* trotoar */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -3.5]} receiveShadow>
        <planeGeometry args={[80, 12]} />
        <meshStandardMaterial {...paving} color="#d9cfc2" roughness={0.9} normalScale={new THREE.Vector2(0.6, 0.6)} />
      </mesh>
      {/* kanstin hitam-putih */}
      <mesh position={[0, -0.07, 2.55]} receiveShadow castShadow>
        <boxGeometry args={[80, 0.16, 0.22]} />
        <meshStandardMaterial map={belang} roughness={0.8} />
      </mesh>
      {/* jalan aspal */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.15, 8]} receiveShadow>
        <planeGeometry args={[80, 11]} />
        <meshStandardMaterial {...aspal} color="#8a8a8a" roughness={0.95} />
      </mesh>
      {/* marka putus-putus */}
      {Array.from({length: 20}).map((_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-38 + i * 4, -0.145, 8]}>
          <planeGeometry args={[2, 0.14]} />
          <meshStandardMaterial color="#f3f0e6" roughness={0.7} />
        </mesh>
      ))}
      {/* trotoar seberang */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 16.5]} receiveShadow>
        <planeGeometry args={[80, 6]} />
        <meshStandardMaterial {...paving} color="#d9cfc2" roughness={0.9} />
      </mesh>
      <mesh position={[0, -0.07, 13.55]} receiveShadow>
        <boxGeometry args={[80, 0.16, 0.22]} />
        <meshStandardMaterial map={belang} roughness={0.8} />
      </mesh>
    </group>
  );
};

// ---------- papan nama toko ----------
const PapanNama: React.FC<{teks: string; warna: [string, string]; lebar: number} & Omit<React.ComponentProps<'group'>, 'children'>> = ({teks, warna, lebar, ...rest}) => {
  const tex = useMemo(() => teksturTeks(teks, warna[0], warna[1], 1024, 170), [teks, warna]);
  return (
    <group {...rest}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[lebar, 0.62, 0.08]} />
        <meshStandardMaterial color={warna[1]} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0, 0.045]}>
        <planeGeometry args={[lebar, 0.62]} />
        <meshStandardMaterial map={tex} roughness={0.5} />
      </mesh>
    </group>
  );
};

// ---------- tiang & kabel listrik ----------
const TIANG_X = [-7.5, 5.5, 18];
const Kabel: React.FC = () => {
  const kabel = useMemo(() => {
    const garis: THREE.TubeGeometry[] = [];
    for (let i = 0; i < TIANG_X.length - 1; i++) {
      for (const [dy, dz] of [
        [7.0, -0.35],
        [7.0, 0.35],
        [6.6, 0],
      ]) {
        const a = new THREE.Vector3(TIANG_X[i], dy, 2.3 + dz);
        const b = new THREE.Vector3(TIANG_X[i + 1], dy, 2.3 + dz);
        const tengah = a.clone().lerp(b, 0.5);
        tengah.y -= 0.7;
        garis.push(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, tengah, b), 40, 0.012, 4));
      }
      // kabel ke ruko
      const a = new THREE.Vector3(TIANG_X[i], 6.6, 2.3);
      const b = new THREE.Vector3(TIANG_X[i] + 1.5, 4.6, -4.9);
      const tg = a.clone().lerp(b, 0.5);
      tg.y -= 0.5;
      garis.push(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, tg, b), 30, 0.01, 4));
    }
    return garis;
  }, []);
  return (
    <group>
      {TIANG_X.map((x, i) => (
        <group key={i} position={[x, 0, 2.3]}>
          <mesh position={[0, 3.7, 0]} castShadow>
            <cylinderGeometry args={[0.08, 0.11, 7.4, 10]} />
            <meshStandardMaterial color="#9b9c98" roughness={0.8} />
          </mesh>
          <mesh position={[0, 7.0, 0]} castShadow>
            <boxGeometry args={[0.1, 0.1, 1.0]} />
            <meshStandardMaterial color="#6b6b6b" roughness={0.7} />
          </mesh>
          <mesh position={[0, 6.2, 0.15]} castShadow>
            <cylinderGeometry args={[0.18, 0.18, 0.5, 12]} />
            <meshStandardMaterial color="#8a8d90" roughness={0.6} metalness={0.3} />
          </mesh>
        </group>
      ))}
      {kabel.map((g, i) => (
        <mesh key={i} geometry={g} castShadow>
          <meshStandardMaterial color="#1a1a1a" roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
};

// ---------- deretan ruko (City Kit Commercial) ----------
const RUKO = ['a', 'c', 'h', 'f', 'b', 'd', 'k', 'e', 'g', 'l', 'm', 'n', 'i', 'j'];
const WARNA_RUKO = ['#ffd8a8', '#bfe6d8', '#ffc4c4', '#d8d0ff', '#fff0a8', '#c8e8ff', '#ffd0b0', '#e0ffd0'];
const LEBAR: Record<string, number> = {k: 2.08, l: 2.08, m: 2.08, n: 2.08};

const PAPAN = ['APOTEK SEHAT', 'FOTOKOPI', 'KONTER HP', 'TOKO EMAS', 'BENGKEL MOTOR', 'LAUNDRY KILAT', 'TOKO BANGUNAN', 'ROTI ENAK', 'WARKOP', 'SALON AYU', 'TOKO KUE', 'APOTEK', 'SEMBAKO', 'ELEKTRONIK'];
const WARNA_PAPAN: [string, string][] = [['#ffffff', '#1d6fe0'], ['#111111', '#ffd21f'], ['#ffffff', '#e8261c'], ['#ffffff', '#2fa34a'], ['#ffd21f', '#1d3b75'], ['#ffffff', '#7a3e8f'], ['#111111', '#ff9f1c']];

const DeretRuko: React.FC<{z: number; balik?: boolean; mulai?: number}> = ({z, balik, mulai = 0}) => {
  const s = 4.6;
  let x = -26;
  const isi: React.ReactNode[] = [];
  let i = mulai;
  while (x < 26) {
    const k = RUKO[i % RUKO.length];
    const w = (LEBAR[k] ?? 0.9) * s;
    isi.push(<Model key={i} src={`kota/building-${k}`} scale={s} tint={WARNA_RUKO[i % WARNA_RUKO.length]} position={[x + w / 2, 0, z]} rotation={[0, balik ? Math.PI : 0, 0]} />);
    if (!balik) isi.push(<PapanNama key={'p' + i} teks={PAPAN[i % PAPAN.length]} warna={WARNA_PAPAN[i % WARNA_PAPAN.length]} lebar={Math.min(w * 0.82, 3.6)} position={[x + w / 2, 2.75, z + 2.2]} />);
    x += w + 0.05;
    i++;
  }
  return <group>{isi}</group>;
};

// ---------- tenda belang merah-putih ----------
const Tenda: React.FC<{t: number}> = ({t}) => {
  const belang = useMemo(() => {
    const a = teksturBelang();
    a.wrapS = THREE.RepeatWrapping;
    a.repeat.set(2.2, 1);
    return a;
  }, []);
  const belangDepan = useMemo(() => {
    const a = teksturBelang();
    a.wrapS = THREE.RepeatWrapping;
    a.repeat.set(2.2, 1);
    return a;
  }, []);
  // atap: sedikit miring ke depan, berombak tertiup angin
  const geo = useMemo(() => new THREE.PlaneGeometry(4.0, 3.6, 24, 12), []);
  useLayoutEffect(() => {
    const p = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = (i % 25) / 24;
      const y = Math.floor(i / 25) / 12;
      p.setZ(i, Math.sin(x * Math.PI) * 0.06 + Math.sin(x * 9 + t * 2.2) * 0.012 * y + Math.sin(y * Math.PI) * -0.08);
    }
    p.needsUpdate = true;
    geo.computeVertexNormals();
  });
  const tiang: V3[] = [
    [-1.95, 0, 0.15],
    [1.95, 0, 0.15],
    [-1.95, 0, -3.2],
    [1.95, 0, -3.2],
  ];
  // rumbai depan berbentuk gelombang
  const rumbai = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-2.0, 0);
    s.lineTo(2.0, 0);
    s.lineTo(2.0, -0.18);
    for (let i = 10; i >= 0; i--) {
      const x = -2.0 + (i / 10) * 4.0;
      s.quadraticCurveTo(x + 0.2, -0.36, x, -0.18);
    }
    s.lineTo(-2.0, 0);
    const g = new THREE.ShapeGeometry(s);
    const uv = g.attributes.uv as THREE.BufferAttribute;
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + 2) / 4, (pos.getY(i) + 0.36) / 0.36);
    return g;
  }, []);
  return (
    <group>
      {tiang.map((p, i) => (
        <mesh key={i} position={[p[0], 1.25, p[2]]} castShadow>
          <cylinderGeometry args={[0.035, 0.035, 2.5, 10]} />
          <meshStandardMaterial color="#c9ccd2" metalness={0.7} roughness={0.35} />
        </mesh>
      ))}
      <mesh geometry={geo} position={[0, 2.55, -1.5]} rotation={[-Math.PI / 2 + 0.08, 0, 0]} castShadow receiveShadow>
        <meshStandardMaterial map={belang} side={THREE.DoubleSide} roughness={0.8} />
      </mesh>
      <mesh geometry={rumbai} position={[0, 2.43, 0.22]} castShadow>
        <meshStandardMaterial map={belangDepan} side={THREE.DoubleSide} roughness={0.8} />
      </mesh>
      {/* palang depan untuk renceng cabai */}
      <mesh position={[0, 2.28, 0.15]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.02, 0.02, 3.9, 8]} />
        <meshStandardMaterial color="#9a9da3" metalness={0.7} roughness={0.4} />
      </mesh>
      <Renceng t={t} />
      <PapanWarung />
    </group>
  );
};

// Papan "WARUNG SAMBAL" di atas tenda
const PapanWarung: React.FC = () => {
  const tex = useMemo(
    () =>
      kanvas(1024, 256, (g) => {
        g.fillStyle = '#ffd21f';
        g.fillRect(0, 0, 1024, 256);
        g.lineWidth = 18;
        g.strokeStyle = '#111';
        g.strokeRect(9, 9, 1006, 238);
        g.font = "900 104px 'Montserrat', 'Arial Black', sans-serif";
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.lineWidth = 14;
        g.strokeStyle = '#111';
        g.fillStyle = '#d8231b';
        g.strokeText('WARUNG SAMBAL', 512, 112, 940);
        g.fillText('WARUNG SAMBAL', 512, 112, 940);
        g.font = "800 52px 'Montserrat', 'Arial Black', sans-serif";
        g.fillStyle = '#111';
        g.fillText('BU SRI  •  PEDASNYA NAGIH', 512, 205);
      }),
    [],
  );
  return (
    <group position={[0, 2.98, 0.28]}>
      <mesh castShadow>
        <boxGeometry args={[2.5, 0.64, 0.06]} />
        <meshStandardMaterial color="#ffd21f" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0, 0.035]}>
        <planeGeometry args={[2.5, 0.63]} />
        <meshStandardMaterial map={tex} roughness={0.5} />
      </mesh>
      {[-1.0, 1.0].map((x) => (
        <mesh key={x} position={[x, -0.5, -0.02]}>
          <boxGeometry args={[0.05, 0.4, 0.05]} />
          <meshStandardMaterial color="#9a9da3" metalness={0.7} roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
};

// ---------- renceng cabai gantung ----------
const Renceng: React.FC<{t: number}> = ({t}) => (
  <group>
    {[-1.7, -1.35, -1.0, 1.05, 1.4, 1.75].map((x, k) => {
      const ayun = Math.sin(t * 1.6 + k) * 0.06;
      return (
        <group key={k} position={[x, 2.27, 0.15]} rotation={[ayun, 0, ayun * 0.5]}>
          <mesh position={[0, -0.25, 0]}>
            <cylinderGeometry args={[0.004, 0.004, 0.5, 4]} />
            <meshStandardMaterial color="#d9c79a" />
          </mesh>
          {Array.from({length: 12}).map((_, i) => {
            const a = i * 2.4;
            return (
              <mesh key={i} geometry={geoRenceng()} position={[Math.cos(a) * 0.03, -0.06 - i * 0.04, Math.sin(a) * 0.03]} rotation={[0.3 * Math.sin(a), a, 0.4 + 0.2 * Math.cos(a)]} castShadow>
                <meshPhysicalMaterial color={i % 5 === 0 ? '#ff6a1a' : '#d81c12'} roughness={0.3} clearcoat={0.8} />
              </mesh>
            );
          })}
        </group>
      );
    })}
  </group>
);

// ---------- etalase kaca berisi toples sambal ----------
const Etalase: React.FC<Omit<React.ComponentProps<'group'>, 'children'>> = (props) => {
  const kayu = useTeksturPH('wood_table_001', [2, 1]);
  const papan = useMemo(() => teksturTeks('SAMBAL BU SRI', '#ffd21f', '#c81d12', 1024, 180), []);
  return (
    <group {...props}>
      {/* lemari kayu */}
      <mesh position={[0, 0.31, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.7, 0.62, 0.6]} />
        <meshStandardMaterial {...kayu} color="#c08b5c" roughness={0.6} />
      </mesh>
      {/* papan nama di depan lemari */}
      <mesh position={[0, 0.36, 0.305]}>
        <planeGeometry args={[1.5, 0.27]} />
        <meshStandardMaterial map={papan} roughness={0.6} />
      </mesh>
      {/* kotak kaca */}
      <mesh position={[0, 0.81, 0]}>
        <boxGeometry args={[1.66, 0.38, 0.56]} />
        <meshPhysicalMaterial color="#e8f6ff" transmission={0} transparent opacity={0.18} roughness={0.05} metalness={0.1} depthWrite={false} />
      </mesh>
      {/* rangka aluminium */}
      {[
        [-0.83, 0.28],
        [0.83, 0.28],
        [-0.83, -0.28],
        [0.83, -0.28],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.81, z]} castShadow>
          <boxGeometry args={[0.03, 0.38, 0.03]} />
          <meshStandardMaterial color="#cfd3d8" metalness={0.8} roughness={0.3} />
        </mesh>
      ))}
      <mesh position={[0, 1.0, 0]} castShadow>
        <boxGeometry args={[1.7, 0.03, 0.6]} />
        <meshStandardMaterial color="#cfd3d8" metalness={0.8} roughness={0.3} />
      </mesh>
      {/* toples sambal 2 baris */}
      {Array.from({length: 10}).map((_, i) => {
        const x = -0.66 + (i % 5) * 0.33;
        const z = i < 5 ? 0.1 : -0.12;
        const warna = ['#c8200f', '#e0451a', '#a8160c', '#d83a10', '#8c1d0a'][(i * 3) % 5];
        return (
          <group key={i} position={[x, 0.625, z]}>
            <mesh position={[0, 0.09, 0]} castShadow>
              <cylinderGeometry args={[0.075, 0.075, 0.18, 20]} />
              <meshPhysicalMaterial color="#ffffff" transparent opacity={0.35} roughness={0.05} clearcoat={1} depthWrite={false} />
            </mesh>
            <mesh position={[0, 0.07, 0]}>
              <cylinderGeometry args={[0.068, 0.068, 0.13, 20]} />
              <meshStandardMaterial color={warna} roughness={0.45} />
            </mesh>
            <mesh position={[0, 0.19, 0]} castShadow>
              <cylinderGeometry args={[0.07, 0.07, 0.03, 20]} />
              <meshStandardMaterial color={['#ffd21f', '#2fa34a', '#e8261c'][i % 3]} roughness={0.4} />
            </mesh>
          </group>
        );
      })}
      {/* botol minyak di ujung kanan etalase */}
      <Model src="food/bottle-oil" scale={0.6} position={[0.78, 1.015, 0.12]} />
    </group>
  );
};

// ---------- tabung gas melon 3 kg ----------
const GasMelon: React.FC<Omit<React.ComponentProps<'group'>, 'children'>> = (props) => (
  <group {...props}>
    <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
      <capsuleGeometry args={[0.13, 0.16, 8, 20]} />
      <meshStandardMaterial color="#7cc63a" roughness={0.35} metalness={0.2} />
    </mesh>
    <mesh position={[0, 0.03, 0]} castShadow>
      <cylinderGeometry args={[0.11, 0.12, 0.06, 18]} />
      <meshStandardMaterial color="#6aae30" roughness={0.4} />
    </mesh>
    <mesh position={[0, 0.43, 0]} castShadow>
      <torusGeometry args={[0.065, 0.015, 8, 18]} />
      <meshStandardMaterial color="#6aae30" roughness={0.4} />
    </mesh>
    <mesh position={[0, 0.41, 0]} castShadow>
      <cylinderGeometry args={[0.025, 0.03, 0.06, 10]} />
      <meshStandardMaterial color="#d6d6d6" metalness={0.8} roughness={0.3} />
    </mesh>
  </group>
);

// ---------- motor bebek parkir (semua bagian menyambung, tegak) ----------
const Motor: React.FC<{warna?: string} & Omit<React.ComponentProps<'group'>, 'children'>> = ({warna = '#1d5fc4', ...rest}) => {
  const cat = <meshPhysicalMaterial color={warna} roughness={0.25} clearcoat={1} />;
  const hitam = <meshStandardMaterial color="#1e1e1e" roughness={0.7} />;
  const krom = <meshStandardMaterial color="#c4c8ce" metalness={0.85} roughness={0.25} />;
  return (
    <group {...rest}>
      {/* roda */}
      {[-0.6, 0.6].map((x, i) => (
        <group key={i} position={[x, 0.27, 0]}>
          <mesh castShadow>
            <torusGeometry args={[0.21, 0.065, 12, 28]} />
            {hitam}
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.14, 0.14, 0.07, 18]} />
            {krom}
          </mesh>
        </group>
      ))}
      {/* bodi belakang + spakbor */}
      <mesh position={[-0.42, 0.6, 0]} castShadow>
        <boxGeometry args={[0.78, 0.32, 0.32]} />
        {cat}
      </mesh>
      <mesh position={[-0.6, 0.44, 0]} castShadow>
        <boxGeometry args={[0.5, 0.06, 0.2]} />
        {hitam}
      </mesh>
      {/* jok */}
      <mesh position={[-0.4, 0.8, 0]} castShadow>
        <boxGeometry args={[0.66, 0.09, 0.3]} />
        <meshStandardMaterial color="#2a2a2a" roughness={0.55} />
      </mesh>
      {/* dek kaki menyambung bodi ke depan */}
      <mesh position={[0.08, 0.4, 0]} castShadow>
        <boxGeometry args={[0.52, 0.08, 0.28]} />
        {cat}
      </mesh>
      {/* tameng depan (miring ke belakang) */}
      <mesh position={[0.4, 0.66, 0]} rotation={[0, 0, 0.22]} castShadow>
        <boxGeometry args={[0.12, 0.62, 0.34]} />
        {cat}
      </mesh>
      {/* garpu depan: dari as roda ke setang */}
      <mesh position={[0.52, 0.64, 0]} rotation={[0, 0, 0.24]} castShadow>
        <cylinderGeometry args={[0.025, 0.025, 0.76, 8]} />
        {krom}
      </mesh>
      {/* spakbor depan */}
      <mesh position={[0.6, 0.53, 0]} castShadow>
        <boxGeometry args={[0.36, 0.05, 0.16]} />
        {cat}
      </mesh>
      {/* kepala setang + lampu */}
      <mesh position={[0.36, 1.0, 0]} castShadow>
        <boxGeometry args={[0.2, 0.14, 0.26]} />
        {cat}
      </mesh>
      <mesh position={[0.36, 1.04, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.02, 0.02, 0.66, 8]} />
        {krom}
      </mesh>
      {[-0.33, 0.33].map((z, i) => (
        <mesh key={i} position={[0.36, 1.04, z]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.028, 0.028, 0.1, 8]} />
          {hitam}
        </mesh>
      ))}
      <mesh position={[0.47, 1.0, 0]}>
        <sphereGeometry args={[0.06, 14, 10]} />
        <meshStandardMaterial color="#fff6d0" emissive="#fff0c0" emissiveIntensity={0.3} />
      </mesh>
      {/* spion */}
      {[-0.22, 0.22].map((z, i) => (
        <group key={i}>
          <mesh position={[0.34, 1.14, z]}>
            <cylinderGeometry args={[0.008, 0.008, 0.18, 6]} />
            {krom}
          </mesh>
          <mesh position={[0.34, 1.24, z]} castShadow>
            <boxGeometry args={[0.02, 0.06, 0.1]} />
            {hitam}
          </mesh>
        </group>
      ))}
      {/* lampu belakang & knalpot */}
      <mesh position={[-0.82, 0.64, 0]}>
        <boxGeometry args={[0.03, 0.07, 0.16]} />
        <meshStandardMaterial color="#e8261c" emissive="#a01010" emissiveIntensity={0.4} />
      </mesh>
      <mesh position={[-0.4, 0.3, 0.17]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.04, 0.05, 0.5, 10]} />
        {krom}
      </mesh>
    </group>
  );
};

// ---------- kursi plastik bertumpuk ----------
export const KursiPlastik: React.FC<{warna?: string; tumpuk?: number} & Omit<React.ComponentProps<'group'>, 'children'>> = ({warna = '#e0241b', tumpuk = 1, ...rest}) => (
  <group {...rest}>
    {Array.from({length: tumpuk}).map((_, i) => (
      <group key={i} position={[0, i * 0.075, -i * 0.012]}>
        <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.44, 0.035, 0.42]} />
          <meshPhysicalMaterial color={warna} roughness={0.35} clearcoat={0.6} />
        </mesh>
        <mesh position={[0, 0.7, -0.21]} rotation={[-0.12, 0, 0]} castShadow>
          <boxGeometry args={[0.42, 0.42, 0.03]} />
          <meshPhysicalMaterial color={warna} roughness={0.35} clearcoat={0.6} />
        </mesh>
        {[
          [-0.19, 0.18],
          [0.19, 0.18],
          [-0.19, -0.18],
          [0.19, -0.18],
        ].map(([x, z], j) => (
          <mesh key={j} position={[x * 1.08, 0.22, z * 1.08]} rotation={[z * 0.5, 0, -x * 0.5]} castShadow>
            <cylinderGeometry args={[0.018, 0.024, 0.45, 8]} />
            <meshPhysicalMaterial color={warna} roughness={0.35} clearcoat={0.6} />
          </mesh>
        ))}
      </group>
    ))}
  </group>
);

// ---------- kucing oren duduk di trotoar ----------
const Kucing: React.FC<{t: number} & Omit<React.ComponentProps<'group'>, 'children'>> = ({t, ...rest}) => {
  const bulu = <meshStandardMaterial color="#f29a3a" roughness={0.8} />;
  const putih = <meshStandardMaterial color="#fff4e6" roughness={0.8} />;
  const hitam = <meshStandardMaterial color="#1a1a1a" roughness={0.4} />;
  const kibas = Math.sin(t * 2.4) * 0.35;
  const toleh = Math.sin(t * 0.7) * 0.25;
  return (
    <group {...rest}>
      <mesh position={[0, 0.13, 0]} scale={[0.13, 0.15, 0.17]} castShadow>
        <sphereGeometry args={[1, 20, 16]} />
        {bulu}
      </mesh>
      <mesh position={[0, 0.12, 0.1]} scale={[0.08, 0.1, 0.06]}>
        <sphereGeometry args={[1, 16, 12]} />
        {putih}
      </mesh>
      {[-0.06, 0.06].map((x, i) => (
        <mesh key={i} position={[x, 0.03, 0.12]} scale={[0.035, 0.03, 0.05]} castShadow>
          <sphereGeometry args={[1, 12, 8]} />
          {putih}
        </mesh>
      ))}
      <group position={[0, 0.31, 0.05]} rotation={[0, toleh, 0]}>
        <mesh scale={[0.1, 0.088, 0.09]} castShadow>
          <sphereGeometry args={[1, 20, 16]} />
          {bulu}
        </mesh>
        {[-1, 1].map((k) => (
          <mesh key={k} position={[0.055 * k, 0.08, 0]} rotation={[0, 0, -0.35 * k]} castShadow>
            <coneGeometry args={[0.035, 0.07, 4]} />
            {bulu}
          </mesh>
        ))}
        {[-1, 1].map((k) => (
          <mesh key={k} position={[0.037 * k, 0.012, 0.08]} scale={[0.014, 0.02, 0.01]}>
            <sphereGeometry args={[1, 10, 8]} />
            {hitam}
          </mesh>
        ))}
        <mesh position={[0, -0.02, 0.088]} scale={[0.012, 0.009, 0.008]}>
          <sphereGeometry args={[1, 8, 6]} />
          <meshStandardMaterial color="#e87a8a" />
        </mesh>
      </group>
      {/* ekor melengkung, bergoyang */}
      <group position={[0.02, 0.04, -0.15]} rotation={[0, kibas, 0]}>
        <mesh position={[0.1, 0, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.1, 0.022, 8, 16, Math.PI * 0.9]} />
          {bulu}
        </mesh>
      </group>
    </group>
  );
};

// ---------- gerobak bakso ----------
const GerobakBakso: React.FC<Omit<React.ComponentProps<'group'>, 'children'>> = (props) => {
  const papan = useMemo(() => teksturTeks('BAKSO', '#ffffff', '#1d5fc4', 512, 160), []);
  return (
    <group {...props}>
      <Model src="town/cart" scale={1.6} tint="#9fd0ff" />
      <mesh position={[0, 1.18, 0]} castShadow>
        <boxGeometry args={[0.85, 0.5, 1.2]} />
        <meshPhysicalMaterial color="#e8f6ff" transparent opacity={0.25} roughness={0.05} depthWrite={false} />
      </mesh>
      <mesh position={[0, 1.18, 0]}>
        <cylinderGeometry args={[0.18, 0.18, 0.3, 18]} />
        <meshStandardMaterial color="#d0d4da" metalness={0.8} roughness={0.25} />
      </mesh>
      {/* papan BAKSO di kedua sisi panjang, satu muka saja supaya tidak pernah terbalik */}
      {[1, -1].map((k) => (
        <mesh key={k} position={[0.445 * k, 1.7, 0]} rotation={[0, (Math.PI / 2) * k, 0]}>
          <planeGeometry args={[1.1, 0.34]} />
          <meshStandardMaterial map={papan} side={THREE.FrontSide} />
        </mesh>
      ))}
      <mesh position={[0, 1.46, 0]} castShadow>
        <boxGeometry args={[0.95, 0.05, 1.3]} />
        <meshStandardMaterial color="#1d5fc4" roughness={0.5} />
      </mesh>
    </group>
  );
};

// ---------- umbul-umbul (bendera tinggi berkibar) ----------
const UmbulUmbul: React.FC<{t: number; warna: string[]; fase: number} & Omit<React.ComponentProps<'group'>, 'children'>> = ({t, warna, fase, ...rest}) => {
  const tex = useMemo(
    () =>
      kanvas(64, 512, (g) => {
        warna.forEach((w, i) => {
          g.fillStyle = w;
          g.fillRect(0, (i * 512) / warna.length, 64, 512 / warna.length + 1);
        });
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const geo = useMemo(() => new THREE.PlaneGeometry(0.45, 3.4, 4, 24), []);
  useLayoutEffect(() => {
    const p = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) + 0.225;
      const y = p.getY(i);
      p.setZ(i, Math.sin(y * 2.2 + t * 4 + fase) * 0.06 * (1.7 - y / 2) + x * Math.sin(t * 3 + fase) * 0.15);
    }
    p.needsUpdate = true;
    geo.computeVertexNormals();
  });
  return (
    <group {...rest}>
      <mesh position={[0, 3.0, 0]} castShadow>
        <cylinderGeometry args={[0.03, 0.045, 6, 8]} />
        <meshStandardMaterial color="#c9b27a" roughness={0.7} />
      </mesh>
      <mesh position={[0.25, 6.0, 0]} rotation={[0, 0, -0.25]} castShadow>
        <cylinderGeometry args={[0.012, 0.012, 0.6, 6]} />
        <meshStandardMaterial color="#c9b27a" />
      </mesh>
      <mesh geometry={geo} position={[0.25, 4.3, 0]} castShadow>
        <meshStandardMaterial map={tex} side={THREE.DoubleSide} roughness={0.8} />
      </mesh>
    </group>
  );
};

// ---------- meja bertaplak kotak-kotak + kursi plastik ----------
export const MEJA = {x: 0.3, z: -1.25, tinggi: 0.75};

const Meja: React.FC = () => {
  const kotak = useMemo(() => {
    const a = teksturKotak();
    a.wrapS = a.wrapT = THREE.RepeatWrapping;
    a.repeat.set(3, 2);
    return a;
  }, []);
  const kotakSisi = useMemo(() => {
    const a = teksturKotak();
    a.wrapS = a.wrapT = THREE.RepeatWrapping;
    a.repeat.set(3, 0.5);
    return a;
  }, []);
  return (
    <group>
      {/* meja Kenney (tableCrossCloth) diskalakan ke 1,4 x 0,8 m, tinggi 0,75 m */}
      <Model src="furniture/tableCrossCloth" scale={[1.67, 2.14, 1.78]} position={[MEJA.x - 0.71, 0, MEJA.z + 0.4]} warna={{carpet: '#f3ece2', wood: '#8a5a36'}} />
      {/* taplak kotak-kotak */}
      <mesh position={[MEJA.x, MEJA.tinggi + 0.004, MEJA.z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[1.5, 0.9]} />
        <meshStandardMaterial map={kotak} roughness={0.85} />
      </mesh>
      <mesh position={[MEJA.x, MEJA.tinggi - 0.12, MEJA.z + 0.452]} receiveShadow castShadow>
        <planeGeometry args={[1.5, 0.25]} />
        <meshStandardMaterial map={kotakSisi} roughness={0.85} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

export const Kursi: React.FC<{warna?: string} & Omit<React.ComponentProps<'group'>, 'children'>> = ({warna = '#e0241b', ...rest}) => (
  <Model src="furniture/stoolBar" scale={[1.6, 1.05, 1.6]} warna={{wood: warna, carpet: warna}} kasar={0.35} {...rest} />
);

// ---------- mobil lewat ----------
const Lalu: React.FC<{t: number}> = ({t}) => {
  const daftar: {src: string; z: number; v: number; off: number; tint?: string}[] = [
    {src: 'mobil/van', z: 5.7, v: 6, off: 0, tint: '#7de0ff'},
    {src: 'mobil/sedan', z: 9.9, v: -7, off: 5},
    {src: 'mobil/taxi', z: 5.7, v: 5, off: 52},
    {src: 'mobil/suv', z: 9.9, v: -6, off: 22, tint: '#ffb0a0'},
  ];
  return (
    <group>
      {daftar.map((d, i) => {
        const panjang = 70;
        const x = ((((d.off + t * Math.abs(d.v)) % panjang) + panjang) % panjang) - 35;
        return <Model key={i} src={d.src} tint={d.tint} scale={1.25} position={[d.v > 0 ? x : -x, 0.22, d.z]} rotation={[0, d.v > 0 ? Math.PI / 2 : -Math.PI / 2, 0]} />;
      })}
    </group>
  );
};

// ---------- pohon & tanaman ----------
const Hijau: React.FC = () => (
  <group>
    <Model src="nature/tree_default" scale={2.8} position={[-6.5, 0, 1.6]} />
    <Model src="nature/tree_oak" scale={2.6} position={[7.5, 0, 1.7]} />
    <Model src="perumahan/planter" scale={1.4} position={[3.2, 0, -3.8]} />
    <Model src="nature/tree_palmTall" scale={2.4} position={[-12, 0, 15]} />
    <Model src="nature/tree_default" scale={2.6} position={[9, 0, 15.1]} />
  </group>
);

export const Dunia: React.FC<{t: number}> = ({t}) => {
  const ref = useRef<THREE.Group>(null);
  return (
    <group ref={ref}>
      <Tanah />
      <DeretRuko z={-7.2} />
      <DeretRuko z={20} balik mulai={5} />
      <Tenda t={t} />
      <Etalase position={[0.2, 0, -2.85]} />
      <GasMelon position={[1.3, 0, -2.75]} />
      <GasMelon position={[1.58, 0, -2.6]} rotation={[0, 0.6, 0]} />
      <Meja />
      {/* bangku Bang Kumis (tepat di bawahnya) */}
      <Kursi position={[-0.75 - 0.22, 0, -1.4 - 0.32]} scale={[1.6, 1.4, 1.6]} />
      <Model src="furniture/trashcan" scale={0.9} position={[-1.35, 0, -3.5]} tint="#7cc63a" />
      <Model src="furniture/cardboardBoxClosed" scale={1.8} position={[1.55, 0, -3.25]} />
      <Model src="survival/bucket" scale={0.8} position={[-0.95, 0, -3.6]} tint="#2f8fe0" />
      <Motor position={[-2.9, 0, 0.6]} rotation={[0, -1.25, 0]} warna="#d81c2a" />
      <Motor position={[0.05, 0, 2.8]} rotation={[0, -1.42, 0]} warna="#1d5fc4" />
      <GerobakBakso position={[-3.2, 0, -2.5]} rotation={[0, -1.3, 0]} />
      {/* latar depan: kucing oren & kursi plastik bertumpuk */}
      <Kucing t={t} position={[-0.75, 0, 3.0]} rotation={[0, 0.15, 0]} />
      <KursiPlastik position={[-1.3, 0, 2.2]} rotation={[0, 0.6, 0]} tumpuk={3} warna="#e0241b" />
      <KursiPlastik position={[1.75, 0, 1.2]} rotation={[0, -0.2, 0]} tumpuk={2} warna="#1d6fe0" />
      {[-9, -5.2, 4.6, 9.4, 13].map((x, i) => (
        <UmbulUmbul key={i} t={t} fase={i * 1.7} position={[x, 0, 2.1 + acak(i, 3) * 0.2]} warna={i % 2 ? ['#e8261c', '#ffffff', '#e8261c', '#ffd21f'] : ['#2fa34a', '#ffd21f', '#1d5fc4', '#ffffff']} />
      ))}
      <Hijau />
      <Kabel />
      <Lalu t={t} />
    </group>
  );
};
