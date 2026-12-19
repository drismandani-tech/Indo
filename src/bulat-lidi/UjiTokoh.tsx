import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Tokoh} from './Tokoh';

/** Uji rig: semua tokoh + ekspresi + lengan, untuk dicek mata. */
export const UjiTokoh: React.FC = () => (
	<AbsoluteFill style={{background: '#EFE3CC'}}>
		<Tokoh nama="kang-ulik" ekspresi="kaget" x={200} y={700} tinggi={600} lenganKiri={30} lenganKanan={-20} kepala={6} />
		<Tokoh nama="mbak-tika" ekspresi="skeptis" x={540} y={700} tinggi={600} lenganKanan={35} />
		<Tokoh nama="mbah-ratmi" ekspresi="ketawa" x={880} y={700} tinggi={600} />
		<Tokoh nama="pak-darto" ekspresi="kesal" x={200} y={1400} tinggi={600} kepala={-8} />
		<Tokoh nama="si-oyen" ekspresi="sok-tahu" x={540} y={1400} tinggi={600} kepala={8} />
		<Tokoh nama="kang-ulik" ekspresi="mikir" x={880} y={1400} tinggi={600} lenganKanan={100} />
		<Tokoh nama="petani" figuran x={200} y={1900} tinggi={450} />
		<Tokoh nama="ibu-warung" figuran x={420} y={1900} tinggi={450} />
		<Tokoh nama="pekerja" figuran x={640} y={1900} tinggi={450} balik />
		<Tokoh nama="bapak-sarung" figuran x={860} y={1900} tinggi={450} />
	</AbsoluteFill>
);
