import type { Vase } from '../../types/shop';
import { randomOffset } from '../../utils/math';
import type { ScreenPose } from '../types';
import { getBellyHeight, getRadius } from './profile';

const PERSPECTIVE = 0.12;
const ITERATIONS = 12;

export interface SurfacePoint {
  angle: number;
  height: number;
}

/** Точка на поверхні вази під курсором або null, якщо повз. Глибину уточнюємо кроками */
export const findSurfacePoint = (
  vase: Vase,
  pose: ScreenPose,
  screenX: number,
  screenY: number,
): SurfacePoint | null => {
  const sin = Math.sin(pose.pitch);
  const cos = Math.cos(pose.pitch);
  let depth = 0.6;
  let x = 0;
  let height = 0;
  let towardViewer = 0;

  for (let step = 0; step < ITERATIONS; step++) {
    const scale = (1 - depth * PERSPECTIVE) / pose.scale;
    x = (screenX - pose.x) * scale;
    height = cos * (pose.y - screenY) * scale + sin * depth;

    const radius = getRadius(vase, height);
    const isSettled = step > ITERATIONS / 2;
    if (isSettled && (Math.abs(x) > radius || Math.abs(height) > vase.halfHeight)) return null;

    towardViewer = Math.sqrt(Math.max(0, radius ** 2 - x ** 2));
    depth = sin * height + cos * towardViewer;
  }

  const yawCos = Math.cos(pose.yaw);
  const yawSin = Math.sin(pose.yaw);
  return {
    angle: Math.atan2(yawSin * x + yawCos * towardViewer, yawCos * x - yawSin * towardViewer),
    height,
  };
};

/** Випадкове місце на боці, повернутому до глядача */
export const getRandomFrontPoint = (vase: Vase, pose: ScreenPose): SurfacePoint => ({
  angle: pose.yaw + Math.PI / 2 + randomOffset() * 1.3,
  height: getBellyHeight(vase) + randomOffset() * 0.7 * vase.halfHeight,
});
