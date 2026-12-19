import {Composition, Folder} from 'remotion';
import {BaduyShort, DURASI_DETIK} from './videos/baduy-jalan-kaki/BaduyShort';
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
			{/* Set 3D Blender di public/sets/pulau-run-v2 (1,2x layar) + tokoh karakter-v5 */}
			<Composition id="PulauRun" component={PulauRun} durationInFrames={Math.ceil(DURASI_RUN * 30)} fps={30} width={1080} height={1920} defaultProps={{suara: false}} />
			<Composition id="UjiPantai" component={UjiPantai} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{sudut: 'A' as 'A' | 'B'}} />
		</Folder>
		</>
	);
};
