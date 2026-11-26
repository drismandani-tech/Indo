import React from 'react';
import {useVideoConfig} from 'remotion';
import {Muncul, TeksPop} from '../components/Teks';
import {Panggung} from '../components/Panggung';
import {Kartu} from '../components/Latar';
import {useTata, warna} from '../theme';

const warnaNomor = [warna.biru, warna.merah, warna.kuning, warna.hijau];

export const Poin: React.FC<{nomor: number; judul?: string; poin: string[]}> = ({
  nomor,
  judul,
  poin,
}) => {
  const {durationInFrames} = useVideoConfig();
  const {vertikal, u} = useTata();
  // Poin muncul satu per satu, tersebar di 70% durasi adegan (mengikuti narasi)
  const awal = judul ? 14 : 4;
  const jarak = Math.max(8, (durationInFrames * 0.7 - awal) / Math.max(1, poin.length));
  return (
    <Panggung nomor={nomor}>
      {judul ? <TeksPop teks={judul} ukuran={(vertikal ? 76 : 76) * u} /> : null}
      <div style={{display: 'flex', flexDirection: 'column', gap: 26 * u, width: vertikal ? '100%' : '78%'}}>
        {poin.map((p, i) => (
          <Muncul key={i} tunda={awal + i * jarak} dari="kiri">
            <Kartu
              aksen={warnaNomor[i % warnaNomor.length]}
              style={{display: 'flex', alignItems: 'center', gap: 30 * u, padding: `${24 * u}px ${34 * u}px`}}
            >
              <div
                style={{
                  flexShrink: 0,
                  width: 76 * u,
                  height: 76 * u,
                  borderRadius: '50%',
                  background: warnaNomor[i % warnaNomor.length],
                  color: warna.putih,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 44 * u,
                  fontWeight: 800,
                }}
              >
                {i + 1}
              </div>
              <TeksPop teks={p} ukuran={(vertikal ? 50 : 52) * u} rata="left" tunda={awal + i * jarak + 4} jeda={1} />
            </Kartu>
          </Muncul>
        ))}
      </div>
    </Panggung>
  );
};
