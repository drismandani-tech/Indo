import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Muncul, TeksPop} from '../components/Teks';
import {Panggung} from '../components/Panggung';
import {Kartu} from '../components/Latar';
import type {ItemGrafik} from '../types';
import {pilihWarna, useTata, warna} from '../theme';
import {Ikon} from '../components/Efek';

const urutanWarna = [warna.biru, warna.merah, warna.kuning, warna.hijau];

export const Grafik: React.FC<{nomor: number; judul?: string; satuan?: string; data: ItemGrafik[]}> = ({
  nomor,
  judul,
  satuan,
  data,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {vertikal, u} = useTata();
  const maks = Math.max(...data.map((d) => d.nilai), 1);
  const tinggiMaks = (vertikal ? 520 : 300) * u;
  return (
    <Panggung nomor={nomor}>
      {judul ? <TeksPop teks={judul} ukuran={(vertikal ? 70 : 72) * u} /> : null}
      <Muncul tunda={4} style={{width: vertikal ? '100%' : '75%'}}>
        <Kartu aksen={warna.kuning} style={{display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', gap: 30 * u, height: tinggiMaks + 250 * u}}>
          {data.map((d, i) => {
            const s = spring({frame: frame - 10 - i * 7, fps, config: {damping: 14}});
            const c = pilihWarna(d.warna, urutanWarna[i % urutanWarna.length]);
            return (
              <div key={i} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, gap: 10 * u}}>
                {d.emoji ? <div style={{transform: `scale(${s})`}}><Ikon emoji={d.emoji} ukuran={(vertikal ? 110 : 90) * u} /></div> : null}
                <div style={{fontSize: 42 * u, fontWeight: 800, color: warna.tinta, opacity: s}}>
                  {Math.round(d.nilai * s).toLocaleString('id-ID')}
                  {satuan ?? ''}
                </div>
                <div
                  style={{
                    width: '70%',
                    height: (d.nilai / maks) * tinggiMaks * s,
                    background: c,
                    border: `${5 * u}px solid ${warna.tinta}`,
                    borderRadius: `${18 * u}px ${18 * u}px 0 0`,
                  }}
                />
                <div style={{fontSize: 36 * u, fontWeight: 600, color: warna.tinta, textAlign: 'center'}}>{d.label}</div>
              </div>
            );
          })}
        </Kartu>
      </Muncul>
    </Panggung>
  );
};
