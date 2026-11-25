import React from 'react';
import {useCurrentFrame} from 'remotion';
import {EmojiGoyang, Muncul, TeksPop} from '../components/Teks';
import {Panggung} from '../components/Panggung';
import {Kartu} from '../components/Latar';
import {useTata, warna} from '../theme';

export const Tanya: React.FC<{nomor: number; teks: string; emoji?: string}> = ({nomor, teks, emoji}) => {
  const frame = useCurrentFrame();
  const {vertikal, u} = useTata();
  return (
    <Panggung nomor={nomor}>
      <div style={{display: 'flex', alignItems: 'center', gap: 40 * u, flexDirection: vertikal ? 'column' : 'row'}}>
        <EmojiGoyang emoji={emoji ?? '🤔'} ukuran={(vertikal ? 200 : 220) * u} />
        <Muncul tunda={6} style={{position: 'relative', maxWidth: vertikal ? '100%' : 1100 * u}}>
          <Kartu aksen={warna.biru} style={{padding: `${44 * u}px ${54 * u}px`}}>
            <TeksPop teks={teks} ukuran={(vertikal ? 72 : 78) * u} tunda={10} />
          </Kartu>
          <div
            style={{
              position: 'absolute',
              right: -30 * u,
              top: -70 * u,
              fontSize: 150 * u,
              fontWeight: 800,
              color: warna.merah,
              transform: `rotate(${Math.sin(frame / 6) * 12}deg)`,
            }}
          >
            ?
          </div>
        </Muncul>
      </div>
    </Panggung>
  );
};
