import type { Vase } from '@/types/shop';
import type { Vec3 } from '@/types/geometry';
import { clamp, randomOffset } from '@/utils/math';
import { getRadius } from '@/scene/vase/profile';
import type { CrackPattern } from '@/scene/vase/shards';
import type { SurfacePoint } from '@/scene/vase/surfacePoint';

/** Павутинка довкола удару: чотири осередки поруч, п'ять далі й один з протилежного боку */
export const createCrackPattern = (vase: Vase, { angle, height }: SurfacePoint): CrackPattern => {
  const { halfHeight } = vase;
  const size = Math.min(1, halfHeight * 1.1);
  const radiusAt = (y: number) => Math.max(0.2, getRadius(vase, y));

  const pointAt = (pointAngle: number, pointHeight: number): Vec3 => {
    const y = clamp(pointHeight, -halfHeight * 0.96, halfHeight * 0.98);
    return [Math.cos(pointAngle) * radiusAt(y), y, Math.sin(pointAngle) * radiusAt(y)];
  };

  const createRing = (count: number, distance: number) => {
    const start = Math.random() * Math.PI * 2;
    return Array.from({ length: count }, (_, index) => {
      const direction = start + ((index + randomOffset() * 0.4) * Math.PI * 2) / count;
      const reach = distance * (1 + randomOffset() * 0.35) * size;
      return pointAt(
        angle + (Math.cos(direction) * reach) / radiusAt(height),
        height + Math.sin(direction) * reach,
      );
    });
  };

  return {
    seeds: [...createRing(4, 0.21), ...createRing(5, 0.6), pointAt(angle + 3.1, 0)],
    impact: pointAt(angle, height),
  };
};
