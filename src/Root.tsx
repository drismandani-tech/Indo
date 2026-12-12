import React from 'react';
import {Composition, Still, type CalculateMetadataFunction} from 'remotion';
import {Video} from './Video';
import type {DataVideo} from './types';
import contoh from './contoh-data.json';
import {DaftarGaya} from './gaya/Daftar';
import {Uji} from './bawang/Uji';
import {BawangShort} from './bawang/BawangShort';
import {ThumbnailBawang} from './bawang/Thumbnail';
import {DURASI, FPS} from './bawang/waktu';
import {Katalog} from './minimarket/Katalog';
import {MinimarketShort} from './minimarket/MinimarketShort';
import {ThumbnailMinimarket} from './minimarket/Thumbnail';
import {DURASI as DURASI_MM, FPS as FPS_MM} from './minimarket/waktu';
import {TungauShort} from './tungau/TungauShort';
import {DURASI as DURASI_TG, FPS as FPS_TG} from './tungau/waktu';
import {CabaiShort} from './cabai/CabaiShort';
import {DURASI as DURASI_CB, FPS as FPS_CB} from './cabai/waktu';

// Data contoh hanya untuk pratinjau di Remotion Studio.
// Saat render, data asli dibuat oleh scripts/siapkan.mjs dari naskah.yaml.
const dataContoh = contoh as DataVideo;

const hitung: CalculateMetadataFunction<DataVideo> = ({props}) => ({
  durationInFrames: Math.max(1, Math.ceil(props.totalDetik * props.fps)),
  fps: props.fps,
});

export const Root: React.FC = () => (
  <>
    {/* Video YouTube biasa (horizontal 16:9) */}
    <Composition
      id="Horizontal"
      component={Video}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={300}
      defaultProps={dataContoh}
      calculateMetadata={hitung}
    />
    {/* YouTube Shorts / TikTok / Reels (vertikal 9:16) */}
    <Composition
      id="Vertikal"
      component={Video}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={300}
      defaultProps={dataContoh}
      calculateMetadata={hitung}
    />
    {/* Contoh 5 gaya video (untuk memilih gaya) */}
    <DaftarGaya />
    <Composition id="BawangUji" component={Uji} width={1920} height={1080} fps={60} durationInFrames={60} />
    {/* Shorts "Kenapa Bawang Bikin Nangis?" (45 detik x 60 fps = 2700 frame) */}
    <Composition id="BawangShort" component={BawangShort} width={1080} height={1920} fps={FPS} durationInFrames={DURASI * FPS} defaultProps={{dpr: 1}} />
    <Still id="BawangThumbnail" component={ThumbnailBawang} width={1080} height={1920} />
    {/* Shorts "Perang Minimarket di Kampung Budi" (60 detik x 60 fps = 3600 frame) */}
    <Composition id="MinimarketShort" component={MinimarketShort} width={1080} height={1920} fps={FPS_MM} durationInFrames={DURASI_MM * FPS_MM} defaultProps={{dpr: 1}} />
    <Still id="MinimarketThumbnail" component={ThumbnailMinimarket} width={1080} height={1920} />
    {/* Shorts "Level Kepedasan Cabai" (50 detik x 60 fps = 3000 frame) */}
    <Composition id="CabaiShort" component={CabaiShort} width={1080} height={1920} fps={FPS_CB} durationInFrames={DURASI_CB * FPS_CB} defaultProps={{dpr: 1}} />
    <Still id="Katalog" component={Katalog} width={1920} height={1440} defaultProps={{grup: 'kota'}} />
    {/* Shorts "Kamu Tidak Sendirian" (22 detik x 60 fps = 1320 frame) */}
    <Composition id="TungauShort" component={TungauShort} width={1080} height={1920} fps={FPS_TG} durationInFrames={DURASI_TG} />
    <Composition id="TungauFull" component={TungauShort} width={1080} height={1920} fps={FPS_TG} durationInFrames={DURASI_TG} defaultProps={{penuh: true}} />
    <Composition id="TungauTegak" component={TungauShort} width={1080} height={1920} fps={FPS_TG} durationInFrames={DURASI_TG} defaultProps={{penuh: true, tegak: true}} />
  </>
);
