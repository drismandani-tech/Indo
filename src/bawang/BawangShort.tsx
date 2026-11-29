// YouTube Shorts "Kenapa Bawang Bikin Nangis?" — 45 detik, 1080x1920, 60 fps, gaya "Kampung 3D"
import React from 'react';
import {AbsoluteFill, Audio, Sequence, getStaticFiles, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {Panggung} from './Panggung';
import {PopUp, Penutup, Subtitle, Tekstur, Transisi} from './Overlay';
import type {Potongan} from './waktu';

export type PropsBawang = {
  dpr?: number; // resolusi internal 3D (1 = penuh). Pratinjau boleh lebih kecil supaya cepat.
  subtitle?: Potongan[] | null; // waktu subtitle dari suara asli (opsional)
  thumbnail?: boolean;
};

const ada = (nama: string) => getStaticFiles().some((f) => f.name === nama);

// Efek suara (dibuat dengan ffmpeg oleh scripts/bawang.mjs). Waktu dalam detik.
const EFEK: [string, number, number][] = [
  ['whoosh', 9.15, 0.8],
  ['pop', 9.75, 0.6],
  ['potong', 14.55, 1],
  ['kilau', 15.7, 0.5],
  ['kilau', 16.6, 0.4],
  ['whoosh', 20.3, 0.6],
  ['alarm', 25.35, 0.45],
  ['pop', 32.9, 0.6],
  ['pop', 37.4, 0.7],
  ['kilau', 38.9, 0.6],
  ['pop', 42.2, 0.7],
];

export const BawangShort: React.FC<PropsBawang> = ({dpr = 1, subtitle, thumbnail}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps; // waktu dalam detik

  return (
    <AbsoluteFill style={{background: '#f4c58f'}}>
      <ThreeCanvas
        width={width}
        height={height}
        dpr={dpr}
        shadows={{type: THREE.PCFSoftShadowMap}}
        gl={{antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.NoToneMapping}}
        camera={{fov: 40, position: [0, 1.5, 10], near: 0.05, far: 400}}
      >
        <Panggung t={t} />
      </ThreeCanvas>
      <Transisi t={t} />
      <Tekstur frame={frame} />
      {!thumbnail && (
        <>
          <PopUp t={t} />
          <Penutup t={t} />
          <Subtitle t={t} data={subtitle ?? undefined} />
        </>
      )}
      {/* audio: narasi + musik (kalau filenya ada) + efek suara */}
      {ada('voice.mp3') && <Audio src={staticFile('voice.mp3')} />}
      {ada('music.mp3') && <Audio src={staticFile('music.mp3')} volume={0.15} loop />}
      {EFEK.map(([nama, detik, vol], i) =>
        ada(`_build/bawang-sfx/${nama}.wav`) ? (
          <Sequence key={i} from={Math.round(detik * fps)} layout="none">
            <Audio src={staticFile(`_build/bawang-sfx/${nama}.wav`)} volume={vol} />
          </Sequence>
        ) : null,
      )}
    </AbsoluteFill>
  );
};
