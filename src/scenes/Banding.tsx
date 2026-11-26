import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {EmojiGoyang, Muncul, TeksPop} from '../components/Teks';
import {Panggung} from '../components/Panggung';
import {Kartu} from '../components/Latar';
import type {ItemBanding} from '../types';
import {pilihWarna, useTata, warna} from '../theme';
import {EfekSuara} from '../components/Efek';

const Sisi: React.FC<{item: ItemBanding; cadangan: string; tunda: number; dari: 'kiri' | 'kanan' | 'atas' | 'bawah'}> = ({
  item,
  cadangan,
  tunda,
  dari,
}) => {
  const {vertikal, u} = useTata();
  const c = pilihWarna(item.warna, cadangan);
  return (
    <Muncul tunda={tunda} dari={dari} style={{flex: 1, display: 'flex'}}>
      <Kartu aksen={c} style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 * u, padding: vertikal ? 30 * u : 40 * u}}>
        {item.emoji ? <EmojiGoyang emoji={item.emoji} ukuran={(vertikal ? 130 : 160) * u} tunda={tunda + 4} sinar warnaSinar={c} /> : null}
        <div
          style={{
            background: c,
            color: warna.putih,
            fontWeight: 800,
            fontSize: (vertikal ? 50 : 58) * u,
            padding: `${8 * u}px ${30 * u}px`,
            borderRadius: 20 * u,
            textAlign: 'center',
          }}
        >
          {item.nama}
        </div>
        {(item.poin ?? []).map((p, i) => (
          <Muncul key={i} tunda={tunda + 14 + i * 8} dari="bawah">
            <div style={{fontSize: (vertikal ? 38 : 42) * u, fontWeight: 600, color: warna.tinta, textAlign: 'center'}}>
              {p}
            </div>
          </Muncul>
        ))}
      </Kartu>
    </Muncul>
  );
};

export const Banding: React.FC<{nomor: number; judul?: string; kiri: ItemBanding; kanan: ItemBanding}> = ({
  nomor,
  judul,
  kiri,
  kanan,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {vertikal, u} = useTata();
  const vs = spring({frame: frame - 16, fps, config: {damping: 7}});
  return (
    <Panggung nomor={nomor}>
      {judul ? <TeksPop teks={judul} ukuran={(vertikal ? 70 : 72) * u} /> : null}
      <div
        style={{
          display: 'flex',
          flexDirection: vertikal ? 'column' : 'row',
          alignItems: 'stretch',
          gap: 70 * u,
          width: '100%',
          position: 'relative',
        }}
      >
        <Sisi item={kiri} cadangan={warna.biru} tunda={4} dari={vertikal ? 'atas' : 'kiri'} />
        <Sisi item={kanan} cadangan={warna.merah} tunda={10} dari={vertikal ? 'bawah' : 'kanan'} />
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 130 * u,
            height: 130 * u,
            marginLeft: -65 * u,
            marginTop: -65 * u,
            borderRadius: '50%',
            background: warna.kuning,
            border: `${6 * u}px solid ${warna.tinta}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 56 * u,
            fontWeight: 800,
            color: warna.tinta,
            transform: `scale(${vs}) rotate(${(1 - vs) * -90}deg)`,
          }}
        >
          VS
        </div>
        <EfekSuara jenis="pop" pada={16} />
      </div>
    </Panggung>
  );
};
