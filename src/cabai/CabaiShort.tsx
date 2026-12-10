// YouTube Shorts "LEVEL KEPEDASAN CABAI" — 50 detik, 1080x1920, 60 fps.
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, getStaticFiles, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {Panggung} from './Panggung';
import {Lapisan} from './Overlay';
import {LEVEL} from './waktu';
import {PUKUL} from './Kamera';

export type PropsCabai = {dpr?: number; pasca?: boolean; detik?: number; efek?: string};

const ada = (nama: string) => getStaticFiles().some((f) => f.name === nama);

// Efek suara (dibuat dengan ffmpeg oleh scripts/cabai.mjs). [nama, detik, volume]
export const EFEK: [string, number, number][] = [
  ['pop', 0.5, 0.7],
  ...LEVEL.map((l): [string, number, number] => ['ting', l.mulai, 0.6]),
  ...[3.8, 7.8, 12.0, 17.0, 22.0, 29.6, 35.6, 41.2, 47.4].map((d): [string, number, number] => ['pop', d, 0.55]),
  ['desis', 22.3, 0.85],
  ['desis', 35.45, 0.4],
  ...PUKUL.map((d): [string, number, number] => ['buk', d, 0.8]),
  ['gong', 41.0, 0.9],
  ['whoosh', 41.2, 0.5],
  ['teguk', 47.5, 0.6],
  ['kilau', 48.6, 0.5],
];

export const CabaiShort: React.FC<PropsCabai> = ({dpr = 1, pasca = true, detik, efek}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = detik ?? frame / fps;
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
    <AbsoluteFill style={{background: '#bcd8f0'}}>
      {siap && (
        <ThreeCanvas
          width={width}
          height={height}
          dpr={dpr}
          shadows={{type: THREE.PCFSoftShadowMap}}
          gl={{antialias: false, alpha: false, preserveDrawingBuffer: true, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1.08, stencil: false}}
          camera={{fov: 42, position: [0, 1.5, 3], near: 0.05, far: 300}}
        >
          <Panggung t={t} pasca={pasca} efek={efek} />
        </ThreeCanvas>
      )}
      <Lapisan t={t} />
      {ada('cabai/voice.mp3') && <Audio src={staticFile('cabai/voice.mp3')} />}
      {ada('cabai/music.mp3') ? (
        <Audio src={staticFile('cabai/music.mp3')} volume={0.14} loop />
      ) : ada('_build/cabai-sfx/musik.wav') ? (
        <Audio src={staticFile('_build/cabai-sfx/musik.wav')} volume={0.22} loop />
      ) : null}
      {EFEK.map(([nama, d, vol], i) =>
        ada(`_build/cabai-sfx/${nama}.wav`) ? (
          <Sequence key={i} from={Math.round(d * fps)} layout="none">
            <Audio src={staticFile(`_build/cabai-sfx/${nama}.wav`)} volume={vol} />
          </Sequence>
        ) : null,
      )}
    </AbsoluteFill>
  );
};
