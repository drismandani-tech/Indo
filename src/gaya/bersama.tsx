// Bahan bersama untuk 5 contoh gaya (topik sama: Indomaret & Alfamart).
import React from 'react';
import {Html5Audio, Img, Sequence, staticFile} from 'remotion';

export const FPS = 30;
export const DURASI = 17 * FPS;

// Babak cerita (dalam frame) — semua gaya memakai urutan yang sama
export const babak = {
  hook: {dari: 0, sampai: 4 * FPS},
  bukan: {dari: 4 * FPS, sampai: 7 * FPS},
  eskrim: {dari: 7 * FPS, sampai: 12 * FPS},
  ramai: {dari: 12 * FPS, sampai: 14.5 * FPS},
  untung: {dari: 14.5 * FPS, sampai: 17 * FPS},
};

export const kodeEmoji = (e: string) =>
  [...e].map((c) => c.codePointAt(0)!.toString(16)).filter((k) => k !== 'fe0f').join('-');

// Daftar ikon 3D yang disalin oleh scripts/render-gaya.mjs
export const IKON_GAYA = ['🏪', '🛒', '🍦', '🏖️', '🤔', '😱', '🤯', '💰', '🤑', '👥', '📍', '🔥', '😂', '💸', '🧠', '✅', '❌', '👀', '🗺️', '📈', '🛍️', '🎯', '🧑‍🤝‍🧑', '🚶', '🙋', '🤝'];

export const IkonGaya: React.FC<{e: string; size: number; style?: React.CSSProperties}> = ({e, size, style}) => (
  <Img src={staticFile(`_build/gaya/ikon/${kodeEmoji(e)}.webp`)} style={{width: size, height: size, objectFit: 'contain', ...style}} />
);

export type JenisEfek = 'whoosh' | 'pop' | 'ding' | 'klik' | 'boom' | 'sret' | 'boing';
export const Efek: React.FC<{j: JenisEfek; at: number; v?: number}> = ({j, at, v = 0.4}) => (
  <Sequence from={Math.round(at)} durationInFrames={FPS * 2} layout="none">
    <Html5Audio src={staticFile(`_build/efek/${j}.wav`)} volume={v} />
  </Sequence>
);

export const dalam = (f: number, b: {dari: number; sampai: number}) => f >= b.dari && f < b.sampai;
