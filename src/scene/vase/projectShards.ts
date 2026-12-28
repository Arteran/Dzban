import type { ScreenPose } from '@/scene/types';
import type { Vec2 } from '@/types/geometry';
import type { Shards } from './shards';

/** Те саме, що робить шейдер із черепками, але для підписів поверх полотна */
export const projectShards = (
  { seeds, moves }: Shards,
  { x, y, scale, yaw, pitch }: ScreenPose,
  spread: number,
): Vec2[] =>
  seeds.map((seed, index) => {
    const [side, height, depth] = seed.map((value, axis) => value + moves[index][axis] * spread);
    const turnedSide = Math.cos(yaw) * side + Math.sin(yaw) * depth;
    const turnedDepth = Math.cos(yaw) * depth - Math.sin(yaw) * side;
    const turnedHeight = Math.cos(pitch) * height - Math.sin(pitch) * turnedDepth;
    const towardViewer = Math.sin(pitch) * height + Math.cos(pitch) * turnedDepth;
    const zoom = scale / (1 - towardViewer * 0.12);

    return [x + turnedSide * zoom, y - turnedHeight * zoom];
  });
