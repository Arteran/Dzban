import { BufferGeometry, Float32BufferAttribute, Points, ShaderMaterial } from 'three';
import { PREMULTIPLIED_BLENDING } from '@/scene/blending';
import { createPoseUniforms, updatePoseUniforms } from '@/scene/poseUniforms';
import type { ScreenPose, Viewport } from '@/scene/types';
import { reducedMotion } from '@/utils/motion';
import embersFragment from './embers.frag.glsl?raw';
import embersVertex from './embers.vert.glsl?raw';

const EMBER_COUNT = 110;

/** Іскри над розжареною вазою */
export const createEmbers = () => {
  const geometry = new BufferGeometry();
  const random = Array.from({ length: EMBER_COUNT * 4 }, () => Math.random());
  geometry.setAttribute('random', new Float32BufferAttribute(random, 4));
  geometry.setAttribute(
    'position',
    new Float32BufferAttribute(new Float32Array(EMBER_COUNT * 3), 3),
  );

  const uniforms = {
    ...createPoseUniforms(),
    time: { value: 0 },
    size: { value: 1 },
    heat: { value: 0 },
  };
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: embersVertex,
    fragmentShader: embersFragment,
    depthTest: false,
    depthWrite: false,
    transparent: true,
    ...PREMULTIPLIED_BLENDING,
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  points.renderOrder = 4;

  const update = (pose: ScreenPose, heat: number, viewport: Viewport, time: number) => {
    points.visible = heat > 0.02 && !reducedMotion.matches;
    updatePoseUniforms(uniforms, pose, viewport);
    uniforms.time.value = time;
    uniforms.size.value = pose.scale * 0.075 * viewport.pixelRatio;
    uniforms.heat.value = heat;
  };

  const dispose = () => {
    geometry.dispose();
    material.dispose();
  };

  return { points, update, dispose };
};
