// Komposisi uji (hanya untuk mengecek orientasi aset). Tidak dipakai di video.
import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Rumah} from './Rumah';

export const Uji: React.FC = () => {
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: '#9cc'}}>
      <ThreeCanvas width={width} height={height} camera={{position: [4, 7, 12], fov: 40}} onCreated={({camera}) => camera.lookAt(4, 1, 0)}>
        <ambientLight intensity={1.2} />
        <directionalLight position={[5, 10, 8]} intensity={2} />
        <Rumah w={3} d={2} jendela={['pz:1']} pintu="pz:0" position={[0, 0, 0]} />
        <Rumah w={2} d={3} jendela={['pz:1']} pintu="px:1" position={[5, 0, 0]} arahAtap="z" />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
