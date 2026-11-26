import React from 'react';
import {AbsoluteFill, Html5Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Adegan, DataVideo} from './types';
import {Latar} from './components/Latar';
import {Subtitle} from './components/Subtitle';
import {huruf, useTata, warna} from './theme';
import {Judul} from './scenes/Judul';
import {Angka} from './scenes/Angka';
import {Poin} from './scenes/Poin';
import {Banding} from './scenes/Banding';
import {Tanya} from './scenes/Tanya';
import {Emoji} from './scenes/Emoji';
import {Grafik} from './scenes/Grafik';
import {Kutipan} from './scenes/Kutipan';
import {Penutup} from './scenes/Penutup';
import {Sorot} from './scenes/Sorot';
import {PenyediaData} from './konteks';

const TampilAdegan: React.FC<{a: Adegan; nomor: number}> = ({a, nomor}) => {
  switch (a.tipe) {
    case 'judul':
      return <Judul nomor={nomor} teks={a.teks} emoji={a.emoji} kecil={a.kecil} />;
    case 'angka':
      return <Angka nomor={nomor} angka={a.angka} label={a.label} emoji={a.emoji} />;
    case 'poin':
      return <Poin nomor={nomor} judul={a.judul} poin={a.poin} />;
    case 'banding':
      return <Banding nomor={nomor} judul={a.judul} kiri={a.kiri} kanan={a.kanan} />;
    case 'tanya':
      return <Tanya nomor={nomor} teks={a.teks} emoji={a.emoji} />;
    case 'emoji':
      return <Emoji nomor={nomor} judul={a.judul} item={a.item} />;
    case 'grafik':
      return <Grafik nomor={nomor} judul={a.judul} satuan={a.satuan} data={a.data} />;
    case 'kutipan':
      return <Kutipan nomor={nomor} teks={a.teks} sumber={a.sumber} emoji={a.emoji} />;
    case 'penutup':
      return <Penutup nomor={nomor} teks={a.teks} tanya={a.tanya} />;
    case 'sorot':
      return <Sorot nomor={nomor} ikon={a.ikon} teks={a.teks} label={a.label} />;
  }
};

// Garis kemajuan di atas layar: membuat penonton merasa "tinggal sedikit lagi".
const GarisKemajuan: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const {u} = useTata();
  const lebar = interpolate(frame, [0, durationInFrames - 1], [0, 100]);
  return (
    <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 12 * u, background: `${warna.tinta}22`}}>
      <div style={{width: `${lebar}%`, height: '100%', background: warna.merah, borderRadius: `0 ${6 * u}px ${6 * u}px 0`}} />
    </div>
  );
};

export const Video: React.FC<DataVideo> = (data) => {
  const {fps} = useVideoConfig();
  return (
    <PenyediaData data={{ikon: data.ikon ?? {}, efek: data.efek ?? null}}>
    <AbsoluteFill style={{fontFamily: huruf}}>
      <Latar dekor={data.dekor ?? []} />
      {data.adegan.map((a, i) => (
        <Sequence
          key={i}
          from={Math.round(a.mulai * fps)}
          durationInFrames={Math.max(1, Math.round(a.durasi * fps))}
          name={`${i + 1}. ${a.tipe}`}
        >
          <TampilAdegan a={a} nomor={i} />
        </Sequence>
      ))}
      {data.subtitle ? <Subtitle kata={data.kata} /> : null}
      <GarisKemajuan />
      {data.suara ? <Html5Audio src={staticFile(data.suara)} /> : null}
      {data.musik ? <Html5Audio src={staticFile(data.musik)} volume={data.volumeMusik} loop /> : null}
    </AbsoluteFill>
    </PenyediaData>
  );
};
