// Thumbnail 1080x1920: Budi menangis lebay + teks "KENAPA?!"
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import '@fontsource/montserrat/900.css';
import {Panggung} from './Panggung';
import {Tekstur} from './Overlay';

const DETIK = 7.35; // momen Budi menangis paling lucu

export const ThumbnailBawang: React.FC = () => (
  <AbsoluteFill style={{background: '#f4c58f'}}>
    <ThreeCanvas
      width={1080}
      height={1920}
      shadows={{type: THREE.PCFSoftShadowMap}}
      gl={{antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.NoToneMapping}}
      camera={{fov: 40, position: [0, 1.5, 10], near: 0.05, far: 400}}
    >
      <Panggung t={DETIK} />
    </ThreeCanvas>
    <Tekstur frame={0} />
    <AbsoluteFill style={{alignItems: 'center'}}>
      <div
        style={{
          position: 'absolute',
          bottom: 330,
          fontFamily: "'Montserrat', sans-serif",
          fontWeight: 900,
          fontSize: 230,
          letterSpacing: -6,
          color: '#FFD21F',
          WebkitTextStroke: '26px #111',
          paintOrder: 'stroke fill',
          textShadow: '0 18px 0 #111',
          transform: 'rotate(-5deg)',
        }}
      >
        KENAPA?!
      </div>
      <Img src={staticFile('ikon/1f9c5.webp')} style={{position: 'absolute', bottom: 170, right: 90, width: 240, transform: 'rotate(14deg)'}} />
      <Img src={staticFile('ikon/1f62d.webp')} style={{position: 'absolute', bottom: 190, left: 80, width: 200, transform: 'rotate(-12deg)'}} />
    </AbsoluteFill>
  </AbsoluteFill>
);
