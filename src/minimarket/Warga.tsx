// Warga kampung sederhana (gaya sama dengan Budi & Nenek: kepala putih, mata titik, garis tepi hitam)
import React from 'react';
import {Bentuk} from '../bawang/toon';

type V3 = [number, number, number];

export const Warga: React.FC<
  {
    t: number;
    baju?: string;
    celana?: string;
    kerudung?: string | null;
    tinggi?: number; // skala badan
    jalan?: number; // 0 = diam, 1 = melangkah
    bisik?: number; // 0..1 tangan di dekat mulut
    lambai?: number; // 0..1 melambai/bersorak
    senyum?: boolean;
    fase?: number;
    tas?: boolean;
  } & Omit<React.ComponentProps<'group'>, 'children'>
> = ({t, baju = '#f08a5d', celana = '#3b4a6b', kerudung = null, tinggi = 1, jalan = 0, bisik = 0, lambai = 0, senyum = true, fase = 0, tas = false, ...rest}) => {
  const langkah = Math.sin((t + fase) * Math.PI * 2 * 1.8) * jalan;
  const bob = Math.abs(langkah) * 0.04 + Math.sin((t + fase) * 2.2) * 0.006;
  const kepalaY = 1.32;
  const lenganKa: V3 = lambai > 0 ? [-2.7 + Math.sin((t + fase) * 14) * 0.25 * lambai, 0, -0.3] : bisik > 0 ? [-2.2 * bisik, 0, -0.5 * bisik] : [langkah * 0.6, 0, -0.12];
  const lenganKi: V3 = lambai > 0 ? [-2.7 + Math.cos((t + fase) * 14) * 0.25 * lambai, 0, 0.3] : [-langkah * 0.6, 0, 0.12];
  return (
    <group {...rest}>
      <group scale={tinggi} position={[0, bob, 0]}>
        {/* kaki */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.1, 0.55, 0]} rotation={[s * langkah * 0.5, 0, 0]}>
            <Bentuk geo={<cylinderGeometry args={[0.025, 0.025, 0.5, 6]} />} color="#141414" position={[0, -0.27, 0]} garis={4} />
            <Bentuk geo={<sphereGeometry args={[0.06, 10, 8]} />} color="#141414" position={[0, -0.53, 0.04]} scale={[1, 0.6, 1.5]} garis={4} />
          </group>
        ))}
        {/* badan */}
        {kerudung ? (
          <Bentuk geo={<cylinderGeometry args={[0.2, 0.27, 0.72, 20]} />} color={baju} position={[0, 0.82, 0]} />
        ) : (
          <>
            <Bentuk geo={<cylinderGeometry args={[0.2, 0.21, 0.24, 20]} />} color={celana} position={[0, 0.6, 0]} />
            <Bentuk geo={<cylinderGeometry args={[0.18, 0.21, 0.42, 20]} />} color={baju} position={[0, 0.92, 0]} />
          </>
        )}
        {/* lengan */}
        {[
          [1, lenganKa],
          [-1, lenganKi],
        ].map(([s, r]) => (
          <group key={String(s)} position={[(s as number) * 0.22, 1.1, 0]} rotation={r as V3}>
            <Bentuk geo={<cylinderGeometry args={[0.02, 0.02, 0.36, 6]} />} color="#141414" position={[0, -0.18, 0]} garis={4} />
            <Bentuk geo={<sphereGeometry args={[0.04, 10, 8]} />} color="#141414" position={[0, -0.37, 0]} garis={4} />
            {tas && s === 1 && <Bentuk geo={<boxGeometry args={[0.2, 0.24, 0.1]} />} color="#ffffff" position={[0, -0.52, 0]} garis={3} />}
          </group>
        ))}
        {/* kepala */}
        <group position={[0, kepalaY, 0]}>
          <Bentuk geo={<sphereGeometry args={[0.2, 24, 18]} />} color="#ffffff" scale={[1, 1.1, 0.95]} />
          {kerudung ? (
            <Bentuk geo={<sphereGeometry args={[0.225, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.62]} />} color={kerudung} scale={[1.02, 1.12, 1]} rotation={[-0.35, 0, 0]} position={[0, 0.01, -0.02]} />
          ) : (
            <Bentuk geo={<sphereGeometry args={[0.205, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.42]} />} color="#1c1c1c" scale={[1.02, 1.12, 1]} rotation={[-0.3, 0, 0]} />
          )}
          {[-1, 1].map((s) => (
            <Bentuk key={s} geo={<sphereGeometry args={[0.022, 10, 8]} />} color="#141414" position={[s * 0.075, 0.02, 0.185]} garis={0} tanpaGaris />
          ))}
          {senyum ? (
            <Bentuk geo={<torusGeometry args={[0.045, 0.011, 6, 14, Math.PI]} />} color="#141414" position={[0, -0.06, 0.18]} rotation={[0, 0, Math.PI]} garis={0} tanpaGaris />
          ) : (
            <Bentuk geo={<sphereGeometry args={[0.025, 10, 8]} />} color="#141414" position={[0, -0.07, 0.18]} scale={[1.2, 0.8, 0.5]} garis={0} tanpaGaris />
          )}
          {/* pipi merona */}
          {[-1, 1].map((s) => (
            <Bentuk key={'p' + s} geo={<sphereGeometry args={[0.03, 10, 8]} />} color="#ffb3b3" position={[s * 0.12, -0.04, 0.16]} scale={[1, 0.6, 0.4]} garis={0} tanpaGaris />
          ))}
        </group>
      </group>
    </group>
  );
};
