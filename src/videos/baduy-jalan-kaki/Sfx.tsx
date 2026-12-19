import React from 'react';
import {Sequence, staticFile} from 'remotion';
import {Audio} from '@remotion/media';

// SFX ringan dari audio/sfx-kit (CC0), disalin ke public/baduy/sfx.
export type NamaSfx = 'whoosh-fast-soft' | 'pop-medium-in' | 'notification-error-soft' | 'notification-success-soft';

export const Sfx: React.FC<{nama: NamaSfx; mulai?: number; volume?: number}> = ({nama, mulai = 0, volume = 0.3}) => (
	<Sequence from={Math.max(0, mulai)} durationInFrames={45} layout="none" name={`sfx ${nama}`}>
		<Audio src={staticFile(`baduy/sfx/${nama}.wav`)} volume={volume} />
	</Sequence>
);
