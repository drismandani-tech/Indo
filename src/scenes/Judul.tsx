import React from 'react';
import {EmojiGoyang, Muncul, TeksPop} from '../components/Teks';
import {Panggung} from '../components/Panggung';
import {useTata, warna} from '../theme';
import {Confetti, EfekSuara} from '../components/Efek';
import {pecahKata} from '../components/Teks';

export const Judul: React.FC<{nomor: number; teks: string; emoji?: string; kecil?: string}> = ({
  nomor,
  teks,
  emoji,
  kecil,
}) => {
  const {vertikal, u} = useTata();
  return (
    <Panggung nomor={nomor}>
      {emoji ? <EmojiGoyang emoji={emoji} ukuran={(vertikal ? 320 : 270) * u} tunda={4} sinar kilau /> : null}
      {kecil ? (
        <Muncul tunda={2} dari="atas">
          <div
            style={{
              background: warna.merah,
              color: warna.putih,
              fontWeight: 800,
              fontSize: 40 * u,
              padding: `${10 * u}px ${28 * u}px`,
              borderRadius: 999,
              transform: 'rotate(-2deg)',
              textTransform: 'uppercase',
              letterSpacing: 2,
            }}
          >
            {kecil}
          </div>
        </Muncul>
      ) : null}
      <TeksPop teks={teks} ukuran={(vertikal ? 96 : 104) * u} tunda={8} />
      <EfekSuara jenis="pop" pada={4} />
      {nomor === 0 ? <Confetti mulai={8 + pecahKata(teks).length * 3} seed={teks} /> : null}
    </Panggung>
  );
};
