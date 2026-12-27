import type { Vec3 } from '../../types/geometry';
import type { Vase } from '../../types/shop';
import { clamp, randomOffset } from '../../utils/math';
import { getRadius } from './profile';

export const SEED_COUNT = 10;

/** Найширший бік черепка, повернутий до глядача, коли ваза ціла */
const FRONT_ANGLE = 1.45;

export interface CrackPattern {
  seeds: Vec3[];
  impact: Vec3;
}

export interface Shards extends CrackPattern {
  /** Поворот, за якого місце удару дивиться на глядача */
  facing: number;
  moves: Vec3[];
  spins: number[];
}

const createSurfacePoint =
  (vase: Vase) =>
  (angle: number, height: number): Vec3 => {
    const y = clamp(height, -vase.halfHeight * 0.95, vase.halfHeight * 0.96);
    const radius = Math.max(0.2, getRadius(vase, y));
    return [Math.cos(angle) * radius, y, Math.sin(angle) * radius];
  };

export const createShards = (vase: Vase, frontAngle = FRONT_ANGLE): Shards => {
  const { halfHeight } = vase;
  const pointAt = createSurfacePoint(vase);
  const centerHeight = halfHeight * 0.16;
  const centerRadius = Math.max(0.2, getRadius(vase, centerHeight));
  const size = Math.min(1, halfHeight * 0.95);

  const front = Array.from({ length: 5 }, (_, index) => {
    const direction = 1.1 + (index * Math.PI * 2) / 5 + randomOffset() * 0.4;
    const reach = (0.44 + randomOffset() * 0.12) * size;
    return pointAt(
      frontAngle + (Math.cos(direction) * reach * 1.15) / centerRadius,
      centerHeight + Math.sin(direction) * reach,
    );
  });
  const seeds = [
    ...front,
    pointAt(frontAngle + 2 + randomOffset() * 0.3, halfHeight * 0.15),
    pointAt(frontAngle - 2 + randomOffset() * 0.3, -halfHeight * 0.1),
    pointAt(frontAngle + 3.1, halfHeight * 0.5),
    pointAt(frontAngle + 2.9, -halfHeight * 0.5),
    pointAt(frontAngle + randomOffset() * 0.6, -halfHeight * 0.86),
  ];

  return {
    seeds,
    impact: pointAt(frontAngle, centerHeight),
    facing: frontAngle - Math.PI / 2,
    moves: seeds.map(([x, y, z]) => {
      const length = Math.hypot(x, y * 0.9, z);
      const reach = (0.46 + Math.random() * 0.2) / length;
      return [x * reach * 1.15, y * 0.9 * reach, z * reach * 0.8];
    }),
    spins: seeds.map((_, index) => (index % 2 ? -1 : 1) * (0.3 + Math.random() * 0.4)),
  };
};
