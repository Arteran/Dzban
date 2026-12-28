import {
  Camera,
  CustomBlending,
  DataTexture,
  FloatType,
  MinEquation,
  OneFactor,
  RedFormat,
  Scene,
  ShaderMaterial,
  type Texture,
  type WebGLRenderer,
} from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import cellsChunk from '@/scene/shaders/cells.glsl?raw';
import fullscreenVertex from '@/scene/shaders/fullscreen.vert.glsl?raw';
import noiseChunk from '@/scene/shaders/noise.glsl?raw';
import { createSurfaceTarget } from '@/scene/vase/crackle';
import { sampleProfile } from '@/scene/vase/profile';
import { SEED_COUNT, type CrackPattern } from '@/scene/vase/shards';
import type { Vase } from '@/types/shop';
import seamMapFragment from './seamMap.frag.glsl?raw';

const PROFILE_SAMPLES = 2048;

const createProfileTexture = (vase: Vase) => {
  const radii = Float32Array.from({ length: PROFILE_SAMPLES }, (_, index) =>
    sampleProfile(vase.profile, (index + 0.5) / PROFILE_SAMPLES),
  );
  const texture = new DataTexture(radii, PROFILE_SAMPLES, 1, RedFormat, FloatType);
  texture.needsUpdate = true;
  return texture;
};

/** Розгортка вази з відстанню до найближчого золотого шва. Кожен удар домальовується до попередніх */
export const createSeamMap = (renderer: WebGLRenderer, crackle: Texture) => {
  const target = createSurfaceTarget();
  const emptyScene = new Scene();
  const camera = new Camera();
  const uniforms = {
    crackle: { value: crackle },
    seeds: { value: new Array<number>(SEED_COUNT * 3).fill(0) },
    profile: { value: null as DataTexture | null },
    halfHeight: { value: 1 },
    impact: { value: [0, 0, 0] },
  };
  const material = new ShaderMaterial({
    uniforms,
    defines: { SEED_COUNT },
    vertexShader: fullscreenVertex,
    fragmentShader: noiseChunk + cellsChunk + seamMapFragment,
    depthTest: false,
    depthWrite: false,
    blending: CustomBlending,
    blendEquation: MinEquation,
    blendSrc: OneFactor,
    blendDst: OneFactor,
  });
  const quad = new FullScreenQuad(material);

  const clear = () => {
    renderer.setClearColor(0xffffff, 1);
    renderer.setRenderTarget(target);
    renderer.render(emptyScene, camera);
    renderer.setRenderTarget(null);
    renderer.setClearColor(0x000000, 0);
  };

  const add = (vase: Vase, pattern: CrackPattern) => {
    const profile = createProfileTexture(vase);
    uniforms.profile.value = profile;
    uniforms.halfHeight.value = vase.halfHeight;
    uniforms.seeds.value = pattern.seeds.flat();
    uniforms.impact.value = pattern.impact;

    renderer.autoClear = false;
    renderer.setRenderTarget(target);
    quad.render(renderer);
    renderer.setRenderTarget(null);
    renderer.autoClear = true;
    profile.dispose();
  };

  const dispose = () => {
    target.dispose();
    material.dispose();
    quad.dispose();
  };

  clear();
  return { texture: target.texture, clear, add, dispose };
};
