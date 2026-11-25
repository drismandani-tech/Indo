import React from 'react';
import {useVideoConfig} from 'remotion';
import {EmojiGoyang, Muncul, TeksPop} from '../components/Teks';
import {Panggung} from '../components/Panggung';
import type {ItemEmoji} from '../types';
import {useTata, warna} from '../theme';

export const Emoji: React.FC<{nomor: number; judul?: string; item: ItemEmoji[]}> = ({nomor, judul, item}) => {
  const {durationInFrames} = useVideoConfig();
  const {vertikal, u} = useTata();
  const awal = judul ? 12 : 2;
  const jarak = Math.max(6, (durationInFrames * 0.6 - awal) / Math.max(1, item.length));
  const besar = item.length <= 2 ? 220 : item.length <= 4 ? 170 : 130;
  return (
    <Panggung nomor={nomor}>
      {judul ? <TeksPop teks={judul} ukuran={(vertikal ? 76 : 80) * u} /> : null}
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: `${40 * u}px ${70 * u}px`}}>
        {item.map((it, i) => (
          <div key={i} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 * u}}>
            <EmojiGoyang emoji={it.emoji} ukuran={besar * u} tunda={awal + i * jarak} />
            {it.label ? (
              <Muncul tunda={awal + i * jarak + 6} dari="bawah">
                <div
                  style={{
                    fontSize: 44 * u,
                    fontWeight: 800,
                    color: warna.putih,
                    background: warna.tinta,
                    padding: `${6 * u}px ${22 * u}px`,
                    borderRadius: 16 * u,
                  }}
                >
                  {it.label}
                </div>
              </Muncul>
            ) : null}
          </div>
        ))}
      </div>
    </Panggung>
  );
};
