import {Composition, Folder} from 'remotion';
import {BaduyShort, DURASI_DETIK} from './videos/baduy-jalan-kaki/BaduyShort';

export const RemotionRoot: React.FC = () => {
	return (
		<Folder name="Shorts">
			<Composition
				id="BaduyJalanKaki"
				component={BaduyShort}
				durationInFrames={Math.ceil(DURASI_DETIK * 30)}
				fps={30}
				width={1080}
				height={1920}
				defaultProps={{voiceover: false, musik: false}}
			/>
		</Folder>
	);
};
