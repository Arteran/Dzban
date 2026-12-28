import { DoubleSide, Mesh, ShaderMaterial } from 'three';
import type { Rgb } from '../../types/geometry';
import type { OrderStatus, Vase } from '../../types/shop';
import { clamp, lerp } from '../../utils/math';
import { reducedMotion } from '../../utils/motion';
import { createPoseUniforms, updatePoseUniforms } from '../poseUniforms';
import projectChunk from '../shaders/project.glsl?raw';
import type { ScreenPose, Viewport } from '../types';
import branchFragment from './branch.frag.glsl?raw';
import branchVertex from './branch.vert.glsl?raw';
import { createBranchGeometry } from './branchGeometry';

const BLOOM: Record<OrderStatus, { bloom: number; lushness: number }> = {
  idle: { bloom: 0.3, lushness: 0 },
  filling: { bloom: 0.75, lushness: 0.45 },
  sent: { bloom: 1, lushness: 1 },
};

interface BranchInput {
  progress: number;
  vase: Vase;
  pose: ScreenPose;
  field: Rgb;
  pointerX: number;
  viewport: Viewport;
  time: number;
}

/** Квітуча гілка в готовій вазі. Що далі замовлення, то пишніше цвіте */
export const createBranch = () => {
  const uniforms = {
    ...createPoseUniforms(),
    neck: { value: [0, 0, 0] },
    growth: { value: 0 },
    bloom: { value: BLOOM.idle.bloom },
    lushness: { value: 0 },
    time: { value: 0 },
    fieldColor: { value: [1, 1, 1] },
  };
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: projectChunk + branchVertex,
    fragmentShader: branchFragment,
    side: DoubleSide,
  });
  const mesh = new Mesh(createBranchGeometry(), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 3;

  const advance = (deltaTime: number, status: OrderStatus) => {
    const follow = reducedMotion.matches ? 1 : Math.min(1, deltaTime * 0.9);
    const goal = BLOOM[status];
    uniforms.bloom.value = lerp(uniforms.bloom.value, goal.bloom, follow);
    uniforms.lushness.value = lerp(uniforms.lushness.value, goal.lushness, follow);
  };

  const update = (input: BranchInput) => {
    const { progress, vase, pose, field, pointerX, viewport, time } = input;
    mesh.visible = progress > 3.7;
    if (!mesh.visible) return;

    const isBowl = vase.id === 'snow';
    const sway = reducedMotion.matches ? 0 : Math.sin(time * 0.3) * 0.1 + pointerX * 0.1;
    updatePoseUniforms(uniforms, { ...pose, yaw: 0.1 + sway }, viewport);
    uniforms.neck.value = isBowl ? [-0.12, vase.halfHeight - 0.1, 0] : [0, vase.halfHeight, 0];
    uniforms.growth.value = clamp((progress - 3.7) / 0.28) * 1.15;
    uniforms.time.value = reducedMotion.matches ? 0 : time;
    uniforms.fieldColor.value = field;
  };

  const dispose = () => {
    mesh.geometry.dispose();
    material.dispose();
  };

  return { mesh, advance, update, dispose };
};
