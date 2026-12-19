import {Composition, Folder} from 'remotion';
import {BaduyShort, DURASI_DETIK} from './videos/baduy-jalan-kaki/BaduyShort';
import {UjiTokoh} from './bulat-lidi/UjiTokoh';
import {Set3D} from './videos/pulau-run/Set3D';
import {PulauRun, DURASI_DETIK as DURASI_RUN} from './videos/pulau-run/PulauRun';
import {UjiPantai} from './videos/pulau-run/UjiPantai';

export const RemotionRoot: React.FC = () => {
	return (
		<>
		<Folder name="Shorts">
			<Composition
				id="BaduyJalanKaki"
				component={BaduyShort}
				durationInFrames={Math.ceil(DURASI_DETIK * 30)}
				fps={30}
				width={1080}
				height={1920}
				defaultProps={{voiceover: true, musik: false}}
			/>
		</Folder>
		<Folder name="BulatLidi">
			<Composition id="UjiTokoh" component={UjiTokoh} durationInFrames={90} fps={30} width={1080} height={1920} />
			{/* Set 3D dirender 1,2x lebih besar supaya bisa di-zoom/geser tanpa pecah */}
			<Composition id="PulauRun" component={PulauRun} durationInFrames={Math.ceil(DURASI_RUN * 30)} fps={30} width={1080} height={1920} defaultProps={{suara: false}} />
			<Composition id="UjiPantai" component={UjiPantai} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{sudut: 'A' as 'A' | 'B'}} />
			<Composition id="PulauRunSet" component={Set3D} durationInFrames={1} fps={30} width={1296} height={2304} defaultProps={{sudut: 'pantai-sedang'}} />
		</Folder>
		</>
	);
};
