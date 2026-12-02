// Thumbnail 1080x1920: dua toko berdempetan + teks besar
import React from 'react';
import {AbsoluteFill, Freeze, Img, staticFile} from 'remotion';
import '@fontsource/montserrat/900.css';
import {MinimarketShort} from './MinimarketShort';

const DETIK = 14.4; // dua toko berdempetan, celah satu tembok

export const ThumbnailMinimarket: React.FC = () => (
  <AbsoluteFill>
    <Freeze frame={Math.round(DETIK * 60)}>
      <MinimarketShort thumbnail />
    </Freeze>
    <AbsoluteFill style={{alignItems: 'center'}}>
      <div
        style={{
          position: 'absolute',
          bottom: 300,
          textAlign: 'center',
          fontFamily: "'Montserrat', sans-serif",
          fontWeight: 900,
          fontSize: 150,
          lineHeight: 1.0,
          letterSpacing: -4,
          color: '#FFD21F',
          WebkitTextStroke: '24px #111',
          paintOrder: 'stroke fill',
          textShadow: '0 16px 0 #111',
          transform: 'rotate(-5deg)',
        }}
      >
        KENAPA
        <br />
        <span style={{color: '#fff'}}>DEMPETAN?!</span>
      </div>
      <Img src={staticFile('ikon/1f631.webp')} style={{position: 'absolute', bottom: 610, right: 70, width: 220, transform: 'rotate(14deg)'}} />
      <Img src={staticFile('ikon/2694-fe0f.webp')} style={{position: 'absolute', bottom: 620, left: 70, width: 190, transform: 'rotate(-12deg)'}} />
    </AbsoluteFill>
  </AbsoluteFill>
);
