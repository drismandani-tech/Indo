// Mesin 3D: menggambar adegan Three.js frame demi frame di dalam Remotion.
import React, {useEffect, useRef, useState} from 'react';
import {continueRender, delayRender, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {makePost} from './post';

export type Dunia = {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera | THREE.OrthographicCamera;
  renderer: THREE.WebGLRenderer;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  post: any;
};

export type OpsiMesin = {
  ao?: boolean;
  ssaa?: number;
  post?: boolean;
  orto?: boolean;
  skala?: number; // resolusi internal 3D (0.6 = 60%, lebih cepat)
};

export const Kanvas3D: React.FC<{
  bangun: (d: Dunia) => unknown;
  perbarui: (d: Dunia, frame: number, data: unknown) => void;
  opsi?: OpsiMesin;
}> = ({bangun, perbarui, opsi = {}}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const frame = useCurrentFrame();
  const {width: W0, height: H0} = useVideoConfig();
  const width = Math.round(W0 * (opsi.skala ?? 0.62));
  const height = Math.round(H0 * (opsi.skala ?? 0.62));
  const dunia = useRef<{d: Dunia; data: unknown} | null>(null);
  const [siap] = useState(() => delayRender('membangun dunia 3D'));
  const [, setTanda] = useState(0);

  useEffect(() => {
    const canvas = ref.current!;
    const renderer = new THREE.WebGLRenderer({canvas, antialias: !opsi.post, preserveDrawingBuffer: true});
    renderer.setPixelRatio(1);
    renderer.setSize(width, height, false);
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const scene = new THREE.Scene();
    const camera = opsi.orto
      ? new THREE.OrthographicCamera(-width / 2, width / 2, height / 2, -height / 2, 0.1, 4000)
      : new THREE.PerspectiveCamera(35, width / height, 0.5, 3000);
    const post = opsi.post === false ? null : makePost(renderer, scene, camera, width, height, {ssaa: opsi.ssaa ?? 1, ao: opsi.ao ?? true, aoRadius: 2.5, aoThickness: 2, aoAmt: 0.8});
    const d: Dunia = {scene, camera, renderer, post};
    const data = bangun(d);
    dunia.current = {d, data};
    setTanda(1);
    continueRender(siap);
    return () => renderer.dispose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!dunia.current) return;
    const h = delayRender(`frame ${frame}`);
    const {d, data} = dunia.current;
    perbarui(d, frame, data);
    if (d.post) d.post.composer.render();
    else d.renderer.render(d.scene, d.camera);
    continueRender(h);
  });

  return <canvas ref={ref} width={width} height={height} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />;
};
