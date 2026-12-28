import { Vector2 } from 'three';
import type { ScreenPose, Viewport } from '@/types/stage';

export const createPoseUniforms = () => ({
  screenCenter: { value: new Vector2() },
  screenScale: { value: new Vector2(1, 1) },
  yaw: { value: 0 },
  pitch: { value: 0 },
});

export const updatePoseUniforms = (
  uniforms: ReturnType<typeof createPoseUniforms>,
  pose: ScreenPose,
  viewport: Viewport,
) => {
  uniforms.screenCenter.value.set(
    (pose.x / viewport.width) * 2 - 1,
    1 - (pose.y / viewport.height) * 2,
  );
  uniforms.screenScale.value.set(
    (pose.scale / viewport.width) * 2,
    (pose.scale / viewport.height) * 2,
  );
  uniforms.yaw.value = pose.yaw;
  uniforms.pitch.value = pose.pitch;
};
