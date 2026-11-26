import React from 'react';
import {Composition, Folder} from 'remotion';
import {DURASI, FPS} from './bersama';
import {Gaya1Maskot} from './Gaya1Maskot';
import {Gaya2Kolase} from './Gaya2Kolase';
import {Gaya3Whiteboard} from './Gaya3Whiteboard';
import {Gaya4Meme} from './Gaya4Meme';
import {Gaya5Infografis} from './Gaya5Infografis';

const gaya: [string, React.FC][] = [['Gaya1-Maskot', Gaya1Maskot], ['Gaya2-Kolase', Gaya2Kolase], ['Gaya3-Whiteboard', Gaya3Whiteboard], ['Gaya4-Meme', Gaya4Meme], ['Gaya5-Infografis', Gaya5Infografis]];

export const DaftarGaya: React.FC = () => (
  <Folder name="Contoh-Gaya">
    {gaya.map(([id, K]) => (
      <Composition key={id} id={id} component={K} width={1080} height={1920} fps={FPS} durationInFrames={DURASI} />
    ))}
  </Folder>
);
