// YouTube Shorts "Perang Minimarket di Kampung Budi" — 60 detik, 1080x1920, 60 fps, gaya "Kampung 3D"
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, getStaticFiles, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {Panggung} from './Panggung';
import {Lapisan} from './Overlay';
import {Subtitle, Tekstur} from '../bawang/Overlay';
import {buatSubtitle} from './waktu';
import type {Potongan} from '../bawang/waktu';

export type PropsMinimarket = {
  dpr?: number;
  subtitle?: Potongan[] | null;
  thumbnail?: boolean;
  detik?: number; // paksa waktu tertentu (untuk thumbnail)
};

const ada = (nama: string) => getStaticFiles().some((f) => f.name === nama);

// Efek suara (dibuat dengan ffmpeg oleh scripts/minimarket.mjs). [nama, detik, volume]
export const EFEK: [string, number, number][] = [
  ['dung', 0.1, 0.8],
  ['pop', 3.2, 0.7],
  ['sorak', 3.3, 0.5],
  ['whoosh', 6.9, 0.7],
  ['truk', 7.3, 0.8],
  ['dung', 9.6, 0.7],
  ['bangun', 11.2, 0.6],
  ['dung', 13.5, 0.9],
  ['ting', 15.15, 0.6],
  ['ting', 16.1, 0.6],
  ['ting', 17.0, 0.4],
  ['ting', 17.5, 0.4],
  ['ting', 18.0, 0.4],
  ['ting', 18.5, 0.4],
  ['pop', 19.6, 0.6],
  ['pop', 21.1, 0.6],
  ['bisik', 23.4, 0.5],
  ['rekam', 27.75, 0.6],
  ['stempel', 27.95, 0.9],
  ['ding', 30.3, 0.4],
  ['whoosh', 34.9, 0.7],
  ['kilau', 40.3, 0.6],
  ['pop', 40.7, 0.6],
  ['whoosh', 43.9, 0.7],
  ['pop', 44.4, 0.5],
  ['pop', 44.9, 0.5],
  ['pop', 45.4, 0.5],
  ['kilau', 45.7, 0.6],
  ['ding', 48.6, 0.5],
  ['sorak', 52.5, 0.6],
  ['pop', 53.6, 0.6],
  ['dung', 56.2, 0.9],
  ['pop', 57.3, 0.6],
];

export const MinimarketShort: React.FC<PropsMinimarket> = ({dpr = 1, subtitle, thumbnail, detik}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = detik ?? frame / fps;
  // tunggu font Montserrat siap supaya tulisan di papan toko (canvas) tidak pakai font cadangan
  const [siap, setSiap] = useState(false);
  const [h] = useState(() => delayRender('font'));
  useEffect(() => {
    Promise.all([document.fonts.load("900 100px 'Montserrat'"), document.fonts.load("800 100px 'Montserrat'")])
      .catch(() => null)
      .then(() => {
        setSiap(true);
        continueRender(h);
      });
  }, [h]);

  return (
    <AbsoluteFill style={{background: '#cfe2f2'}}>
      {siap && (
        <ThreeCanvas
          width={width}
          height={height}
          dpr={dpr}
          shadows={{type: THREE.PCFSoftShadowMap}}
          gl={{antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.NoToneMapping}}
          camera={{fov: 45, position: [0, 2, 12], near: 0.1, far: 500}}
        >
          <Panggung t={t} />
        </ThreeCanvas>
      )}
      <Tekstur frame={frame} />
      {!thumbnail && (
        <>
          <Lapisan t={t} />
          <Subtitle t={t} data={subtitle ?? buatSubtitle()} />
        </>
      )}
      {ada('minimarket/voice.mp3') && <Audio src={staticFile('minimarket/voice.mp3')} />}
      {ada('minimarket/music.mp3') && <Audio src={staticFile('minimarket/music.mp3')} volume={0.15} loop />}
      {EFEK.map(([nama, detik, vol], i) =>
        ada(`_build/minimarket-sfx/${nama}.wav`) ? (
          <Sequence key={i} from={Math.round(detik * fps)} layout="none">
            <Audio src={staticFile(`_build/minimarket-sfx/${nama}.wav`)} volume={vol} />
          </Sequence>
        ) : null,
      )}
    </AbsoluteFill>
  );
};
