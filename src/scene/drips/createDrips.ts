import { ShaderMaterial } from 'three';
import type { Rgb } from '@/types/geometry';
import { clamp, ramp } from '@/utils/math';
import { PREMULTIPLIED_BLENDING } from '@/scene/blending';
import { createFullscreenMesh } from '@/scene/fullscreenMesh';
import fullscreenVertex from '@/scene/shaders/fullscreen.vert.glsl?raw';
import noiseChunk from '@/scene/shaders/noise.glsl?raw';
import type { Viewport } from '@/scene/types';
import dripsFragment from './drips.frag.glsl?raw';

interface DripsInput {
  progress: number;
  color: Rgb;
  vaseIndex: number;
  viewport: Viewport;
  time: number;
}

/** Завіса глазурі, що стікає екраном на шляху від полиці до печі */
export const createDrips = () => {
  const uniforms = {
    aspect: { value: 1 },
    amount: { value: 0 },
    opacity: { value: 1 },
    seed: { value: 0 },
    time: { value: 0 },
    color: { value: [1, 1, 1] },
  };
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: fullscreenVertex,
    fragmentShader: noiseChunk + dripsFragment,
    depthTest: false,
    depthWrite: false,
    ...PREMULTIPLIED_BLENDING,
  });
  const mesh = createFullscreenMesh(material);
  mesh.renderOrder = 0;

  const update = ({ progress, color, vaseIndex, viewport, time }: DripsInput) => {
    const amount = clamp((progress - 0.12) / 0.76);
    const opacity = 1 - ramp(progress, 0.9, 0.99);

    mesh.visible = amount > 0 && opacity > 0;
    uniforms.aspect.value = viewport.width / viewport.height;
    uniforms.amount.value = amount;
    uniforms.opacity.value = opacity;
    uniforms.seed.value = 3 + vaseIndex * 1.7;
    uniforms.time.value = time;
    uniforms.color.value = color;
  };

  const dispose = () => {
    mesh.geometry.dispose();
    material.dispose();
  };

  return { mesh, update, dispose };
};
