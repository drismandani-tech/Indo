import React from 'react';
import {Composition, Folder} from 'remotion';
import {DURASI, FPS} from './bersama';
import {Gaya1Maskot} from './Gaya1Maskot';
import {Gaya2Kolase} from './Gaya2Kolase';
import {Gaya3Whiteboard} from './Gaya3Whiteboard';
import {Gaya4Meme} from './Gaya4Meme';
import {Gaya5Infografis} from './Gaya5Infografis';
import {Gaya3DIso, Gaya3DMiniatur, Gaya3DNeon, Gaya3DStickman, Gaya3DVoxel} from '../sinema/Gaya3D';
import {DURASI3D, FPS3D} from '../sinema/kota';
import {GayaKertas} from '../batch3/Kertas';
import {GayaStudio} from '../batch3/Studio';
import {GayaDokumenter} from '../batch3/Dokumenter';
import {GayaVektor} from '../batch3/Vektor';
import {DURASI_IMUT, FPS_IMUT, GayaImut} from '../batch3/Imut';

const gaya: [string, React.FC][] = [['Gaya1-Maskot', Gaya1Maskot], ['Gaya2-Kolase', Gaya2Kolase], ['Gaya3-Whiteboard', Gaya3Whiteboard], ['Gaya4-Meme', Gaya4Meme], ['Gaya5-Infografis', Gaya5Infografis]];

const gaya3d: [string, React.FC][] = [['Premium1-Voxel', Gaya3DVoxel], ['Premium2-Miniatur', Gaya3DMiniatur], ['Premium3-Neon', Gaya3DNeon], ['Premium4-Isometrik', Gaya3DIso], ['Premium5-Stickman', Gaya3DStickman]];
// batch 3: gaya yang benar-benar beda
const gayaB3: [string, React.FC][] = [['Baru1-Papercraft', GayaKertas], ['Baru2-Studio3D', GayaStudio], ['Baru3-Dokumenter', GayaDokumenter], ['Baru4-Vektor', GayaVektor]];

export const DaftarGaya: React.FC = () => (
  <Folder name="Contoh-Gaya">
    {gaya.map(([id, K]) => (
      <Composition key={id} id={id} component={K} width={1080} height={1920} fps={FPS} durationInFrames={DURASI} />
    ))}
    {gaya3d.map(([id, K]) => (
      <Composition key={id} id={id} component={K} width={1080} height={1920} fps={FPS3D} durationInFrames={DURASI3D} />
    ))}
    {gayaB3.map(([id, K]) => (
      <Composition key={id} id={id} component={K} width={1080} height={1920} fps={FPS3D} durationInFrames={DURASI3D} />
    ))}
    <Composition id="Baru5-Imut" component={GayaImut} width={1080} height={1920} fps={FPS_IMUT} durationInFrames={DURASI_IMUT} />
  </Folder>
);
