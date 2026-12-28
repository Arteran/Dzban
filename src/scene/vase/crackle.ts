import {
  LinearFilter,
  LinearMipmapLinearFilter,
  RepeatWrapping,
  ShaderMaterial,
  WebGLRenderTarget,
  type WebGLRenderer,
} from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import fullscreenVertex from '@/scene/shaders/fullscreen.vert.glsl?raw';
import crackleFragment from './crackle.frag.glsl?raw';

/** Розгортка поверхні вази: по ширині замикається, по висоті ні */
export const createSurfaceTarget = () =>
  new WebGLRenderTarget(2048, 1024, {
    wrapS: RepeatWrapping,
    minFilter: LinearMipmapLinearFilter,
    magFilter: LinearFilter,
    generateMipmaps: true,
    anisotropy: 8,
    depthBuffer: false,
  });

export const bakeCrackle = (renderer: WebGLRenderer) => {
  const target = createSurfaceTarget();
  const material = new ShaderMaterial({
    vertexShader: fullscreenVertex,
    fragmentShader: crackleFragment,
  });
  const quad = new FullScreenQuad(material);

  renderer.setRenderTarget(target);
  quad.render(renderer);
  renderer.setRenderTarget(null);

  quad.dispose();
  material.dispose();
  return target;
};
