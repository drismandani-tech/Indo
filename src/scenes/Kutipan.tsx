import React from 'react';
import {Muncul, TeksPop} from '../components/Teks';
import {Panggung} from '../components/Panggung';
import {Kartu} from '../components/Latar';
import {useTata, warna} from '../theme';
import {EmojiGoyang} from '../components/Teks';

export const Kutipan: React.FC<{nomor: number; teks: string; sumber?: string; emoji?: string}> = ({nomor, teks, sumber, emoji}) => {
  const {vertikal, u} = useTata();
  return (
    <Panggung nomor={nomor}>
      <Muncul tunda={2} style={{maxWidth: vertikal ? '100%' : 1300 * u, position: 'relative'}}>
        <div style={{position: 'absolute', left: -20 * u, top: -120 * u, fontSize: 260 * u, fontWeight: 800, color: warna.kuning, lineHeight: 1}}>
          “
        </div>
        <Kartu aksen={warna.merah} style={{padding: `${56 * u}px ${64 * u}px`}}>
          <TeksPop teks={teks} ukuran={(vertikal ? 64 : 70) * u} tunda={8} jeda={2} />
          {sumber ? (
            <Muncul tunda={30} dari="bawah">
              <div style={{marginTop: 26 * u, fontSize: 38 * u, fontWeight: 600, color: warna.biru, textAlign: 'center'}}>— {sumber}</div>
            </Muncul>
          ) : null}
        </Kartu>
        {emoji ? (
          <div style={{position: 'absolute', right: -70 * u, top: -110 * u}}>
            <EmojiGoyang emoji={emoji} ukuran={170 * u} tunda={10} />
          </div>
        ) : null}
      </Muncul>
    </Panggung>
  );
};
