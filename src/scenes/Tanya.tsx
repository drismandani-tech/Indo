import React from 'react';
import {useCurrentFrame} from 'remotion';
import {EmojiGoyang, Muncul, TeksPop} from '../components/Teks';
import {Panggung} from '../components/Panggung';
import {Kartu} from '../components/Latar';
import {useTata, warna} from '../theme';
import {Ikon, EfekSuara} from '../components/Efek';

export const Tanya: React.FC<{nomor: number; teks: string; emoji?: string}> = ({nomor, teks, emoji}) => {
  const frame = useCurrentFrame();
  const {vertikal, u} = useTata();
  return (
    <Panggung nomor={nomor}>
      <div style={{display: 'flex', alignItems: 'center', gap: 40 * u, flexDirection: vertikal ? 'column' : 'row'}}>
        <EmojiGoyang emoji={emoji ?? '🤔'} ukuran={(vertikal ? 230 : 250) * u} sinar warnaSinar={warna.biru} />
        <Muncul tunda={6} style={{position: 'relative', maxWidth: vertikal ? '100%' : 1100 * u}}>
          <Kartu aksen={warna.biru} style={{padding: `${44 * u}px ${54 * u}px`}}>
            <TeksPop teks={teks} ukuran={(vertikal ? 72 : 78) * u} tunda={10} />
          </Kartu>
          <div
            style={{
              position: 'absolute',
              right: -60 * u,
              top: -90 * u,
              transform: `rotate(${Math.sin(frame / 6) * 14}deg)`,
            }}
          >
            <Ikon emoji="❓" ukuran={150 * u} />
          </div>
          <EfekSuara jenis="pop" pada={6} />
        </Muncul>
      </div>
    </Panggung>
  );
};
