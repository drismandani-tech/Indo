// Pratinjau set pantai (revisi 2): Kang Ulik & Si Oyen berdiri di set 3D Blender.
import React from 'react';
import {SetDunia, InfoSet} from '../../bulat-lidi/SetDunia';
import infoA from '../../../public/sets/pulau-run-v2/pantai-A.json';
import infoB from '../../../public/sets/pulau-run-v2/pantai-B.json';

const INFO: Record<string, InfoSet> = {A: infoA as InfoSet, B: infoB as InfoSet};

export const UjiPantai: React.FC<{sudut: 'A' | 'B'}> = ({sudut}) => (
	<SetDunia folder="pulau-run-v2" nama={`pantai-${sudut}`} info={INFO[sudut]}
		tokoh={[
			{nama: 'kang-ulik', ekspresi: sudut === 'A' ? 'senyum' : 'kaget', lenganKanan: sudut === 'A' ? 35 : 20, lenganKiri: sudut === 'A' ? 0 : 25},
			{nama: 'si-oyen', ekspresi: sudut === 'A' ? 'senang' : 'curiga'},
		]} />
);
