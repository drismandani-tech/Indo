import React from 'react';
import {useVideoConfig} from 'remotion';
import {EmojiGoyang, Muncul, TeksPop} from '../components/Teks';
import {Panggung} from '../components/Panggung';
import {EfekSuara} from '../components/Efek';
import {useTata, warna} from '../theme';

const warnaLabel = [warna.biru, warna.merah, warna.hijau, warna.kuning];

// Satu ikon besar di tengah, dikelilingi label yang muncul satu per satu.
// Cocok untuk menjelaskan "apa saja yang ada di balik sesuatu".
export const Sorot: React.FC<{nomor: number; ikon: string; teks?: string; label?: string[]}> = ({
  nomor,
  ikon,
  teks,
  label = [],
}) => {
  const {durationInFrames} = useVideoConfig();
  const {vertikal, u} = useTata();
  const daftar = label.slice(0, 4);
  const jarak = Math.max(8, (durationInFrames * 0.65 - 14) / Math.max(1, daftar.length));
  // posisi label di sekeliling ikon: kiri-atas, kanan-atas, kiri-bawah, kanan-bawah
  const posisi = vertikal
    ? []
    : [
        {x: -470, y: -90},
        {x: 470, y: -90},
        {x: -470, y: 90},
        {x: 470, y: 90},
      ];
  const tampilLabel = (l: string, i: number, mutlak: boolean) => {
    const p = posisi[i];
    const tunda = 14 + i * jarak;
    return (
      <div
        key={i}
        style={
          mutlak
            ? {position: 'absolute', left: '50%', top: '50%', transform: `translate(-50%, -50%) translate(${p.x * u}px, ${p.y * u}px)`}
            : {}
        }
      >
        <Muncul tunda={tunda}>
          <div
            style={{
              whiteSpace: 'nowrap',
              background: warnaLabel[i % warnaLabel.length],
              color: i % warnaLabel.length === 3 ? warna.tinta : warna.putih,
              fontWeight: 800,
              fontSize: (vertikal ? 44 : 50) * u,
              padding: `${12 * u}px ${30 * u}px`,
              borderRadius: 999,
              border: `${5 * u}px solid ${warna.tinta}`,
              boxShadow: `${7 * u}px ${8 * u}px 0 ${warna.tinta}`,
              transform: `rotate(${i % 2 ? 3 : -3}deg)`,
            }}
          >
            {l}
          </div>
        </Muncul>
        <EfekSuara jenis="pop" pada={tunda} volume={0.25} />
      </div>
    );
  };
  const besar = (vertikal ? 320 : 300) * u;
  return (
    <Panggung nomor={nomor}>
      {teks ? <TeksPop teks={teks} ukuran={(vertikal ? 76 : 72) * u} tunda={4} /> : null}
      <div style={{position: 'relative', width: besar, height: besar}}>
        <EmojiGoyang emoji={ikon} ukuran={besar} tunda={2} sinar kilau />
        {vertikal ? null : daftar.map((l, i) => tampilLabel(l, i, true))}
      </div>
      {vertikal ? (
        <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: `${22 * u}px ${26 * u}px`, marginTop: -20 * u}}>
          {daftar.map((l, i) => tampilLabel(l, i, false))}
        </div>
      ) : null}
    </Panggung>
  );
};
